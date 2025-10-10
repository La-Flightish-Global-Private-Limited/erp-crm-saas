"use client"

/**
 * Drag Handle Component
 *
 * A visual drag handle indicator for draggable items.
 * Provides clear affordance that an item can be dragged.
 */

import { GripVertical } from "lucide-react"

interface DragHandleProps {
  className?: string
  disabled?: boolean
}

export function DragHandle({ className = "", disabled = false }: DragHandleProps) {
  return (
    <div
      className={`
        flex items-center justify-center
        text-muted-foreground hover:text-foreground
        transition-colors
        ${disabled ? "opacity-30 cursor-not-allowed" : "cursor-grab active:cursor-grabbing"}
        ${className}
      `}
      aria-label="Drag handle"
    >
      <GripVertical className="h-5 w-5" />
    </div>
  )
}
