/**
 * Drag & Drop Utilities
 *
 * Core utilities for drag and drop functionality across the application.
 * Provides helper functions for array reordering, collision detection,
 * and accessibility features.
 *
 * @developer This is a client-side only utility library.
 * In production, consider using @dnd-kit/core for more robust DnD.
 */

export interface DragItem {
  id: string
  index: number
}

export interface DropResult {
  sourceIndex: number
  destinationIndex: number
}

/**
 * Reorder items in an array
 */
export function reorderArray<T>(list: T[], startIndex: number, endIndex: number): T[] {
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)
  return result
}

/**
 * Move item between arrays
 */
export function moveItemBetweenArrays<T>(
  source: T[],
  destination: T[],
  sourceIndex: number,
  destinationIndex: number,
): { source: T[]; destination: T[] } {
  const sourceClone = Array.from(source)
  const destClone = Array.from(destination)
  const [removed] = sourceClone.splice(sourceIndex, 1)
  destClone.splice(destinationIndex, 0, removed)

  return {
    source: sourceClone,
    destination: destClone,
  }
}

/**
 * Get drag feedback classes for visual states
 */
export function getDragClasses(isDragging: boolean, isOver: boolean): string {
  const classes: string[] = []

  if (isDragging) {
    classes.push("opacity-50", "cursor-grabbing")
  } else {
    classes.push("cursor-grab")
  }

  if (isOver) {
    classes.push("ring-2", "ring-primary", "ring-offset-2")
  }

  return classes.join(" ")
}

/**
 * Generate ARIA labels for drag and drop
 */
export function getDragAriaLabel(itemName: string, position: number, total: number): string {
  return `${itemName}, position ${position} of ${total}. Press space to start dragging.`
}

/**
 * Check if device supports touch
 */
export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false
  return "ontouchstart" in window || navigator.maxTouchPoints > 0
}

/**
 * Debounce function for drag events
 */
export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}
