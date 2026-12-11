import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ShowToastInput, type ToastItem } from './toastContextDef'

const DEFAULT_DURATIONS: Record<ToastItem['type'], number> = {
  success: 4000,
  info: 4000,
  warning: 8000,
  error: 8500,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<string, number>>(new Map())

  const clearTimer = useCallback((id: string) => {
    const existing = timersRef.current.get(id)
    if (existing !== undefined) {
      window.clearTimeout(existing)
      timersRef.current.delete(id)
    }
  }, [])

  const dismissToast = useCallback(
    (id: string) => {
      clearTimer(id)
      setToasts((prev) => prev.filter((item) => item.id !== id))
    },
    [clearTimer],
  )

  const showToast = useCallback(
    (input: ShowToastInput): string => {
      const durationMs = input.durationMs ?? DEFAULT_DURATIONS[input.type]
      const computedId = input.id ?? `${input.type}:${input.title}:${input.message ?? ''}`

      setToasts((prev) => {
        const duplicate = prev.find((item) => item.id === computedId)
        if (duplicate) {
          return prev.map((item) =>
            item.id === computedId
              ? {
                  ...item,
                  type: input.type,
                  title: input.title,
                  message: input.message,
                  durationMs,
                  loading: input.loading,
                }
              : item,
          )
        }
        const next: ToastItem = {
          id: computedId,
          type: input.type,
          title: input.title,
          message: input.message,
          durationMs,
          loading: input.loading,
        }
        return [...prev.slice(-3), next]
      })

      clearTimer(computedId)
      if (durationMs > 0 && typeof window !== 'undefined') {
        const timer = window.setTimeout(() => {
          dismissToast(computedId)
        }, durationMs)
        timersRef.current.set(computedId, timer)
      }

      return computedId
    },
    [clearTimer, dismissToast],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId))
      timers.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
    </ToastContext.Provider>
  )
}
