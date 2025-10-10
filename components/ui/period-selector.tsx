"use client"

import { useState } from "react"
import { Calendar } from "lucide-react"
import { DateRangePicker, type DateRange } from "./date-range-picker"

interface PeriodSelectorProps {
  onPeriodChange: (period: string | DateRange) => void
  showCustomRange?: boolean
}

const QUICK_PERIODS = [
  { key: "today", label: "Today" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "90d", label: "Last 90 days" },
  { key: "this_week", label: "This Week" },
  { key: "this_month", label: "This Month" },
  { key: "this_quarter", label: "This Quarter" },
  { key: "this_year", label: "This Year" },
  { key: "last_quarter", label: "Last Quarter" },
  { key: "last_year", label: "Last Year" },
  { key: "ytd", label: "Year to Date" },
  { key: "financial_year", label: "Financial Year" }
]

export function PeriodSelector({ onPeriodChange, showCustomRange = true }: PeriodSelectorProps) {
  const [selectedPeriod, setSelectedPeriod] = useState("30d")
  const [customRange, setCustomRange] = useState<DateRange | undefined>()

  const handlePeriodSelect = (period: string) => {
    setSelectedPeriod(period)
    setCustomRange(undefined)
    onPeriodChange(period)
  }

  const handleCustomRangeChange = (range: DateRange) => {
    setCustomRange(range)
    setSelectedPeriod("")
    onPeriodChange(range)
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
        {QUICK_PERIODS.slice(0, 4).map((period) => (
          <button
            key={period.key}
            onClick={() => handlePeriodSelect(period.key)}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              selectedPeriod === period.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
        {QUICK_PERIODS.slice(4, 8).map((period) => (
          <button
            key={period.key}
            onClick={() => handlePeriodSelect(period.key)}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              selectedPeriod === period.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
        {QUICK_PERIODS.slice(8).map((period) => (
          <button
            key={period.key}
            onClick={() => handlePeriodSelect(period.key)}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              selectedPeriod === period.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {showCustomRange && (
        <DateRangePicker
          value={customRange}
          onChange={handleCustomRangeChange}
          placeholder="Custom range"
        />
      )}
    </div>
  )
}