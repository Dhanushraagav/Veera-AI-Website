import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  ContributionAccountData,
  ContributionPresetAmount,
  ContributionSummary,
  CreateContributionResponse,
  PaymentMode,
  ProfileSummary,
  VerifyContributionRequest,
  VerifyContributionResponse,
} from '../types/contribution';

export const PRESET_CONTRIBUTION_AMOUNTS: ReadonlyArray<ContributionPresetAmount> = [
  30, 60, 100, 250, 500,
];
export const DEFAULT_CONTRIBUTION_AMOUNT_INR: ContributionPresetAmount = 100;
export const MIN_CONTRIBUTION_INR = 10;
export const MAX_CONTRIBUTION_INR = 10000;

export const CONTRIBUTION_SUCCESS_MESSAGE =
  'Thank you for supporting Veera AI! Your contribution helps us continue improving the product.';

export const CONTRIBUTION_PENDING_CAPTURE_MESSAGE =
  'Payment authorization received and awaiting capture confirmation. Use Refresh Status in a few moments to confirm.';

export const CONTRIBUTION_DELAYED_MESSAGE =
  'Your payment was submitted, and we are still waiting for confirmation in the database. Use Refresh Status shortly.';

export const PROFILE_COLUMNS = 'id, full_name, created_at';

export const CONTRIBUTION_COLUMNS =
  'id, user_id, amount_paise, currency, razorpay_order_id, razorpay_payment_id, status, payment_method, payment_mode, amount_refunded, paid_at, created_at, updated_at';

export interface AmountValidationResult {
  valid: boolean;
  amountInr: number | null;
  amountPaise: number | null;
  error: string | null;
}

export interface CreateContributionOutcome {
  ok: boolean;
  data?: CreateContributionResponse;
  code?: 'AUTH_REQUIRED' | 'INVALID_AMOUNT' | 'NON_TEST_MODE' | 'MODE_MISMATCH' | 'FUNCTION_ERROR';
  error?: string;
}

export interface VerifyContributionOutcome {
  ok: boolean;
  verified: boolean;
  pending?: boolean;
  status?: string;
  code?: 'AUTH_REQUIRED' | 'INVALID_PAYLOAD' | 'VERIFICATION_FAILED' | 'NETWORK_ERROR';
  error?: string;
}

export interface ContributionDbCheckResult {
  found: boolean;
  paid: boolean;
  pending: boolean;
  failed: boolean;
  status: string | null;
  contribution: ContributionSummary | null;
  error: string | null;
}

export interface RazorpayOrderSuccessPayload {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

export interface RazorpayFailurePayload {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

export interface RazorpayOrderCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill?: {
    email?: string;
    name?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    backdropclose?: boolean;
  };
  handler: (response: RazorpayOrderSuccessPayload) => void;
}

export interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', cb: (resp: RazorpayFailurePayload) => void) => void;
}

export type RazorpayConstructor = new (options: RazorpayOrderCheckoutOptions) => RazorpayInstance;

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function asNonNegativeInt(value: unknown): number {
  const num = asNumber(value);
  if (num === null || num < 0) return 0;
  return Math.round(num);
}

export function paiseToInr(paise: number): number {
  return Math.round((paise / 100) * 100) / 100;
}

export function maskPaymentReference(ref: string | null): string | null {
  if (!ref) return null;
  if (ref.length <= 8) return ref;
  return `${ref.slice(0, 4)}••••${ref.slice(-4)}`;
}

/**
 * Validates a contribution amount in whole rupees (₹10 to ₹10,000) and converts it to integer paise.
 */
export function validateContributionAmount(input: number | string): AmountValidationResult {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) {
      return {
        valid: false,
        amountInr: null,
        amountPaise: null,
        error: 'Enter an amount between ₹10 and ₹10,000.',
      };
    }
    if (!/^\d+$/.test(trimmed)) {
      return {
        valid: false,
        amountInr: null,
        amountPaise: null,
        error: 'Contribution amount must be a whole rupee number between ₹10 and ₹10,000.',
      };
    }
    const parsed = Number(trimmed);
    return validateContributionAmount(parsed);
  }

  if (typeof input !== 'number' || !Number.isFinite(input) || !Number.isInteger(input)) {
    return {
      valid: false,
      amountInr: null,
      amountPaise: null,
      error: 'Contribution amount must be a whole rupee number between ₹10 and ₹10,000.',
    };
  }

  if (input < MIN_CONTRIBUTION_INR || input > MAX_CONTRIBUTION_INR) {
    return {
      valid: false,
      amountInr: null,
      amountPaise: null,
      error: `Choose an amount between ₹${MIN_CONTRIBUTION_INR.toLocaleString('en-IN')} and ₹${MAX_CONTRIBUTION_INR.toLocaleString('en-IN')}.`,
    };
  }

  return {
    valid: true,
    amountInr: input,
    amountPaise: input * 100,
    error: null,
  };
}

export function normalizePaymentMode(value: unknown): PaymentMode {
  return asString(value)?.toLowerCase() === 'live' ? 'live' : 'test';
}

export function normalizeContributionRow(row: Record<string, unknown>): ContributionSummary {
  const amountPaise = asNonNegativeInt(row.amount_paise);
  const amountRefundedPaise = Math.min(amountPaise, asNonNegativeInt(row.amount_refunded));
  const netAmountPaise = Math.max(0, amountPaise - amountRefundedPaise);
  const razorpayOrderId = asString(row.razorpay_order_id);
  const razorpayPaymentId = asString(row.razorpay_payment_id);
  const paidAt = asString(row.paid_at);
  const createdAt = asString(row.created_at);

  return {
    id: asString(row.id) ?? razorpayPaymentId ?? razorpayOrderId ?? 'unknown',
    amountPaise,
    amountInr: paiseToInr(amountPaise),
    currency: (asString(row.currency) ?? 'INR').toUpperCase(),
    razorpayOrderId,
    razorpayPaymentId,
    status: (asString(row.status) ?? 'created').toLowerCase(),
    paymentMethod: asString(row.payment_method),
    paymentMode: normalizePaymentMode(row.payment_mode),
    amountRefundedPaise,
    amountRefundedInr: paiseToInr(amountRefundedPaise),
    netAmountPaise,
    netAmountInr: paiseToInr(netAmountPaise),
    paidAt,
    createdAt,
    updatedAt: asString(row.updated_at),
    displayDate: paidAt ?? createdAt,
    maskedPaymentRef: maskPaymentReference(razorpayPaymentId ?? razorpayOrderId),
  };
}

export function filterContributionsByPaymentMode(
  contributions: ContributionSummary[],
  paymentMode: PaymentMode
): ContributionSummary[] {
  return contributions.filter((item) => item.paymentMode === paymentMode);
}

/**
 * Summarizes total verified contributions net of recorded refunds for the selected payment mode.
 * Excludes pending ('created'), failed ('failed'), and fully refunded ('refunded') entries from successful counts.
 */
export function summarizeContributions(
  contributions: ContributionSummary[],
  paymentMode?: PaymentMode
): {
  totalVerifiedPaise: number;
  totalVerifiedInr: number;
  successfulCount: number;
} {
  const scoped = paymentMode
    ? filterContributionsByPaymentMode(contributions, paymentMode)
    : contributions;
  let totalVerifiedPaise = 0;
  let successfulCount = 0;

  for (const item of scoped) {
    const status = item.status.toLowerCase();
    if (status === 'paid') {
      totalVerifiedPaise += item.netAmountPaise;
      if (item.netAmountPaise > 0) {
        successfulCount += 1;
      }
    } else if (status === 'partially_refunded') {
      totalVerifiedPaise += item.netAmountPaise;
      if (item.netAmountPaise > 0) {
        successfulCount += 1;
      }
    }
  }

  return {
    totalVerifiedPaise,
    totalVerifiedInr: paiseToInr(totalVerifiedPaise),
    successfulCount,
  };
}

let razorpayLoadPromise: Promise<RazorpayConstructor> | null = null;

export function loadRazorpayCheckoutScript(): Promise<RazorpayConstructor> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay Checkout requires a browser environment.'));
  }

  const win = window as unknown as { Razorpay?: RazorpayConstructor };
  if (typeof win.Razorpay === 'function') {
    return Promise.resolve(win.Razorpay);
  }

  if (razorpayLoadPromise) {
    return razorpayLoadPromise;
  }

  razorpayLoadPromise = new Promise<RazorpayConstructor>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => {
        if (typeof win.Razorpay === 'function') resolve(win.Razorpay);
        else reject(new Error('Razorpay SDK failed to initialize.'));
      });
      existing.addEventListener('error', () => {
        razorpayLoadPromise = null;
        reject(new Error('Unable to load Razorpay Checkout script.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      if (typeof win.Razorpay === 'function') {
        resolve(win.Razorpay);
      } else {
        razorpayLoadPromise = null;
        reject(new Error('Razorpay SDK loaded without global Razorpay constructor.'));
      }
    };
    script.onerror = () => {
      razorpayLoadPromise = null;
      reject(new Error('Unable to load Razorpay Checkout script. Check your network connection.'));
    };
    document.head.appendChild(script);
  });

  return razorpayLoadPromise;
}

/**
 * Calls `create-contribution` once with the authenticated user's Bearer JWT and requested `payment_mode`.
 * Requested `payment_mode` is an untrusted client preference; backend authorization and server-side
 * Live Mode controls remain authoritative, and returned credentials are checked against `requestedMode`.
 */
export function getOrCreateGuestSessionToken(): string {
  const storageKey = 'veera_guest_session_token';
  try {
    if (typeof sessionStorage !== 'undefined') {
      const existing = sessionStorage.getItem(storageKey);
      if (existing && /^[a-zA-Z0-9_-]{24,128}$/.test(existing)) {
        return existing;
      }
      const generated =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '')
          : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2).padEnd(20, '0')}`;
      sessionStorage.setItem(storageKey, generated);
      return generated;
    }
  } catch {
    // Ignore restricted storage
  }
  return `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2).padEnd(18, '0')}`;
}

export async function createRazorpayContributionOrder(params: {
  client: Pick<SupabaseClient, 'functions'>;
  amountPaise: number;
  accessToken?: string | null | undefined;
  guestSessionToken?: string | null | undefined;
  paymentMode?: PaymentMode;
  expectedMode?: PaymentMode;
}): Promise<CreateContributionOutcome> {
  const expectedMode: PaymentMode =
    (params.paymentMode ?? params.expectedMode) === 'live' ? 'live' : 'test';
  const accessToken = params.accessToken?.trim();
  const guestSessionToken = params.guestSessionToken?.trim();
  if (!accessToken && !guestSessionToken) {
    return {
      ok: false,
      code: 'AUTH_REQUIRED',
      error: 'Please sign in before making a contribution.',
    };
  }

  if (
    !Number.isInteger(params.amountPaise) ||
    params.amountPaise < MIN_CONTRIBUTION_INR * 100 ||
    params.amountPaise > MAX_CONTRIBUTION_INR * 100
  ) {
    return {
      ok: false,
      code: 'INVALID_AMOUNT',
      error: 'Contribution amount must be between ₹10 and ₹10,000.',
    };
  }

  try {
    const { data, error } = await params.client.functions.invoke<CreateContributionResponse>(
      'create-contribution',
      {
        body: {
          amount_paise: params.amountPaise,
          payment_mode: expectedMode,
          ...(accessToken ? {} : { guest_session_token: guestSessionToken }),
        },
        ...(accessToken
          ? {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          : {}),
      }
    );

    if (error) {
      const msg = error instanceof Error ? error.message : 'Unable to initialize contribution order.';
      const lower = msg.toLowerCase();
      if (lower.includes('401') || lower.includes('jwt') || lower.includes('unauthorized')) {
        return {
          ok: false,
          code: 'AUTH_REQUIRED',
          error: 'Your session expired. Please sign in again to continue.',
        };
      }
      return {
        ok: false,
        code: 'FUNCTION_ERROR',
        error: msg,
      };
    }

    const contributionId = asString(data?.contribution_id);
    const orderId = asString(data?.order_id);
    const keyId = asString(data?.key_id);
    const currency = (asString(data?.currency) ?? 'INR').toUpperCase();
    const amount = asNumber(data?.amount);
    const mode = asString(data?.mode)?.toLowerCase();

    if (!contributionId || !orderId || !keyId || amount === null || amount <= 0) {
      return {
        ok: false,
        code: 'FUNCTION_ERROR',
        error: 'Incomplete order response received from contribution service.',
      };
    }

    const expectedKeyPrefix = ['rzp', expectedMode, ''].join('_');
    if (
      !keyId.startsWith(expectedKeyPrefix) ||
      (mode ? mode !== expectedMode : expectedMode !== 'test')
    ) {
      return {
        ok: false,
        code: expectedMode === 'test' ? 'NON_TEST_MODE' : 'MODE_MISMATCH',
        error:
          expectedMode === 'test'
            ? 'Checkout blocked: contributions are currently restricted strictly to Razorpay Test Mode.'
            : 'Payment mode mismatch: Live Mode is configured, but contribution service returned non-live credentials.',
      };
    }

    return {
      ok: true,
      data: {
        contribution_id: contributionId,
        order_id: orderId,
        amount: Math.round(amount),
        currency,
        key_id: keyId,
        name: asString(data?.name) ?? 'Veera AI',
        description:
          asString(data?.description) ??
          (expectedMode === 'test'
            ? 'Voluntary Contribution (Test Mode)'
            : 'Voluntary Contribution'),
        mode: mode ?? expectedMode,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to initialize contribution checkout.';
    return {
      ok: false,
      code: 'FUNCTION_ERROR',
      error: msg,
    };
  }
}

/**
 * Calls `verify-contribution` on the backend with the authenticated user's Bearer JWT and configured `payment_mode`.
 * Requested `payment_mode` is an untrusted client preference; backend verification remains authoritative.
 */
export async function verifyRazorpayContribution(params: {
  client: Pick<SupabaseClient, 'functions'>;
  payload: VerifyContributionRequest;
  accessToken?: string | null | undefined;
  guestSessionToken?: string | null | undefined;
  paymentMode?: PaymentMode;
}): Promise<VerifyContributionOutcome> {
  const requestedMode: PaymentMode =
    (params.paymentMode ?? params.payload.payment_mode) === 'live' ? 'live' : 'test';
  const accessToken = params.accessToken?.trim();
  const guestSessionToken = params.guestSessionToken?.trim();
  if (!accessToken && !guestSessionToken) {
    return {
      ok: false,
      verified: false,
      code: 'AUTH_REQUIRED',
      error: 'Your authentication session expired. Please sign in and refresh contribution status.',
    };
  }

  const orderId = params.payload.razorpay_order_id?.trim();
  const paymentId = params.payload.razorpay_payment_id?.trim();
  const signature = params.payload.razorpay_signature?.trim();

  if (!orderId || !paymentId || !signature) {
    return {
      ok: false,
      verified: false,
      code: 'INVALID_PAYLOAD',
      error: 'Incomplete Razorpay verification parameters received.',
    };
  }

  try {
    const { data, error } = await params.client.functions.invoke<VerifyContributionResponse>(
      'verify-contribution',
      {
        body: {
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: signature,
          payment_mode: requestedMode,
          ...(accessToken ? {} : { guest_session_token: guestSessionToken }),
        },
        ...(accessToken
          ? {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          : {}),
      }
    );

    if (error) {
      const msg = error instanceof Error ? error.message : 'Unable to verify payment signature.';
      const lower = msg.toLowerCase();
      if (lower.includes('401') || lower.includes('jwt') || lower.includes('unauthorized')) {
        return {
          ok: false,
          verified: false,
          code: 'AUTH_REQUIRED',
          error: 'Your session expired while verifying payment. Please sign in and refresh status.',
        };
      }
      if (lower.includes('fetch') || lower.includes('network') || lower.includes('timeout')) {
        return {
          ok: false,
          verified: false,
          code: 'NETWORK_ERROR',
          error: 'Network interruption during verification. Please refresh your status shortly.',
        };
      }
      return {
        ok: false,
        verified: false,
        code: 'VERIFICATION_FAILED',
        error: msg,
      };
    }

    const respStatus = asString(data?.status)?.toLowerCase() ?? '';
    if (respStatus === 'failed') {
      return {
        ok: false,
        verified: false,
        status: 'failed',
        code: 'VERIFICATION_FAILED',
        error: asString(data?.message) ?? 'Payment verification failed.',
      };
    }

    const isPendingCapture =
      respStatus === 'created' ||
      respStatus === 'authorized' ||
      respStatus === 'pending' ||
      respStatus === 'pending_capture';

    if (isPendingCapture) {
      return {
        ok: true,
        verified: false,
        pending: true,
        status: respStatus,
      };
    }

    const isVerified = data?.verified === true || respStatus === 'paid';
    return {
      ok: true,
      verified: isVerified,
      pending: !isVerified,
      status: respStatus || (isVerified ? 'paid' : 'pending'),
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error during payment verification.';
    return {
      ok: false,
      verified: false,
      code: 'NETWORK_ERROR',
      error: msg,
    };
  }
}

export async function checkContributionDbStatus(params: {
  client: Pick<SupabaseClient, 'from'>;
  userId: string;
  contributionId?: string | null;
  orderId?: string | null;
  paymentMode?: PaymentMode;
}): Promise<ContributionDbCheckResult> {
  if (!params.userId) {
    return {
      found: false,
      paid: false,
      pending: false,
      failed: false,
      status: null,
      contribution: null,
      error: 'Missing authenticated user identifier.',
    };
  }

  const targetMode: PaymentMode | null = params.paymentMode ?? null;

  try {
    let query = params.client
      .from('contributions')
      .select(CONTRIBUTION_COLUMNS)
      .eq('user_id', params.userId);

    if (targetMode) {
      query = query.eq('payment_mode', targetMode);
    }

    if (params.contributionId) {
      query = query.eq('id', params.contributionId);
    } else if (params.orderId) {
      query = query.eq('razorpay_order_id', params.orderId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      return {
        found: false,
        paid: false,
        pending: false,
        failed: false,
        status: null,
        contribution: null,
        error: error.message,
      };
    }

    if (!data || typeof data !== 'object') {
      return {
        found: false,
        paid: false,
        pending: true,
        failed: false,
        status: null,
        contribution: null,
        error: null,
      };
    }

    const normalized = normalizeContributionRow(data as Record<string, unknown>);
    if (targetMode && normalized.paymentMode !== targetMode) {
      return {
        found: false,
        paid: false,
        pending: false,
        failed: false,
        status: null,
        contribution: null,
        error: `Payment mode mismatch on contribution record (${normalized.paymentMode} != ${targetMode}).`,
      };
    }
    const s = normalized.status.toLowerCase();
    return {
      found: true,
      paid: s === 'paid',
      pending: s === 'created' || s === 'pending' || s === 'authorized',
      failed: s === 'failed' || s === 'refunded',
      status: s,
      contribution: normalized,
      error: null,
    };
  } catch (err: unknown) {
    return {
      found: false,
      paid: false,
      pending: false,
      failed: false,
      status: null,
      contribution: null,
      error: err instanceof Error ? err.message : 'Failed to inspect contribution record.',
    };
  }
}

/**
 * Bounded polling that confirms payment strictly via the refreshed `public.contributions` database row.
 */
export async function pollContributionConfirmation(params: {
  checkDb: () => Promise<ContributionDbCheckResult>;
  signal?: AbortSignal;
  maxAttempts?: number;
  intervalMs?: number;
  onAttempt?: (attempt: number, maxAttempts: number) => void;
}): Promise<{
  outcome: 'paid' | 'pending_capture' | 'delayed' | 'failed' | 'aborted' | 'error';
  message: string;
  contribution?: ContributionSummary | null;
}> {
  const maxAttempts = Math.max(1, params.maxAttempts ?? 8);
  const intervalMs = Math.max(0, params.intervalMs ?? 2500);
  let lastPending = false;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (params.signal?.aborted) {
      return { outcome: 'aborted', message: 'Contribution verification cancelled.' };
    }

    params.onAttempt?.(attempt, maxAttempts);
    const res = await params.checkDb();

    if (params.signal?.aborted) {
      return { outcome: 'aborted', message: 'Contribution verification cancelled.' };
    }

    if (res.paid) {
      return {
        outcome: 'paid',
        message: CONTRIBUTION_SUCCESS_MESSAGE,
        contribution: res.contribution,
      };
    }

    if (res.failed) {
      return {
        outcome: 'failed',
        message: 'Contribution payment failed. No funds were captured.',
        contribution: res.contribution,
      };
    }

    if (res.error) {
      return {
        outcome: 'error',
        message: res.error,
      };
    }

    lastPending = res.pending;

    if (attempt < maxAttempts && intervalMs > 0) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, intervalMs);
        params.signal?.addEventListener(
          'abort',
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
      });
    }
  }

  if (lastPending) {
    return {
      outcome: 'pending_capture',
      message: CONTRIBUTION_PENDING_CAPTURE_MESSAGE,
    };
  }

  return {
    outcome: 'delayed',
    message: CONTRIBUTION_DELAYED_MESSAGE,
  };
}

/**
 * Queries RLS-scoped `profiles` and `contributions` strictly for the current authenticated user
 * and the configured `paymentMode` (`'test'` or `'live'`).
 */
export async function fetchAccountContributionData(
  client: Pick<SupabaseClient, 'from'>,
  userId: string,
  paymentMode: PaymentMode = 'test'
): Promise<ContributionAccountData> {
  const errors: string[] = [];
  if (!userId) {
    return {
      profile: null,
      paymentMode,
      contributions: [],
      contributionError: null,
      totalVerifiedPaise: 0,
      totalVerifiedInr: 0,
      successfulCount: 0,
      errors: ['Missing authenticated user identifier.'],
    };
  }

  const [profileRes, contribRes] = await Promise.all([
    client.from('profiles').select(PROFILE_COLUMNS).eq('id', userId).maybeSingle(),
    client
      .from('contributions')
      .select(CONTRIBUTION_COLUMNS)
      .eq('user_id', userId)
      .eq('payment_mode', paymentMode)
      .order('created_at', { ascending: false }),
  ]);

  let profile: ProfileSummary | null = null;
  if (profileRes.error) {
    errors.push(`Profile lookup error: ${profileRes.error.message}`);
  } else if (profileRes.data && typeof profileRes.data === 'object') {
    const p = profileRes.data as Record<string, unknown>;
    profile = {
      id: asString(p.id) ?? userId,
      fullName: asString(p.full_name),
      createdAt: asString(p.created_at),
    };
  }

  const rawContributions: ContributionSummary[] = [];
  let contributionError: string | null = null;

  if (contribRes.error) {
    contributionError = `Contribution lookup error: ${contribRes.error.message}`;
    errors.push(contributionError);
  } else if (Array.isArray(contribRes.data)) {
    for (const row of contribRes.data as Record<string, unknown>[]) {
      rawContributions.push(normalizeContributionRow(row));
    }
  }

  const contributions = filterContributionsByPaymentMode(rawContributions, paymentMode);
  const summary = summarizeContributions(contributions, paymentMode);

  return {
    profile,
    paymentMode,
    contributions,
    contributionError,
    totalVerifiedPaise: summary.totalVerifiedPaise,
    totalVerifiedInr: summary.totalVerifiedInr,
    successfulCount: summary.successfulCount,
    errors,
  };
}
