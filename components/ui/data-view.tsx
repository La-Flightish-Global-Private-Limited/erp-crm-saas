"use client"

import { useState } from "react"
import { Grid, List, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"

export interface SortConfig {
  key: string
  direction: "asc" | "desc"
}

interface DataViewProps {
  view: "list" | "grid"
  onViewChange: (view: "list" | "grid") => void
  sortConfig?: SortConfig
  onSortChange?: (config: SortConfig) => void
  sortOptions?: Array<{ key: string; label: string }>
}

/**
 * Data View Controls Component
 * Provides list/grid toggle and sorting controls
 */
export function DataViewControls({
  view,
  onViewChange,
  sortConfig,
  onSortChange,
  sortOptions = []
}: DataViewProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Sort Controls */}
      {sortOptions.length > 0 && onSortChange && (
        <div className="flex items-center gap-2">
          <select
            value={sortConfig?.key || ""}
            onChange={(e) => onSortChange({ key: e.target.value, direction: sortConfig?.direction || "asc" })}
            className="px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
          >
            <option value="">Sort by...</option>
            {sortOptions.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
          
          {sortConfig?.key && (
            <button
              onClick={() =>
                onSortChange({
                  key: sortConfig.key,
                  direction: sortConfig.direction === "asc" ? "desc" : "asc"
                })
              }
              className="p-2 border-2 border-input rounded-lg bg-background hover:bg-accent transition-all duration-200"
              title={`Sort ${sortConfig.direction === "asc" ? "descending" : "ascending"}`}
            >
              {sortConfig.direction === "asc" ? (
                <ArrowUp className="w-4 h-4" />
              ) : (
                <ArrowDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      )}

      {/* View Toggle */}
      <div className="flex items-center border-2 border-input rounded-lg overflow-hidden">
        <button
          onClick={() => onViewChange("list")}
          className={`p-2 transition-all duration-200 ${
            view === "list"
              ? "bg-primary text-primary-foreground"
              : "bg-background hover:bg-accent"
          }`}
          title="List View"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => onViewChange("grid")}
          className={`p-2 transition-all duration-200 ${
            view === "grid"
              ? "bg-primary text-primary-foreground"
              : "bg-background hover:bg-accent"
          }`}
          title="Grid View"
        >
          <Grid className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

/**
 * Utility function to sort data
 */
export function sortData<T>(data: T[], sortConfig: SortConfig | null): T[] {
  if (!sortConfig) return data

  return [...data].sort((a, b) => {
    const aValue = (a as any)[sortConfig.key]
    const bValue = (b as any)[sortConfig.key]

    if (aValue === bValue) return 0

    const comparison = aValue < bValue ? -1 : 1
    return sortConfig.direction === "asc" ? comparison : -comparison
  })
}

/**
 * Utility function to filter data by date range
 */
export function filterByDateRange<T>(
  data: T[],
  dateField: keyof T,
  fromDate?: string,
  toDate?: string
): T[] {
  if (!fromDate && !toDate) return data

  return data.filter((item) => {
    const itemDate = new Date((item[dateField] as any) || 0)
    
    if (fromDate && itemDate < new Date(fromDate)) return false
    if (toDate && itemDate > new Date(toDate)) return false
    
    return true
  })
}

/**
 * Utility function to apply comprehensive filters
 */
export function applyFilters<T>(
  data: T[],
  filters: Record<string, any>,
  searchFields: (keyof T)[]
): T[] {
  let filtered = [...data]

  // Apply search
  if (filters.search) {
    const searchLower = filters.search.toLowerCase()
    filtered = filtered.filter((item) =>
      searchFields.some((field) => {
        const value = item[field]
        return value && String(value).toLowerCase().includes(searchLower)
      })
    )
  }

  // Apply other filters
  Object.entries(filters).forEach(([key, value]) => {
    if (key === "search" || !value || value === "all" || value === "") return

    // Handle date range filters
    if (key.endsWith("_from") || key.endsWith("_to")) {
      const baseKey = key.replace(/_from|_to$/, "")
      const fromDate = filters[`${baseKey}_from`]
      const toDate = filters[`${baseKey}_to`]
      
      if (fromDate || toDate) {
        filtered = filterByDateRange(filtered, baseKey as keyof T, fromDate, toDate)
      }
    } else {
      // Standard field filter
      filtered = filtered.filter((item) => {
        const itemValue = (item as any)[key]
        if (typeof itemValue === "string") {
          return itemValue.toLowerCase().includes(String(value).toLowerCase())
        }
        return itemValue === value
      })
    }
  })

  return filtered
}
