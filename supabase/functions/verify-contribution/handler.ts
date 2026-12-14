export interface VerifyContributionDbClient {
  auth: {
    getUser: (jwt: string) => Promise<{
      data: { user: { id: string } | null };
      error: { message: string } | null;
    }>;
  };
  from: (table: string) => any;
}

export interface VerifyContributionHandlerDeps {
  getEnv: (name: string) => string | undefined;
  createDbClient: (url: string, serviceKey: string) => VerifyContributionDbClient;
  fetchImpl?: typeof fetch;
  now?: () => Date;
}

const allowedOrigins = new Set([
  "https://veera-ai-website.vercel.app",
  "http://localhost:5173",
]);

const SETTLED_STATUSES = new Set(["paid", "partially_refunded", "refunded"]);
const GUEST_TOKEN_RE = /^[a-zA-Z0-9_-]{24,128}$/;

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verifySignature(
  message: string,
  signature: string,
  secret: string
): Promise<boolean> {
  if (!/^[a-fA-F0-9]{64}$/.test(signature)) {
    return false;
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );

  const bytes = new Uint8Array(
    signature.match(/.{2}/g)!.map((value) => parseInt(value, 16))
  );

  return await crypto.subtle.verify("HMAC", key, bytes, encoder.encode(message));
}

export function createVerifyContributionHandler(deps: VerifyContributionHandlerDeps) {
  const fetchFn = deps.fetchImpl ?? fetch;
  const nowFn = deps.now ?? (() => new Date());

  return async (req: Request): Promise<Response> => {
    const origin = req.headers.get("Origin");

    const corsHeaders = {
      "Access-Control-Allow-Origin":
        origin && allowedOrigins.has(origin)
          ? origin
          : "https://veera-ai-website.vercel.app",
      "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    };

    function json(data: unknown, status = 200): Response {
      return new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    if (origin && !allowedOrigins.has(origin)) {
      return json({ error: "Origin not allowed" }, 403);
    }

    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (req.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    try {
      const url = deps.getEnv("SUPABASE_URL");
      const serviceKey = deps.getEnv("SUPABASE_SERVICE_ROLE_KEY");

      if (!url || !serviceKey) {
        return json({ error: "Configuration error" }, 500);
      }

      const db = deps.createDbClient(url, serviceKey);
      const auth = req.headers.get("Authorization");
      let user: { id: string } | null = null;

      if (auth?.startsWith("Bearer ")) {
        const {
          data: { user: authUser },
          error: authError,
        } = await db.auth.getUser(auth.slice(7));

        if (authError || !authUser) {
          return json({ error: "Invalid session" }, 401);
        }
        user = authUser;
      }

      let body: Record<string, unknown>;
      try {
        body = (await req.json()) as Record<string, unknown>;
      } catch {
        return json({ error: "Invalid request body" }, 400);
      }

      let guestTokenHash: string | null = null;
      if (!user) {
        const rawGuestToken =
          typeof body?.guest_session_token === "string" ? body.guest_session_token.trim() : "";
        if (!GUEST_TOKEN_RE.test(rawGuestToken)) {
          return json({ error: "Login or valid guest session required" }, 401);
        }
        guestTokenHash = await sha256Hex(rawGuestToken);
      }

      const ownerCol = user ? "user_id" : "guest_token_hash";
      const ownerVal = user ? user.id : guestTokenHash!;

      const requestedMode = body?.payment_mode;
      if (requestedMode !== undefined && requestedMode !== "test" && requestedMode !== "live") {
        return json({ error: "Invalid payment mode" }, 400);
      }

      const orderId = body?.razorpay_order_id;
      const paymentId = body?.razorpay_payment_id;
      const signature = body?.razorpay_signature;

      if (
        typeof orderId !== "string" ||
        !/^order_[a-zA-Z0-9]+$/.test(orderId) ||
        typeof paymentId !== "string" ||
        !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
        typeof signature !== "string"
      ) {
        return json({ error: "Invalid payment details" }, 400);
      }

      const { data: contribution, error: lookupError } = await db
        .from("contributions")
        .select("*")
        .eq("razorpay_order_id", orderId)
        .eq(ownerCol, ownerVal)
        .maybeSingle();

      if (lookupError) {
        return json({ error: "Contribution lookup failed" }, 503);
      }

      if (!contribution) {
        return json({ error: "Contribution not found" }, 404);
      }

      const mode = contribution.payment_mode;
      if (mode !== "test" && mode !== "live") {
        return json({ error: "Invalid contribution mode" }, 500);
      }

      if (requestedMode !== undefined && requestedMode !== mode) {
        return json({ error: "Transaction mode mismatch" }, 403);
      }

      const keyId =
        mode === "live"
          ? deps.getEnv("RAZORPAY_LIVE_KEY_ID")
          : deps.getEnv("RAZORPAY_KEY_ID");
      const keySecret =
        mode === "live"
          ? deps.getEnv("RAZORPAY_LIVE_KEY_SECRET")
          : deps.getEnv("RAZORPAY_KEY_SECRET");

      if (!keyId || !keySecret) {
        return json({ error: "Configuration error" }, 500);
      }

      if (mode === "test" && !keyId.startsWith("rzp_test_")) {
        return json({ error: "Test mode required" }, 500);
      }

      if (mode === "live" && !keyId.startsWith("rzp_live_")) {
        return json({ error: "Live mode configuration error" }, 500);
      }

      const validSignature = await verifySignature(
        `${contribution.razorpay_order_id}|${paymentId}`,
        signature,
        keySecret
      );

      if (!validSignature) {
        return json({ error: "Invalid payment signature" }, 400);
      }

      if (
        contribution.razorpay_payment_id &&
        contribution.razorpay_payment_id !== paymentId
      ) {
        return json({ error: "Payment already linked" }, 409);
      }

      // Fast idempotent return after ownership + HMAC verification without extra Razorpay API fetches
      if (SETTLED_STATUSES.has(contribution.status)) {
        return json({
          status: contribution.status,
          verified: true,
          contribution_id: contribution.id,
          amount: contribution.amount_paise,
          currency: contribution.currency,
          message: "Contribution already verified",
        });
      }

      const response = await fetchFn(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
        {
          headers: {
            Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
          },
        }
      );

      if (!response.ok) {
        return json({ error: "Payment verification unavailable" }, 502);
      }

      const payment = (await response.json()) as Record<string, unknown>;

      if (
        payment.id !== paymentId ||
        payment.order_id !== contribution.razorpay_order_id ||
        payment.amount !== contribution.amount_paise ||
        payment.currency !== "INR"
      ) {
        return json({ error: "Payment details mismatch" }, 400);
      }

      if (payment.status === "authorized") {
        return json(
          {
            status: "pending",
            verified: false,
            message: "Awaiting payment capture",
          },
          202
        );
      }

      if (payment.status !== "captured" && payment.status !== "refunded") {
        return json({ error: "Payment not captured" }, 409);
      }

      const refunded = (payment.amount_refunded as number | undefined) ?? 0;
      if (
        typeof refunded !== "number" ||
        !Number.isSafeInteger(refunded) ||
        refunded < 0 ||
        refunded > contribution.amount_paise
      ) {
        return json({ error: "Invalid refund details" }, 502);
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
          payment_method: (payment.method as string | undefined) ?? null,
          amount_refunded: refunded,
          paid_at: contribution.paid_at ?? nowIso,
          updated_at: nowIso,
        })
        .eq("id", contribution.id)
        .eq(ownerCol, ownerVal)
        .eq("payment_mode", mode)
        .in("status", ["created", "failed"])
        .select("id,status,amount_paise,currency")
        .maybeSingle();

      if (updateError) {
        return json(
          { error: "Payment verified. Refresh contribution history for confirmation." },
          503
        );
      }

      // Concurrent webhook won the DB transition between lookup and update: reconcile without false 503
      if (!saved) {
        const { data: current, error: recheckError } = await db
          .from("contributions")
          .select("id,status,amount_paise,currency,razorpay_payment_id")
          .eq("id", contribution.id)
          .eq(ownerCol, ownerVal)
          .eq("payment_mode", mode)
          .maybeSingle();

        if (!recheckError && current && SETTLED_STATUSES.has(current.status)) {
          if (current.razorpay_payment_id && current.razorpay_payment_id !== paymentId) {
            return json({ error: "Payment already linked" }, 409);
          }
          return json({
            status: current.status,
            verified: true,
            contribution_id: current.id,
            amount: current.amount_paise,
            currency: current.currency,
            message: "Contribution verified",
          });
        }

        return json(
          { error: "Payment verified. Refresh contribution history for confirmation." },
          503
        );
      }

      return json({
        status: saved.status,
        verified: true,
        contribution_id: saved.id,
        amount: saved.amount_paise,
        currency: saved.currency,
        message: "Contribution verified",
      });
    } catch {
      return json({ error: "Payment verification failed" }, 500);
    }
  };
}
