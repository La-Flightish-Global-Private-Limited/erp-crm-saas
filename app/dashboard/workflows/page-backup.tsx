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
  getWorkflowTemplates,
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
import { Collapsible } from "@/components/ui/collapsible"
import { ConditionBuilder } from "@/components/workflows/condition-builder"

export default function WorkflowsPage() {
  const [user, setUser] = useState(getCurrentUser())
  const [activeTab, setActiveTab] = useState<"workflows" | "routing">("workflows")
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

  const templates = getWorkflowTemplates()

  const handleTestWorkflow = (workflow: Workflow) => {
    setTestingWorkflow(workflow)
    setTestData(JSON.stringify(getSampleDataForTrigger(workflow.trigger), null, 2))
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

  const getSampleDataForTrigger = (trigger: WorkflowTrigger): Record<string, any> => {
    const samples: Record<WorkflowTrigger, Record<string, any>> = {
      lead_created: {
        leadId: "lead_123",
        name: "John Doe",
        email: "john@example.com",
        source: "website",
        status: "new",
        estimatedValue: 15000,
        createdAt: new Date().toISOString(),
      },
      lead_updated: {
        leadId: "lead_123",
        status: "contacted",
        previousStatus: "new",
        updatedAt: new Date().toISOString(),
      },
      deal_created: {
        dealId: "deal_123",
        name: "Enterprise Deal",
        value: 50000,
        stage: "proposal",
        probability: 60,
      },
      deal_stage_changed: {
        dealId: "deal_123",
        stage: "negotiation",
        previousStage: "proposal",
      },
      contact_created: {
        contactId: "contact_123",
        name: "Jane Smith",
        email: "jane@example.com",
        company: "Acme Corp",
      },
      quote_accepted: {
        quoteId: "quote_123",
        customerId: "customer_123",
        total: 25000,
        acceptedAt: new Date().toISOString(),
      },
      quote_rejected: {
        quoteId: "quote_123",
        customerId: "customer_123",
        reason: "Price too high",
      },
      invoice_created: {
        invoiceId: "invoice_123",
        customerId: "customer_123",
        amount: 25000,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      invoice_overdue: {
        invoiceId: "invoice_123",
        customerId: "customer_123",
        amount: 25000,
        daysOverdue: 7,
        invoiceNumber: "INV-2024-001",
      },
      payment_received: {
        paymentId: "payment_123",
        invoiceId: "invoice_123",
        amount: 25000,
        method: "bank_transfer",
      },
      order_created: {
        orderId: "order_123",
        customerId: "customer_123",
        total: 15000,
        items: 5,
        orderNumber: "ORD-2024-001",
      },
      order_shipped: {
        orderId: "order_123",
        trackingNumber: "TRACK123456",
        carrier: "FedEx",
        shippedAt: new Date().toISOString(),
      },
      stock_low: {
        productId: "product_123",
        productName: "Widget Pro",
        currentStock: 5,
        reorderPoint: 20,
        sku: "WGT-PRO-001",
      },
      vendor_performance_low: {
        vendorId: "vendor_123",
        vendorName: "Supplier Inc",
        performanceScore: 65,
        onTimeDelivery: 70,
        qualityScore: 60,
      },
      scheduled: {
        scheduledAt: new Date().toISOString(),
        type: "daily",
      },
    }

    return samples[trigger] || {}
  }

  const formatExecutionTime = (ms: number): string => {
    if (ms < 1000) return `${ms}ms`
    if (ms < 60000) return `${Math.round(ms / 1000)}s`
    if (ms < 3600000) return `${Math.round(ms / 60000)}m`
    if (ms < 86400000) return `${Math.round(ms / 3600000)}h`
    return `${Math.round(ms / 86400000)}d`
  }

  return (
    <div><div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Workflows & Lead Routing</h1>
          <p className="text-foreground/70 text-lg">Automate lead assignment and create custom workflows</p>
        </div>

        <div className="flex gap-1 mb-8 border-b border-border">
          <button
            onClick={() => setActiveTab("workflows")}
            className={`px-6 py-3 font-semibold transition-colors ${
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
            onClick={() => setActiveTab("routing")}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === "routing"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                />
              </svg>
              Lead Routing Rules
            </div>
          </button>
        </div>

        {activeTab === "workflows" && (
          <div>
            <Collapsible title="Workflow Templates" defaultOpen={true} className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                {templates.map((template, index) => (
                  <div
                    key={index}
                    className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                      </div>
                      <h3 className="font-semibold text-foreground text-lg">{template.name}</h3>
                    </div>
                    <p className="text-foreground/70 mb-6 leading-relaxed">{template.description}</p>
                    {canManage && (
                      <button
                        onClick={() => handleUseTemplate(template)}
                        className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                      >
                        Use Template
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </Collapsible>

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
                <div className="bg-card rounded-xl border border-border p-16 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                    <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No workflows created yet</h3>
                  <p className="text-foreground/70 mb-6">
                    Start automating your processes by creating your first workflow
                  </p>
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
                  <div
                    key={workflow.id}
                    className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 10V3L4 14h7v7l9-11h-7z"
                              />
                            </svg>
                          </div>
                          <h3 className="text-xl font-semibold text-foreground">{workflow.name}</h3>
                          <span
                            className={`text-xs px-3 py-1 rounded-full font-semibold ${
                              workflow.enabled
                                ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                                : "bg-muted text-foreground/70"
                            }`}
                          >
                            {workflow.enabled ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="text-foreground/70 mb-4 leading-relaxed">{workflow.description}</p>
                        <div className="flex gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-foreground/60"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                              />
                            </svg>
                            <span className="text-foreground/70">
                              Trigger:{" "}
                              <span className="font-semibold text-foreground">
                                {workflow.trigger.replace(/_/g, " ")}
                              </span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-foreground/60"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                              />
                            </svg>
                            <span className="text-foreground/70">
                              <span className="font-semibold text-foreground">{workflow.conditions.length}</span>{" "}
                              conditions
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-foreground/60"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                              />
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
                            className="px-4 py-2 text-sm border border-border text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            Test
                          </button>
                          <button
                            onClick={() => handleToggleWorkflow(workflow)}
                            className="px-4 py-2 text-sm border border-border text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            {workflow.enabled ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => {
                              setEditingWorkflow(workflow)
                              setUseAdvancedConditions(!!workflow.conditionGroups)
                              setShowWorkflowModal(true)
                            }}
                            className="px-4 py-2 text-sm border border-border text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteWorkflow(workflow.id)}
                            className="px-4 py-2 text-sm border border-destructive text-destructive rounded-lg hover:bg-destructive/10 font-semibold transition-colors"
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
                <div className="bg-card rounded-xl border border-border p-16 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                    <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                      />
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
                  <div
                    key={rule.id}
                    className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                              />
                            </svg>
                          </div>
                          <h3 className="text-xl font-semibold text-foreground">{rule.name}</h3>
                          <span
                            className={`text-xs px-3 py-1 rounded-full font-semibold ${
                              rule.enabled
                                ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                                : "bg-muted text-foreground/70"
                            }`}
                          >
                            {rule.enabled ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <div className="flex gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-foreground/60"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                              />
                            </svg>
                            <span className="text-foreground/70">
                              Type:{" "}
                              <span className="font-semibold text-foreground">
                                {rule.assignmentType.replace("_", " ")}
                              </span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-foreground/60"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
                              />
                            </svg>
                            <span className="text-foreground/70">
                              Priority: <span className="font-semibold text-foreground">{rule.priority}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-foreground/60"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                              />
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
                            className="px-4 py-2 text-sm border border-border text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            {rule.enabled ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => {
                              setEditingRule(rule)
                              setShowRoutingModal(true)
                            }}
                            className="px-4 py-2 text-sm border border-border text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteRoutingRule(rule.id)}
                            className="px-4 py-2 text-sm border border-destructive text-destructive rounded-lg hover:bg-destructive/10 font-semibold transition-colors"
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
            <div className="bg-card rounded-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl border border-border">
              <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{editingWorkflow.name || "New Workflow"}</h2>
                </div>
              </div>
              <div className="p-6 space-y-6">
                <input
                  type="text"
                  placeholder="Workflow Name"
                  value={editingWorkflow.name}
                  onChange={(e) => setEditingWorkflow({ ...editingWorkflow, name: e.target.value })}
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
                <textarea
                  placeholder="Description"
                  value={editingWorkflow.description}
                  onChange={(e) => setEditingWorkflow({ ...editingWorkflow, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                />

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Trigger Event</label>
                  <select
                    value={editingWorkflow.trigger}
                    onChange={(e) =>
                      setEditingWorkflow({ ...editingWorkflow, trigger: e.target.value as WorkflowTrigger })
                    }
                    className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  >
                    <optgroup label="CRM Events">
                      <option value="lead_created">Lead Created</option>
                      <option value="lead_updated">Lead Updated</option>
                      <option value="deal_created">Deal Created</option>
                      <option value="deal_stage_changed">Deal Stage Changed</option>
                      <option value="contact_created">Contact Created</option>
                    </optgroup>
                    <optgroup label="Sales Events">
                      <option value="quote_accepted">Quote Accepted</option>
                      <option value="quote_rejected">Quote Rejected</option>
                      <option value="order_created">Order Created</option>
                      <option value="order_shipped">Order Shipped</option>
                    </optgroup>
                    <optgroup label="Finance Events">
                      <option value="invoice_created">Invoice Created</option>
                      <option value="invoice_overdue">Invoice Overdue</option>
                      <option value="payment_received">Payment Received</option>
                    </optgroup>
                    <optgroup label="Inventory Events">
                      <option value="stock_low">Stock Low</option>
                    </optgroup>
                    <optgroup label="Vendor Events">
                      <option value="vendor_performance_low">Vendor Performance Low</option>
                    </optgroup>
                    <optgroup label="Other">
                      <option value="scheduled">Scheduled</option>
                    </optgroup>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <label className="block text-sm font-semibold text-foreground">Advanced Conditions</label>
                  <input
                    type="checkbox"
                    checked={useAdvancedConditions}
                    onChange={(e) => setUseAdvancedConditions(e.target.checked)}
                    className="h-5 w-5 text-primary focus:ring-primary border-border rounded"
                  />
                </div>

                {useAdvancedConditions ? (
                  <ConditionBuilder
                    conditionGroups={editingWorkflow.conditionGroups || []}
                    onConditionGroupsChange={(groups: WorkflowConditionGroup[]) =>
                      setEditingWorkflow({ ...editingWorkflow, conditionGroups: groups })
                    }
                  />
                ) : (
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-foreground flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                          />
                        </svg>
                        Conditions
                      </h3>
                      <button
                        onClick={addCondition}
                        className="text-sm px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 font-semibold transition-colors"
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
                          className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        />
                        <select
                          value={condition.operator}
                          onChange={(e) => {
                            const newConditions = [...editingWorkflow.conditions]
                            newConditions[index].operator = e.target.value as any
                            setEditingWorkflow({ ...editingWorkflow, conditions: newConditions })
                          }}
                          className="px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        >
                          <option value="equals">Equals</option>
                          <option value="not_equals">Not Equals</option>
                          <option value="contains">Contains</option>
                          <option value="greater_than">Greater Than</option>
                          <option value="less_than">Less Than</option>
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
                          className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                        />
                      </svg>
                      Actions
                    </h3>
                    <button
                      onClick={addAction}
                      className="text-sm px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 font-semibold transition-colors"
                    >
                      Add Action
                    </button>
                  </div>
                  {editingWorkflow.actions.map((action, index) => (
                    <div key={action.id} className="mb-4 p-4 border border-border rounded-lg bg-muted/30">
                      <div className="flex justify-between items-center mb-3">
                        <label className="text-sm font-semibold text-foreground">Action Type</label>
                        <button
                          onClick={() => removeAction(action.id)}
                          className="text-sm text-destructive hover:text-destructive/80 font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                      <select
                        value={action.type}
                        onChange={(e) => {
                          const newActions = [...editingWorkflow.actions]
                          newActions[index].type = e.target.value as WorkflowActionType
                          newActions[index].config = {} // Reset config when type changes
                          setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                        }}
                        className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm mb-3"
                      >
                        <optgroup label="Communication">
                          <option value="send_email">Send Email</option>
                          <option value="send_sms">Send SMS</option>
                          <option value="send_slack">Send Slack Message</option>
                          <option value="send_in_app_notification">Send In-App Notification</option>
                        </optgroup>
                        <optgroup label="Task Management">
                          <option value="create_task">Create Task</option>
                          <option value="assign_to_user">Assign to User</option>
                          <option value="update_status">Update Status</option>
                          <option value="add_tag">Add Tag</option>
                        </optgroup>
                        <optgroup label="Document Generation">
                          <option value="create_invoice">Create Invoice</option>
                          <option value="create_purchase_order">Create Purchase Order</option>
                          <option value="generate_pdf">Generate PDF</option>
                        </optgroup>
                        <optgroup label="System">
                          <option value="update_field">Update Field</option>
                          <option value="update_inventory">Update Inventory</option>
                          <option value="delay">Delay</option>
                          <option value="webhook">Webhook</option>
                        </optgroup>
                      </select>

                      {/* Dynamic configuration based on action type */}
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
                          className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        />
                      )}

                      {action.type === "send_sms" && (
                        <textarea
                          placeholder="SMS Message"
                          value={action.config.smsMessage || ""}
                          onChange={(e) => {
                            const newActions = [...editingWorkflow.actions]
                            newActions[index].config.smsMessage = e.target.value
                            setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                          }}
                          rows={2}
                          className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm resize-none"
                        />
                      )}

                      {action.type === "send_slack" && (
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Slack Channel (e.g., #general)"
                            value={action.config.slackChannel || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.slackChannel = e.target.value
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                          />
                          <textarea
                            placeholder="Slack Message"
                            value={action.config.slackMessage || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.slackMessage = e.target.value
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            rows={2}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm resize-none"
                          />
                        </div>
                      )}

                      {action.type === "send_in_app_notification" && (
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Notification Title"
                            value={action.config.notificationTitle || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.notificationTitle = e.target.value
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                          />
                          <textarea
                            placeholder="Notification Message"
                            value={action.config.notificationMessage || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.notificationMessage = e.target.value
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            rows={2}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm resize-none"
                          />
                        </div>
                      )}

                      {action.type === "create_task" && (
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Task Title"
                            value={action.config.taskTitle || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.taskTitle = e.target.value
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                          />
                          <textarea
                            placeholder="Task Description"
                            value={action.config.taskDescription || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.taskDescription = e.target.value
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            rows={2}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm resize-none"
                          />
                        </div>
                      )}

                      {action.type === "assign_to_user" && (
                        <select
                          value={action.config.userId || ""}
                          onChange={(e) => {
                            const newActions = [...editingWorkflow.actions]
                            newActions[index].config.userId = e.target.value
                            setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                          }}
                          className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        >
                          <option value="">Select User</option>
                          {users.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name}
                            </option>
                          ))}
                        </select>
                      )}

                      {action.type === "update_status" && (
                        <input
                          type="text"
                          placeholder="New Status"
                          value={action.config.status || ""}
                          onChange={(e) => {
                            const newActions = [...editingWorkflow.actions]
                            newActions[index].config.status = e.target.value
                            setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                          }}
                          className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        />
                      )}

                      {action.type === "add_tag" && (
                        <input
                          type="text"
                          placeholder="Tag Name"
                          value={action.config.tag || ""}
                          onChange={(e) => {
                            const newActions = [...editingWorkflow.actions]
                            newActions[index].config.tag = e.target.value
                            setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                          }}
                          className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        />
                      )}

                      {action.type === "generate_pdf" && (
                        <select
                          value={action.config.documentType || ""}
                          onChange={(e) => {
                            const newActions = [...editingWorkflow.actions]
                            newActions[index].config.documentType = e.target.value as any
                            setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                          }}
                          className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        >
                          <option value="">Select Document Type</option>
                          <option value="invoice">Invoice</option>
                          <option value="quote">Quote</option>
                          <option value="contract">Contract</option>
                          <option value="po">Purchase Order</option>
                        </select>
                      )}

                      {action.type === "delay" && (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            placeholder="Days"
                            value={action.config.delayDays || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.delayDays = Number.parseInt(e.target.value) || 0
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                          />
                          <input
                            type="number"
                            placeholder="Hours"
                            value={action.config.delayHours || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.delayHours = Number.parseInt(e.target.value) || 0
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                          />
                        </div>
                      )}

                      {action.type === "update_inventory" && (
                        <div className="space-y-2">
                          <select
                            value={action.config.inventoryAction || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.inventoryAction = e.target.value as any
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                          >
                            <option value="">Select Action</option>
                            <option value="reserve">Reserve Stock</option>
                            <option value="release">Release Stock</option>
                            <option value="adjust">Adjust Stock</option>
                          </select>
                          <input
                            type="number"
                            placeholder="Quantity"
                            value={action.config.quantity || ""}
                            onChange={(e) => {
                              const newActions = [...editingWorkflow.actions]
                              newActions[index].config.quantity = Number.parseInt(e.target.value) || 0
                              setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                            }}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                          />
                        </div>
                      )}

                      {action.type === "webhook" && (
                        <input
                          type="url"
                          placeholder="Webhook URL"
                          value={action.config.webhookUrl || ""}
                          onChange={(e) => {
                            const newActions = [...editingWorkflow.actions]
                            newActions[index].config.webhookUrl = e.target.value
                            setEditingWorkflow({ ...editingWorkflow, actions: newActions })
                          }}
                          className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-6 border-t border-border flex justify-end gap-3 sticky bottom-0 bg-card">
                <button
                  onClick={() => {
                    setShowWorkflowModal(false)
                    setEditingWorkflow(null)
                  }}
                  className="px-6 py-2.5 border border-border text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveWorkflow}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                >
                  Save Workflow
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Test Modal */}
        {showTestModal && testingWorkflow && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-border">
              <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-foreground">Test Workflow: {testingWorkflow.name}</h2>
                  </div>
                  <button
                    onClick={() => {
                      setShowTestModal(false)
                      setTestingWorkflow(null)
                      setTestResult(null)
                    }}
                    className="p-2 hover:bg-accent rounded-lg transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Test Data (JSON)</label>
                  <textarea
                    value={testData}
                    onChange={(e) => setTestData(e.target.value)}
                    rows={10}
                    className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground font-mono text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                    placeholder='{"field": "value"}'
                  />
                  <p className="text-sm text-foreground/60 mt-2">
                    Enter sample data that matches the trigger event structure
                  </p>
                </div>

                <button
                  onClick={runTest}
                  className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                >
                  Run Test
                </button>

                {testResult && (
                  <div className="space-y-4">
                    <div
                      className={`p-4 rounded-lg border-2 ${
                        testResult.conditionsMet
                          ? "bg-green-50 dark:bg-green-900/20 border-green-500"
                          : "bg-red-50 dark:bg-red-900/20 border-red-500"
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        {testResult.conditionsMet ? (
                          <svg
                            className="w-6 h-6 text-green-600 dark:text-green-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-6 h-6 text-red-600 dark:text-red-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        )}
                        <h3 className="text-lg font-bold text-foreground">
                          {testResult.conditionsMet ? "Conditions Met" : "Conditions Not Met"}
                        </h3>
                      </div>
                      <p className="text-foreground/70">
                        {testResult.conditionsMet
                          ? `Workflow would execute ${testResult.actionsToExecute.length} actions`
                          : "Workflow would not execute - conditions failed"}
                      </p>
                    </div>

                    {testResult.warnings.length > 0 && (
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-500 rounded-lg p-4">
                        <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                          <svg
                            className="w-5 h-5 text-yellow-600 dark:text-yellow-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                          </svg>
                          Warnings
                        </h4>
                        <ul className="list-disc list-inside space-y-1">
                          {testResult.warnings.map((warning, index) => (
                            <li key={index} className="text-foreground/70">
                              {warning}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {testResult.conditionResults.length > 0 && (
                      <div className="bg-muted/30 rounded-lg p-4">
                        <h4 className="font-semibold text-foreground mb-3">Condition Results</h4>
                        <div className="space-y-2">
                          {testResult.conditionResults.map((result, index) => (
                            <div
                              key={index}
                              className={`p-3 rounded-lg border ${
                                result.result
                                  ? "bg-green-50 dark:bg-green-900/20 border-green-500"
                                  : "bg-red-50 dark:bg-red-900/20 border-red-500"
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                {result.result ? (
                                  <svg
                                    className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                ) : (
                                  <svg
                                    className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M6 18L18 6M6 6l12 12"
                                    />
                                  </svg>
                                )}
                                <div className="flex-1">
                                  <p className="font-mono text-sm text-foreground">
                                    {result.condition.field} {result.condition.operator}{" "}
                                    {JSON.stringify(result.condition.value)}
                                  </p>
                                  <p className="text-sm text-foreground/70 mt-1">{result.reason}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {testResult.conditionsMet && (
                      <div className="bg-muted/30 rounded-lg p-4">
                        <h4 className="font-semibold text-foreground mb-3">Actions to Execute</h4>
                        <div className="space-y-2">
                          {testResult.actionsToExecute.map((action, index) => (
                            <div
                              key={action.id}
                              className="flex items-center gap-3 p-3 bg-card rounded-lg border border-border"
                            >
                              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold text-foreground">{action.type.replace(/_/g, " ")}</p>
                                <p className="text-sm text-foreground/60">
                                  {Object.entries(action.config)
                                    .filter(([_, v]) => v)
                                    .map(([k, v]) => `${k}: ${v}`)
                                    .join(", ")}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-500">
                          <p className="text-sm text-foreground">
                            <span className="font-semibold">Estimated execution time:</span>{" "}
                            {formatExecutionTime(testResult.estimatedExecutionTime)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Routing Rule Modal - unchanged */}
        {showRoutingModal && editingRule && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-border">
              <div className="p-6 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                      />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{editingRule.name || "New Routing Rule"}</h2>
                </div>
              </div>
              <div className="p-6 space-y-6">
                <input
                  type="text"
                  placeholder="Rule Name"
                  value={editingRule.name}
                  onChange={(e) => setEditingRule({ ...editingRule, name: e.target.value })}
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
                <select
                  value={editingRule.assignmentType}
                  onChange={(e) => setEditingRule({ ...editingRule, assignmentType: e.target.value as any })}
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                >
                  <option value="specific_user">Specific User</option>
                  <option value="round_robin">Round Robin</option>
                  <option value="load_balanced">Load Balanced</option>
                  <option value="territory">Territory Based</option>
                </select>
                <input
                  type="number"
                  placeholder="Priority (1-10)"
                  value={editingRule.priority}
                  onChange={(e) => setEditingRule({ ...editingRule, priority: Number.parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                        />
                      </svg>
                      Conditions
                    </h3>
                    <button
                      onClick={addRoutingCondition}
                      className="text-sm px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 font-semibold transition-colors"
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
                        className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                      />
                      <select
                        value={condition.operator}
                        onChange={(e) => {
                          const newConditions = [...editingRule.conditions]
                          newConditions[index].operator = e.target.value as any
                          setEditingRule({ ...editingRule, conditions: newConditions })
                        }}
                        className="px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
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
                          const newConditions = [...editingRule.conditions]
                          newConditions[index].value = e.target.value
                          setEditingRule({ ...editingRule, conditions: newConditions })
                        }}
                        className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-6 border-t border-border flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowRoutingModal(false)
                    setEditingRule(null)
                  }}
                  className="px-6 py-2.5 border border-border text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveRoutingRule}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                >
                  Save Rule
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>)
}
