import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react'
import { useToast, type ToastType } from '../context/toastContextDef'

const TOAST_STYLES: Record<
  ToastType,
  {
    border: string
    iconColor: string
    Icon: typeof CheckCircle2
  }
> = {
  success: {
    border: 'border-emerald-500/35',
    iconColor: 'text-emerald-400',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-red-500/35',
    iconColor: 'text-red-400',
    Icon: AlertCircle,
  },
  warning: {
    border: 'border-amber-500/35',
    iconColor: 'text-amber-400',
    Icon: AlertCircle,
  },
  info: {
    border: 'border-[#333333]',
    iconColor: 'text-[#E5E5E5]',
    Icon: Info,
  },
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast()
  const prefersReducedMotion = useReducedMotion()

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed top-20 right-4 sm:right-6 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type]
          const Icon = style.Icon
          return (
            <motion.div
              key={toast.id}
              role={toast.type === 'error' ? 'alert' : 'status'}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${style.border} bg-[#161616]/95 p-4 text-[#FAFAFA] shadow-2xl backdrop-blur-xl`}
            >
              {toast.loading ? (
                <Loader2 className={`mt-0.5 h-5 w-5 shrink-0 animate-spin ${style.iconColor}`} />
              ) : (
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug text-[#FAFAFA]">{toast.title}</p>
                {toast.message && (
                  <p className="mt-1 text-xs leading-relaxed text-[#A3A3A3]">{toast.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-md p-1 text-[#A3A3A3] transition-colors hover:bg-[#242424] hover:text-[#FAFAFA]"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
