"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

export type ToastType = "success" | "error" | "warning" | "info"

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  duration?: number
}

interface ToastContextType {
  toasts: Toast[]
  showToast: (toast: Omit<Toast, "id">) => void
  hideToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).substring(7)
    const newToast = { ...toast, id }

    setToasts((prev) => [...prev, newToast])

    // Auto-hide after duration (default 5 seconds)
    const duration = toast.duration || 5000
    setTimeout(() => {
      hideToast(id)
    }, duration)
  }, [])

  const hideToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  return <ToastContext.Provider value={{ toasts, showToast, hideToast }}>{children}</ToastContext.Provider>
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within ToastProvider")
  }
  return context
}

// Standalone showToast function that can be used outside of React components
// This creates a custom event that the ToastContainer will listen to
export function showToast(message: string, type: ToastType = "info", title?: string) {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("show-toast", {
      detail: {
        type,
        title: title || type.charAt(0).toUpperCase() + type.slice(1),
        message,
      },
    })
    window.dispatchEvent(event)
  }
}
