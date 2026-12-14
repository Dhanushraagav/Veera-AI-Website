import React, { useCallback, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { SUPABASE_ENV_CONFIG, supabase } from '../lib/supabase';
import { validateContributionAmount } from '../services/contributionService';
import { AuthContext, type AuthActionResult } from './authTypes';

const PENDING_CONTRIBUTION_STORAGE_KEY = 'veera_pending_contribution_inr';

function readStoredPendingContributionAmount(): number | null {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(PENDING_CONTRIBUTION_STORAGE_KEY);
    if (!raw) return null;
    const validation = validateContributionAmount(raw);
    return validation.valid ? validation.amountInr : null;
  } catch {
    return null;
  }
}

function writeStoredPendingContributionAmount(amountInr: number | null): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (amountInr !== null && Number.isInteger(amountInr)) {
      sessionStorage.setItem(PENDING_CONTRIBUTION_STORAGE_KEY, String(amountInr));
    } else {
      sessionStorage.removeItem(PENDING_CONTRIBUTION_STORAGE_KEY);
    }
  } catch {
    // Ignore restricted browser storage
  }
}

function detectRecoveryUrl(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname === '/reset-password' ||
    window.location.hash.includes('type=recovery') ||
    window.location.search.includes('type=recovery')
  );
}

function mapFriendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please verify your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Your email address is not verified yet. Please check your inbox and confirm your email before signing in.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in or resetting your password.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment before trying again.';
  }
  if (lower.includes('jwt expired') || lower.includes('refresh token')) {
    return 'Your authentication session expired. Please sign in again.';
  }
  return message;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(SUPABASE_ENV_CONFIG.isConfigured);
  const [isRecoveryMode, setIsRecoveryMode] = useState<boolean>(() => detectRecoveryUrl());
  const [pendingContributionAmountState, setPendingContributionAmountState] = useState<number | null>(
    () => readStoredPendingContributionAmount()
  );

  const setPendingContributionAmount = useCallback((amountInr: number | null) => {
    setPendingContributionAmountState(amountInr);
    writeStoredPendingContributionAmount(amountInr);
  }, []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;

    const init = async () => {
      try {
        const { data, error } = await supabase!.auth.getSession();
        if (!mounted) return;
        if (error) {
          setSession(null);
          setUser(null);
          setAuthLoading(false);
          return;
        }
        const activeSession = data.session ?? null;
        setSession(activeSession);
        setUser(activeSession?.user ?? null);
        setAuthLoading(false);
      } catch {
        if (!mounted) return;
        setSession(null);
        setUser(null);
        setAuthLoading(false);
      }
    };

    void init();

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(
    async (params: {
      email: string;
      password: string;
      fullName?: string;
    }): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, error: SUPABASE_ENV_CONFIG.configError ?? 'Auth unavailable.' };
      }
      const redirectTo =
        typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined;
      const { data, error } = await supabase.auth.signUp({
        email: params.email.trim(),
        password: params.password,
        options: {
          emailRedirectTo: redirectTo,
          data: params.fullName?.trim() ? { full_name: params.fullName.trim() } : undefined,
        },
      });
      if (error) {
        return { ok: false, error: mapFriendlyAuthError(error.message) };
      }
      const needsEmailVerification = !data.session;
      return { ok: true, needsEmailVerification };
    },
    []
  );

  const signIn = useCallback(
    async (params: { email: string; password: string }): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, error: SUPABASE_ENV_CONFIG.configError ?? 'Auth unavailable.' };
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: params.email.trim(),
        password: params.password,
      });
      if (error) {
        return { ok: false, error: mapFriendlyAuthError(error.message) };
      }
      setSession(data.session ?? null);
      setUser(data.user ?? null);
      return { ok: true };
    },
    []
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) {
      return { ok: false, error: SUPABASE_ENV_CONFIG.configError ?? 'Auth unavailable.' };
    }
    const targetPath = pendingContributionAmountState ? '/support' : '/account';
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}${targetPath}` : undefined;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        scopes: 'openid email profile',
      },
    });
    if (error) {
      return { ok: false, error: mapFriendlyAuthError(error.message) };
    }
    return { ok: true };
  }, [pendingContributionAmountState]);

  const signOut = useCallback(async () => {
    setPendingContributionAmount(null);
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setIsRecoveryMode(false);
  }, [setPendingContributionAmount]);

  const resetPasswordRequest = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { ok: false, error: SUPABASE_ENV_CONFIG.configError ?? 'Auth unavailable.' };
    }
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    if (error) {
      return { ok: false, error: mapFriendlyAuthError(error.message) };
    }
    return { ok: true };
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { ok: false, error: SUPABASE_ENV_CONFIG.configError ?? 'Auth unavailable.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { ok: false, error: mapFriendlyAuthError(error.message) };
    }
    setIsRecoveryMode(false);
    return { ok: true };
  }, []);

  const clearRecoveryMode = useCallback(() => {
    setIsRecoveryMode(false);
  }, []);

  const emailVerified = Boolean(user?.email_confirmed_at || user?.confirmed_at);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        authLoading,
        isConfigured: SUPABASE_ENV_CONFIG.isConfigured,
        configError: SUPABASE_ENV_CONFIG.configError,
        emailVerified,
        isRecoveryMode,
        pendingContributionAmount: pendingContributionAmountState,
        setPendingContributionAmount,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        resetPasswordRequest,
        updatePassword,
        clearRecoveryMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
