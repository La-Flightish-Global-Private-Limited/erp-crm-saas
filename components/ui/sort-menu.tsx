"use client"

import { useState } from "react"
import { ArrowUpDown, ArrowUp, ArrowDown, X } from "lucide-react"

export interface SortOption {
  key: string
  label: string
  type?: "text" | "number" | "date"
}

export interface SortRule {
  field: string
  direction: "asc" | "desc"
}

interface SortMenuProps {
  options: SortOption[]
  onSort: (rules: SortRule[]) => void
  onClear: () => void
}

export function SortMenu({ options, onSort, onClear }: SortMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [sortRules, setSortRules] = useState<SortRule[]>([])

  const addSort = (field: string) => {
    const existing = sortRules.find(rule => rule.field === field)
    if (existing) {
      // Toggle direction
      const newRules = sortRules.map(rule =>
        rule.field === field
          ? { ...rule, direction: rule.direction === "asc" ? "desc" : "asc" }
          : rule
      )
      setSortRules(newRules)
      onSort(newRules)
    } else {
      // Add new sort
      const newRules = [...sortRules, { field, direction: "asc" as const }]
      setSortRules(newRules)
      onSort(newRules)
    }
  }

  const removeSort = (field: string) => {
    const newRules = sortRules.filter(rule => rule.field !== field)
    setSortRules(newRules)
    onSort(newRules)
  }

  const clearAll = () => {
    setSortRules([])
    onClear()
    setIsOpen(false)
  }

  const getSortIcon = (field: string) => {
    const rule = sortRules.find(r => r.field === field)
    if (!rule) return <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
    return rule.direction === "asc" 
      ? <ArrowUp className="w-4 h-4 text-primary" />
      : <ArrowDown className="w-4 h-4 text-primary" />
  }

  const getSortOrder = (field: string) => {
    const index = sortRules.findIndex(r => r.field === field)
    return index >= 0 ? index + 1 : null
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 border border-input rounded-lg bg-background hover:bg-accent transition-colors"
      >
        <ArrowUpDown className="w-4 h-4" />
        Sort
        {sortRules.length > 0 && (
          <span className="px-2 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
            {sortRules.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full mt-2 right-0 w-72 bg-card border border-border rounded-lg shadow-lg z-50 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Sort Options</h3>
              <div className="flex items-center gap-2">
                {sortRules.length > 0 && (
                  <button
                    onClick={clearAll}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Clear all
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              {options.map((option) => {
                const sortOrder = getSortOrder(option.key)
                const isActive = sortOrder !== null

                return (
                  <div
                    key={option.key}
                    className={`flex items-center justify-between p-2 rounded-lg hover:bg-accent cursor-pointer ${
                      isActive ? "bg-accent/50" : ""
                    }`}
                    onClick={() => addSort(option.key)}
                  >
                    <div className="flex items-center gap-2">
                      {getSortIcon(option.key)}
                      <span className="text-sm text-foreground">{option.label}</span>
                      {sortOrder && (
                        <span className="px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded">
                          {sortOrder}
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          removeSort(option.key)
                        }}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {sortRules.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="text-xs text-muted-foreground mb-2">Active Sorts:</div>
                <div className="space-y-1">
                  {sortRules.map((rule, index) => {
                    const option = options.find(opt => opt.key === rule.field)
                    return (
                      <div key={rule.field} className="flex items-center justify-between text-xs">
                        <span>
                          {index + 1}. {option?.label} ({rule.direction === "asc" ? "A→Z" : "Z→A"})
                        </span>
                        <button
                          onClick={() => removeSort(rule.field)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}