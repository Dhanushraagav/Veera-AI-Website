import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PaymentMode } from '../types/contribution';

export interface SupabaseEnvConfig {
  url: string;
  publishableKey: string;
  isConfigured: boolean;
  configError: string | null;
}

function readEnv(key: string): string {
  const metaEnv =
    typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
      : undefined;
  const nodeEnv = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } })
    .process?.env;
  const raw = metaEnv?.[key] ?? nodeEnv?.[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

function isPlaceholderValue(val: string): boolean {
  const lower = val.toLowerCase();
  return (
    !val ||
    lower.includes('your_supabase') ||
    lower.includes('placeholder') ||
    lower === 'changeme'
  );
}

export function resolveSupabaseEnvConfig(): SupabaseEnvConfig {
  const url = readEnv('VITE_SUPABASE_URL');
  const publishableKey =
    readEnv('VITE_SUPABASE_PUBLISHABLE_KEY') || readEnv('VITE_SUPABASE_ANON_KEY');

  if (isPlaceholderValue(url) || !url.startsWith('https://')) {
    return {
      url,
      publishableKey,
      isConfigured: false,
      configError: 'Supabase URL is not configured. Set VITE_SUPABASE_URL.',
    };
  }

  if (isPlaceholderValue(publishableKey)) {
    return {
      url,
      publishableKey,
      isConfigured: false,
      configError:
        'Supabase publishable key is not configured. Set VITE_SUPABASE_PUBLISHABLE_KEY.',
    };
  }

  return {
    url,
    publishableKey,
    isConfigured: true,
    configError: null,
  };
}

/**
 * Public contribution checkout remains disabled by default until end-to-end payment testing is completed
 * and `VITE_ENABLE_CONTRIBUTION_CHECKOUT=true` is explicitly enabled.
 */
export function resolveContributionCheckoutEnabled(): boolean {
  return readEnv('VITE_ENABLE_CONTRIBUTION_CHECKOUT').toLowerCase() === 'true';
}

/**
 * Resolves configured Razorpay mode (`VITE_PAYMENT_MODE`).
 * Defaults safely to `'test'` whenever unset or unrecognized so real payments cannot be enabled accidentally.
 */
export function resolvePaymentMode(): PaymentMode {
  return readEnv('VITE_PAYMENT_MODE').toLowerCase() === 'live' ? 'live' : 'test';
}

const resolved = resolveSupabaseEnvConfig();

export const SUPABASE_ENV_CONFIG: SupabaseEnvConfig = resolved;

export const supabase: SupabaseClient | null = resolved.isConfigured
  ? createClient(resolved.url, resolved.publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'veera-ai-auth',
      },
    })
  : null;
