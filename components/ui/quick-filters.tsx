"use client"

import { useState } from "react"
import { Check } from "lucide-react"

export interface QuickFilter {
  key: string
  label: string
  count?: number
  color?: string
}

interface QuickFiltersProps {
  filters: QuickFilter[]
  activeFilters: string[]
  onFilterChange: (filters: string[]) => void
}

export function QuickFilters({ filters, activeFilters, onFilterChange }: QuickFiltersProps) {
  const toggleFilter = (filterKey: string) => {
    const newFilters = activeFilters.includes(filterKey)
      ? activeFilters.filter(f => f !== filterKey)
      : [...activeFilters, filterKey]
    onFilterChange(newFilters)
  }

  const clearAll = () => {
    onFilterChange([])
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm text-muted-foreground">Quick filters:</span>
      
      {filters.map((filter) => {
        const isActive = activeFilters.includes(filter.key)
        
        return (
          <button
            key={filter.key}
            onClick={() => toggleFilter(filter.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all ${
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground"
            }`}
          >
            {isActive && <Check className="w-3 h-3" />}
            <span>{filter.label}</span>
            {filter.count !== undefined && (
              <span className={`px-1.5 py-0.5 text-xs rounded-full ${
                isActive 
                  ? "bg-primary-foreground/20 text-primary-foreground" 
                  : "bg-background text-muted-foreground"
              }`}>
                {filter.count}
              </span>
            )}
          </button>
        )
      })}

      {activeFilters.length > 0 && (
        <button
          onClick={clearAll}
          className="text-xs text-muted-foreground hover:text-foreground underline"
        >
          Clear all
        </button>
      )}
    </div>
  )
}