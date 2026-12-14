import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { SpotlightCard } from '../components/SpotlightCard';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/toastContextDef';
import type { WebsiteRoute } from '../types/contribution';

interface AuthPageProps {
  mode: 'login' | 'signup' | 'forgot-password' | 'reset-password';
  onRouteChange: (route: WebsiteRoute) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthPage: React.FC<AuthPageProps> = ({ mode, onRouteChange }) => {
  const {
    user,
    isConfigured,
    configError,
    pendingContributionAmount,
    isRecoveryMode,
    signIn,
    signInWithGoogle,
    signUp,
    resetPasswordRequest,
    updatePassword,
    clearRecoveryMode,
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const { showToast } = useToast();
  const contributionNoticeShownRef = useRef(false);

  const effectiveMode = isRecoveryMode ? 'reset-password' : mode;

  useEffect(() => {
    if (
      pendingContributionAmount &&
      !user &&
      (effectiveMode === 'login' || effectiveMode === 'signup')
    ) {
      if (!contributionNoticeShownRef.current) {
        contributionNoticeShownRef.current = true;
        showToast({
          id: 'contribution-auth-required',
          type: 'info',
          title: 'Please sign in to continue your contribution.',
        });
      }
    } else {
      contributionNoticeShownRef.current = false;
    }
  }, [effectiveMode, pendingContributionAmount, showToast, user]);

  const handleModeSwitch = (nextMode: 'login' | 'signup' | 'forgot-password') => {
    clearRecoveryMode();
    onRouteChange(nextMode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConfigured) {
      showToast({
        type: 'error',
        title: 'Authentication unavailable',
        message: configError ?? 'Authentication service is not configured.',
      });
      return;
    }

    if (effectiveMode === 'forgot-password') {
      if (!EMAIL_PATTERN.test(email.trim())) {
        showToast({
          type: 'error',
          title: 'Invalid email address',
          message: 'Please enter a valid email address.',
        });
        return;
      }
      setSubmitting(true);
      const res = await resetPasswordRequest(email);
      setSubmitting(false);
      if (!res.ok) {
        showToast({
          type: 'error',
          title: 'Could not send reset email',
          message: res.error ?? 'Unable to send password reset email.',
        });
        return;
      }
      showToast({
        type: 'success',
        title: 'Password reset link sent',
        message:
          'If an account exists for that email, check your inbox and open the link to set a new password.',
      });
      return;
    }

    if (effectiveMode === 'reset-password') {
      if (password.length < 8) {
        showToast({
          type: 'error',
          title: 'Password too short',
          message: 'New password must be at least 8 characters long.',
        });
        return;
      }
      if (password !== confirmPassword) {
        showToast({
          type: 'error',
          title: 'Passwords do not match',
          message: 'Please make sure both password fields match.',
        });
        return;
      }
      setSubmitting(true);
      const res = await updatePassword(password);
      setSubmitting(false);
      if (!res.ok) {
        showToast({
          type: 'error',
          title: 'Password reset failed',
          message:
            res.error ?? 'Reset link expired or invalid. Request a new password reset link.',
        });
        return;
      }
      showToast({
        type: 'success',
        title: 'Password updated',
        message: 'Your password has been updated. You can now access your account.',
      });
      setPassword('');
      setConfirmPassword('');
      onRouteChange(pendingContributionAmount ? 'support' : 'account');
      return;
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      showToast({
        type: 'error',
        title: 'Invalid email address',
        message: 'Please enter a valid email address.',
      });
      return;
    }
    if (password.length < 8) {
      showToast({
        type: 'error',
        title: 'Password too short',
        message: 'Password must be at least 8 characters long.',
      });
      return;
    }

    if (effectiveMode === 'signup') {
      if (password !== confirmPassword) {
        showToast({
          type: 'error',
          title: 'Passwords do not match',
          message: 'Please make sure both password fields match.',
        });
        return;
      }
      setSubmitting(true);
      const res = await signUp({ email, password, fullName });
      setSubmitting(false);
      if (!res.ok) {
        showToast({
          type: 'error',
          title: 'Sign up failed',
          message: res.error ?? 'Unable to create account.',
        });
        return;
      }
      if (res.needsEmailVerification) {
        showToast({
          type: 'info',
          title: 'Verify your email address',
          message:
            'Account created. Check your inbox and click the verification link before signing in.',
          durationMs: 7000,
        });
        setPassword('');
        setConfirmPassword('');
        return;
      }
      showToast({
        type: 'success',
        title: 'Account created',
        message: 'Welcome to Veera AI.',
      });
      onRouteChange(pendingContributionAmount ? 'support' : 'account');
      return;
    }

    // Login flow
    setSubmitting(true);
    const res = await signIn({ email, password });
    setSubmitting(false);
    if (!res.ok) {
      showToast({
        type: 'error',
        title: 'Sign in failed',
        message: res.error ?? 'Invalid email or password.',
      });
      return;
    }
    showToast({
      type: 'success',
      title: 'Signed in successfully',
    });
    onRouteChange(pendingContributionAmount ? 'support' : 'account');
  };

  if (user && effectiveMode !== 'reset-password') {
    return (
      <section className="min-h-screen pt-32 pb-20 px-4 sm:px-6 md:px-8 lg:px-[5%] bg-[#0C0C0C]">
        <div className="max-w-md mx-auto">
          <SpotlightCard className="p-7 bg-[#141414] space-y-5 text-center">
            <div className="w-11 h-11 rounded-2xl bg-[#1C1C1C] border border-[#333333] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-5 h-5 text-[#E5E5E5]" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold text-[#FAFAFA]">Already Signed In</h1>
              <p className="text-sm text-[#A3A3A3] break-all">{user.email}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {pendingContributionAmount ? (
                <button
                  type="button"
                  onClick={() => onRouteChange('support')}
                  className="flex-1 px-4 py-2.5 rounded-xl silver-btn-primary text-xs cursor-pointer"
                >
                  Continue Contribution (&#8377;{pendingContributionAmount})
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => onRouteChange('account')}
                className="flex-1 px-4 py-2.5 rounded-xl silver-btn-secondary text-xs cursor-pointer"
              >
                Go to Account Dashboard
              </button>
            </div>
          </SpotlightCard>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen pt-28 pb-20 px-4 sm:px-6 md:px-8 lg:px-[5%] bg-[#0C0C0C]">
      <div className="max-w-md mx-auto space-y-6">
        <button
          type="button"
          onClick={() => onRouteChange('home')}
          className="inline-flex items-center gap-2 text-sm text-[#A3A3A3] hover:text-[#FAFAFA] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Veera AI</span>
        </button>

        <SpotlightCard className="p-7 sm:p-8 bg-[#141414]" contentClassName="gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1C1C] border border-[#333333] text-xs font-medium text-[#E5E5E5]">
              <Lock className="w-3 h-3 text-[#A3A3A3]" />
              <span>
                {effectiveMode === 'login'
                  ? 'Account Sign In'
                  : effectiveMode === 'signup'
                  ? 'Create Account'
                  : effectiveMode === 'forgot-password'
                  ? 'Password Recovery'
                  : 'Set New Password'}
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-[#FAFAFA]">
              {effectiveMode === 'login'
                ? 'Sign in to Veera AI'
                : effectiveMode === 'signup'
                ? 'Create your Veera AI account'
                : effectiveMode === 'forgot-password'
                ? 'Reset your password'
                : 'Choose a new password'}
            </h1>
            <p className="text-sm text-[#A3A3A3] leading-relaxed">
              {effectiveMode === 'login'
                ? 'Access your account details and view your voluntary contribution history.'
                : effectiveMode === 'signup'
                ? 'Create an account with email verification to track optional contributions.'
                : effectiveMode === 'forgot-password'
                ? 'We will email you a secure password recovery link.'
                : 'Enter and confirm your new account password.'}
            </p>
          </div>

          {!isConfigured && configError && (
            <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/35 px-4 py-3 text-xs text-[#FAFAFA] flex items-start gap-2.5 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <span>{configError}</span>
            </div>
          )}

          {(effectiveMode === 'login' || effectiveMode === 'signup') && (
            <div className="space-y-4">
              <button
                type="button"
                disabled={submitting || googleSubmitting || !isConfigured}
                onClick={() => {
                  if (!isConfigured) {
                    showToast({
                      type: 'error',
                      title: 'Authentication unavailable',
                      message: configError ?? 'Authentication service is not configured.',
                    });
                    return;
                  }
                  setGoogleSubmitting(true);
                  void signInWithGoogle().then((res) => {
                    if (!res.ok) {
                      setGoogleSubmitting(false);
                      showToast({
                        type: 'error',
                        title: 'Google sign-in failed',
                        message: res.error ?? 'Unable to start Google sign-in.',
                      });
                    }
                  });
                }}
                className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-[#1C1C1C] border border-[#333333] text-sm font-medium text-[#FAFAFA] transition-colors hover:bg-[#242424] hover:border-[#4D4D4D] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {googleSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#E5E5E5]" />
                    <span>Redirecting to Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-[#262626]" />
                <span className="bg-[#141414] px-3 text-xs text-[#737373] whitespace-nowrap">
                  or continue with email
                </span>
                <div className="w-full border-t border-[#262626]" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {effectiveMode === 'signup' && (
              <div className="space-y-2">
                <label htmlFor="auth-fullname" className="block text-xs font-medium text-[#D4D4D4]">
                  Full Name <span className="text-[#737373]">(Optional)</span>
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C0C0C] border border-[#333333] text-sm text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none"
                />
              </div>
            )}

            {effectiveMode !== 'reset-password' && (
              <div className="space-y-2">
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#D4D4D4]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0C0C0C] border border-[#333333] text-sm text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {effectiveMode !== 'forgot-password' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-[#D4D4D4]">
                    {effectiveMode === 'reset-password' ? 'New Password' : 'Password'}
                  </label>
                  {effectiveMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => handleModeSwitch('forgot-password')}
                      className="text-[11px] text-[#A3A3A3] hover:text-[#FAFAFA] cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete={effectiveMode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#0C0C0C] border border-[#333333] text-sm text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {(effectiveMode === 'signup' || effectiveMode === 'reset-password') && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-medium text-[#D4D4D4]"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#0C0C0C] border border-[#333333] text-sm text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl silver-btn-primary text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : effectiveMode === 'login' ? (
                <span>Sign In</span>
              ) : effectiveMode === 'signup' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              ) : effectiveMode === 'forgot-password' ? (
                <span>Send Reset Link</span>
              ) : (
                <span>Update Password</span>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-[#262626] flex items-center justify-between text-xs text-[#A3A3A3]">
            {effectiveMode === 'login' ? (
              <>
                <span>New to Veera AI?</span>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('signup')}
                  className="text-[#FAFAFA] font-medium hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                <span>Already have an account?</span>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('login')}
                  className="text-[#FAFAFA] font-medium hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
};
