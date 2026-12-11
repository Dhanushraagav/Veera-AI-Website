import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Heart,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  User as UserIcon,
} from 'lucide-react';
import { SpotlightCard } from '../components/SpotlightCard';
import { useAuth } from '../context/useAuth';
import { resolvePaymentMode, supabase } from '../lib/supabase';
import { fetchAccountContributionData } from '../services/contributionService';
import type { ContributionAccountData, WebsiteRoute } from '../types/contribution';

interface AccountPageProps {
  onRouteChange: (route: WebsiteRoute, options?: { contributionAmount?: number }) => void;
}

function formatIsoDate(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatInr(amountInr: number): string {
  const hasFraction = Math.round(amountInr * 100) % 100 !== 0;
  return `₹${amountInr.toLocaleString('en-IN', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatContributionStatus(status: string): { label: string; className: string } {
  const s = status.toLowerCase();
  if (s === 'paid') {
    return {
      label: 'Paid',
      className: 'bg-[#22C55E]/15 border-[#22C55E]/35 text-[#4ADE80]',
    };
  }
  if (s === 'partially_refunded') {
    return {
      label: 'Partially Refunded',
      className: 'bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#FBBF24]',
    };
  }
  if (s === 'refunded') {
    return {
      label: 'Refunded',
      className: 'bg-[#1C1C1C] border-[#404040] text-[#D4D4D4]',
    };
  }
  if (s === 'created') {
    return {
      label: 'Pending',
      className: 'bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#FBBF24]',
    };
  }
  if (s === 'failed') {
    return {
      label: 'Failed',
      className: 'bg-[#EF4444]/15 border-[#EF4444]/35 text-[#F87171]',
    };
  }
  return {
    label: status,
    className: 'bg-[#1C1C1C] border-[#333333] text-[#D4D4D4]',
  };
}

export const AccountPage: React.FC<AccountPageProps> = ({ onRouteChange }) => {
  const { user, authLoading, emailVerified, signOut } = useAuth();
  const paymentMode = resolvePaymentMode();

  const [accountData, setAccountData] = useState<ContributionAccountData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const loadAccountData = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    const data = await fetchAccountContributionData(supabase, user.id, paymentMode);
    setAccountData(data);
    setLoading(false);
  }, [paymentMode, user]);

  useEffect(() => {
    if (!supabase || !user) {
      return;
    }
    let cancelled = false;
    void fetchAccountContributionData(supabase, user.id, paymentMode).then((data) => {
      if (cancelled) return;
      setAccountData(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [paymentMode, user]);

  if (authLoading) {
    return (
      <section className="min-h-screen pt-32 pb-20 px-5 sm:px-8 bg-[#0C0C0C]">
        <div className="max-w-4xl mx-auto">
          <SpotlightCard className="p-10 bg-[#141414] flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="w-6 h-6 text-[#E5E5E5] animate-spin" />
            <p className="text-sm text-[#A3A3A3]">Verifying authentication session...</p>
          </SpotlightCard>
        </div>
      </section>
    );
  }

  // Protected account gate
  if (!user) {
    return (
      <section className="min-h-screen pt-32 pb-20 px-5 sm:px-8 bg-[#0C0C0C]">
        <div className="max-w-md mx-auto">
          <SpotlightCard className="p-7 sm:p-8 bg-[#141414] space-y-5 text-center">
            <div className="w-11 h-11 rounded-2xl bg-[#1C1C1C] border border-[#333333] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-[#E5E5E5]" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold text-[#FAFAFA]">Sign In Required</h1>
              <p className="text-xs text-[#A3A3A3] leading-relaxed">
                Your account dashboard is protected. Sign in to view your verified account status and voluntary contribution history.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() => onRouteChange('login')}
                className="flex-1 px-4 py-2.5 rounded-xl silver-btn-primary text-xs cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onRouteChange('signup')}
                className="flex-1 px-4 py-2.5 rounded-xl silver-btn-secondary text-xs cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </SpotlightCard>
        </div>
      </section>
    );
  }

  const contributions = accountData?.contributions ?? [];
  const totalVerifiedInr = accountData?.totalVerifiedInr ?? 0;
  const successfulCount = accountData?.successfulCount ?? 0;
  const metadataFullName =
    typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : null;
  const displayFullName = accountData?.profile?.fullName ?? metadataFullName;

  return (
    <section className="min-h-screen pt-28 pb-24 px-5 sm:px-8 bg-[#0C0C0C]">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onRouteChange('home')}
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A3A3A3] hover:text-[#FAFAFA] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onRouteChange('support')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl silver-btn-primary text-xs cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-[#0C0C0C]" />
              <span>Support Veera AI</span>
            </button>
            <button
              type="button"
              onClick={() => void loadAccountData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl silver-btn-secondary text-xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Status</span>
            </button>
            <button
              type="button"
              onClick={() => {
                void signOut().then(() => onRouteChange('home'));
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#141414] border border-[#333333] text-xs text-[#D4D4D4] hover:text-[#FAFAFA] hover:border-[#525252] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#FAFAFA]">
            Account Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#A3A3A3]">
            Authenticated account details and your voluntary one-time contribution history for Veera AI.
          </p>
        </div>

        {accountData?.errors && accountData.errors.length > 0 && (
          <div className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 space-y-1 text-xs text-[#FAFAFA]">
            {accountData.errors.map((err, i) => (
              <div key={i} className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Authenticated Account Card */}
          <SpotlightCard className="p-6 sm:p-7 bg-[#141414] space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#1C1C1C] border border-[#333333] flex items-center justify-center shrink-0">
                  <UserIcon className="w-4 h-4 text-[#E5E5E5]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#A3A3A3]">
                    Authenticated Account
                  </div>
                  <div className="text-sm font-medium text-[#FAFAFA] break-all">
                    {user.email || '—'}
                  </div>
                  {displayFullName && (
                    <div className="text-xs text-[#A3A3A3] truncate">{displayFullName}</div>
                  )}
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md border text-[10.5px] font-mono shrink-0 ${
                  emailVerified
                    ? 'bg-[#22C55E]/15 border-[#22C55E]/35 text-[#4ADE80]'
                    : 'bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#FBBF24]'
                }`}
              >
                {emailVerified ? 'Email Verified' : 'Email Unverified'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#0C0C0C] border border-[#262626] space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#A3A3A3]">Product Access</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#22C55E]/15 border border-[#22C55E]/35 text-[#4ADE80] text-[11px]">
                  <CheckCircle2 className="w-3 h-3" />
                  Free for Everyone
                </span>
              </div>
              <p className="text-[11px] text-[#737373] leading-relaxed">
                All Veera AI desktop features are free without subscriptions or access restrictions.
              </p>
            </div>
          </SpotlightCard>

          {/* Verified Contributions Summary Card */}
          <SpotlightCard className="p-6 sm:p-7 bg-[#141414] space-y-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1C1C1C] border border-[#333333] flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4 text-[#EF4444]" />
                </div>
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#A3A3A3]">
                    Voluntary Contributions
                  </div>
                  <div className="text-sm font-medium text-[#FAFAFA]">
                    Verified Supporter Summary
                  </div>
                </div>
              </div>
              {paymentMode === 'test' && (
                <span className="px-2 py-0.5 rounded-md border bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#FBBF24] text-[10.5px] font-mono shrink-0">
                  Test Mode
                </span>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-xl bg-[#0C0C0C] border border-[#262626] space-y-1">
                <dt className="text-[#A3A3A3] text-xs">Total Verified (Net)</dt>
                <dd className="text-lg sm:text-xl font-semibold text-[#FAFAFA] font-mono">
                  {formatInr(totalVerifiedInr)}
                </dd>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0C0C0C] border border-[#262626] space-y-1">
                <dt className="text-[#A3A3A3] text-xs">Successful Contributions</dt>
                <dd className="text-lg sm:text-xl font-semibold text-[#FAFAFA] font-mono">
                  {successfulCount}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-[#737373]">
                Excludes pending or failed attempts; net of recorded refunds.
              </span>
              <button
                type="button"
                onClick={() => onRouteChange('support')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl silver-btn-secondary text-xs cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[#EF4444]" />
                <span>Support Veera AI</span>
              </button>
            </div>
          </SpotlightCard>
        </div>

        {/* Contribution History */}
        <SpotlightCard className="p-6 sm:p-7 bg-[#141414] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#262626]">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-[#FAFAFA]">Contribution History</h2>
              {paymentMode === 'test' && (
                <span className="px-2 py-0.5 rounded-md border bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#FBBF24] text-[10px] font-mono">
                  Test Mode Only
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono text-[#737373]">
              {contributions.length} record{contributions.length === 1 ? '' : 's'}
            </span>
          </div>

          {accountData?.contributionError ? (
            <div
              role="alert"
              className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 flex items-start gap-2.5 text-xs text-[#FAFAFA]"
            >
              <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
              <span>{accountData.contributionError}</span>
            </div>
          ) : loading && !accountData ? (
            <div className="py-8 text-center text-xs text-[#A3A3A3]">
              Loading contribution records...
            </div>
          ) : contributions.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-xs sm:text-sm text-[#A3A3A3]">
                You have not made any voluntary contributions yet.
              </p>
              <button
                type="button"
                onClick={() => onRouteChange('support')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl silver-btn-primary text-xs cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[#0C0C0C]" />
                <span>Support Veera AI</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#262626] text-[#737373] uppercase text-[10.5px]">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Mode</th>
                    <th className="py-2.5 pr-4">Method</th>
                    <th className="py-2.5 pr-4">Refund</th>
                    <th className="py-2.5">Payment Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#222222]">
                  {contributions.map((entry) => {
                    const badge = formatContributionStatus(entry.status);
                    return (
                      <tr key={entry.id} className="text-[#D4D4D4]">
                        <td className="py-3 pr-4 text-[#A3A3A3]">
                          {formatIsoDate(entry.displayDate)}
                        </td>
                        <td className="py-3 pr-4 text-[#FAFAFA] font-medium">
                          {formatInr(entry.amountInr)} {entry.currency}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[10px] ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[10px] ${
                              entry.paymentMode === 'test'
                                ? 'bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#FBBF24]'
                                : 'bg-[#22C55E]/15 border-[#22C55E]/35 text-[#4ADE80]'
                            }`}
                          >
                            {entry.paymentMode === 'test' ? 'Test Mode' : 'Live'}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[#A3A3A3] uppercase">
                          {entry.paymentMethod || '—'}
                        </td>
                        <td className="py-3 pr-4 text-[#A3A3A3]">
                          {entry.amountRefundedInr > 0
                            ? `Refunded ${formatInr(entry.amountRefundedInr)}`
                            : '—'}
                        </td>
                        <td className="py-3 text-[#737373]">{entry.maskedPaymentRef || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </SpotlightCard>
      </div>
    </section>
  );
};
