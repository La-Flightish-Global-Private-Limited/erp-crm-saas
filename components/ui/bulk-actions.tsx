// Bulk actions component for table selections
"use client"

import type React from "react"

interface BulkActionsProps {
  selectedCount: number
  onDelete?: () => void
  onExport?: () => void
  onAssign?: () => void
  customActions?: { label: string; onClick: () => void; icon?: React.ReactNode }[]
}

export function BulkActions({ selectedCount, onDelete, onExport, onAssign, customActions }: BulkActionsProps) {
  if (selectedCount === 0) return null

  return (
    <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-black dark:bg-white text-white dark:text-black px-6 py-4 rounded-lg shadow-2xl flex items-center gap-4 z-50">
      <span className="font-medium">{selectedCount} selected</span>
      <div className="h-6 w-px bg-gray-600 dark:bg-gray-400" />

      {onExport && (
        <button
          onClick={onExport}
          className="px-4 py-2 bg-white dark:bg-black text-black dark:text-white rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          Export
        </button>
      )}

      {onAssign && (
        <button
          onClick={onAssign}
          className="px-4 py-2 bg-white dark:bg-black text-black dark:text-white rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          Assign
        </button>
      )}

      {customActions?.map((action, index) => (
        <button
          key={index}
          onClick={action.onClick}
          className="px-4 py-2 bg-white dark:bg-black text-black dark:text-white rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center gap-2"
        >
          {action.icon}
          {action.label}
        </button>
      ))}

      {onDelete && (
        <button
          onClick={onDelete}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        >
          Delete
        </button>
      )}
    </div>
  )
}
