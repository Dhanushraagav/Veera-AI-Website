-- Local migration for manual review ONLY. Do NOT run remotely without review.
-- Adds dedicated guest transaction ownership to public.contributions without
-- polluting auth.users or exposing guest rows to authenticated RLS queries,
-- plus concurrency-safe IP + token rate limiting for guest checkout.

BEGIN;

ALTER TABLE public.contributions
  ALTER COLUMN user_id DROP NOT NULL;

BEGIN;

ALTER TABLE public.contributions
  ADD COLUMN IF NOT EXISTS checkout_type text NOT NULL DEFAULT 'authenticated'
    CHECK (checkout_type IN ('authenticated', 'guest'));

BEGIN;

ALTER TABLE public.contributions
  ADD COLUMN IF NOT EXISTS guest_token_hash text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'contributions_owner_check'
      AND conrelid = 'public.contributions'::regclass
  ) THEN
    BEGIN;

ALTER TABLE public.contributions
      ADD CONSTRAINT contributions_owner_check CHECK (
        (checkout_type = 'authenticated' AND user_id IS NOT NULL AND guest_token_hash IS NULL)
        OR
        (checkout_type = 'guest' AND user_id IS NULL AND guest_token_hash IS NOT NULL)
      );
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS contributions_guest_mode_idempotency_uidx
  ON public.contributions (guest_token_hash, payment_mode, idempotency_key)
  WHERE guest_token_hash IS NOT NULL AND idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS contributions_guest_pending_lookup_idx
  ON public.contributions (guest_token_hash, payment_mode, status, amount_paise, created_at DESC)
  WHERE guest_token_hash IS NOT NULL;

CREATE INDEX IF NOT EXISTS contributions_guest_rate_limit_idx
  ON public.contributions (guest_token_hash, payment_mode, created_at DESC)
  WHERE guest_token_hash IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.guest_checkout_rate_limits (
  scope_key text NOT NULL,
  window_start timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (scope_key, window_start)
);

ALTER TABLE public.guest_checkout_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.guest_checkout_rate_limits FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.guest_checkout_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION public.check_and_increment_guest_rate_limit(
  p_scope_key text,
  p_window_seconds integer,
  p_max_requests integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_window_start timestamptz;
  v_count integer;
BEGIN
  v_window_start := to_timestamp(
    floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds
  );

  INSERT INTO public.guest_checkout_rate_limits (
    scope_key,
    window_start,
    request_count,
    updated_at
  )
  VALUES (p_scope_key, v_window_start, 1, now())
  ON CONFLICT (scope_key, window_start)
  DO UPDATE SET
    request_count = public.guest_checkout_rate_limits.request_count + 1,
    updated_at = now()
  RETURNING request_count INTO v_count;

  RETURN v_count <= p_max_requests;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_increment_guest_rate_limit(text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_increment_guest_rate_limit(text, integer, integer)
  TO service_role;

COMMIT;
