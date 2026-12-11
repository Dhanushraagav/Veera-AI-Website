import { useCallback, useState, type ReactNode } from 'react'
import { DownloadModalContext, type DownloadTarget } from './downloadModalContextDef'

export function DownloadModalProvider({
  children,
  onNavigateSupport,
}: {
  children: ReactNode
  onNavigateSupport: () => void
}) {
  const [target, setTarget] = useState<DownloadTarget | null>(null)

  const openDownloadModal = useCallback((nextTarget: DownloadTarget) => {
    setTarget(nextTarget)
  }, [])

  const closeDownloadModal = useCallback(() => {
    setTarget(null)
  }, [])

  const triggerDirectDownload = useCallback((downloadTarget: DownloadTarget) => {
    if (typeof document === 'undefined') return
    const link = document.createElement('a')
    link.href = downloadTarget.url
    link.download = downloadTarget.filename
    link.rel = 'noopener noreferrer'
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [])

  return (
    <DownloadModalContext.Provider
      value={{
        isOpen: target !== null,
        target,
        openDownloadModal,
        closeDownloadModal,
        triggerDirectDownload,
        onNavigateSupport,
      }}
    >
      {children}
    </DownloadModalContext.Provider>
  )
}
