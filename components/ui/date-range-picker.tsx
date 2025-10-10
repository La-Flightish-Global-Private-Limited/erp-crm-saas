"use client"

import { useState } from "react"
import { Calendar, ChevronDown } from "lucide-react"
// Lightweight date helpers

export interface DateRange {
  from: Date
  to: Date
}

interface DateRangePickerProps {
  value?: DateRange
  onChange: (range: DateRange) => void
  placeholder?: string
}

const DATE_PRESETS = [
  {
    label: "Today",
    getValue: () => ({ from: new Date(), to: new Date() })
  },
  {
    label: "Last 7 Days",
    getValue: () => {
      const today = new Date()
      const week = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      return { from: week, to: today }
    }
  },
  {
    label: "Last 30 Days",
    getValue: () => {
      const today = new Date()
      const month = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
      return { from: month, to: today }
    }
  },
  {
    label: "Last 90 Days",
    getValue: () => {
      const today = new Date()
      const quarter = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
      return { from: quarter, to: today }
    }
  }
]

export function DateRangePicker({ value, onChange, placeholder = "Select date range" }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [customRange, setCustomRange] = useState({ from: "", to: "" })

  const handlePresetSelect = (preset: typeof DATE_PRESETS[0]) => {
    const range = preset.getValue()
    onChange(range)
    setIsOpen(false)
  }

  const handleCustomRange = () => {
    if (customRange.from && customRange.to) {
      onChange({
        from: new Date(customRange.from),
        to: new Date(customRange.to)
      })
      setIsOpen(false)
    }
  }

  const formatRange = (range: DateRange) => {
    return `${range.from.toLocaleDateString()} - ${range.to.toLocaleDateString()}`
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 border border-input rounded-lg bg-background hover:bg-accent transition-colors min-w-[200px] justify-between"
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm">
            {value ? formatRange(value) : placeholder}
          </span>
        </div>
        <ChevronDown className="w-4 h-4 text-muted-foreground" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full mt-1 right-0 w-80 bg-card border border-border rounded-lg shadow-lg z-50 p-4">
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-foreground">Quick Select</h4>
              
              <div className="grid grid-cols-2 gap-2">
                {DATE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => handlePresetSelect(preset)}
                    className="px-3 py-2 text-sm text-left rounded-lg hover:bg-accent transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="border-t border-border pt-3">
                <h4 className="font-medium text-sm text-foreground mb-2">Custom Range</h4>
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-muted-foreground">From</label>
                    <input
                      type="date"
                      value={customRange.from}
                      onChange={(e) => setCustomRange({ ...customRange, from: e.target.value })}
                      className="w-full px-2 py-1 text-sm border border-input rounded bg-background"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">To</label>
                    <input
                      type="date"
                      value={customRange.to}
                      onChange={(e) => setCustomRange({ ...customRange, to: e.target.value })}
                      className="w-full px-2 py-1 text-sm border border-input rounded bg-background"
                    />
                  </div>
                  <button
                    onClick={handleCustomRange}
                    disabled={!customRange.from || !customRange.to}
                    className="w-full px-3 py-2 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Apply Custom Range
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}