import { useCallback, useState, type ReactNode } from 'react'
import { DownloadModalContext, type DownloadTarget } from './downloadModalContextDef'

const PENDING_DOWNLOAD_STORAGE_KEY = 'veera_pending_download_intent'
const PENDING_DOWNLOAD_TTL_MS = 30 * 60 * 1000

interface StoredDownloadIntent extends DownloadTarget {
  createdAt: number
}

export function savePendingDownloadIntent(target: DownloadTarget): void {
  try {
    if (typeof sessionStorage === 'undefined') return
    const payload: StoredDownloadIntent = {
      url: target.url,
      filename: target.filename,
      createdAt: Date.now(),
    }
    sessionStorage.setItem(PENDING_DOWNLOAD_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore restricted browser storage
  }
}

export function readPendingDownloadIntent(): DownloadTarget | null {
  try {
    if (typeof sessionStorage === 'undefined') return null
    const raw = sessionStorage.getItem(PENDING_DOWNLOAD_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredDownloadIntent>
    if (
      typeof parsed?.url !== 'string' ||
      !parsed.url.startsWith('/downloads/') ||
      typeof parsed?.filename !== 'string' ||
      !parsed.filename ||
      typeof parsed?.createdAt !== 'number' ||
      Date.now() - parsed.createdAt > PENDING_DOWNLOAD_TTL_MS
    ) {
      sessionStorage.removeItem(PENDING_DOWNLOAD_STORAGE_KEY)
      return null
    }
    return { url: parsed.url, filename: parsed.filename }
  } catch {
    return null
  }
}

export function clearPendingDownloadIntent(): void {
  try {
    if (typeof sessionStorage === 'undefined') return
    sessionStorage.removeItem(PENDING_DOWNLOAD_STORAGE_KEY)
  } catch {
    // Ignore restricted browser storage
  }
}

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
