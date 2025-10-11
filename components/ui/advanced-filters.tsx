"use client"

import { useState } from "react"
import { Search, Filter, X, Calendar, SlidersHorizontal } from "lucide-react"

export interface FilterField {
  key: string
  label: string
  type: "text" | "select" | "date" | "daterange" | "number"
  options?: string[]
  placeholder?: string
}

export interface FilterValues {
  [key: string]: any
}

interface AdvancedFiltersProps {
  fields: FilterField[]
  values: FilterValues
  onChange: (values: FilterValues) => void
  onClear: () => void
  searchPlaceholder?: string
}

/**
 * Advanced Filters Component
 * Provides comprehensive filtering with search, date ranges, and custom fields
 */
export function AdvancedFilters({
  fields,
  values,
  onChange,
  onClear,
  searchPlaceholder = "Search..."
}: AdvancedFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleChange = (key: string, value: any) => {
    onChange({ ...values, [key]: value })
  }

  const activeFiltersCount = Object.values(values).filter(v => v && v !== "all" && v !== "").length

  return (
    <div className="bg-card border-2 border-border rounded-lg p-4 space-y-4">
      {/* Search Bar */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={values.search || ""}
            onChange={(e) => handleChange("search", e.target.value)}
            className="w-full pl-10 pr-4 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
          />
        </div>
        
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-2 px-4 py-2 border-2 border-input rounded-lg transition-all duration-200 ${
            showAdvanced ? "bg-primary text-primary-foreground" : "bg-background hover:bg-accent"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFiltersCount > 0 && (
            <span className="ml-1 px-2 py-0.5 text-xs bg-primary-foreground text-primary rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </button>

        {activeFiltersCount > 0 && (
          <button
            onClick={onClear}
            className="flex items-center gap-2 px-4 py-2 border-2 border-input rounded-lg bg-background hover:bg-destructive hover:text-destructive-foreground transition-all duration-200"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        )}
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-4 border-t-2 border-border animate-in fade-in slide-in-from-top-2 duration-200">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-foreground mb-2">
                {field.label}
              </label>
              {field.type === "select" ? (
                <select
                  value={values[field.key] || "all"}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  className="w-full px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
                >
                  <option value="all">All {field.label}</option>
                  {field.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === "date" ? (
                <input
                  type="date"
                  value={values[field.key] || ""}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  className="w-full px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
                />
              ) : field.type === "daterange" ? (
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={values[`${field.key}_from`] || ""}
                    onChange={(e) => handleChange(`${field.key}_from`, e.target.value)}
                    placeholder="From"
                    className="w-full px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
                  />
                  <input
                    type="date"
                    value={values[`${field.key}_to`] || ""}
                    onChange={(e) => handleChange(`${field.key}_to`, e.target.value)}
                    placeholder="To"
                    className="w-full px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
                  />
                </div>
              ) : field.type === "number" ? (
                <input
                  type="number"
                  value={values[field.key] || ""}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
                />
              ) : (
                <input
                  type="text"
                  value={values[field.key] || ""}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
