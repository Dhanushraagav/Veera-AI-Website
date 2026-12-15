export interface CreateContributionDbClient {
  auth: {
    getUser: (jwt: string) => Promise<{
      data: { user: { id: string } | null };
      error: { message: string } | null;
    }>;
  };
  from: (table: string) => any;
}

export interface CreateContributionHandlerDeps {
  getEnv: (name: string) => string | undefined;
  createDbClient: (url: string, serviceKey: string) => CreateContributionDbClient;
  fetchImpl?: typeof fetch;
  randomUuid?: () => string;
  now?: () => Date;
}

const allowedOrigins = new Set([
  "https://veera-ai-website.vercel.app",
  "http://localhost:5173",
]);

const IDEMPOTENCY_KEY_RE = /^[a-zA-Z0-9_-]{8,128}$/;

function isMissingColumnError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return error.code === "42703" || msg.includes("idempotency_key");
}

export function createContributionHandler(deps: CreateContributionHandlerDeps) {
  const fetchFn = deps.fetchImpl ?? fetch;
  const uuidFn = deps.randomUuid ?? (() => crypto.randomUUID());
  const nowFn = deps.now ?? (() => new Date());

  return async (req: Request): Promise<Response> => {
    const origin = req.headers.get("Origin");

    const corsHeaders = {
      "Access-Control-Allow-Origin":
        origin && allowedOrigins.has(origin)
          ? origin
          : "https://veera-ai-website.vercel.app",
      "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type, idempotency-key",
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

      const auth = req.headers.get("Authorization");
      if (!auth?.startsWith("Bearer ")) {
        return json({ error: "Login required" }, 401);
      }

      const db = deps.createDbClient(url, serviceKey);
      const {
        data: { user },
        error: authError,
      } = await db.auth.getUser(auth.slice(7));

      if (authError || !user) {
        return json({ error: "Invalid session" }, 401);
      }

      let body: Record<string, unknown>;
      try {
        body = (await req.json()) as Record<string, unknown>;
      } catch {
        return json({ error: "Invalid request body" }, 400);
      }

      const requestedMode = body?.payment_mode ?? "test";
      if (requestedMode !== "test" && requestedMode !== "live") {
        return json({ error: "Invalid payment mode" }, 400);
      }

      const liveEnabled =
        (deps.getEnv("CONTRIBUTION_LIVE_ENABLED") ?? "").trim().toLowerCase() === "true";

      if (requestedMode === "live" && !liveEnabled) {
        return json({ error: "Only Test Mode contributions are currently enabled" }, 403);
      }

      const keyId =
        requestedMode === "live"
          ? deps.getEnv("RAZORPAY_LIVE_KEY_ID")
          : deps.getEnv("RAZORPAY_KEY_ID");
      const keySecret =
        requestedMode === "live"
          ? deps.getEnv("RAZORPAY_LIVE_KEY_SECRET")
          : deps.getEnv("RAZORPAY_KEY_SECRET");

      if (!keyId || !keySecret) {
        return json({ error: "Configuration error" }, 500);
      }

      if (requestedMode === "test" && !keyId.startsWith("rzp_test_")) {
        return json({ error: "Test mode required" }, 500);
      }

      if (requestedMode === "live" && !keyId.startsWith("rzp_live_")) {
        return json({ error: "Live mode configuration error" }, 500);
      }

      const mode: "test" | "live" = requestedMode;

      const amount = body?.amount_paise;
      if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount < 1000 ||
        amount > 1000000 ||
        amount % 100 !== 0
      ) {
        return json(
          { error: "Contribution must be between â‚¹10 and â‚¹10,000 in whole rupees" },
          400
        );
      }

      const rawIdempotencyKey =
        req.headers.get("Idempotency-Key") ??
        (typeof body?.idempotency_key === "string" ? body.idempotency_key : null);
      const idempotencyKey =
        rawIdempotencyKey && IDEMPOTENCY_KEY_RE.test(rawIdempotencyKey.trim())
          ? rawIdempotencyKey.trim()
          : null;

      if (rawIdempotencyKey !== null && !idempotencyKey) {
        return json({ error: "Invalid idempotency key format" }, 400);
      }

      let supportsIdempotencyColumn = true;

      // 1. Explicit Idempotency-Key lookup & reuse
      if (idempotencyKey) {
        const { data: existingByKey, error: keyErr } = await db
          .from("contributions")
          .select("id, razorpay_order_id, amount_paise, currency, status, payment_mode")
          .eq("user_id", user.id)
          .eq("payment_mode", mode)
          .eq("idempotency_key", idempotencyKey)
          .maybeSingle();

        if (isMissingColumnError(keyErr)) {
          supportsIdempotencyColumn = false;
        } else if (keyErr) {
          return json({ error: "Unable to initialize contribution" }, 503);
        } else if (existingByKey) {
          if (existingByKey.amount_paise !== amount) {
            return json(
              { error: "Idempotency key already used for a different amount" },
              409
            );
          }
          if (
            existingByKey.status === "paid" ||
            existingByKey.status === "partially_refunded" ||
            existingByKey.status === "refunded"
          ) {
            return json(
              { error: "Contribution already completed for this request" },
              409
            );
          }
          if (
            existingByKey.status === "created" &&
            typeof existingByKey.razorpay_order_id === "string" &&
            existingByKey.razorpay_order_id.startsWith("order_")
          ) {
            return json({
              contribution_id: existingByKey.id,
              order_id: existingByKey.razorpay_order_id,
              amount: existingByKey.amount_paise,
              currency: existingByKey.currency,
              key_id: keyId,
              name: "Veera AI",
              description: "Voluntary contribution",
              mode,
              reused: true,
            });
          }
        }
      }

      // 2. Deduplicate rapid duplicate submissions within a short window (120s) when no new order is needed
      const recentCutoffIso = new Date(nowFn().getTime() - 120_000).toISOString();
      const { data: recentPending } = await db
        .from("contributions")
        .select("id, razorpay_order_id, amount_paise, currency, status, created_at")
        .eq("user_id", user.id)
        .eq("payment_mode", mode)
        .eq("status", "created")
        .eq("amount_paise", amount)
        .gte("created_at", recentCutoffIso)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (
        !idempotencyKey &&
        recentPending &&
        typeof recentPending.razorpay_order_id === "string" &&
        recentPending.razorpay_order_id.startsWith("order_")
      ) {
        return json({
          contribution_id: recentPending.id,
          order_id: recentPending.razorpay_order_id,
          amount: recentPending.amount_paise,
          currency: recentPending.currency,
          key_id: keyId,
          name: "Veera AI",
          description: "Voluntary contribution",
          mode,
          reused: true,
        });
      }

      const contributionId = uuidFn();
      const insertPayload: Record<string, unknown> = {
        id: contributionId,
        user_id: user.id,
        amount_paise: amount,
        currency: "INR",
        payment_mode: mode,
        status: "created",
      };
      if (idempotencyKey && supportsIdempotencyColumn) {
        insertPayload.idempotency_key = idempotencyKey;
      }

      let { error: insertError } = await db.from("contributions").insert(insertPayload);

      if (insertError && supportsIdempotencyColumn && isMissingColumnError(insertError)) {
        delete insertPayload.idempotency_key;
        const retryInsert = await db.from("contributions").insert(insertPayload);
        insertError = retryInsert.error;
      }

      if (insertError) {
        // Concurrent request with same idempotency_key won the unique index race
        if (insertError.code === "23505" && idempotencyKey) {
          const { data: raced } = await db
            .from("contributions")
            .select("id, razorpay_order_id, amount_paise, currency, status")
            .eq("user_id", user.id)
            .eq("payment_mode", mode)
            .eq("idempotency_key", idempotencyKey)
            .maybeSingle();
          if (
            raced &&
            raced.status === "created" &&
            typeof raced.razorpay_order_id === "string" &&
            raced.razorpay_order_id.startsWith("order_")
          ) {
            return json({
              contribution_id: raced.id,
              order_id: raced.razorpay_order_id,
              amount: raced.amount_paise,
              currency: raced.currency,
              key_id: keyId,
              name: "Veera AI",
              description: "Voluntary contribution",
              mode,
              reused: true,
            });
          }
        }
        return json({ error: "Unable to initialize contribution" }, 503);
      }

      async function markUnorderedDraftFailed(): Promise<void> {
        await db
          .from("contributions")
          .update({
            status: "failed",
            updated_at: nowFn().toISOString(),
          })
          .eq("id", contributionId)
          .eq("user_id", user.id)
          .eq("payment_mode", mode)
          .eq("status", "created")
          .is("razorpay_order_id", null);
      }

      let response: Response;
      try {
        response = await fetchFn("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount,
            currency: "INR",
            receipt: contributionId,
            notes: {
              contribution_id: contributionId,
              purpose: "Veera AI voluntary contribution",
            },
          }),
        });
      } catch {
        await markUnorderedDraftFailed();
        return json(
          { error: "Unable to create payment order. Verification required before retrying." },
          502
        );
      }

      if (!response.ok) {
        await markUnorderedDraftFailed();
        return json(
          { error: "Unable to create payment order. Verification required before retrying." },
          502
        );
      }

      const order = (await response.json()) as Record<string, unknown>;

      if (
        typeof order.id !== "string" ||
        !order.id.startsWith("order_") ||
        order.amount !== amount ||
        order.currency !== "INR" ||
        order.receipt !== contributionId
      ) {
        await markUnorderedDraftFailed();
        return json({ error: "Order verification failed" }, 502);
      }

      const { data: saved, error: updateError } = await db
        .from("contributions")
        .update({
          razorpay_order_id: order.id,
          updated_at: nowFn().toISOString(),
        })
        .eq("id", contributionId)
        .eq("user_id", user.id)
        .eq("payment_mode", mode)
        .select("id")
        .single();

      if (updateError || !saved) {
        return json({ error: "Order created. Database reconciliation required." }, 503);
      }

      return json({
        contribution_id: contributionId,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: keyId,
        name: "Veera AI",
        description: "Voluntary contribution",
        mode,
      });
    } catch {
      return json({ error: "Unable to create contribution. Verify before retrying." }, 500);
    }
  };
}
