"use client"

import { useState, useEffect } from "react"
import { getWorkflowExecutions, getWorkflows } from "@/lib/workflows"
import { getCurrentUser } from "@/lib/auth"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface ExecutionDetails {
  id: string
  workflowId: string
  workflowName: string
  triggeredAt: string
  status: "running" | "completed" | "failed"
  executedActions: Array<{
    actionType: string
    status: "success" | "failed"
    executedAt: string
  }>
}

export function WorkflowExecutionMonitor() {
  const [user] = useState(getCurrentUser())
  const [executions, setExecutions] = useState<ExecutionDetails[]>([])
  const [selectedExecution, setSelectedExecution] = useState<ExecutionDetails | null>(null)

  useEffect(() => {
    if (user) {
      loadExecutions()
      const interval = setInterval(loadExecutions, 5000)
      return () => clearInterval(interval)
    }
  }, [user])

  const loadExecutions = () => {
    if (!user) return
    
    const rawExecutions = getWorkflowExecutions(user.tenantId)
    const workflows = getWorkflows(user.tenantId)
    
    const mappedExecutions: ExecutionDetails[] = rawExecutions.map(exec => ({
      id: exec.id,
      workflowId: exec.workflowId,
      workflowName: workflows.find(w => w.id === exec.workflowId)?.name || exec.workflowName,
      triggeredAt: exec.triggeredAt,
      status: exec.status,
      executedActions: exec.executedActions || []
    }))
    
    setExecutions(mappedExecutions)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running": return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      case "completed": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "failed": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  const formatDuration = (start: string) => {
    const duration = Date.now() - new Date(start).getTime()
    if (duration < 60000) return `${Math.round(duration / 1000)}s`
    if (duration < 3600000) return `${Math.round(duration / 60000)}m`
    return `${Math.round(duration / 3600000)}h`
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Recent Executions</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {executions.slice(0, 20).map((execution) => (
              <Card
                key={execution.id}
                className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                  selectedExecution?.id === execution.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setSelectedExecution(execution)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <h4 className="font-medium text-foreground">{execution.workflowName}</h4>
                    <Badge className={getStatusColor(execution.status)}>
                      {execution.status}
                    </Badge>
                  </div>
                  <span className="text-xs text-foreground/60">
                    {new Date(execution.triggeredAt).toLocaleTimeString()}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm text-foreground/60">
                  <span>Duration: {formatDuration(execution.triggeredAt)}</span>
                  <span>{execution.executedActions.length} actions</span>
                </div>
              </Card>
            ))}

            {executions.length === 0 && (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No executions found</h3>
                <p className="text-foreground/60">Workflow executions will appear here</p>
              </div>
            )}
          </div>
        </div>

        <div>
          {selectedExecution ? (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground">{selectedExecution.workflowName}</h3>
                <Badge className={getStatusColor(selectedExecution.status)}>
                  {selectedExecution.status}
                </Badge>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-foreground mb-3">Execution Details</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-foreground/60">Started:</span>
                      <p className="font-medium text-foreground">
                        {new Date(selectedExecution.triggeredAt).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-foreground/60">Duration:</span>
                      <p className="font-medium text-foreground">
                        {formatDuration(selectedExecution.triggeredAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-3">Action Timeline</h4>
                  <div className="space-y-3">
                    {selectedExecution.executedActions.map((action, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-background border-2 border-border">
                          {action.status === "success" ? (
                            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-medium text-foreground">
                              {action.actionType.replace(/_/g, " ")}
                            </p>
                            <span className="text-xs text-foreground/60">
                              {new Date(action.executedAt).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Select an Execution</h3>
              <p className="text-foreground/60">Click on an execution to view details</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}