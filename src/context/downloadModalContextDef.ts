import { createContext, useContext } from 'react'

export interface DownloadTarget {
  url: string
  filename: string
}

export interface DownloadModalContextValue {
  isOpen: boolean
  target: DownloadTarget | null
  openDownloadModal: (target: DownloadTarget) => void
  closeDownloadModal: () => void
  triggerDirectDownload: (target: DownloadTarget) => void
  onNavigateSupport: () => void
}

export const DownloadModalContext = createContext<DownloadModalContextValue | undefined>(undefined)

export function useDownloadModal(): DownloadModalContextValue {
  const ctx = useContext(DownloadModalContext)
  if (!ctx) {
    throw new Error('useDownloadModal must be used within a DownloadModalProvider')
  }
  return ctx
}
