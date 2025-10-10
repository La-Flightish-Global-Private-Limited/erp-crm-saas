"use client"

import { useState, useEffect } from "react"
import { getCurrentUser } from "@/lib/auth"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface WorkflowVersion {
  id: string
  workflowId: string
  version: number
  name: string
  description: string
  createdAt: string
  createdBy: string
  isActive: boolean
  changes: string[]
}

const VERSIONS_KEY = "erp_workflow_versions"

export function WorkflowVersionControl({ workflowId }: { workflowId: string }) {
  const [user] = useState(getCurrentUser())
  const [versions, setVersions] = useState<WorkflowVersion[]>([])
  const [showVersions, setShowVersions] = useState(false)

  useEffect(() => {
    if (user && workflowId) {
      loadVersions()
    }
  }, [user, workflowId])

  const loadVersions = () => {
    if (typeof window === "undefined") return
    
    const data = localStorage.getItem(VERSIONS_KEY)
    if (!data) return
    
    const allVersions = JSON.parse(data) as WorkflowVersion[]
    const workflowVersions = allVersions.filter(v => v.workflowId === workflowId)
    setVersions(workflowVersions.sort((a, b) => b.version - a.version))
  }

  const createVersion = (workflow: any, changes: string[]) => {
    if (!user) return

    const newVersion: WorkflowVersion = {
      id: Date.now().toString(),
      workflowId: workflow.id,
      version: versions.length + 1,
      name: workflow.name,
      description: workflow.description,
      createdAt: new Date().toISOString(),
      createdBy: user.name,
      isActive: true,
      changes
    }

    // Mark previous versions as inactive
    const updatedVersions = versions.map(v => ({ ...v, isActive: false }))
    const allVersions = [...updatedVersions, newVersion]

    if (typeof window !== "undefined") {
      const existingData = localStorage.getItem(VERSIONS_KEY)
      const existingVersions = existingData ? JSON.parse(existingData) : []
      const otherVersions = existingVersions.filter((v: WorkflowVersion) => v.workflowId !== workflowId)
      localStorage.setItem(VERSIONS_KEY, JSON.stringify([...otherVersions, ...allVersions]))
    }

    setVersions(allVersions.sort((a, b) => b.version - a.version))
  }

  const rollbackToVersion = (version: WorkflowVersion) => {
    // In a real implementation, this would restore the workflow to the selected version
    console.log("Rolling back to version", version.version)
  }

  if (!showVersions) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowVersions(true)}
        className="mb-4"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Version History ({versions.length})
      </Button>
    )
  }

  return (
    <Card className="p-4 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-foreground">Version History</h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowVersions(false)}
        >
          ×
        </Button>
      </div>

      {versions.length === 0 ? (
        <p className="text-sm text-foreground/60">No versions available</p>
      ) : (
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {versions.map((version) => (
            <div key={version.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-foreground">v{version.version}</span>
                  {version.isActive && (
                    <Badge variant="default" className="text-xs">Active</Badge>
                  )}
                </div>
                <p className="text-sm text-foreground/60">
                  {new Date(version.createdAt).toLocaleString()} by {version.createdBy}
                </p>
                {version.changes.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-foreground/60 mb-1">Changes:</p>
                    <ul className="text-xs text-foreground/60 list-disc list-inside">
                      {version.changes.slice(0, 2).map((change, index) => (
                        <li key={index}>{change}</li>
                      ))}
                      {version.changes.length > 2 && (
                        <li>+{version.changes.length - 2} more changes</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
              {!version.isActive && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => rollbackToVersion(version)}
                >
                  Rollback
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}