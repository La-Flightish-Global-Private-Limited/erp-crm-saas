"use client"

import { useState, useEffect } from "react"
import { getWorkflowExecutions, getWorkflows } from "@/lib/workflows"
import { getCurrentUser } from "@/lib/auth"
import { Card } from "@/components/ui/card"

interface WorkflowStats {
  totalExecutions: number
  successfulExecutions: number
  failedExecutions: number
  averageExecutionTime: number
  executionsByDay: { date: string; count: number }[]
}

export function WorkflowAnalytics() {
  const [user] = useState(getCurrentUser())
  const [stats, setStats] = useState<WorkflowStats | null>(null)
  const [workflows, setWorkflows] = useState<any[]>([])
  const [selectedPeriod, setSelectedPeriod] = useState<"7d" | "30d">("30d")

  useEffect(() => {
    if (user) {
      loadAnalytics()
    }
  }, [user, selectedPeriod])

  const loadAnalytics = () => {
    if (!user) return

    const allWorkflows = getWorkflows(user.tenantId)
    const allExecutions = getWorkflowExecutions(user.tenantId)
    
    setWorkflows(allWorkflows)

    const periodDays = selectedPeriod === "7d" ? 7 : 30
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - periodDays)
    
    const filteredExecutions = allExecutions.filter(
      execution => new Date(execution.triggeredAt) >= cutoffDate
    )

    const totalExecutions = filteredExecutions.length
    const successfulExecutions = filteredExecutions.filter(e => e.status === "completed").length
    const failedExecutions = filteredExecutions.filter(e => e.status === "failed").length

    const averageExecutionTime = filteredExecutions.reduce((acc, execution) => {
      if (execution.completedAt) {
        const duration = new Date(execution.completedAt).getTime() - new Date(execution.triggeredAt).getTime()
        return acc + duration
      }
      return acc
    }, 0) / Math.max(successfulExecutions, 1)

    const executionsByDay = Array.from({ length: periodDays }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (periodDays - 1 - i))
      const dateStr = date.toISOString().split('T')[0]
      
      const count = filteredExecutions.filter(execution => 
        execution.triggeredAt.split('T')[0] === dateStr
      ).length

      return { date: dateStr, count }
    })

    setStats({
      totalExecutions,
      successfulExecutions,
      failedExecutions,
      averageExecutionTime,
      executionsByDay
    })
  }

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)}ms`
    if (ms < 60000) return `${Math.round(ms / 1000)}s`
    if (ms < 3600000) return `${Math.round(ms / 60000)}m`
    return `${Math.round(ms / 3600000)}h`
  }

  const getSuccessRate = () => {
    if (!stats || stats.totalExecutions === 0) return 0
    return Math.round((stats.successfulExecutions / stats.totalExecutions) * 100)
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-foreground">Period:</span>
        {(["7d", "30d"] as const).map(period => (
          <button
            key={period}
            onClick={() => setSelectedPeriod(period)}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
              selectedPeriod === period
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground hover:bg-muted/80"
            }`}
          >
            {period === "7d" ? "7 Days" : "30 Days"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-foreground/60">Total Executions</p>
              <p className="text-2xl font-bold text-foreground">{stats.totalExecutions}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-foreground/60">Success Rate</p>
              <p className="text-2xl font-bold text-foreground">{getSuccessRate()}%</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-foreground/60">Avg. Execution Time</p>
              <p className="text-2xl font-bold text-foreground">{formatDuration(stats.averageExecutionTime)}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-foreground/60">Active Workflows</p>
              <p className="text-2xl font-bold text-foreground">{workflows.filter(w => w.enabled).length}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Execution Timeline</h3>
        <div className="h-64 flex items-end gap-2">
          {stats.executionsByDay.map((day, index) => {
            const maxCount = Math.max(...stats.executionsByDay.map(d => d.count))
            const height = maxCount > 0 ? (day.count / maxCount) * 200 : 0
            
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-primary rounded-t-sm transition-all hover:bg-primary/80"
                  style={{ height: `${height}px` }}
                  title={`${day.date}: ${day.count} executions`}
                />
                <div className="text-xs text-foreground/60 mt-2 transform -rotate-45 origin-left">
                  {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Most Active Workflows</h3>
          <div className="space-y-3">
            {workflows
              .filter(w => w.enabled)
              .slice(0, 5)
              .map((workflow) => {
                const executions = getWorkflowExecutions(user?.tenantId || "", workflow.id)
                const recentExecutions = executions.filter(e => {
                  const cutoffDate = new Date()
                  cutoffDate.setDate(cutoffDate.getDate() - (selectedPeriod === "7d" ? 7 : 30))
                  return new Date(e.triggeredAt) >= cutoffDate
                }).length

                return (
                  <div key={workflow.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{workflow.name}</p>
                      <p className="text-sm text-foreground/60">{workflow.trigger.replace(/_/g, " ")}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">{recentExecutions}</p>
                      <p className="text-xs text-foreground/60">executions</p>
                    </div>
                  </div>
                )
              })}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Failures</h3>
          <div className="space-y-3">
            {getWorkflowExecutions(user?.tenantId || "")
              .filter(e => e.status === "failed")
              .slice(0, 5)
              .map((execution) => (
                <div key={execution.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{execution.workflowName}</p>
                    <p className="text-sm text-foreground/60">
                      {new Date(execution.triggeredAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 rounded-full font-semibold">
                    Failed
                  </span>
                </div>
              ))}
            {getWorkflowExecutions(user?.tenantId || "").filter(e => e.status === "failed").length === 0 && (
              <div className="text-center py-8 text-foreground/60">
                <svg className="w-12 h-12 mx-auto mb-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>No recent failures</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}