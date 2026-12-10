import type { ReactNode } from 'react'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils.js'

export type ToastVariant = 'default' | 'success' | 'warning' | 'danger'

export interface ToastOptions {
  title: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

interface ToastRecord extends ToastOptions {
  id: string
}

interface ToastContextValue {
  toast: (options: ToastOptions) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  default: 'border-border bg-background text-foreground',
  success: 'border-success/30 bg-success text-success-foreground',
  warning: 'border-warning/30 bg-warning text-warning-foreground',
  danger: 'border-danger/30 bg-danger text-danger-foreground',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = Math.random().toString(36).slice(2)
      const duration = options.duration ?? 5000
      setToasts((current) => [...current, { ...options, id }])
      window.setTimeout(() => dismiss(id), duration)
    },
    [dismiss],
  )

  const contextValue = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {createPortal(
        <div
          aria-live="polite"
          aria-atomic="false"
          className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2"
        >
          {toasts.map((item) => (
            <div
              key={item.id}
              role="status"
              className={cn(
                'flex items-start gap-3 rounded-md border p-4 shadow-md transition-opacity duration-(--duration-normal)',
                VARIANT_CLASSES[item.variant ?? 'default'],
              )}
            >
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-sm font-medium">{item.title}</p>
                {item.description ? <p className="text-sm opacity-90">{item.description}</p> : null}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(item.id)}
                className="shrink-0 rounded-sm opacity-70 outline-none transition-opacity duration-(--duration-fast) hover:opacity-100 focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
