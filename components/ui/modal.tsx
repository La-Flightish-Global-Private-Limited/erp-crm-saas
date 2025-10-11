"use client"

import { useRef, type ReactNode } from "react"
import { useModal, useClickOutside } from "@/hooks/use-modal"

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full"
  showCloseButton?: boolean
}

/**
 * Reusable Modal Component
 * Features:
 * - ESC key to close
 * - Click outside to close
 * - Proper focus management
 * - Theme-aware styling
 * - Responsive sizing
 */
export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  // Use custom hooks for modal behavior
  useModal(isOpen, onClose)
  useClickOutside(modalRef, onClose, isOpen)

  if (!isOpen) return null

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    full: "max-w-full mx-4",
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200" role="dialog" aria-modal="true">
      <div
        ref={modalRef}
        className={`w-full ${sizeClasses[size]} max-h-[90vh] overflow-y-auto rounded-lg bg-card border-2 border-border shadow-xl animate-in zoom-in-95 duration-200`}
      >
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between border-b-2 border-border px-6 py-4 sticky top-0 bg-card z-10">
            {title && <h2 className="text-xl font-bold text-foreground">{title}</h2>}
            {showCloseButton && (
              <button
                onClick={onClose}
                className="ml-auto text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-accent"
                aria-label="Close modal"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}
