import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Mail, UserCheck, X } from 'lucide-react';

interface GuestCheckoutModalProps {
  isOpen: boolean;
  amountInr: number | null;
  onClose: () => void;
  onContinueAsGuest: () => void;
  onContinueWithGoogle?: () => void;
  onSignInWithEmail: () => void;
}

export function GuestCheckoutModal({
  isOpen,
  amountInr,
  onClose,
  onContinueAsGuest,
  onSignInWithEmail,
}: GuestCheckoutModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const formattedAmount =
    amountInr !== null ? `₹${amountInr.toLocaleString('en-IN')}` : '₹30';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-checkout-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.05 : 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-[#333333] bg-[#141414] p-6 sm:p-8 text-[#FAFAFA] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close checkout options"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#A3A3A3] transition-colors hover:bg-[#1C1C1C] hover:text-[#FAFAFA] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#333333] bg-[#1C1C1C] text-[#E5E5E5]">
              <Heart className="h-5 w-5 text-[#EF4444]" />
            </div>

            <h2
              id="guest-checkout-modal-title"
              className="text-xl font-bold tracking-tight text-[#FAFAFA]"
            >
              Complete your contribution
            </h2>
            <p className="mt-2 text-sm text-[#A3A3A3] leading-relaxed">
              Selected amount:{' '}
              <span className="font-semibold text-[#FAFAFA] tabular-nums">{formattedAmount}</span>.
              Continue as a guest or sign in to save this contribution to your account history.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={onContinueAsGuest}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#E5E5E5] px-5 py-3.5 text-sm font-semibold text-[#0C0C0C] transition-colors hover:bg-[#FAFAFA] cursor-pointer"
              >
                <UserCheck className="h-4 w-4 shrink-0" />
                <span>Continue as Guest</span>
              </button>

              <button
                type="button"
                onClick={onSignInWithEmail}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#333333] bg-[#1C1C1C] px-5 py-3 text-sm font-medium text-[#FAFAFA] transition-colors hover:border-[#4D4D4D] hover:bg-[#242424] cursor-pointer"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>Sign in with Email</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
