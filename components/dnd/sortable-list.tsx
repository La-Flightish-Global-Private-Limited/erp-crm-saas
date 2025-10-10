"use client"

import type React from "react"

/**
 * Sortable List Component
 *
 * A reusable drag-and-drop sortable list component.
 * Supports vertical and horizontal layouts, visual feedback,
 * keyboard accessibility, and touch devices.
 *
 * @developer This uses native HTML5 drag and drop API.
 * For production, consider upgrading to @dnd-kit/core for better
 * accessibility and cross-browser support.
 */

import { useState, useRef, type DragEvent, type KeyboardEvent } from "react"
import { reorderArray, getDragClasses, getDragAriaLabel } from "@/lib/dnd-utils"

interface SortableListProps<T> {
  items: T[]
  onReorder: (items: T[]) => void
  renderItem: (item: T, index: number) => React.ReactNode
  getItemId: (item: T) => string
  direction?: "vertical" | "horizontal"
  className?: string
  itemClassName?: string
  disabled?: boolean
}

export function SortableList<T>({
  items,
  onReorder,
  renderItem,
  getItemId,
  direction = "vertical",
  className = "",
  itemClassName = "",
  disabled = false,
}: SortableListProps<T>) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)
  const draggedItemRef = useRef<T | null>(null)

  const handleDragStart = (e: DragEvent<HTMLDivElement>, index: number) => {
    if (disabled) return

    setDraggedIndex(index)
    draggedItemRef.current = items[index]

    // Set drag data
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", index.toString())

    // Add visual feedback
    if (e.currentTarget) {
      e.currentTarget.style.opacity = "0.5"
    }
  }

  const handleDragEnd = (e: DragEvent<HTMLDivElement>) => {
    if (disabled) return

    // Reset visual feedback
    if (e.currentTarget) {
      e.currentTarget.style.opacity = "1"
    }

    setDraggedIndex(null)
    setOverIndex(null)
    draggedItemRef.current = null
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>, index: number) => {
    if (disabled) return

    e.preventDefault()
    e.dataTransfer.dropEffect = "move"

    if (draggedIndex !== null && draggedIndex !== index) {
      setOverIndex(index)
    }
  }

  const handleDragLeave = () => {
    if (disabled) return
    setOverIndex(null)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>, dropIndex: number) => {
    if (disabled) return

    e.preventDefault()

    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      const reordered = reorderArray(items, draggedIndex, dropIndex)
      onReorder(reordered)
    }

    setDraggedIndex(null)
    setOverIndex(null)
  }

  // Keyboard accessibility
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>, index: number) => {
    if (disabled) return

    if (e.key === "ArrowUp" && direction === "vertical" && index > 0) {
      e.preventDefault()
      const reordered = reorderArray(items, index, index - 1)
      onReorder(reordered)
    } else if (e.key === "ArrowDown" && direction === "vertical" && index < items.length - 1) {
      e.preventDefault()
      const reordered = reorderArray(items, index, index + 1)
      onReorder(reordered)
    } else if (e.key === "ArrowLeft" && direction === "horizontal" && index > 0) {
      e.preventDefault()
      const reordered = reorderArray(items, index, index - 1)
      onReorder(reordered)
    } else if (e.key === "ArrowRight" && direction === "horizontal" && index < items.length - 1) {
      e.preventDefault()
      const reordered = reorderArray(items, index, index + 1)
      onReorder(reordered)
    }
  }

  const containerClasses = direction === "vertical" ? "flex flex-col gap-2" : "flex flex-row gap-2 overflow-x-auto"

  return (
    <div className={`${containerClasses} ${className}`}>
      {items.map((item, index) => {
        const itemId = getItemId(item)
        const isDragging = draggedIndex === index
        const isOver = overIndex === index

        return (
          <div
            key={itemId}
            draggable={!disabled}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnd={handleDragEnd}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            tabIndex={disabled ? -1 : 0}
            role="button"
            aria-label={getDragAriaLabel(itemId, index + 1, items.length)}
            className={`
              ${getDragClasses(isDragging, isOver)}
              ${itemClassName}
              transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
              ${disabled ? "cursor-not-allowed opacity-50" : ""}
            `}
          >
            {renderItem(item, index)}
          </div>
        )
      })}
    </div>
  )
}
