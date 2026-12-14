import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Heart,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SpotlightCard } from '../components/SpotlightCard';
import { ContributionThankYouModal } from '../components/ContributionThankYouModal';
import { GuestCheckoutModal } from '../components/GuestCheckoutModal';
import { useAuth } from '../context/useAuth';
import { useDownloadModal, type DownloadTarget } from '../context/downloadModalContextDef';
import {
  clearPendingDownloadIntent,
  readPendingDownloadIntent,
} from '../context/DownloadModalContext';
import { useToast } from '../context/toastContextDef';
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

interface ContributionDialogue {
  key: string;
  emoji: string;
  text: string;
  sparkles: boolean;
}

function getContributionDialogue(amountInr: number | null): ContributionDialogue {
  if (amountInr === null || !Number.isFinite(amountInr) || amountInr < MIN_CONTRIBUTION_INR || amountInr > MAX_CONTRIBUTION_INR) {
    return {
      key: 'neutral',
      emoji: '✨',
      text: 'Choose any amount to support Veera AI.',
      sparkles: false,
    };
  }
  if (amountInr <= 29) {
    return { key: '10-29', emoji: '🥹', text: 'Small amount, big heart!', sparkles: false };
  }
  if (amountInr <= 59) {
    return { key: '30-59', emoji: '❤️', text: 'A little support, a whole lot of love!', sparkles: false };
  }
  if (amountInr <= 99) {
    return { key: '60-99', emoji: '😄', text: 'Developer happiness unlocked!', sparkles: false };
  }
  if (amountInr <= 249) {
    return { key: '100-249', emoji: '🥹', text: 'You just made our day!', sparkles: false };
  }
  if (amountInr <= 499) {
    return { key: '250-499', emoji: '🔥', text: "Okay, you're officially awesome!", sparkles: true };
  }
  if (amountInr <= 999) {
    return { key: '500-999', emoji: '🦸', text: 'Wait... are you our secret superhero?', sparkles: true };
  }
  return { key: '1000-10000', emoji: '👑', text: 'Someone give this legend a crown!', sparkles: true };
}

export const SupportSection: React.FC<SupportSectionProps> = ({
  onRouteChange,
  standalone = false,
}) => {
  const { user, pendingContributionAmount, setPendingContributionAmount, signInWithGoogle } = useAuth();
  const { triggerDirectDownload } = useDownloadModal();
  const { showToast, dismissToast } = useToast();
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

  const lastToastKeyRef = useRef<string>('');
  const thankYouShownRef = useRef<boolean>(false);
  const autoDownloadTriggeredRef = useRef<boolean>(false);
  const [thankYouOpen, setThankYouOpen] = useState<boolean>(false);
  const [guestModalOpen, setGuestModalOpen] = useState<boolean>(false);
  const [confirmedAmountInr, setConfirmedAmountInr] = useState<number | null>(null);
  const [confirmedDownloadTarget, setConfirmedDownloadTarget] = useState<DownloadTarget | null>(null);
  const [hoveredAmount, setHoveredAmount] = useState<number | null>(null);
  const [debouncedCustomAmount, setDebouncedCustomAmount] = useState<number | null>(() =>
    pendingContributionAmount !== null && !initialIsPreset ? pendingContributionAmount : null
  );

  useEffect(() => {
    if (selectedPreset !== 'custom') {
      return;
    }
    const timer = window.setTimeout(() => {
      const check = validateContributionAmount(customAmountInput);
      setDebouncedCustomAmount(check.valid ? check.amountInr : null);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [customAmountInput, selectedPreset]);

  const activeDialogueAmount =
    hoveredAmount !== null
      ? hoveredAmount
      : selectedPreset === 'custom'
      ? debouncedCustomAmount
      : selectedPreset;

  const activeDialogue = useMemo(
    () => getContributionDialogue(activeDialogueAmount),
    [activeDialogueAmount]
  );

  useEffect(() => {
    if (phase === 'idle') {
      lastToastKeyRef.current = '';
      thankYouShownRef.current = false;
      autoDownloadTriggeredRef.current = false;
      return;
    }
    const toastKey = `${phase}:${verificationAttempt}:${statusMessage ?? ''}`;
    if (lastToastKeyRef.current === toastKey) return;
    lastToastKeyRef.current = toastKey;

    const toastId = 'contribution-checkout';
    if (phase === 'creating_order') {
      showToast({
        id: toastId,
        type: 'info',
        loading: true,
        durationMs: 0,
        title: 'Preparing your payment...',
      });
    } else if (phase === 'checkout_open') {
      showToast({
        id: toastId,
        type: 'info',
        loading: true,
        durationMs: 0,
        title: 'Complete your payment in checkout...',
        message:
          paymentMode === 'test'
            ? 'Razorpay Test Mode checkout is open.'
            : 'Razorpay checkout is open.',
      });
    } else if (phase === 'verifying') {
      showToast({
        id: toastId,
        type: 'info',
        loading: true,
        durationMs: 0,
        title: 'Verifying your payment...',
        message:
          verificationAttempt > 0
            ? `Checking confirmation (${verificationAttempt} of 8)...`
            : undefined,
      });
    } else if (phase === 'cancelled') {
      showToast({
        id: toastId,
        type: 'warning',
        loading: false,
        durationMs: 4500,
        title: 'Checkout cancelled. No payment was made.',
      });
    } else if (phase === 'confirmed') {
      dismissToast(toastId);
      if (!thankYouShownRef.current) {
        thankYouShownRef.current = true;
        setConfirmedAmountInr(amountValidation.amountInr ?? DEFAULT_CONTRIBUTION_AMOUNT_INR);
        if (!autoDownloadTriggeredRef.current) {
          const pendingDownload = readPendingDownloadIntent();
          if (pendingDownload) {
            autoDownloadTriggeredRef.current = true;
            clearPendingDownloadIntent();
            setConfirmedDownloadTarget(pendingDownload);
            triggerDirectDownload(pendingDownload);
          } else {
            setConfirmedDownloadTarget(null);
          }
        }
        setThankYouOpen(true);
      }
    } else if (phase === 'pending_capture' || phase === 'delayed') {
      showToast({
        id: toastId,
        type: 'warning',
        loading: false,
        durationMs: 8500,
        title: 'Payment verification in progress',
        message: statusMessage ?? undefined,
      });
    } else if (phase === 'failed') {
      showToast({
        id: toastId,
        type: 'error',
        loading: false,
        durationMs: 8500,
        title: 'Payment failed. Please try again.',
        message:
          statusMessage && statusMessage !== 'Payment failed. Please try again.'
            ? statusMessage
            : undefined,
      });
    }
  }, [amountValidation.amountInr, dismissToast, paymentMode, phase, showToast, statusMessage, triggerDirectDownload, verificationAttempt]);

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
      setGuestModalOpen(true);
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
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] space-y-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#141414] border border-[#333333] text-xs font-medium text-[#E5E5E5]">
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
          className="max-w-[880px] mx-auto"
        >
          <SpotlightCard className="p-6 sm:p-10 bg-[#141414] border-[#2E2E2E]" contentClassName="gap-7">
            {!checkoutEnabled && (
              <div
                role="status"
                className="rounded-2xl border border-[#333333] bg-[#1C1C1C] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#D4D4D4] leading-relaxed"
              >
                <Clock className="w-4 h-4 mt-0.5 text-[#A3A3A3] shrink-0" />
                <span>{CONTRIBUTION_CHECKOUT_DISABLED_MESSAGE}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                    Choose Contribution Amount (INR)
                  </span>
                  <span className="text-xs text-[#737373]">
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
                        onMouseEnter={() => setHoveredAmount(amount)}
                        onMouseLeave={() => setHoveredAmount((prev) => (prev === amount ? null : prev))}
                        aria-pressed={isSelected}
                        className={`px-4 py-3.5 rounded-xl border text-sm font-medium tabular-nums transition-colors cursor-pointer disabled:opacity-50 ${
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
                    className={`px-4 py-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                      selectedPreset === 'custom'
                        ? 'bg-[#E5E5E5] border-[#FAFAFA] text-[#0C0C0C] font-semibold'
                        : 'bg-[#0C0C0C] border-[#333333] text-[#FAFAFA] hover:border-[#525252] hover:bg-[#1C1C1C]'
                    }`}
                  >
                    Custom amount
                  </motion.button>
                </div>

                {/* Playful Animated Contribution Dialogue */}
                <div className="min-h-[68px] flex items-center justify-center rounded-2xl border border-[#262626] bg-[#0F0F0F] px-4 py-3.5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeDialogue.key}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: prefersReducedMotion ? 0.05 : 0.2 }}
                      className="flex items-center justify-center gap-2.5 text-center"
                    >
                      <motion.span
                        aria-hidden="true"
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { y: [0, -3, 0], scale: [1, 1.08, 1] }
                        }
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="text-xl leading-none select-none shrink-0"
                      >
                        {activeDialogue.emoji}
                      </motion.span>
                      <span className="text-sm font-medium text-[#E5E5E5] leading-snug">
                        {activeDialogue.text}
                      </span>
                      {activeDialogue.sparkles && !prefersReducedMotion && (
                        <motion.span
                          aria-hidden="true"
                          animate={{ opacity: [0.6, 1, 0.6], rotate: [0, 10, -10, 0] }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                          className="text-[#D4AF37] shrink-0"
                        >
                          <Sparkles className="w-4 h-4" />
                        </motion.span>
                      )}
                    </motion.div>
                  </AnimatePresence>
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
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#A3A3A3] pointer-events-none">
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
                        className="w-full pl-9 pr-4 py-3 rounded-xl bg-[#0C0C0C] border border-[#333333] text-sm tabular-nums text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none disabled:opacity-50"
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
              <div className="pt-4 space-y-4 border-t border-[#242424]">
                {(phase === 'pending_capture' || phase === 'delayed') && (
                  <button
                    type="button"
                    onClick={() => void manualRefreshStatus()}
                    disabled={isCheckoutBusy}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl silver-btn-secondary text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh Payment Status</span>
                  </button>
                )}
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

                <div className="space-y-2 text-center pt-1">
                  <p className="text-xs font-medium text-[#D4D4D4] leading-relaxed">
                    One-time contribution. No subscription. No automatic renewal.
                  </p>
                  <p className="text-xs text-[#737373] inline-flex items-center justify-center gap-1.5 leading-relaxed">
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

      <ContributionThankYouModal
        isOpen={thankYouOpen}
        amountInr={confirmedAmountInr}
        paymentMode={paymentMode}
        downloadTarget={confirmedDownloadTarget}
        onDownloadAgain={triggerDirectDownload}
        onClose={() => setThankYouOpen(false)}
      />

      <GuestCheckoutModal
        isOpen={guestModalOpen}
        amountInr={amountValidation.valid ? amountValidation.amountInr : DEFAULT_CONTRIBUTION_AMOUNT_INR}
        onClose={() => setGuestModalOpen(false)}
        onContinueAsGuest={() => {
          setGuestModalOpen(false);
          if (amountValidation.valid && amountValidation.amountInr !== null) {
            void startContribution(amountValidation.amountInr, { asGuest: true });
          }
        }}
        onContinueWithGoogle={() => {
          setGuestModalOpen(false);
          void signInWithGoogle().then((res) => {
            if (!res.ok) {
              showToast({
                type: 'error',
                title: 'Google sign-in failed',
                message: res.error ?? 'Unable to start Google sign-in.',
              });
            }
          });
        }}
        onSignInWithEmail={() => {
          setGuestModalOpen(false);
          if (amountValidation.valid && amountValidation.amountInr !== null) {
            onRouteChange('login', { contributionAmount: amountValidation.amountInr });
          } else {
            onRouteChange('login');
          }
        }}
      />
    </section>
  );
};
