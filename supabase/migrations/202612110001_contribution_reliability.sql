-- Local migration for manual review ONLY. Do NOT run remotely without review.
-- Adds server-side order idempotency support on public.contributions and
-- webhook event deduplication via public.contribution_webhook_events.

ALTER TABLE public.contributions
  ADD COLUMN IF NOT EXISTS idempotency_key text;

CREATE UNIQUE INDEX IF NOT EXISTS contributions_user_mode_idempotency_uidx
  ON public.contributions (user_id, payment_mode, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS contributions_pending_lookup_idx
  ON public.contributions (user_id, payment_mode, status, amount_paise, created_at DESC);

CREATE TABLE IF NOT EXISTS public.contribution_webhook_events (
  event_id text NOT NULL,
  event_type text NOT NULL,
  payment_mode text NOT NULL DEFAULT 'test' CHECK (payment_mode IN ('test', 'live')),
  razorpay_order_id text,
  razorpay_payment_id text,
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'processed')),
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  PRIMARY KEY (payment_mode, event_id)
);

CREATE INDEX IF NOT EXISTS contribution_webhook_events_status_received_idx
  ON public.contribution_webhook_events (status, received_at);

ALTER TABLE public.contribution_webhook_events ENABLE ROW LEVEL SECURITY;

-- Restrict public/anon/authenticated roles while explicitly granting Edge Function service_role permissions.
REVOKE ALL ON TABLE public.contribution_webhook_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.contribution_webhook_events TO service_role;
