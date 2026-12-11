import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { SpotlightCard } from '../components/SpotlightCard';
import { useAuth } from '../context/useAuth';
import {
  CONTRIBUTION_CHECKOUT_DISABLED_MESSAGE,
  useContributionCheckout,
} from '../hooks/useContributionCheckout';
import {
  DEFAULT_CONTRIBUTION_AMOUNT_INR,
  MAX_CONTRIBUTION_INR,
  MIN_CONTRIBUTION_INR,
  PRESET_CONTRIBUTION_AMOUNTS,
  validateContributionAmount,
} from '../services/contributionService';
import type { WebsiteRoute } from '../types/contribution';

interface SupportSectionProps {
  onRouteChange: (route: WebsiteRoute, options?: { contributionAmount?: number }) => void;
  standalone?: boolean;
}

export const SupportSection: React.FC<SupportSectionProps> = ({
  onRouteChange,
  standalone = false,
}) => {
  const { user, pendingContributionAmount, setPendingContributionAmount } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const initialIsPreset =
    pendingContributionAmount !== null &&
    (PRESET_CONTRIBUTION_AMOUNTS as readonly number[]).includes(pendingContributionAmount);

  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(() => {
    if (pendingContributionAmount === null) return DEFAULT_CONTRIBUTION_AMOUNT_INR;
    return initialIsPreset ? pendingContributionAmount : 'custom';
  });

  const [customAmountInput, setCustomAmountInput] = useState<string>(() => {
    if (pendingContributionAmount !== null && !initialIsPreset) {
      return String(pendingContributionAmount);
    }
    return '';
  });

  const {
    checkoutEnabled,
    paymentMode,
    phase,
    statusMessage,
    verificationAttempt,
    isCheckoutBusy,
    startContribution,
    manualRefreshStatus,
  } = useContributionCheckout({
    onRequireAuth: (amountInr) => {
      onRouteChange('login', { contributionAmount: amountInr });
    },
  });

  const amountValidation = useMemo(() => {
    if (selectedPreset === 'custom') {
      return validateContributionAmount(customAmountInput);
    }
    return validateContributionAmount(selectedPreset);
  }, [selectedPreset, customAmountInput]);

  const handleSelectPreset = (amount: number) => {
    setSelectedPreset(amount);
    setPendingContributionAmount(amount);
  };

  const handleSelectCustom = () => {
    setSelectedPreset('custom');
  };

  const handleCustomInputChange = (val: string) => {
    // Keep digits cleanly typed without preventing correction
    setSelectedPreset('custom');
    setCustomAmountInput(val);
    const check = validateContributionAmount(val);
    if (check.valid && check.amountInr !== null) {
      setPendingContributionAmount(check.amountInr);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutEnabled) return;
    if (!amountValidation.valid || amountValidation.amountInr === null) return;

    if (!user) {
      setPendingContributionAmount(amountValidation.amountInr);
      onRouteChange('login', { contributionAmount: amountValidation.amountInr });
      return;
    }

    void startContribution(amountValidation.amountInr);
  };

  return (
    <section
      id="support"
      className={`${
        standalone ? 'pt-28 pb-24' : 'py-24 sm:py-32 border-t border-[#1F1F1F]'
      } bg-[#0C0C0C] scroll-mt-20 relative`}
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141414] border border-[#333333] text-[11px] font-mono text-[#E5E5E5]">
            <Heart className="w-3.5 h-3.5 text-[#EF4444]" />
            <span>
              {paymentMode === 'test'
                ? '100% Free • Voluntary Contribution (Test Mode)'
                : '100% Free • Voluntary Contribution'}
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAFAFA] leading-tight">
            Support Veera AI
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
            Veera AI is free for everyone. If you find our product useful, consider supporting its continued development with a voluntary contribution.
          </p>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          <SpotlightCard className="p-7 sm:p-10 bg-[#141414] border-[#2E2E2E] space-y-7">
            {!checkoutEnabled && (
              <div
                role="status"
                className="rounded-2xl border border-[#333333] bg-[#1C1C1C] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#D4D4D4]"
              >
                <Clock className="w-4 h-4 mt-0.5 text-[#A3A3A3] shrink-0" />
                <span>{CONTRIBUTION_CHECKOUT_DISABLED_MESSAGE}</span>
              </div>
            )}

            {/* Status Feedback Banner */}
            {statusMessage && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  phase === 'confirmed'
                    ? 'bg-[#22C55E]/10 border-[#22C55E]/35 text-[#FAFAFA]'
                    : phase === 'pending_capture' || phase === 'delayed'
                    ? 'bg-[#F59E0B]/10 border-[#F59E0B]/35 text-[#FAFAFA]'
                    : phase === 'failed'
                    ? 'bg-[#EF4444]/10 border-[#EF4444]/35 text-[#FAFAFA]'
                    : 'bg-[#1C1C1C] border-[#333333] text-[#FAFAFA]'
                }`}
              >
                <div className="flex items-start gap-3">
                  {phase === 'verifying' || phase === 'creating_order' ? (
                    <Loader2 className="w-4 h-4 mt-0.5 text-[#E5E5E5] animate-spin shrink-0" />
                  ) : phase === 'confirmed' ? (
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#4ADE80] shrink-0" />
                  ) : phase === 'pending_capture' || phase === 'delayed' ? (
                    <Clock className="w-4 h-4 mt-0.5 text-[#FBBF24] shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 mt-0.5 text-[#E5E5E5] shrink-0" />
                  )}
                  <div className="space-y-1 text-xs sm:text-sm">
                    <p className="font-medium text-[#FAFAFA]">{statusMessage}</p>
                    {phase === 'verifying' && verificationAttempt > 0 && (
                      <p className="text-xs font-mono text-[#A3A3A3]">
                        Confirming payment state (attempt {verificationAttempt} of 8)...
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {(phase === 'pending_capture' || phase === 'delayed') && (
                    <button
                      type="button"
                      onClick={() => void manualRefreshStatus()}
                      disabled={isCheckoutBusy}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl silver-btn-secondary text-xs cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Refresh Status</span>
                    </button>
                  )}
                  {phase === 'confirmed' && user && (
                    <button
                      type="button"
                      onClick={() => onRouteChange('account')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl silver-btn-primary text-xs cursor-pointer"
                    >
                      <span>View Contribution History</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#A3A3A3]">
                    Choose Contribution Amount (INR)
                  </span>
                  <span className="text-[11px] font-mono text-[#737373]">
                    {paymentMode === 'test' ? 'Razorpay Test Mode' : 'Razorpay Checkout'} &bull; &#8377;{MIN_CONTRIBUTION_INR}&ndash;&#8377;{MAX_CONTRIBUTION_INR.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Preset Grid + Custom Amount Button */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {PRESET_CONTRIBUTION_AMOUNTS.map((amount) => {
                    const isSelected = selectedPreset === amount;
                    return (
                      <motion.button
                        key={amount}
                        type="button"
                        disabled={isCheckoutBusy}
                        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                        onClick={() => handleSelectPreset(amount)}
                        aria-pressed={isSelected}
                        className={`px-4 py-3.5 rounded-xl border text-sm font-mono font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                          isSelected
                            ? 'bg-[#E5E5E5] border-[#FAFAFA] text-[#0C0C0C] font-semibold'
                            : 'bg-[#0C0C0C] border-[#333333] text-[#FAFAFA] hover:border-[#525252] hover:bg-[#1C1C1C]'
                        }`}
                      >
                        &#8377;{amount}
                      </motion.button>
                    );
                  })}

                  <motion.button
                    type="button"
                    disabled={isCheckoutBusy}
                    whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    onClick={handleSelectCustom}
                    aria-pressed={selectedPreset === 'custom'}
                    className={`px-4 py-3.5 rounded-xl border text-sm font-mono font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                      selectedPreset === 'custom'
                        ? 'bg-[#E5E5E5] border-[#FAFAFA] text-[#0C0C0C] font-semibold'
                        : 'bg-[#0C0C0C] border-[#333333] text-[#FAFAFA] hover:border-[#525252] hover:bg-[#1C1C1C]'
                    }`}
                  >
                    Custom amount
                  </motion.button>
                </div>

                {/* Custom Amount Input */}
                {selectedPreset === 'custom' && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="pt-2 space-y-2"
                  >
                    <label
                      htmlFor="custom-contribution-amount"
                      className="block text-xs font-medium text-[#D4D4D4]"
                    >
                      Enter whole rupees (&#8377;{MIN_CONTRIBUTION_INR} to &#8377;{MAX_CONTRIBUTION_INR.toLocaleString('en-IN')})
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono text-[#A3A3A3] pointer-events-none">
                        &#8377;
                      </span>
                      <input
                        id="custom-contribution-amount"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        disabled={isCheckoutBusy}
                        value={customAmountInput}
                        onChange={(e) => handleCustomInputChange(e.target.value)}
                        aria-invalid={customAmountInput.length > 0 && !amountValidation.valid}
                        className="w-full pl-9 pr-4 py-3 rounded-xl bg-[#0C0C0C] border border-[#333333] text-sm font-mono text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none disabled:opacity-50"
                      />
                    </div>
                    {!amountValidation.valid && amountValidation.error && (
                      <p className="text-xs text-[#F87171]" role="alert">
                        {amountValidation.error}
                      </p>
                    )}
                  </motion.div>
                )}
              </div>

              {/* Action Row */}
              <div className="pt-2 space-y-4 border-t border-[#242424]">
                <button
                  type="submit"
                  disabled={isCheckoutBusy || !checkoutEnabled || !amountValidation.valid}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl silver-btn-primary text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCheckoutBusy ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#0C0C0C]" />
                      <span>
                        {phase === 'creating_order'
                          ? 'Initializing Order...'
                          : phase === 'checkout_open'
                          ? 'Razorpay Checkout Open...'
                          : 'Verifying Contribution...'}
                      </span>
                    </>
                  ) : !checkoutEnabled ? (
                    <>
                      <Lock className="w-4 h-4 text-[#0C0C0C]" />
                      <span>Contribute to Veera AI (Testing Pending)</span>
                    </>
                  ) : !user ? (
                    <>
                      <Lock className="w-4 h-4 text-[#0C0C0C]" />
                      <span>
                        Contribute to Veera AI
                        {amountValidation.valid && amountValidation.amountInr !== null
                          ? ` (₹${amountValidation.amountInr.toLocaleString('en-IN')})`
                          : ''}
                      </span>
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4 text-[#0C0C0C]" />
                      <span>
                        Contribute to Veera AI
                        {amountValidation.valid && amountValidation.amountInr !== null
                          ? ` (₹${amountValidation.amountInr.toLocaleString('en-IN')})`
                          : ''}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#0C0C0C]" />
                    </>
                  )}
                </button>

                <div className="space-y-1.5 text-center">
                  <p className="text-xs font-mono text-[#D4D4D4]">
                    One-time contribution. No subscription. No automatic renewal.
                  </p>
                  <p className="text-[11.5px] text-[#737373] inline-flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#A3A3A3] shrink-0" />
                    <span>
                      Contributions are completely optional and do not unlock exclusive features or additional access. All desktop features remain 100% free.
                    </span>
                  </p>
                </div>
              </div>
            </form>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
};
