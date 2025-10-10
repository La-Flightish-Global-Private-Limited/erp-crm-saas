"use client"

import { useState } from "react"
import { Filter, X, Plus, Search, Calendar, DollarSign, Hash, Type } from "lucide-react"

export interface FilterRule {
  id: string
  field: string
  operator: string
  value: any
  type: "text" | "number" | "date" | "select" | "boolean"
}

export interface FilterField {
  key: string
  label: string
  type: "text" | "number" | "date" | "select" | "boolean"
  options?: { value: string; label: string }[]
}

interface AdvancedFilterProps {
  fields: FilterField[]
  onApply: (rules: FilterRule[]) => void
  onClear: () => void
}

const OPERATORS = {
  text: [
    { value: "contains", label: "Contains" },
    { value: "equals", label: "Equals" },
    { value: "starts_with", label: "Starts with" },
    { value: "ends_with", label: "Ends with" },
    { value: "not_contains", label: "Does not contain" }
  ],
  number: [
    { value: "equals", label: "Equals" },
    { value: "greater_than", label: "Greater than" },
    { value: "less_than", label: "Less than" },
    { value: "between", label: "Between" }
  ],
  date: [
    { value: "equals", label: "On" },
    { value: "before", label: "Before" },
    { value: "after", label: "After" },
    { value: "between", label: "Between" }
  ],
  select: [
    { value: "equals", label: "Is" },
    { value: "not_equals", label: "Is not" }
  ],
  boolean: [
    { value: "equals", label: "Is" }
  ]
}

export function AdvancedFilter({ fields, onApply, onClear }: AdvancedFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [rules, setRules] = useState<FilterRule[]>([])

  const addRule = () => {
    const newRule: FilterRule = {
      id: Date.now().toString(),
      field: fields[0]?.key || "",
      operator: "contains",
      value: "",
      type: fields[0]?.type || "text"
    }
    setRules([...rules, newRule])
  }

  const updateRule = (id: string, updates: Partial<FilterRule>) => {
    setRules(rules.map(rule => 
      rule.id === id ? { ...rule, ...updates } : rule
    ))
  }

  const removeRule = (id: string) => {
    setRules(rules.filter(rule => rule.id !== id))
  }

  const handleFieldChange = (id: string, fieldKey: string) => {
    const field = fields.find(f => f.key === fieldKey)
    if (field) {
      updateRule(id, {
        field: fieldKey,
        type: field.type,
        operator: OPERATORS[field.type][0].value,
        value: ""
      })
    }
  }

  const handleApply = () => {
    const validRules = rules.filter(rule => rule.field && rule.value !== "")
    onApply(validRules)
    setIsOpen(false)
  }

  const handleClear = () => {
    setRules([])
    onClear()
    setIsOpen(false)
  }

  const getFieldIcon = (type: string) => {
    switch (type) {
      case "text": return <Type className="w-4 h-4" />
      case "number": return <Hash className="w-4 h-4" />
      case "date": return <Calendar className="w-4 h-4" />
      default: return <Search className="w-4 h-4" />
    }
  }

  const activeRulesCount = rules.filter(rule => rule.field && rule.value !== "").length

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 border border-input rounded-lg bg-background hover:bg-accent transition-colors"
      >
        <Filter className="w-4 h-4" />
        Advanced Filter
        {activeRulesCount > 0 && (
          <span className="px-2 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
            {activeRulesCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full mt-2 right-0 w-96 bg-card border border-border rounded-lg shadow-lg z-50 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Advanced Filters</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {rules.map((rule, index) => (
                <div key={rule.id} className="p-3 border border-border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Rule {index + 1}</span>
                    <button
                      onClick={() => removeRule(rule.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-muted-foreground">Field</label>
                      <select
                        value={rule.field}
                        onChange={(e) => handleFieldChange(rule.id, e.target.value)}
                        className="w-full px-2 py-1 text-sm border border-input rounded bg-background"
                      >
                        {fields.map(field => (
                          <option key={field.key} value={field.key}>
                            {field.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-muted-foreground">Operator</label>
                      <select
                        value={rule.operator}
                        onChange={(e) => updateRule(rule.id, { operator: e.target.value })}
                        className="w-full px-2 py-1 text-sm border border-input rounded bg-background"
                      >
                        {OPERATORS[rule.type]?.map(op => (
                          <option key={op.value} value={op.value}>
                            {op.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground flex items-center gap-1">
                      {getFieldIcon(rule.type)}
                      Value
                    </label>
                    {rule.type === "select" ? (
                      <select
                        value={rule.value}
                        onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                        className="w-full px-2 py-1 text-sm border border-input rounded bg-background"
                      >
                        <option value="">Select...</option>
                        {fields.find(f => f.key === rule.field)?.options?.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : rule.type === "boolean" ? (
                      <select
                        value={rule.value}
                        onChange={(e) => updateRule(rule.id, { value: e.target.value === "true" })}
                        className="w-full px-2 py-1 text-sm border border-input rounded bg-background"
                      >
                        <option value="">Select...</option>
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                      </select>
                    ) : (
                      <input
                        type={rule.type === "number" ? "number" : rule.type === "date" ? "date" : "text"}
                        value={rule.value}
                        onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                        className="w-full px-2 py-1 text-sm border border-input rounded bg-background"
                        placeholder="Enter value..."
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
              <button
                onClick={addRule}
                className="flex items-center gap-1 text-sm text-primary hover:underline"
              >
                <Plus className="w-3 h-3" />
                Add Rule
              </button>

              <div className="flex gap-2">
                <button
                  onClick={handleClear}
                  className="px-3 py-1 text-sm border border-input rounded hover:bg-accent"
                >
                  Clear
                </button>
                <button
                  onClick={handleApply}
                  className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}