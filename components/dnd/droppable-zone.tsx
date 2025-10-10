"use client"

/**
 * Droppable Zone Component
 *
 * A visual drop zone for drag and drop operations.
 * Shows clear visual feedback when items are dragged over it.
 */

import { useState, type DragEvent, type ReactNode } from "react"

interface DroppableZoneProps {
  onDrop: (data: any) => void
  children: ReactNode
  className?: string
  emptyMessage?: string
  disabled?: boolean
}

export function DroppableZone({
  onDrop,
  children,
  className = "",
  emptyMessage = "Drop items here",
  disabled = false,
}: DroppableZoneProps) {
  const [isOver, setIsOver] = useState(false)

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (disabled) return
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setIsOver(true)
  }

  const handleDragLeave = () => {
    if (disabled) return
    setIsOver(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (disabled) return
    e.preventDefault()
    setIsOver(false)

    const data = e.dataTransfer.getData("text/plain")
    onDrop(data)
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        min-h-[100px] rounded-lg border-2 border-dashed
        transition-all duration-200
        ${isOver ? "border-primary bg-primary/5 scale-[1.02]" : "border-border bg-background"}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        ${className}
      `}
    >
      {children || <div className="flex items-center justify-center h-full text-muted-foreground">{emptyMessage}</div>}
    </div>
  )
}
