import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Download, X } from 'lucide-react';
import type { DownloadTarget } from '../context/downloadModalContextDef';
import type { PaymentMode } from '../types/contribution';

interface ContributionThankYouModalProps {
  isOpen: boolean;
  amountInr: number | null;
  paymentMode: PaymentMode;
  downloadTarget?: DownloadTarget | null;
  onDownloadAgain?: (target: DownloadTarget) => void;
  onClose: () => void;
}

const CONFETTI_PIECES = [
  { x: -92, y: -38, rotate: -28, delay: 0.05, color: '#D4AF37' },
  { x: -76, y: 18, rotate: 24, delay: 0.1, color: '#E5E5E5' },
  { x: -58, y: -56, rotate: 42, delay: 0.08, color: '#D4AF37' },
  { x: 58, y: -54, rotate: -36, delay: 0.07, color: '#D4AF37' },
  { x: 82, y: -22, rotate: 30, delay: 0.12, color: '#E5E5E5' },
  { x: 90, y: 24, rotate: -22, delay: 0.14, color: '#D4AF37' },
  { x: -34, y: -68, rotate: 18, delay: 0.11, color: '#E5E5E5' },
  { x: 34, y: -66, rotate: -18, delay: 0.09, color: '#D4AF37' },
];

export function ContributionThankYouModal({
  isOpen,
  amountInr,
  paymentMode,
  downloadTarget,
  onDownloadAgain,
  onClose,
}: ContributionThankYouModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const continueButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      continueButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  const formattedAmount =
    amountInr !== null
      ? `₹${amountInr.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : '₹0.00';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="thank-you-modal-title"
          aria-describedby="thank-you-modal-desc"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.05 : 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.9, y: 18 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 12 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.05 }
                : { type: 'spring', stiffness: 320, damping: 26 }
            }
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-[#333333] bg-[#141414] p-6 sm:p-8 text-center text-[#FAFAFA] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close thank you modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#A3A3A3] transition-colors hover:bg-[#1C1C1C] hover:text-[#FAFAFA] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Celebration Visual */}
            <div className="relative mx-auto mt-2 mb-5 flex h-24 w-40 items-center justify-center">
              {!prefersReducedMotion &&
                CONFETTI_PIECES.map((piece, idx) => (
                  <motion.span
                    key={idx}
                    aria-hidden="true"
                    initial={{ opacity: 0, x: 0, y: 6, scale: 0.4, rotate: 0 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      x: piece.x,
                      y: piece.y,
                      scale: [0.5, 1, 0.9],
                      rotate: piece.rotate,
                    }}
                    transition={{
                      duration: 1.35,
                      delay: piece.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ backgroundColor: piece.color }}
                    className="pointer-events-none absolute h-2.5 w-1.5 rounded-full"
                  />
                ))}

              {!prefersReducedMotion && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 8, scale: 0.7 }}
                    animate={{
                      opacity: [0.65, 1, 0.65],
                      y: [-2, -9, -2],
                      scale: [0.95, 1.08, 0.95],
                    }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute left-4 top-4 text-lg select-none"
                  >
                    ❤️
                  </motion.span>
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 6, scale: 0.7 }}
                    animate={{
                      opacity: [0.7, 1, 0.7],
                      y: [0, -8, 0],
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      duration: 2.5,
                      delay: 0.3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute right-3 bottom-3 text-2xl select-none"
                  >
                    ❤️
                  </motion.span>
                </>
              )}

              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -5, 0], scale: [1, 1.04, 1] }
                }
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#1F1F1F] ring-1 ring-[#333333] shadow-lg"
              >
                <span className="text-5xl leading-none select-none" role="img" aria-label="touched face">
                  🥹
                </span>
              </motion.div>
            </div>

            <div className="space-y-2">
              <h2
                id="thank-you-modal-title"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#FAFAFA] leading-tight"
              >
                Thank you from the heart!
              </h2>
              <p className="text-sm text-[#A3A3A3] leading-relaxed">
                Your support means more than you know.
              </p>
            </div>

            {/* Verified Contribution Amount Card */}
            <div className="mt-6 rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 space-y-2.5">
              <div className="flex items-center justify-center gap-2">
                <span className="text-xs font-medium text-[#A3A3A3]">Your contribution</span>
                {paymentMode === 'test' && (
                  <span className="px-2 py-0.5 rounded-full border text-[10.5px] font-medium bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#FBBF24]">
                    Test Mode
                  </span>
                )}
              </div>

              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-[#4ADE80] tabular-nums">
                {formattedAmount}
              </div>

              <div className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#4ADE80]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Payment successful</span>
              </div>
            </div>

            <p
              id="thank-you-modal-desc"
              className="mt-5 text-sm text-[#A3A3A3] leading-relaxed"
            >
              You&apos;re helping us keep Veera AI free for everyone. Every little contribution
              makes a difference.
            </p>

            {downloadTarget && (
              <div className="mt-4 rounded-xl border border-[#2A2A2A] bg-[#181818] px-4 py-3 space-y-2">
                <p className="text-xs font-semibold text-[#FAFAFA]">
                  Thank you for supporting Veera AI! ❤️
                </p>
                <p className="text-xs text-[#A3A3A3]">
                  Your download is starting automatically.
                </p>
                {onDownloadAgain && (
                  <button
                    type="button"
                    onClick={() => onDownloadAgain(downloadTarget)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#333333] bg-[#1C1C1C] px-3 py-1.5 text-xs font-medium text-[#E5E5E5] transition-colors hover:border-[#4D4D4D] hover:bg-[#242424] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Again</span>
                  </button>
                )}
              </div>
            )}

            <p className="mt-4 text-sm font-semibold text-[#FAFAFA]">
              With gratitude, Team Veera AI ❤️
            </p>

            <button
              ref={continueButtonRef}
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-xl bg-[#E5E5E5] px-5 py-3.5 text-sm font-semibold text-[#0C0C0C] transition-colors hover:bg-[#FAFAFA] cursor-pointer"
            >
              Continue
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
