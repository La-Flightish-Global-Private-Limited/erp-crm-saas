"use client"

import { useState, useCallback } from "react"
import type { Workflow, WorkflowAction, WorkflowActionType } from "@/lib/workflows"

interface Node {
  id: string
  type: "trigger" | "action"
  data: any
  position: { x: number; y: number }
}

interface VisualWorkflowBuilderProps {
  workflow: Workflow
  onChange: (workflow: Workflow) => void
}

export function VisualWorkflowBuilder({ workflow, onChange }: VisualWorkflowBuilderProps) {
  const [nodes, setNodes] = useState<Node[]>([
    {
      id: "trigger",
      type: "trigger",
      data: { trigger: workflow.trigger },
      position: { x: 100, y: 100 }
    },
    ...workflow.actions.map((action, index) => ({
      id: action.id,
      type: "action" as const,
      data: action,
      position: { x: 300 + (index * 200), y: 100 }
    }))
  ])
  
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)

  const actionTypes = [
    { type: "send_email", label: "Send Email", icon: "📧" },
    { type: "send_sms", label: "Send SMS", icon: "📱" },
    { type: "create_task", label: "Create Task", icon: "✅" },
    { type: "delay", label: "Delay", icon: "⏰" },
    { type: "webhook", label: "Webhook", icon: "🔗" }
  ]

  const addActionNode = useCallback((actionType: WorkflowActionType) => {
    const newAction: WorkflowAction = {
      id: Date.now().toString(),
      type: actionType,
      config: {}
    }

    const newNode: Node = {
      id: newAction.id,
      type: "action",
      data: newAction,
      position: { x: 300 + (nodes.length * 200), y: 100 }
    }

    setNodes(prev => [...prev, newNode])
    onChange({ ...workflow, actions: [...workflow.actions, newAction] })
  }, [nodes.length, workflow, onChange])

  const updateNodeData = useCallback((nodeId: string, data: any) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, data } : node
    ))

    if (nodeId === "trigger") {
      onChange({ ...workflow, trigger: data.trigger })
    } else {
      const updatedActions = workflow.actions.map(action =>
        action.id === nodeId ? { ...action, ...data } : action
      )
      onChange({ ...workflow, actions: updatedActions })
    }
  }, [workflow, onChange])

  return (
    <div className="flex h-[600px] border border-border rounded-lg">
      <div className="w-64 bg-muted/30 border-r border-border p-4">
        <h3 className="font-semibold text-foreground mb-4">Actions</h3>
        <div className="space-y-2">
          {actionTypes.map((actionType) => (
            <button
              key={actionType.type}
              onClick={() => addActionNode(actionType.type as WorkflowActionType)}
              className="w-full flex items-center gap-3 p-3 bg-card rounded-lg border border-border hover:shadow-md transition-all text-left"
            >
              <span className="text-lg">{actionType.icon}</span>
              <span className="font-medium text-foreground">{actionType.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 relative overflow-auto bg-background">
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {nodes.slice(0, -1).map((node, index) => {
            const nextNode = nodes[index + 1]
            if (!nextNode) return null
            
            return (
              <line
                key={`${node.id}-${nextNode.id}`}
                x1={node.position.x + 100}
                y1={node.position.y + 40}
                x2={nextNode.position.x}
                y2={nextNode.position.y + 40}
                stroke="rgb(156 163 175)"
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
              />
            )
          })}
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="rgb(156 163 175)" />
            </marker>
          </defs>
        </svg>

        {nodes.map((node) => (
          <div
            key={node.id}
            className={`absolute w-48 bg-card border-2 rounded-lg shadow-lg cursor-pointer ${
              selectedNode?.id === node.id ? "border-primary" : "border-border"
            }`}
            style={{ left: node.position.x, top: node.position.y }}
            onClick={() => setSelectedNode(node)}
          >
            <div className={`p-3 rounded-t-lg ${node.type === "trigger" ? "bg-emerald-500" : "bg-blue-500"} text-white`}>
              <div className="flex items-center gap-2">
                <span className="text-lg">{node.type === "trigger" ? "⚡" : "⚙️"}</span>
                <span className="font-semibold text-sm">
                  {node.type === "trigger" ? "Trigger" : actionTypes.find(t => t.type === node.data.type)?.label || "Action"}
                </span>
              </div>
            </div>
            <div className="p-3">
              <div className="text-sm text-foreground/70">
                {node.type === "trigger" && <span>{workflow.trigger.replace(/_/g, " ")}</span>}
                {node.type === "action" && (
                  <span>{Object.entries(node.data.config || {}).map(([k, v]) => `${k}: ${v}`).join(", ") || "Configure"}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedNode && (
        <div className="w-80 bg-muted/30 border-l border-border p-4">
          <h3 className="font-semibold text-foreground mb-4">Properties</h3>
          
          {selectedNode.type === "trigger" && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Trigger Event</label>
              <select
                value={selectedNode.data.trigger}
                onChange={(e) => updateNodeData(selectedNode.id, { trigger: e.target.value })}
                className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
              >
                <option value="lead_created">Lead Created</option>
                <option value="quote_accepted">Quote Accepted</option>
                <option value="invoice_overdue">Invoice Overdue</option>
              </select>
            </div>
          )}

          {selectedNode.type === "action" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Action Type</label>
                <select
                  value={selectedNode.data.type}
                  onChange={(e) => updateNodeData(selectedNode.id, { 
                    ...selectedNode.data, 
                    type: e.target.value,
                    config: {} 
                  })}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                >
                  {actionTypes.map(type => (
                    <option key={type.type} value={type.type}>{type.label}</option>
                  ))}
                </select>
              </div>

              {selectedNode.data.type === "send_email" && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Email Template</label>
                  <input
                    type="text"
                    value={selectedNode.data.config?.emailTemplate || ""}
                    onChange={(e) => updateNodeData(selectedNode.id, {
                      ...selectedNode.data,
                      config: { ...selectedNode.data.config, emailTemplate: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                    placeholder="Template ID"
                  />
                </div>
              )}

              {selectedNode.data.type === "delay" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Days</label>
                    <input
                      type="number"
                      value={selectedNode.data.config?.delayDays || ""}
                      onChange={(e) => updateNodeData(selectedNode.id, {
                        ...selectedNode.data,
                        config: { ...selectedNode.data.config, delayDays: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Hours</label>
                    <input
                      type="number"
                      value={selectedNode.data.config?.delayHours || ""}
                      onChange={(e) => updateNodeData(selectedNode.id, {
                        ...selectedNode.data,
                        config: { ...selectedNode.data.config, delayHours: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}