"use client"

import { useState, useEffect } from "react"
import { getWorkflows, getWorkflowExecutions } from "@/lib/workflows"
import { getCurrentUser } from "@/lib/auth"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface OptimizationSuggestion {
  workflowId: string
  workflowName: string
  type: "performance" | "reliability" | "efficiency"
  severity: "low" | "medium" | "high"
  suggestion: string
  impact: string
}

export function WorkflowPerformanceOptimizer() {
  const [user] = useState(getCurrentUser())
  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([])

  useEffect(() => {
    if (user) {
      analyzePerfomance()
    }
  }, [user])

  const analyzePerfomance = () => {
    if (!user) return

    const workflows = getWorkflows(user.tenantId)
    const executions = getWorkflowExecutions(user.tenantId)
    const newSuggestions: OptimizationSuggestion[] = []

    workflows.forEach(workflow => {
      const workflowExecutions = executions.filter(e => e.workflowId === workflow.id)
      const failureRate = workflowExecutions.length > 0 
        ? workflowExecutions.filter(e => e.status === "failed").length / workflowExecutions.length 
        : 0

      // High failure rate
      if (failureRate > 0.2) {
        newSuggestions.push({
          workflowId: workflow.id,
          workflowName: workflow.name,
          type: "reliability",
          severity: "high",
          suggestion: "High failure rate detected. Review conditions and action configurations.",
          impact: "Reduce failed executions by 60%"
        })
      }

      // Too many actions
      if (workflow.actions.length > 8) {
        newSuggestions.push({
          workflowId: workflow.id,
          workflowName: workflow.name,
          type: "efficiency",
          severity: "medium",
          suggestion: "Consider splitting into multiple workflows for better maintainability.",
          impact: "Improve execution speed by 25%"
        })
      }

      // No conditions
      if (workflow.conditions.length === 0 && !workflow.conditionGroups?.length) {
        newSuggestions.push({
          workflowId: workflow.id,
          workflowName: workflow.name,
          type: "efficiency",
          severity: "low",
          suggestion: "Add conditions to prevent unnecessary executions.",
          impact: "Reduce resource usage by 40%"
        })
      }

      // Long delays
      const hasLongDelays = workflow.actions.some(action => 
        action.type === "delay" && 
        ((action.config.delayDays || 0) > 7 || (action.config.delayHours || 0) > 48)
      )
      
      if (hasLongDelays) {
        newSuggestions.push({
          workflowId: workflow.id,
          workflowName: workflow.name,
          type: "performance",
          severity: "medium",
          suggestion: "Consider using scheduled triggers instead of long delays.",
          impact: "Improve system performance"
        })
      }
    })

    setSuggestions(newSuggestions)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "low": return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "performance": return "⚡"
      case "reliability": return "🛡️"
      case "efficiency": return "🎯"
      default: return "💡"
    }
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Performance Optimizer</h3>
      
      {suggestions.length === 0 ? (
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
            <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h4 className="text-lg font-semibold text-foreground mb-2">All Optimized!</h4>
          <p className="text-foreground/60">Your workflows are running efficiently with no optimization suggestions.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {suggestions.map((suggestion, index) => (
            <div key={index} className="p-4 border border-border rounded-lg">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{getTypeIcon(suggestion.type)}</span>
                  <div>
                    <h4 className="font-medium text-foreground">{suggestion.workflowName}</h4>
                    <p className="text-sm text-foreground/60 capitalize">{suggestion.type} optimization</p>
                  </div>
                </div>
                <Badge className={getSeverityColor(suggestion.severity)}>
                  {suggestion.severity}
                </Badge>
              </div>
              
              <p className="text-sm text-foreground mb-2">{suggestion.suggestion}</p>
              <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                💡 {suggestion.impact}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}