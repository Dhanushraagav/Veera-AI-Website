export interface WebhookDbClient {
  from: (table: string) => any;
}

export interface ContributionWebhookHandlerDeps {
  getEnv: (name: string) => string | undefined;
  createDbClient: (url: string, serviceKey: string) => WebhookDbClient;
  fetchImpl?: typeof fetch;
  now?: () => Date;
}

function reply(message: string, status = 200, extra?: Record<string, unknown>): Response {
  return new Response(JSON.stringify(extra ? { message, ...extra } : { message }), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return error.code === "42P01" || msg.includes("contribution_webhook_events");
}

export function createContributionWebhookHandler(deps: ContributionWebhookHandlerDeps) {
  const fetchFn = deps.fetchImpl ?? fetch;
  const nowFn = deps.now ?? (() => new Date());

  return async (req: Request): Promise<Response> => {
    if (req.method !== "POST") {
      return reply("Method not allowed", 405);
    }

    try {
      const secret = deps.getEnv("RAZORPAY_CONTRIBUTION_WEBHOOK_SECRET");
      const keyId = deps.getEnv("RAZORPAY_KEY_ID");
      const keySecret = deps.getEnv("RAZORPAY_KEY_SECRET");
      const url = deps.getEnv("SUPABASE_URL");
      const serviceKey = deps.getEnv("SUPABASE_SERVICE_ROLE_KEY");

      if (!secret || !keyId || !keySecret || !url || !serviceKey) {
        return reply("Configuration error", 500);
      }

      if (!keyId.startsWith("rzp_test_")) {
        return reply("Test mode required", 500);
      }

      const signature = req.headers.get("x-razorpay-signature");
      if (!signature || !/^[a-f0-9]{64}$/i.test(signature)) {
        return reply("Invalid signature", 401);
      }

      const rawBody = await req.arrayBuffer();

      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["verify"]
      );

      const signatureBytes = Uint8Array.from(
        signature.match(/.{2}/g)!,
        (byte) => parseInt(byte, 16)
      );

      const valid = await crypto.subtle.verify("HMAC", key, signatureBytes, rawBody);
      if (!valid) {
        return reply("Invalid signature", 401);
      }

      let event: Record<string, any>;
      try {
        event = JSON.parse(new TextDecoder().decode(rawBody)) as Record<string, any>;
      } catch {
        return reply("Invalid payload", 400);
      }

      const eventId = req.headers.get("x-razorpay-event-id");
      if (!eventId) {
        return reply("Missing event ID", 400);
      }

      const db = deps.createDbClient(url, serviceKey);
      const eventPaymentMode = "test";
      let dedupAvailable = true;

      // Attempt to claim (payment_mode, event_id) in contribution_webhook_events before processing
      const { error: claimError } = await db.from("contribution_webhook_events").insert({
        event_id: eventId,
        event_type: typeof event.event === "string" ? event.event : "unknown",
        payment_mode: eventPaymentMode,
        status: "processing",
        received_at: nowFn().toISOString(),
      });

      if (claimError) {
        if (isMissingTableError(claimError)) {
          dedupAvailable = false;
        } else if (claimError.code === "23505") {
          const { data: existingEvent, error: existingErr } = await db
            .from("contribution_webhook_events")
            .select("event_id, payment_mode, status")
            .eq("payment_mode", eventPaymentMode)
            .eq("event_id", eventId)
            .maybeSingle();

          if (existingErr) {
            return reply("Webhook deduplication lookup failed", 503);
          }
          if (existingEvent?.status === "processed") {
            return reply("Duplicate webhook event ignored", 200, { duplicate: true });
          }
          // Existing status === 'processing': safe retry path allowed below
        } else {
          return reply("Webhook deduplication failed", 503);
        }
      }

      async function markProcessed(
        orderId?: string | null,
        paymentId?: string | null
      ): Promise<boolean> {
        if (!dedupAvailable) return true;
        const patch: Record<string, unknown> = {
          status: "processed",
          processed_at: nowFn().toISOString(),
        };
        if (orderId) patch.razorpay_order_id = orderId;
        if (paymentId) patch.razorpay_payment_id = paymentId;
        const { error: markErr } = await db
          .from("contribution_webhook_events")
          .update(patch)
          .eq("payment_mode", eventPaymentMode)
          .eq("event_id", eventId);
        return !markErr;
      }

      const supportedEvents = new Set([
        "payment.captured",
        "order.paid",
        "payment.failed",
        "refund.processed",
      ]);

      if (!supportedEvents.has(event.event)) {
        if (!(await markProcessed(null, null))) {
          return reply("Webhook state persistence pending", 503);
        }
        return reply("Event ignored");
      }

      const headers = {
        Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
      };

      const paymentEntity = event.payload?.payment?.entity;
      const refundEntity = event.payload?.refund?.entity;

      const paymentId =
        event.event === "refund.processed" ? refundEntity?.payment_id : paymentEntity?.id;

      if (typeof paymentId !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(paymentId)) {
        return reply("Invalid payment ID", 400);
      }

      const paymentResponse = await fetchFn(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
        { headers }
      );

      if (!paymentResponse.ok) {
        return reply("Payment verification failed", 503);
      }

      const payment = (await paymentResponse.json()) as Record<string, any>;

      if (payment.id !== paymentId) {
        return reply("Payment mismatch", 400);
      }

      if (!payment.order_id) {
        if (!(await markProcessed(null, paymentId))) {
          return reply("Webhook state persistence pending", 503);
        }
        return reply("Non-contribution payment ignored");
      }

      if (!/^order_[a-zA-Z0-9]+$/.test(payment.order_id)) {
        return reply("Invalid order ID", 400);
      }

      const { data: contribution, error: lookupError } = await db
        .from("contributions")
        .select("*")
        .eq("razorpay_order_id", payment.order_id)
        .eq("payment_mode", "test")
        .maybeSingle();

      if (lookupError) {
        return reply("Contribution lookup failed", 503);
      }

      if (!contribution) {
        const orderResponse = await fetchFn(
          `https://api.razorpay.com/v1/orders/${encodeURIComponent(payment.order_id)}`,
          { headers }
        );

        if (!orderResponse.ok) {
          return reply("Order lookup failed", 503);
        }

        const order = (await orderResponse.json()) as Record<string, any>;

        if (order.notes?.purpose === "Veera AI voluntary contribution") {
          return reply("Contribution mapping pending", 503);
        }

        if (!(await markProcessed(payment.order_id, paymentId))) {
          return reply("Webhook state persistence pending", 503);
        }
        return reply("Unmanaged payment ignored");
      }

      if (
        payment.amount !== contribution.amount_paise ||
        payment.currency !== contribution.currency ||
        payment.currency !== "INR"
      ) {
        return reply("Payment amount or currency mismatch", 400);
      }

      if (event.event === "payment.failed") {
        // A failed attempt must not overwrite a successful payment or block another attempt on the order.
        if (!(await markProcessed(payment.order_id, paymentId))) {
          return reply("Webhook state persistence pending", 503);
        }
        return reply("Failed payment attempt acknowledged");
      }

      if (event.event === "refund.processed") {
        const refundId = refundEntity?.id;
        if (typeof refundId !== "string" || !/^rfnd_[a-zA-Z0-9]+$/.test(refundId)) {
          return reply("Invalid refund ID", 400);
        }

        const refundResponse = await fetchFn(
          `https://api.razorpay.com/v1/refunds/${encodeURIComponent(refundId)}`,
          { headers }
        );

        if (!refundResponse.ok) {
          return reply("Refund verification failed", 503);
        }

        const refund = (await refundResponse.json()) as Record<string, any>;

        if (
          refund.id !== refundId ||
          refund.payment_id !== paymentId ||
          refund.status !== "processed"
        ) {
          return reply("Refund verification pending", 503);
        }
      }

      if (payment.status !== "captured" && payment.status !== "refunded") {
        return reply("Payment capture pending", 503);
      }

      if (contribution.razorpay_payment_id && contribution.razorpay_payment_id !== paymentId) {
        return reply("Payment already linked", 409);
      }

      const refunded = (payment.amount_refunded as number | undefined) ?? 0;

      if (
        typeof refunded !== "number" ||
        !Number.isSafeInteger(refunded) ||
        refunded < 0 ||
        refunded > contribution.amount_paise
      ) {
        return reply("Invalid refund amount", 400);
      }

      if (event.event === "refund.processed" && refunded === 0) {
        return reply("Refund synchronization pending", 503);
      }

      if (refunded < contribution.amount_refunded) {
        if (!(await markProcessed(payment.order_id, paymentId))) {
          return reply("Webhook state persistence pending", 503);
        }
        return reply("Older payment state ignored");
      }

      const status =
        refunded === contribution.amount_paise
          ? "refunded"
          : refunded > 0
            ? "partially_refunded"
            : "paid";

      const nowIso = nowFn().toISOString();

      const { data: saved, error: updateError } = await db
        .from("contributions")
        .update({
          razorpay_payment_id: paymentId,
          status,
          payment_method: payment.method ?? null,
          amount_refunded: refunded,
          paid_at: contribution.paid_at ?? nowIso,
          updated_at: nowIso,
        })
        .eq("id", contribution.id)
        .eq("razorpay_order_id", payment.order_id)
        .eq("payment_mode", "test")
        .lte("amount_refunded", refunded)
        .or(`razorpay_payment_id.is.null,razorpay_payment_id.eq.${paymentId}`)
        .select("id,status")
        .maybeSingle();

      if (updateError) {
        return reply("Contribution synchronization pending", 503);
      }

      if (!saved) {
        // Re-check latest DB state to handle concurrent updates cleanly without false 503
        const { data: latest, error: recheckErr } = await db
          .from("contributions")
          .select("id,status,amount_refunded,razorpay_payment_id")
          .eq("id", contribution.id)
          .eq("payment_mode", "test")
          .maybeSingle();

        if (!recheckErr && latest) {
          if (latest.razorpay_payment_id && latest.razorpay_payment_id !== paymentId) {
            return reply("Payment already linked", 409);
          }
          if (latest.amount_refunded > refunded) {
            if (!(await markProcessed(payment.order_id, paymentId))) {
              return reply("Contribution synchronization pending", 503);
            }
            return reply("Older payment state ignored");
          }
          if (
            latest.razorpay_payment_id === paymentId &&
            latest.status === status &&
            latest.amount_refunded === refunded
          ) {
            if (!(await markProcessed(payment.order_id, paymentId))) {
              return reply("Contribution synchronization pending", 503);
            }
            return reply("Contribution synchronized");
          }
        }

        return reply("Contribution synchronization pending", 503);
      }

      if (!(await markProcessed(payment.order_id, paymentId))) {
        return reply("Contribution synchronization pending", 503);
      }
      return reply("Contribution synchronized");
    } catch {
      return reply("Webhook processing failed", 500);
    }
  };
}

