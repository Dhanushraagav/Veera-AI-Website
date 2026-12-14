import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Download, Heart, X } from 'lucide-react'
import { useDownloadModal } from '../context/downloadModalContextDef'
import { savePendingDownloadIntent } from '../context/DownloadModalContext'
import { resolveContributionCheckoutEnabled } from '../lib/supabase'

export function SupportDownloadModal() {
  const { isOpen, target, closeDownloadModal, triggerDirectDownload, onNavigateSupport } =
    useDownloadModal()
  const prefersReducedMotion = useReducedMotion()
  const checkoutEnabled = resolveContributionCheckoutEnabled()

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDownloadModal()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeDownloadModal])

  const handleSupportClick = () => {
    if (target) {
      savePendingDownloadIntent(target)
    }
    closeDownloadModal()
    onNavigateSupport()
  }

  const handleDownloadLater = () => {
    const activeTarget = target
    closeDownloadModal()
    if (activeTarget) {
      triggerDirectDownload(activeTarget)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && target && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-download-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.05 : 0.18 }}
          onClick={closeDownloadModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-[580px] rounded-2xl border border-[#333333] bg-[#141414] p-6 sm:p-8 text-[#FAFAFA] shadow-2xl"
          >
            <button
              type="button"
              onClick={closeDownloadModal}
              aria-label="Close download modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#A3A3A3] transition-colors hover:bg-[#1C1C1C] hover:text-[#FAFAFA]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#333333] bg-[#1C1C1C] text-[#E5E5E5]">
              <Heart className="h-5 w-5" />
            </div>

            <h2
              id="support-download-title"
              className="text-xl font-bold tracking-tight text-[#FAFAFA]"
            >
              Enjoying Veera AI?
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-[#A3A3A3]">
              Veera AI is free for everyone. If you&apos;d like to support its development and help
              us keep improving, consider making an optional contribution.
            </p>

            {!checkoutEnabled && (
              <p className="mt-3 rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-3 py-2 text-xs text-[#A3A3A3]">
                Online contributions are currently in preview and not yet open for live checkout.
                You can still download Veera AI immediately.
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleSupportClick}
                className="inline-flex sm:flex-1 items-center justify-center gap-2 rounded-xl bg-[#E5E5E5] px-5 py-3.5 text-sm font-semibold text-[#0C0C0C] transition-colors hover:bg-[#FAFAFA] sm:whitespace-nowrap cursor-pointer"
              >
                <Heart className="h-4 w-4 shrink-0" />
                <span>Support Veera AI</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadLater}
                className="inline-flex sm:flex-1 items-center justify-center gap-2 rounded-xl border border-[#333333] bg-[#1C1C1C] px-5 py-3.5 text-sm font-semibold text-[#FAFAFA] transition-colors hover:border-[#4D4D4D] hover:bg-[#242424] sm:whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>Donate Later &amp; Download</span>
              </button>
            </div>

            <p className="mt-4 text-center text-xs text-[#737373]">
              Contributions are completely optional. All features remain free.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
