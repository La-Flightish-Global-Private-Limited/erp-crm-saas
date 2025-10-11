"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getWorkflows, getWorkflowExecutions } from "@/lib/workflows"
import type { Workflow } from "@/lib/workflows"
import { Activity, CheckCircle2, XCircle, Clock, TrendingUp, AlertTriangle } from "lucide-react"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


export default function WorkflowAnalyticsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d" | "all">("7d")

  useEffect(() => {
    const tenantId = "tenant-1"
    const loadedWorkflows = getWorkflows(tenantId)
    setWorkflows(loadedWorkflows)
  }, [])

  const tenantId = "tenant-1"
  const allExecutions = getWorkflowExecutions(tenantId, selectedWorkflowId || undefined)

  // Filter by time range
  const filteredExecutions = allExecutions.filter((exec) => {
    if (timeRange === "all") return true
    const execDate = new Date(exec.triggeredAt)
    const now = new Date()
    const diffMs = now.getTime() - execDate.getTime()
    const diffHours = diffMs / (1000 * 60 * 60)

    switch (timeRange) {
      case "24h":
        return diffHours <= 24
      case "7d":
        return diffHours <= 24 * 7
      case "30d":
        return diffHours <= 24 * 30
      default:
        return true
    }
  })

  // Calculate analytics
  const totalExecutions = filteredExecutions.length
  const successfulExecutions = filteredExecutions.filter((e) => e.status === "completed").length
  const failedExecutions = filteredExecutions.filter((e) => e.status === "failed").length
  const runningExecutions = filteredExecutions.filter((e) => e.status === "running").length
  const successRate = totalExecutions > 0 ? ((successfulExecutions / totalExecutions) * 100).toFixed(1) : "0"

  // Calculate average execution time
  const completedExecutions = filteredExecutions.filter((e) => e.completedAt)
  const avgExecutionTime =
    completedExecutions.length > 0
      ? completedExecutions.reduce((sum, exec) => {
          const start = new Date(exec.triggeredAt).getTime()
          const end = new Date(exec.completedAt!).getTime()
          return sum + (end - start)
        }, 0) / completedExecutions.length
      : 0

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
    if (ms < 3600000) return `${(ms / 60000).toFixed(1)}m`
    return `${(ms / 3600000).toFixed(1)}h`
  }

  // Workflow performance breakdown
  const workflowStats = workflows.map((workflow) => {
    const workflowExecutions = filteredExecutions.filter((e) => e.workflowId === workflow.id)
    const successful = workflowExecutions.filter((e) => e.status === "completed").length
    const failed = workflowExecutions.filter((e) => e.status === "failed").length
    const total = workflowExecutions.length

    return {
      workflow,
      total,
      successful,
      failed,
      successRate: total > 0 ? ((successful / total) * 100).toFixed(1) : "0",
    }
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Workflow Analytics</h1>
        <p className="text-muted-foreground mt-1">Monitor workflow execution performance and success rates</p>
      </div>

      {/* Time Range Filter */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Time Range:</span>
        <div className="flex gap-2">
          {(["24h", "7d", "30d", "all"] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range === "24h" && "Last 24 Hours"}
              {range === "7d" && "Last 7 Days"}
              {range === "30d" && "Last 30 Days"}
              {range === "all" && "All Time"}
            </Button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Executions</p>
              <p className="text-2xl font-bold text-foreground mt-2">{totalExecutions}</p>
            </div>
            <Activity className="h-8 w-8 text-primary" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
              <p className="text-2xl font-bold text-foreground mt-2">{successRate}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg Execution Time</p>
              <p className="text-2xl font-bold text-foreground mt-2">{formatDuration(avgExecutionTime)}</p>
            </div>
            <Clock className="h-8 w-8 text-blue-600" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Failed Executions</p>
              <p className="text-2xl font-bold text-foreground mt-2">{failedExecutions}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </Card>
      </div>

      {/* Workflow Performance Table */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Workflow Performance</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border-2">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Workflow</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Total Runs</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Successful</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Failed</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Success Rate</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {workflowStats.map((stat) => (
                <tr key={stat.workflow.id} className="border-b border-border-2 hover:bg-muted/50">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-foreground">{stat.workflow.name}</p>
                      <p className="text-sm text-muted-foreground">{stat.workflow.description}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={stat.workflow.enabled ? "default" : "secondary"}>
                      {stat.workflow.enabled ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right text-foreground">{stat.total}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-green-600 font-medium">{stat.successful}</span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-red-600 font-medium">{stat.failed}</span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Badge variant={Number(stat.successRate) >= 90 ? "default" : "destructive"}>
                      {stat.successRate}%
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSelectedWorkflowId(selectedWorkflowId === stat.workflow.id ? null : stat.workflow.id)
                      }
                    >
                      {selectedWorkflowId === stat.workflow.id ? "Show All" : "View Details"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recent Executions */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Recent Executions {selectedWorkflowId && "(Filtered)"}
        </h2>
        <div className="space-y-3">
          {filteredExecutions.slice(0, 20).map((execution) => (
            <div key={execution.id} className="flex items-center justify-between p-4 border border-border-2 rounded-lg">
              <div className="flex items-center gap-4 flex-1">
                <div>
                  {execution.status === "completed" && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                  {execution.status === "failed" && <XCircle className="h-5 w-5 text-red-600" />}
                  {execution.status === "running" && <Clock className="h-5 w-5 text-blue-600 animate-spin" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{execution.workflowName}</p>
                  <p className="text-sm text-muted-foreground">{new Date(execution.triggeredAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <Badge
                    variant={
                      execution.status === "completed"
                        ? "default"
                        : execution.status === "failed"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {execution.status}
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-1">
                    {execution.executedActions.length} actions executed
                  </p>
                </div>
              </div>
            </div>
          ))}
          {filteredExecutions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No workflow executions found for the selected time range
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
