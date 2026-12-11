import { createContext, useContext } from 'react'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastItem {
  id: string
  type: ToastType
  title: string
  message?: string
  durationMs: number
  loading?: boolean
}

export interface ShowToastInput {
  id?: string
  type: ToastType
  title: string
  message?: string
  durationMs?: number
  loading?: boolean
}

export interface ToastContextValue {
  toasts: ToastItem[]
  showToast: (input: ShowToastInput) => string
  dismissToast: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | undefined>(undefined)

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return ctx
}
