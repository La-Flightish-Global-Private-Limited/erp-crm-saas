"use client"

import { useState, useEffect } from "react"
import { getCurrentUser } from "@/lib/auth"
import {

  getWorkflows,
  saveWorkflow,
  deleteWorkflow,
  getRoutingRules,
  saveRoutingRule,
  deleteRoutingRule,
  testWorkflow,
  type Workflow,
  type LeadRoutingRule,
  type WorkflowTrigger,
  type WorkflowActionType,
  type WorkflowTestResult,
  type WorkflowConditionGroup,
} from "@/lib/workflows"
import { getUsers } from "@/lib/auth"
import { canUserPerform } from "@/lib/rbac"
import { showToast } from "@/lib/toast"
import { ConditionBuilder } from "@/components/workflows/condition-builder"
import { VisualWorkflowBuilder } from "@/components/workflows/visual-workflow-builder"
import { WorkflowAnalytics } from "@/components/workflows/workflow-analytics"
import { WorkflowTemplates } from "@/components/workflows/workflow-templates"
import { WorkflowExecutionMonitor } from "@/components/workflows/workflow-execution-monitor"
import { WorkflowTriggerSimulator } from "@/components/workflows/workflow-trigger-simulator"
import { WorkflowPerformanceOptimizer } from "@/components/workflows/workflow-performance-optimizer"
import { WorkflowMarketplace } from "@/components/workflows/workflow-marketplace"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function WorkflowsPage() {
  const [user, setUser] = useState(getCurrentUser())
  const [activeTab, setActiveTab] = useState<"workflows" | "templates" | "analytics" | "monitor" | "routing" | "marketplace">("workflows")
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [routingRules, setRoutingRules] = useState<LeadRoutingRule[]>([])
  const [showWorkflowModal, setShowWorkflowModal] = useState(false)
  const [showRoutingModal, setShowRoutingModal] = useState(false)
  const [showTestModal, setShowTestModal] = useState(false)
  const [editingWorkflow, setEditingWorkflow] = useState<Workflow | null>(null)
  const [editingRule, setEditingRule] = useState<LeadRoutingRule | null>(null)
  const [testingWorkflow, setTestingWorkflow] = useState<Workflow | null>(null)
  const [testData, setTestData] = useState<string>("{}")
  const [testResult, setTestResult] = useState<WorkflowTestResult | null>(null)
  const [users, setUsers] = useState(getUsers(user?.tenantId || ""))
  const [useAdvancedConditions, setUseAdvancedConditions] = useState(false)
  const [useVisualBuilder, setUseVisualBuilder] = useState(false)

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = () => {
    if (!user) return
    setWorkflows(getWorkflows(user.tenantId))
    setRoutingRules(getRoutingRules(user.tenantId))
  }

  const handleCreateWorkflow = () => {
    setEditingWorkflow({
      id: Date.now().toString(),
      name: "",
      description: "",
      enabled: true,
      trigger: "lead_created",
      conditions: [],
      actions: [],
      priority: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tenantId: user!.tenantId,
    })
    setUseAdvancedConditions(false)
    setUseVisualBuilder(false)
    setShowWorkflowModal(true)
  }

  const handleCreateRoutingRule = () => {
    setEditingRule({
      id: Date.now().toString(),
      name: "",
      enabled: true,
      priority: 1,
      conditions: [],
      assignmentType: "specific_user",
      tenantId: user!.tenantId,
    })
    setShowRoutingModal(true)
  }

  const handleSaveWorkflow = () => {
    if (!editingWorkflow) return
    saveWorkflow(editingWorkflow)
    setShowWorkflowModal(false)
    setEditingWorkflow(null)
    setUseVisualBuilder(false)
    loadData()
    showToast("Workflow saved successfully", "success")
  }

  const handleSaveRoutingRule = () => {
    if (!editingRule) return
    saveRoutingRule(editingRule)
    setShowRoutingModal(false)
    setEditingRule(null)
    loadData()
    showToast("Routing rule saved successfully", "success")
  }

  const handleDeleteWorkflow = (id: string) => {
    deleteWorkflow(id)
    loadData()
    showToast("Workflow deleted successfully", "success")
  }

  const handleDeleteRoutingRule = (id: string) => {
    deleteRoutingRule(id)
    loadData()
    showToast("Routing rule deleted successfully", "success")
  }

  const handleToggleWorkflow = (workflow: Workflow) => {
    saveWorkflow({ ...workflow, enabled: !workflow.enabled })
    loadData()
    showToast(`Workflow ${workflow.enabled ? "disabled" : "enabled"}`, "success")
  }

  const handleToggleRoutingRule = (rule: LeadRoutingRule) => {
    saveRoutingRule({ ...rule, enabled: !rule.enabled })
    loadData()
    showToast(`Routing rule ${rule.enabled ? "disabled" : "enabled"}`, "success")
  }

  const handleUseTemplate = (template: any) => {
    setEditingWorkflow({
      id: Date.now().toString(),
      ...template.workflow,
      enabled: true,
      priority: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tenantId: user!.tenantId,
    } as Workflow)
    setUseAdvancedConditions(!!template.workflow.conditionGroups)
    setUseVisualBuilder(false)
    setShowWorkflowModal(true)
  }

  const addCondition = () => {
    if (!editingWorkflow) return
    setEditingWorkflow({
      ...editingWorkflow,
      conditions: [...editingWorkflow.conditions, { field: "", operator: "equals", value: "" }],
    })
  }

  const addAction = () => {
    if (!editingWorkflow) return
    setEditingWorkflow({
      ...editingWorkflow,
      actions: [...editingWorkflow.actions, { id: Date.now().toString(), type: "send_email", config: {} }],
    })
  }

  const removeAction = (actionId: string) => {
    if (!editingWorkflow) return
    setEditingWorkflow({
      ...editingWorkflow,
      actions: editingWorkflow.actions.filter((a) => a.id !== actionId),
    })
  }

  const addRoutingCondition = () => {
    if (!editingRule) return
    setEditingRule({
      ...editingRule,
      conditions: [...editingRule.conditions, { field: "", operator: "equals", value: "" }],
    })
  }

  const canManage = user && canUserPerform(user, "manage_integrations")

  const handleTestWorkflow = (workflow: Workflow) => {
    setTestingWorkflow(workflow)
    setTestData(JSON.stringify({
      leadId: "lead_123",
      name: "John Doe",
      email: "john@example.com",
      source: "website",
      status: "new",
      estimatedValue: 15000
    }, null, 2))
    setTestResult(null)
    setShowTestModal(true)
  }

  const runTest = () => {
    if (!testingWorkflow) return
    try {
      const data = JSON.parse(testData)
      const result = testWorkflow(testingWorkflow, data)
      setTestResult(result)
    } catch (error) {
      showToast("Invalid JSON in test data", "error")
    }
  }

  return (
    <div>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Professional Workflow Management</h1>
          <p className="text-foreground/70 text-lg">Build, monitor, and optimize automated workflows with visual tools</p>
        </div>

        <div className="flex gap-1 mb-8 border-b border-border-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab("workflows")}
            className={`px-6 py-3 font-semibold transition-colors whitespace-nowrap ${
              activeTab === "workflows"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Workflows
            </div>
          </button>
          <button
            onClick={() => setActiveTab("templates")}
            className={`px-6 py-3 font-semibold transition-colors whitespace-nowrap ${
              activeTab === "templates"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Templates
            </div>
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-6 py-3 font-semibold transition-colors whitespace-nowrap ${
              activeTab === "analytics"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Analytics
            </div>
          </button>
          <button
            onClick={() => setActiveTab("monitor")}
            className={`px-6 py-3 font-semibold transition-colors whitespace-nowrap ${
              activeTab === "monitor"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Monitor
            </div>
          </button>
          <button
            onClick={() => setActiveTab("routing")}
            className={`px-6 py-3 font-semibold transition-colors whitespace-nowrap ${
              activeTab === "routing"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Lead Routing
            </div>
          </button>
          <button
            onClick={() => setActiveTab("marketplace")}
            className={`px-6 py-3 font-semibold transition-colors whitespace-nowrap ${
              activeTab === "marketplace"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Marketplace
            </div>
          </button>
        </div>

        {activeTab === "templates" && (
          <WorkflowTemplates onUseTemplate={handleUseTemplate} canManage={canManage} />
        )}

        {activeTab === "analytics" && (
          <div className="space-y-6">
            <WorkflowAnalytics />
            <WorkflowPerformanceOptimizer />
          </div>
        )}

        {activeTab === "monitor" && (
          <div className="space-y-6">
            <WorkflowExecutionMonitor />
            <WorkflowTriggerSimulator />
          </div>
        )}

        {activeTab === "workflows" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">Active Workflows</h2>
              {canManage && (
                <button
                  onClick={handleCreateWorkflow}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Workflow
                </button>
              )}
            </div>

            <div className="space-y-4">
              {workflows.length === 0 ? (
                <div className="bg-card rounded-xl border border-border-2 p-16 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                    <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No workflows created yet</h3>
                  <p className="text-foreground/70 mb-6">Start automating your processes by creating your first workflow</p>
                  {canManage && (
                    <button
                      onClick={handleCreateWorkflow}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Create Your First Workflow
                    </button>
                  )}
                </div>
              ) : (
                workflows.map((workflow) => (
                  <div key={workflow.id} className="bg-card rounded-xl border border-border-2 p-6 hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </div>
                          <h3 className="text-xl font-semibold text-foreground">{workflow.name}</h3>
                          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                            workflow.enabled
                              ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                              : "bg-muted text-foreground/70"
                          }`}>
                            {workflow.enabled ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="text-foreground/70 mb-4 leading-relaxed">{workflow.description}</p>
                        <div className="flex gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                            </svg>
                            <span className="text-foreground/70">
                              Trigger: <span className="font-semibold text-foreground">{workflow.trigger.replace(/_/g, " ")}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                            <span className="text-foreground/70">
                              <span className="font-semibold text-foreground">{workflow.conditions.length}</span> conditions
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                            <span className="text-foreground/70">
                              <span className="font-semibold text-foreground">{workflow.actions.length}</span> actions
                            </span>
                          </div>
                        </div>
                      </div>
                      {canManage && (
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleTestWorkflow(workflow)}
                            className="px-4 py-2 text-sm border border-border-2 text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            Test
                          </button>
                          <button
                            onClick={() => handleToggleWorkflow(workflow)}
                            className="px-4 py-2 text-sm border border-border-2 text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            {workflow.enabled ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => {
                              setEditingWorkflow(workflow)
                              setUseAdvancedConditions(!!workflow.conditionGroups)
                              setUseVisualBuilder(false)
                              setShowWorkflowModal(true)
                            }}
                            className="px-4 py-2 text-sm border border-border-2 text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteWorkflow(workflow.id)}
                            className="px-4 py-2 text-sm border border-2-destructive text-destructive rounded-lg hover:bg-destructive/10 font-semibold transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "marketplace" && (
          <WorkflowMarketplace />
        )}

        {activeTab === "routing" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">Lead Routing Rules</h2>
              {canManage && (
                <button
                  onClick={handleCreateRoutingRule}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Routing Rule
                </button>
              )}
            </div>

            <div className="space-y-4">
              {routingRules.length === 0 ? (
                <div className="bg-card rounded-xl border border-border-2 p-16 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                    <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No routing rules created yet</h3>
                  <p className="text-foreground/70 mb-6">Automate lead assignment with intelligent routing rules</p>
                  {canManage && (
                    <button
                      onClick={handleCreateRoutingRule}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Create Your First Rule
                    </button>
                  )}
                </div>
              ) : (
                routingRules.map((rule) => (
                  <div key={rule.id} className="bg-card rounded-xl border border-border-2 p-6 hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                            </svg>
                          </div>
                          <h3 className="text-xl font-semibold text-foreground">{rule.name}</h3>
                          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                            rule.enabled
                              ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                              : "bg-muted text-foreground/70"
                          }`}>
                            {rule.enabled ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <div className="flex gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <span className="text-foreground/70">
                              Type: <span className="font-semibold text-foreground">{rule.assignmentType.replace("_", " ")}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                            </svg>
                            <span className="text-foreground/70">
                              Priority: <span className="font-semibold text-foreground">{rule.priority}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                            <span className="text-foreground/70">
                              <span className="font-semibold text-foreground">{rule.conditions.length}</span> conditions
                            </span>
                          </div>
                        </div>
                      </div>
                      {canManage && (
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleToggleRoutingRule(rule)}
                            className="px-4 py-2 text-sm border border-border-2 text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            {rule.enabled ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => {
                              setEditingRule(rule)
                              setShowRoutingModal(true)
                            }}
                            className="px-4 py-2 text-sm border border-border-2 text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteRoutingRule(rule.id)}
                            className="px-4 py-2 text-sm border border-2-destructive text-destructive rounded-lg hover:bg-destructive/10 font-semibold transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {showWorkflowModal && editingWorkflow && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto shadow-2xl border border-border-2">
              <div className="p-6 border-b border-border-2 sticky top-0 bg-card z-10">
                <h2 className="text-2xl font-bold text-foreground">{editingWorkflow.name || "New Workflow"}</h2>
              </div>
              <div className="p-6 space-y-6">
                <input
                  type="text"
                  placeholder="Workflow Name"
                  value={editingWorkflow.name}
                  onChange={(e) => setEditingWorkflow({ ...editingWorkflow, name: e.target.value })}
                  className="w-full px-4 py-3 border border-2-input rounded-lg bg-background text-foreground"
                />
                <textarea
                  placeholder="Description"
                  value={editingWorkflow.description}
                  onChange={(e) => setEditingWorkflow({ ...editingWorkflow, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-2-input rounded-lg bg-background text-foreground resize-none"
                />

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Trigger Event</label>
                  <select
                    value={editingWorkflow.trigger}
                    onChange={(e) => setEditingWorkflow({ ...editingWorkflow, trigger: e.target.value as WorkflowTrigger })}
                    className="w-full px-4 py-3 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="lead_created">Lead Created</option>
                    <option value="quote_accepted">Quote Accepted</option>
                    <option value="invoice_overdue">Invoice Overdue</option>
                    <option value="stock_low">Stock Low</option>
                  </select>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3">
                    <label className="block text-sm font-semibold text-foreground">Advanced Conditions</label>
                    <input
                      type="checkbox"
                      checked={useAdvancedConditions}
                      onChange={(e) => setUseAdvancedConditions(e.target.checked)}
                      className="h-5 w-5 text-primary focus:ring-primary border-border-2 rounded"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="block text-sm font-semibold text-foreground">Visual Builder</label>
                    <input
                      type="checkbox"
                      checked={useVisualBuilder}
                      onChange={(e) => setUseVisualBuilder(e.target.checked)}
                      className="h-5 w-5 text-primary focus:ring-primary border-border-2 rounded"
                    />
                  </div>
                </div>

                {useVisualBuilder ? (
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Visual Workflow Builder</h3>
                    <VisualWorkflowBuilder workflow={editingWorkflow} onChange={setEditingWorkflow} />
                  </div>
                ) : useAdvancedConditions ? (
                  <ConditionBuilder
                    conditionGroup={editingWorkflow.conditionGroups?.[0] || {
                      id: "root",
                      logic: "AND",
                      conditions: editingWorkflow.conditions,
                      groups: []
                    }}
                    onChange={(group: WorkflowConditionGroup) =>
                      setEditingWorkflow({ ...editingWorkflow, conditionGroups: [group], conditions: group.conditions })
                    }
                  />
                ) : (
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-foreground">Conditions</h3>
                      <button
                        onClick={addCondition}
                        className="text-sm px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all duration-200"
                      >
                        Add Condition
                      </button>
                    </div>
                    {editingWorkflow.conditions.map((condition, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          placeholder="Field"
                          value={condition.field}
                          onChange={(e) => {
                            const newConditions = [...editingWorkflow.conditions]
                            newConditions[index].field = e.target.value
                            setEditingWorkflow({ ...editingWorkflow, conditions: newConditions })
                          }}
                          className="flex-1 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                        />
                        <select
                          value={condition.operator}
                          onChange={(e) => {
                            const newConditions = [...editingWorkflow.conditions]
                            newConditions[index].operator = e.target.value as any
                            setEditingWorkflow({ ...editingWorkflow, conditions: newConditions })
                          }}
                          className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                        >
                          <option value="equals">Equals</option>
                          <option value="contains">Contains</option>
                          <option value="greater_than">Greater Than</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Value"
                          value={condition.value}
                          onChange={(e) => {
                            const newConditions = [...editingWorkflow.conditions]
                            newConditions[index].value = e.target.value
                            setEditingWorkflow({ ...editingWorkflow, conditions: newConditions })
                          }}
                          className="flex-1 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {!useVisualBuilder && (
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-foreground">Actions</h3>
                      <button
                        onClick={addAction}
                        className="text-sm px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all duration-200"
                      >
                        Add Action
                      </button>
                    </div>
                    {editingWorkflow.actions.map((action, index) => (
                      <div key={action.id} className="mb-4 p-4 border border-border-2 rounded-lg bg-muted/30">
                        <div className="flex justify-between items-center mb-3">
                          <label className="text-sm font-semibold text-foreground">Action Type</label>
                          <button
                            onClick={() => removeAction(action.id)}
                            className="text-sm text-destructive hover:text-destructive/80"
                          >
                            Remove
                          </button>
                        </div>
                        <select
                          value={action.type}
                          onChange={(e) => {
                            const newActions = [...editingWorkflow.actions]
                            newActions[index].type = e.target.value as WorkflowActionType
                            newActions[index].config = {}
                            setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                          }}
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm mb-3"
                        >
                          <option value="send_email">Send Email</option>
                          <option value="send_sms">Send SMS</option>
                          <option value="create_task">Create Task</option>
                          <option value="delay">Delay</option>
                          <option value="webhook">Webhook</option>
                        </select>

                        {action.type === "send_email" && (
                          <input
                            type="text"
                            placeholder="Email Template ID"
                            value={action.config.emailTemplate || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.emailTemplate = e.target.value
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                          />
                        )}

                        {action.type === "delay" && (
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              placeholder="Days"
                              value={action.config.delayDays || ""}
                              onChange={(e) => {
                                const newActions = [...editingWorkflow.actions]
                                newActions[index].config.delayDays = parseInt(e.target.value) || 0
                                setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                              }}
                              className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                            />
                            <input
                              type="number"
                              placeholder="Hours"
                              value={action.config.delayHours || ""}
                              onChange={(e) => {
                                const newActions = [...editingWorkflow.actions]
                                newActions[index].config.delayHours = parseInt(e.target.value) || 0
                                setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                              }}
                              className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-6 border-t border-border-2 flex justify-end gap-3 sticky bottom-0 bg-card">
                <button
                  onClick={() => {
                    setShowWorkflowModal(false)
                    setEditingWorkflow(null)
                    setUseVisualBuilder(false)
                  }}
                  className="px-6 py-2.5 border border-border-2 text-foreground rounded-lg hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveWorkflow}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Save Workflow
                </button>
              </div>
            </div>
          </div>
        )}

        {showRoutingModal && editingRule && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-border-2">
              <div className="p-6 border-b border-border-2">
                <h2 className="text-2xl font-bold text-foreground">{editingRule.name || "New Routing Rule"}</h2>
              </div>
              <div className="p-6 space-y-6">
                <input
                  type="text"
                  placeholder="Rule Name"
                  value={editingRule.name}
                  onChange={(e) => setEditingRule({ ...editingRule, name: e.target.value })}
                  className="w-full px-4 py-3 border border-2-input rounded-lg bg-background text-foreground"
                />
                <select
                  value={editingRule.assignmentType}
                  onChange={(e) => setEditingRule({ ...editingRule, assignmentType: e.target.value as any })}
                  className="w-full px-4 py-3 border border-2-input rounded-lg bg-background text-foreground"
                >
                  <option value="specific_user">Specific User</option>
                  <option value="round_robin">Round Robin</option>
                </select>
                <input
                  type="number"
                  placeholder="Priority"
                  value={editingRule.priority}
                  onChange={(e) => setEditingRule({ ...editingRule, priority: parseInt(e.target.value) || 1 })}
                  className="w-full px-4 py-3 border border-2-input rounded-lg bg-background text-foreground"
                />
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-foreground">Conditions</h3>
                    <button
                      onClick={addRoutingCondition}
                      className="text-sm px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all duration-200"
                    >
                      Add Condition
                    </button>
                  </div>
                  {editingRule.conditions.map((condition, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Field"
                        value={condition.field}
                        onChange={(e) => {
                          const newConditions = [...editingRule.conditions]
                          newConditions[index].field = e.target.value
                          setEditingRule({ ...editingRule, conditions: newConditions })
                        }}
                        className="flex-1 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                      />
                      <select
                        value={condition.operator}
                        onChange={(e) => {
                          const newConditions = [...editingRule.conditions]
                          newConditions[index].operator = e.target.value as any
                          setEditingRule({ ...editingRule, conditions: newConditions })
                        }}
                        className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                      >
                        <option value="equals">Equals</option>
                        <option value="contains">Contains</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Value"
                        value={condition.value}
                        onChange={(e) => {
                          const newConditions = [...editingRule.conditions]
                          newConditions[index].value = e.target.value
                          setEditingRule({ ...editingRule, conditions: newConditions })
                        }}
                        className="flex-1 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-6 border-t border-border-2 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowRoutingModal(false)
                    setEditingRule(null)
                  }}
                  className="px-6 py-2.5 border border-border-2 text-foreground rounded-lg hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveRoutingRule}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Save Rule
                </button>
              </div>
            </div>
          </div>
        )}

        {showTestModal && testingWorkflow && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-border-2">
              <div className="p-6 border-b border-border-2">
                <h2 className="text-2xl font-bold text-foreground">Test Workflow: {testingWorkflow.name}</h2>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Test Data (JSON)</label>
                  <textarea
                    value={testData}
                    onChange={(e) => setTestData(e.target.value)}
                    rows={10}
                    className="w-full px-4 py-3 border border-2-input rounded-lg bg-background text-foreground font-mono text-sm"
                  />
                </div>
                <button
                  onClick={runTest}
                  className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Run Test
                </button>
                {testResult && (
                  <div className={`p-4 rounded-lg border-2 ${
                    testResult.conditionsMet
                      ? "bg-green-50 dark:bg-green-900/20 border-green-500"
                      : "bg-red-50 dark:bg-red-900/20 border-red-500"
                  }`}>
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      {testResult.conditionsMet ? "Conditions Met" : "Conditions Not Met"}
                    </h3>
                    <p className="text-foreground/70">
                      {testResult.conditionsMet
                        ? `Would execute ${testResult.actionsToExecute.length} actions`
                        : "Workflow would not execute"}
                    </p>
                  </div>
                )}
              </div>
              <div className="p-6 border-t border-border-2 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowTestModal(false)
                    setTestingWorkflow(null)
                    setTestResult(null)
                  }}
                  className="px-6 py-2.5 border border-border-2 text-foreground rounded-lg hover:bg-accent"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}