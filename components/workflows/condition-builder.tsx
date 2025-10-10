"use client"
import type { WorkflowConditionGroup, WorkflowCondition, WorkflowConditionOperator } from "@/lib/workflows"

interface ConditionBuilderProps {
  conditionGroup: WorkflowConditionGroup
  onChange: (group: WorkflowConditionGroup) => void
  level?: number
}

export function ConditionBuilder({ conditionGroup, onChange, level = 0 }: ConditionBuilderProps) {
  const addCondition = () => {
    const newCondition: WorkflowCondition = {
      field: "",
      operator: "equals",
      value: "",
    }
    onChange({
      ...conditionGroup,
      conditions: [...conditionGroup.conditions, newCondition],
    })
  }

  const addGroup = () => {
    const newGroup: WorkflowConditionGroup = {
      id: Date.now().toString(),
      logic: "AND",
      conditions: [],
      groups: [],
    }
    onChange({
      ...conditionGroup,
      groups: [...(conditionGroup.groups || []), newGroup],
    })
  }

  const updateCondition = (index: number, field: keyof WorkflowCondition, value: any) => {
    const newConditions = [...conditionGroup.conditions]
    newConditions[index] = { ...newConditions[index], [field]: value }
    onChange({ ...conditionGroup, conditions: newConditions })
  }

  const removeCondition = (index: number) => {
    onChange({
      ...conditionGroup,
      conditions: conditionGroup.conditions.filter((_, i) => i !== index),
    })
  }

  const updateNestedGroup = (index: number, group: WorkflowConditionGroup) => {
    const newGroups = [...(conditionGroup.groups || [])]
    newGroups[index] = group
    onChange({ ...conditionGroup, groups: newGroups })
  }

  const removeGroup = (index: number) => {
    onChange({
      ...conditionGroup,
      groups: (conditionGroup.groups || []).filter((_, i) => i !== index),
    })
  }

  const toggleLogic = () => {
    onChange({
      ...conditionGroup,
      logic: conditionGroup.logic === "AND" ? "OR" : "AND",
    })
  }

  const operatorOptions: { value: WorkflowConditionOperator; label: string; category: string }[] = [
    { value: "equals", label: "Equals", category: "Comparison" },
    { value: "not_equals", label: "Not Equals", category: "Comparison" },
    { value: "greater_than", label: "Greater Than", category: "Numeric" },
    { value: "less_than", label: "Less Than", category: "Numeric" },
    { value: "greater_than_or_equal", label: "Greater Than or Equal", category: "Numeric" },
    { value: "less_than_or_equal", label: "Less Than or Equal", category: "Numeric" },
    { value: "between", label: "Between", category: "Numeric" },
    { value: "contains", label: "Contains", category: "Text" },
    { value: "not_contains", label: "Not Contains", category: "Text" },
    { value: "starts_with", label: "Starts With", category: "Text" },
    { value: "ends_with", label: "Ends With", category: "Text" },
    { value: "in", label: "In List", category: "List" },
    { value: "not_in", label: "Not In List", category: "List" },
    { value: "is_empty", label: "Is Empty", category: "Validation" },
    { value: "is_not_empty", label: "Is Not Empty", category: "Validation" },
    { value: "before", label: "Before Date", category: "Date" },
    { value: "after", label: "After Date", category: "Date" },
    { value: "within_last", label: "Within Last (days)", category: "Date" },
    { value: "within_next", label: "Within Next (days)", category: "Date" },
  ]

  const groupByCategory = (options: typeof operatorOptions) => {
    const grouped: Record<string, typeof operatorOptions> = {}
    options.forEach((option) => {
      if (!grouped[option.category]) {
        grouped[option.category] = []
      }
      grouped[option.category].push(option)
    })
    return grouped
  }

  const groupedOperators = groupByCategory(operatorOptions)

  return (
    <div
      className={`border-l-2 ${level === 0 ? "border-primary" : "border-border"} pl-4 space-y-3`}
      style={{ marginLeft: level * 16 }}
    >
      {/* Logic Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleLogic}
          className={`px-3 py-1.5 rounded-lg font-semibold text-sm transition-all ${
            conditionGroup.logic === "AND"
              ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
              : "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
          }`}
        >
          {conditionGroup.logic}
        </button>
        <span className="text-sm text-foreground/60">
          {conditionGroup.logic === "AND" ? "All conditions must be true" : "Any condition can be true"}
        </span>
      </div>

      {/* Conditions */}
      {conditionGroup.conditions.map((condition, index) => (
        <div key={index} className="bg-muted/30 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Field name (e.g., status, amount, email)"
              value={condition.field}
              onChange={(e) => updateCondition(index, "field", e.target.value)}
              className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
            />
            <select
              value={condition.operator}
              onChange={(e) => updateCondition(index, "operator", e.target.value as WorkflowConditionOperator)}
              className="px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
            >
              {Object.entries(groupedOperators).map(([category, options]) => (
                <optgroup key={category} label={category}>
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <button
              onClick={() => removeCondition(index)}
              className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
              title="Remove condition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Value input - varies based on operator */}
          {!["is_empty", "is_not_empty"].includes(condition.operator) && (
            <div>
              {condition.operator === "between" ? (
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="From"
                    value={typeof condition.value === "object" && "from" in condition.value ? condition.value.from : ""}
                    onChange={(e) =>
                      updateCondition(index, "value", {
                        from: Number(e.target.value),
                        to: typeof condition.value === "object" && "to" in condition.value ? condition.value.to : 0,
                      })
                    }
                    className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                  />
                  <input
                    type="number"
                    placeholder="To"
                    value={typeof condition.value === "object" && "to" in condition.value ? condition.value.to : ""}
                    onChange={(e) =>
                      updateCondition(index, "value", {
                        from:
                          typeof condition.value === "object" && "from" in condition.value ? condition.value.from : 0,
                        to: Number(e.target.value),
                      })
                    }
                    className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                  />
                </div>
              ) : ["in", "not_in"].includes(condition.operator) ? (
                <input
                  type="text"
                  placeholder="Comma-separated values (e.g., value1, value2, value3)"
                  value={Array.isArray(condition.value) ? condition.value.join(", ") : ""}
                  onChange={(e) =>
                    updateCondition(
                      index,
                      "value",
                      e.target.value.split(",").map((v) => v.trim()),
                    )
                  }
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                />
              ) : ["before", "after"].includes(condition.operator) ? (
                <input
                  type="date"
                  value={condition.value as string}
                  onChange={(e) => updateCondition(index, "value", e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                />
              ) : ["within_last", "within_next"].includes(condition.operator) ? (
                <input
                  type="number"
                  placeholder="Number of days"
                  value={condition.value as number}
                  onChange={(e) => updateCondition(index, "value", Number(e.target.value))}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                />
              ) : ["greater_than", "less_than", "greater_than_or_equal", "less_than_or_equal"].includes(
                  condition.operator,
                ) ? (
                <input
                  type="number"
                  placeholder="Numeric value"
                  value={condition.value as number}
                  onChange={(e) => updateCondition(index, "value", Number(e.target.value))}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                />
              ) : (
                <input
                  type="text"
                  placeholder="Value"
                  value={condition.value as string}
                  onChange={(e) => updateCondition(index, "value", e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                />
              )}
            </div>
          )}
        </div>
      ))}

      {/* Nested Groups */}
      {(conditionGroup.groups || []).map((group, index) => (
        <div key={group.id} className="relative">
          <button
            onClick={() => removeGroup(index)}
            className="absolute -left-2 top-2 p-1 bg-destructive/10 text-destructive rounded hover:bg-destructive/20 transition-colors z-10"
            title="Remove group"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <ConditionBuilder conditionGroup={group} onChange={(g) => updateNestedGroup(index, g)} level={level + 1} />
        </div>
      ))}

      {/* Add Buttons */}
      <div className="flex gap-2">
        <button
          onClick={addCondition}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-primary/10 text-primary rounded-lg hover:bg-primary/20 font-semibold transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Condition
        </button>
        <button
          onClick={addGroup}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-accent text-foreground rounded-lg hover:bg-accent/80 font-semibold transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          Add Group
        </button>
      </div>
    </div>
  )
}
