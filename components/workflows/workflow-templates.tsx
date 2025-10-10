"use client"

import { useState } from "react"
import { getWorkflowTemplates, type Workflow } from "@/lib/workflows"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface WorkflowTemplatesProps {
  onUseTemplate: (template: any) => void
  canManage: boolean
}

export function WorkflowTemplates({ onUseTemplate, canManage }: WorkflowTemplatesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const templates = getWorkflowTemplates()

  const categories = [
    { id: "all", name: "All Templates", count: templates.length },
    { id: "sales", name: "Sales & CRM", count: templates.filter(t => 
      t.name.toLowerCase().includes("lead") || 
      t.name.toLowerCase().includes("quote") || 
      t.name.toLowerCase().includes("deal")
    ).length },
    { id: "finance", name: "Finance", count: templates.filter(t => 
      t.name.toLowerCase().includes("payment") || 
      t.name.toLowerCase().includes("invoice")
    ).length },
    { id: "inventory", name: "Inventory", count: templates.filter(t => 
      t.name.toLowerCase().includes("inventory") || 
      t.name.toLowerCase().includes("stock")
    ).length },
    { id: "communication", name: "Communication", count: templates.filter(t => 
      t.name.toLowerCase().includes("email") || 
      t.name.toLowerCase().includes("notification")
    ).length }
  ]

  const filteredTemplates = selectedCategory === "all" 
    ? templates 
    : templates.filter(template => {
        const name = template.name.toLowerCase()
        switch (selectedCategory) {
          case "sales":
            return name.includes("lead") || name.includes("quote") || name.includes("deal")
          case "finance":
            return name.includes("payment") || name.includes("invoice")
          case "inventory":
            return name.includes("inventory") || name.includes("stock")
          case "communication":
            return name.includes("email") || name.includes("notification")
          default:
            return true
        }
      })

  const getTemplateIcon = (templateName: string) => {
    const name = templateName.toLowerCase()
    if (name.includes("email") || name.includes("notification")) return "📧"
    if (name.includes("payment") || name.includes("invoice")) return "💰"
    if (name.includes("inventory") || name.includes("stock")) return "📦"
    if (name.includes("lead") || name.includes("quote")) return "🎯"
    if (name.includes("vendor")) return "🏢"
    if (name.includes("order")) return "📋"
    return "⚡"
  }

  const getTemplateCategory = (templateName: string) => {
    const name = templateName.toLowerCase()
    if (name.includes("lead") || name.includes("quote") || name.includes("deal")) return "Sales"
    if (name.includes("payment") || name.includes("invoice")) return "Finance"
    if (name.includes("inventory") || name.includes("stock")) return "Inventory"
    if (name.includes("vendor")) return "Procurement"
    if (name.includes("order")) return "Operations"
    return "General"
  }

  const getComplexityLevel = (template: any) => {
    const actionCount = template.workflow.actions?.length || 0
    const conditionCount = template.workflow.conditions?.length || 0
    const hasDelays = template.workflow.actions?.some((a: any) => a.type === "delay") || false
    
    const complexity = actionCount + conditionCount + (hasDelays ? 2 : 0)
    
    if (complexity <= 3) return { level: "Simple", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" }
    if (complexity <= 6) return { level: "Medium", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" }
    return { level: "Advanced", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" }
  }

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === category.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground hover:bg-muted/80"
            }`}
          >
            {category.name} ({category.count})
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template, index) => {
          const complexity = getComplexityLevel(template)
          const actionCount = template.workflow.actions?.length || 0
          const hasConditions = (template.workflow.conditions?.length || 0) > 0
          
          return (
            <Card key={index} className="p-6 hover:shadow-lg transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{getTemplateIcon(template.name)}</div>
                  <div>
                    <h3 className="font-semibold text-foreground text-lg group-hover:text-primary transition-colors">
                      {template.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {getTemplateCategory(template.name)}
                      </Badge>
                      <Badge className={`text-xs ${complexity.color}`}>
                        {complexity.level}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-foreground/70 mb-4 leading-relaxed text-sm">
                {template.description}
              </p>

              {/* Template Stats */}
              <div className="flex items-center gap-4 mb-4 text-sm text-foreground/60">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>{actionCount} actions</span>
                </div>
                {hasConditions && (
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <span>Conditional</span>
                  </div>
                )}
              </div>

              {/* Action Preview */}
              <div className="mb-4">
                <p className="text-xs font-medium text-foreground/60 mb-2">Actions:</p>
                <div className="flex flex-wrap gap-1">
                  {(template.workflow.actions || []).slice(0, 3).map((action: any, actionIndex: number) => (
                    <Badge key={actionIndex} variant="outline" className="text-xs">
                      {action.type.replace(/_/g, " ")}
                    </Badge>
                  ))}
                  {actionCount > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{actionCount - 3} more
                    </Badge>
                  )}
                </div>
              </div>

              {canManage && (
                <Button
                  onClick={() => onUseTemplate(template)}
                  className="w-full"
                  variant="default"
                >
                  Use Template
                </Button>
              )}
            </Card>
          )
        })}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No templates found</h3>
          <p className="text-foreground/60">Try selecting a different category or check back later for new templates.</p>
        </div>
      )}

      {/* Custom Template Creation */}
      <Card className="p-6 border-dashed border-2 border-border hover:border-primary/50 transition-colors">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">Create Custom Workflow</h3>
          <p className="text-foreground/60 mb-4">
            Build a workflow from scratch with our visual builder
          </p>
          {canManage && (
            <Button variant="outline">
              Start from Scratch
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}