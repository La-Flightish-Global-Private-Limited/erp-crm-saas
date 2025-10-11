"use client"

import { useEffect } from "react"

/**
 * Custom hook for modal behavior
 * Provides ESC key handling and body scroll lock
 * 
 * @param isOpen - Whether the modal is open
 * @param onClose - Callback to close the modal
 */
export function useModal(isOpen: boolean, onClose: () => void) {
  // Handle ESC key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscape)
    }

    return () => document.removeEventListener("keydown", handleEscape)
  }, [isOpen, onClose])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }

    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isOpen])
}

/**
 * Custom hook for click outside detection
 * 
 * @param ref - React ref to the element
 * @param handler - Callback when clicked outside
 * @param isActive - Whether the detection is active
 */
export function useClickOutside(
  ref: React.RefObject<HTMLElement>,
  handler: () => void,
  isActive: boolean = true
) {
  useEffect(() => {
    if (!isActive) return

    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        handler()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [ref, handler, isActive])
}
