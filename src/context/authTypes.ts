import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  needsEmailVerification?: boolean;
}

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  authLoading: boolean;
  isConfigured: boolean;
  configError: string | null;
  emailVerified: boolean;
  isRecoveryMode: boolean;
  pendingContributionAmount: number | null;
  setPendingContributionAmount: (amountInr: number | null) => void;
  signUp: (params: {
    email: string;
    password: string;
    fullName?: string;
  }) => Promise<AuthActionResult>;
  signIn: (params: { email: string; password: string }) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  resetPasswordRequest: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  clearRecoveryMode: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
