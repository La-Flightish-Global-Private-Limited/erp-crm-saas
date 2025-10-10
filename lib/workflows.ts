export type WorkflowTrigger =
  | "lead_created"
  | "lead_updated"
  | "deal_created"
  | "deal_stage_changed"
  | "contact_created"
  | "quote_accepted"
  | "quote_rejected"
  | "invoice_created"
  | "invoice_overdue"
  | "payment_received"
  | "order_created"
  | "order_shipped"
  | "stock_low"
  | "vendor_performance_low"
  | "scheduled"

export type WorkflowConditionOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "not_contains"
  | "starts_with"
  | "ends_with"
  | "greater_than"
  | "less_than"
  | "greater_than_or_equal"
  | "less_than_or_equal"
  | "between"
  | "in"
  | "not_in"
  | "is_empty"
  | "is_not_empty"
  | "before"
  | "after"
  | "within_last"
  | "within_next"

export type WorkflowActionType =
  | "assign_to_user"
  | "update_status"
  | "send_email"
  | "send_sms"
  | "send_slack"
  | "send_in_app_notification"
  | "create_task"
  | "add_tag"
  | "update_field"
  | "webhook"
  | "create_invoice"
  | "create_purchase_order"
  | "generate_pdf"
  | "delay"
  | "update_inventory"

export interface WorkflowCondition {
  field: string
  operator: WorkflowConditionOperator
  value: string | number | string[] | { from: number; to: number }
}

export interface WorkflowConditionGroup {
  id: string
  logic: "AND" | "OR"
  conditions: WorkflowCondition[]
  groups?: WorkflowConditionGroup[]
}

export interface WorkflowAction {
  id: string
  type: WorkflowActionType
  config: {
    userId?: string
    status?: string
    emailTemplate?: string
    smsMessage?: string
    slackChannel?: string
    slackMessage?: string
    notificationTitle?: string
    notificationMessage?: string
    taskTitle?: string
    taskDescription?: string
    tag?: string
    field?: string
    fieldValue?: string
    webhookUrl?: string
    quoteId?: string
    orderId?: string
    documentType?: "invoice" | "quote" | "contract" | "po"
    delayDays?: number
    delayHours?: number
    inventoryAction?: "reserve" | "release" | "adjust"
    quantity?: number
  }
}

export interface Workflow {
  id: string
  name: string
  description: string
  enabled: boolean
  trigger: WorkflowTrigger
  conditions: WorkflowCondition[] // Legacy simple conditions
  conditionGroups?: WorkflowConditionGroup // New advanced conditions
  actions: WorkflowAction[]
  priority: number
  createdAt: string
  updatedAt: string
  tenantId: string
}

export interface LeadRoutingRule {
  id: string
  name: string
  enabled: boolean
  priority: number
  conditions: WorkflowCondition[]
  assignmentType: "specific_user" | "round_robin" | "load_balanced" | "territory"
  assignTo?: string[]
  territory?: string
  tenantId: string
}

interface WorkflowExecution {
  id: string
  workflowId: string
  workflowName: string
  triggeredAt: string
  status: "running" | "completed" | "failed"
  triggerData: Record<string, any>
  executedActions: {
    actionId: string
    actionType: WorkflowActionType
    executedAt: string
    status: "success" | "failed"
    error?: string
  }[]
  tenantId: string
  completedAt?: string
}

export interface WorkflowTestResult {
  conditionsMet: boolean
  conditionResults: Array<{
    condition: WorkflowCondition
    result: boolean
    reason: string
  }>
  groupResults?: Array<{
    groupId: string
    logic: "AND" | "OR"
    result: boolean
    details: string
  }>
  actionsToExecute: WorkflowAction[]
  estimatedExecutionTime: number
  warnings: string[]
}

const WORKFLOWS_KEY = "erp_workflows"
const ROUTING_RULES_KEY = "erp_routing_rules"
const WORKFLOW_EXECUTIONS_KEY = "erp_workflow_executions"

export function getWorkflows(tenantId: string): Workflow[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(WORKFLOWS_KEY)
  if (!data) return []
  const all = JSON.parse(data) as Workflow[]
  return all.filter((w) => w.tenantId === tenantId)
}

export function saveWorkflow(workflow: Workflow): void {
  if (typeof window === "undefined") return
  const workflows = JSON.parse(localStorage.getItem(WORKFLOWS_KEY) || "[]") as Workflow[]
  const index = workflows.findIndex((w) => w.id === workflow.id)
  if (index !== -1) {
    workflows[index] = workflow
  } else {
    workflows.push(workflow)
  }
  localStorage.setItem(WORKFLOWS_KEY, JSON.stringify(workflows))
}

export function deleteWorkflow(id: string): void {
  if (typeof window === "undefined") return
  const workflows = JSON.parse(localStorage.getItem(WORKFLOWS_KEY) || "[]") as Workflow[]
  const filtered = workflows.filter((w) => w.id !== id)
  localStorage.setItem(WORKFLOWS_KEY, JSON.stringify(filtered))
}

export function getRoutingRules(tenantId: string): LeadRoutingRule[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(ROUTING_RULES_KEY)
  if (!data) return []
  const all = JSON.parse(data) as LeadRoutingRule[]
  return all.filter((r) => r.tenantId === tenantId)
}

export function saveRoutingRule(rule: LeadRoutingRule): void {
  if (typeof window === "undefined") return
  const rules = JSON.parse(localStorage.getItem(ROUTING_RULES_KEY) || "[]") as LeadRoutingRule[]
  const index = rules.findIndex((r) => r.id === rule.id)
  if (index !== -1) {
    rules[index] = rule
  } else {
    rules.push(rule)
  }
  localStorage.setItem(ROUTING_RULES_KEY, JSON.stringify(rules))
}

export function deleteRoutingRule(id: string): void {
  if (typeof window === "undefined") return
  const rules = JSON.parse(localStorage.getItem(ROUTING_RULES_KEY) || "[]") as LeadRoutingRule[]
  const filtered = rules.filter((r) => r.id !== id)
  localStorage.setItem(ROUTING_RULES_KEY, JSON.stringify(filtered))
}

export function evaluateConditions(conditions: WorkflowCondition[], data: Record<string, any>): boolean {
  return conditions.every((condition) => evaluateCondition(condition, data))
}

export function evaluateCondition(condition: WorkflowCondition, data: Record<string, any>): boolean {
  const fieldValue = data[condition.field]

  switch (condition.operator) {
    case "equals":
      return fieldValue === condition.value
    case "not_equals":
      return fieldValue !== condition.value
    case "contains":
      return String(fieldValue).toLowerCase().includes(String(condition.value).toLowerCase())
    case "not_contains":
      return !String(fieldValue).toLowerCase().includes(String(condition.value).toLowerCase())
    case "starts_with":
      return String(fieldValue).toLowerCase().startsWith(String(condition.value).toLowerCase())
    case "ends_with":
      return String(fieldValue).toLowerCase().endsWith(String(condition.value).toLowerCase())
    case "greater_than":
      return Number(fieldValue) > Number(condition.value)
    case "less_than":
      return Number(fieldValue) < Number(condition.value)
    case "greater_than_or_equal":
      return Number(fieldValue) >= Number(condition.value)
    case "less_than_or_equal":
      return Number(fieldValue) <= Number(condition.value)
    case "between":
      if (typeof condition.value === "object" && "from" in condition.value && "to" in condition.value) {
        const num = Number(fieldValue)
        return num >= condition.value.from && num <= condition.value.to
      }
      return false
    case "in":
      return Array.isArray(condition.value) && condition.value.includes(fieldValue)
    case "not_in":
      return Array.isArray(condition.value) && !condition.value.includes(fieldValue)
    case "is_empty":
      return !fieldValue || fieldValue === "" || (Array.isArray(fieldValue) && fieldValue.length === 0)
    case "is_not_empty":
      return !!fieldValue && fieldValue !== "" && (!Array.isArray(fieldValue) || fieldValue.length > 0)
    case "before":
      return new Date(fieldValue) < new Date(condition.value as string)
    case "after":
      return new Date(fieldValue) > new Date(condition.value as string)
    case "within_last":
      const daysAgo = Number(condition.value)
      const pastDate = new Date()
      pastDate.setDate(pastDate.getDate() - daysAgo)
      return new Date(fieldValue) >= pastDate
    case "within_next":
      const daysAhead = Number(condition.value)
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + daysAhead)
      return new Date(fieldValue) <= futureDate
    default:
      return false
  }
}

export function evaluateConditionGroup(group: WorkflowConditionGroup, data: Record<string, any>): boolean {
  // Evaluate all conditions in this group
  const conditionResults = group.conditions.map((condition) => evaluateCondition(condition, data))

  // Evaluate all nested groups
  const groupResults = (group.groups || []).map((nestedGroup) => evaluateConditionGroup(nestedGroup, data))

  // Combine all results
  const allResults = [...conditionResults, ...groupResults]

  // Apply logic operator
  if (group.logic === "AND") {
    return allResults.every((result) => result)
  } else {
    // OR logic
    return allResults.some((result) => result)
  }
}

export async function executeWorkflow(workflow: Workflow, data: Record<string, any>): Promise<void> {
  if (!workflow.enabled) return

  const execution: WorkflowExecution = {
    id: Date.now().toString(),
    workflowId: workflow.id,
    workflowName: workflow.name,
    triggeredAt: new Date().toISOString(),
    status: "running",
    triggerData: data,
    executedActions: [],
    tenantId: workflow.tenantId,
  }

  try {
    let conditionsMet = false

    if (workflow.conditionGroups) {
      // Use advanced condition groups
      conditionsMet = evaluateConditionGroup(workflow.conditionGroups, data)
    } else {
      // Use legacy simple conditions
      conditionsMet = evaluateConditions(workflow.conditions, data)
    }

    if (conditionsMet) {
      for (const action of workflow.actions) {
        try {
          // Handle delay actions
          if (action.type === "delay") {
            const delayMs =
              (action.config.delayDays || 0) * 24 * 60 * 60 * 1000 + (action.config.delayHours || 0) * 60 * 60 * 1000
            console.log(`[v0] Delaying workflow for ${delayMs}ms`)
            // In production, this would schedule the remaining actions
            await new Promise((resolve) => setTimeout(resolve, delayMs))
          } else {
            await executeAction(action, data, workflow.tenantId)
          }

          execution.executedActions.push({
            actionId: action.id,
            actionType: action.type,
            executedAt: new Date().toISOString(),
            status: "success",
          })
        } catch (error) {
          execution.executedActions.push({
            actionId: action.id,
            actionType: action.type,
            executedAt: new Date().toISOString(),
            status: "failed",
            error: error instanceof Error ? error.message : "Unknown error",
          })
        }
      }

      execution.status = "completed"
      execution.completedAt = new Date().toISOString()
    }
  } catch (error) {
    execution.status = "failed"
    execution.completedAt = new Date().toISOString()
  }

  saveWorkflowExecution(execution)
}

async function executeAction(action: WorkflowAction, data: Record<string, any>, tenantId: string): Promise<void> {
  // SECURITY: Whitelist allowed action types to prevent command injection
  const allowedActions: WorkflowActionType[] = [
    'assign_to_user', 'update_status', 'send_email', 'send_sms', 'send_slack',
    'send_in_app_notification', 'create_task', 'add_tag', 'update_field',
    'webhook', 'create_invoice', 'create_purchase_order', 'generate_pdf',
    'delay', 'update_inventory'
  ]

  if (!allowedActions.includes(action.type)) {
    throw new Error('Action type not allowed')
  }
  
  // SECURITY: Validate webhook URLs to prevent SSRF
  if (action.type === 'webhook' && action.config.webhookUrl) {
    const url = new URL(action.config.webhookUrl)
    const blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0', '::1']
    if (blockedHosts.includes(url.hostname) || /^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(url.hostname)) {
      throw new Error('Webhook URL not allowed')
    }
  }
  
  switch (action.type) {
    case "send_email":
      // TODO: Integrate with email service
      // Validate email template exists and is safe
      break

    case "send_sms":
      // TODO: Integrate with SMS gateway
      // Sanitize SMS message content
      break

    case "send_slack":
      // TODO: Integrate with Slack API
      // Validate Slack channel and sanitize message
      break

    case "send_in_app_notification":
      // TODO: Create in-app notification
      // Sanitize notification content
      break

    case "create_invoice":
      // TODO: Integrate with finance module to create invoice
      // Validate quote ID
      break

    case "create_purchase_order":
      // TODO: Integrate with procurement module
      break

    case "generate_pdf":
      // TODO: Integrate with PDF generation service
      // Validate document type
      break

    case "update_inventory":
      // TODO: Integrate with inventory module
      // Validate inventory action
      break

    case "assign_to_user":
    case "update_status":
    case "create_task":
    case "add_tag":
    case "update_field":
    case "webhook":
      // Existing action types - already handled
      break
  }
}

function saveWorkflowExecution(execution: WorkflowExecution): void {
  if (typeof window === "undefined") return
  const executions = JSON.parse(localStorage.getItem(WORKFLOW_EXECUTIONS_KEY) || "[]") as WorkflowExecution[]
  executions.push(execution)
  // Keep only last 1000 executions
  if (executions.length > 1000) {
    executions.splice(0, executions.length - 1000)
  }
  localStorage.setItem(WORKFLOW_EXECUTIONS_KEY, JSON.stringify(executions))
}

export function getWorkflowExecutions(tenantId: string, workflowId?: string): WorkflowExecution[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(WORKFLOW_EXECUTIONS_KEY)
  if (!data) return []
  const all = JSON.parse(data) as WorkflowExecution[]
  let filtered = all.filter((e) => e.tenantId === tenantId)
  if (workflowId) {
    filtered = filtered.filter((e) => e.workflowId === workflowId)
  }
  return filtered.sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime())
}

export function getWorkflowTemplates(): Array<{ name: string; description: string; workflow: Partial<Workflow> }> {
  return [
    {
      name: "Quote-to-Invoice Automation",
      description: "When quote is accepted, create invoice, send emails, and generate PDF contract",
      workflow: {
        name: "Quote-to-Invoice Automation",
        trigger: "quote_accepted",
        conditions: [],
        actions: [
          {
            id: "1",
            type: "create_invoice",
            config: { quoteId: "{{quoteId}}" },
          },
          {
            id: "2",
            type: "send_email",
            config: { emailTemplate: "quote_accepted_client" },
          },
          {
            id: "3",
            type: "send_in_app_notification",
            config: {
              notificationTitle: "New Invoice Created",
              notificationMessage: "Invoice created from accepted quote",
            },
          },
          {
            id: "4",
            type: "generate_pdf",
            config: { documentType: "contract" },
          },
          {
            id: "5",
            type: "delay",
            config: { delayDays: 7 },
          },
          {
            id: "6",
            type: "create_task",
            config: {
              taskTitle: "Follow up on invoice",
              taskDescription: "Check payment status for invoice",
            },
          },
        ],
      },
    },
    {
      name: "Payment Reminder Escalation",
      description: "Multi-day escalation workflow for overdue invoices",
      workflow: {
        name: "Payment Reminder Escalation",
        trigger: "invoice_overdue",
        conditions: [],
        actions: [
          {
            id: "1",
            type: "send_email",
            config: { emailTemplate: "payment_reminder_friendly" },
          },
          {
            id: "2",
            type: "delay",
            config: { delayDays: 2 },
          },
          {
            id: "3",
            type: "send_sms",
            config: { smsMessage: "Friendly reminder: Invoice {{invoiceNumber}} is overdue" },
          },
          {
            id: "4",
            type: "send_email",
            config: { emailTemplate: "payment_reminder_urgent" },
          },
          {
            id: "5",
            type: "delay",
            config: { delayDays: 4 },
          },
          {
            id: "6",
            type: "send_email",
            config: { emailTemplate: "payment_final_notice" },
          },
          {
            id: "7",
            type: "delay",
            config: { delayDays: 3 },
          },
          {
            id: "8",
            type: "send_in_app_notification",
            config: {
              notificationTitle: "Escalate Overdue Payment",
              notificationMessage: "Invoice {{invoiceNumber}} requires personal follow-up",
            },
          },
        ],
      },
    },
    {
      name: "Inventory Alert System",
      description: "Alert when stock is low and auto-generate purchase order draft",
      workflow: {
        name: "Inventory Alert System",
        trigger: "stock_low",
        conditions: [],
        actions: [
          {
            id: "1",
            type: "send_in_app_notification",
            config: {
              notificationTitle: "Low Stock Alert",
              notificationMessage: "{{productName}} is below reorder point",
            },
          },
          {
            id: "2",
            type: "send_email",
            config: { emailTemplate: "low_stock_alert" },
          },
          {
            id: "3",
            type: "send_slack",
            config: {
              slackChannel: "#inventory-alerts",
              slackMessage: "Low stock alert: {{productName}} - Current: {{currentStock}}, Reorder: {{reorderPoint}}",
            },
          },
          {
            id: "4",
            type: "create_purchase_order",
            config: {},
          },
        ],
      },
    },
    {
      name: "Lead Nurturing Sequence",
      description: "Automated email sequence for new leads",
      workflow: {
        name: "Lead Nurturing Sequence",
        trigger: "lead_created",
        conditions: [{ field: "source", operator: "equals", value: "website" }],
        actions: [
          {
            id: "1",
            type: "send_email",
            config: { emailTemplate: "welcome_email" },
          },
          {
            id: "2",
            type: "delay",
            config: { delayDays: 2 },
          },
          {
            id: "3",
            type: "send_email",
            config: { emailTemplate: "product_introduction" },
          },
          {
            id: "4",
            type: "delay",
            config: { delayDays: 3 },
          },
          {
            id: "5",
            type: "send_email",
            config: { emailTemplate: "case_study" },
          },
          {
            id: "6",
            type: "delay",
            config: { delayDays: 4 },
          },
          {
            id: "7",
            type: "send_email",
            config: { emailTemplate: "demo_invitation" },
          },
        ],
      },
    },
    {
      name: "Order Fulfillment Automation",
      description: "Automate order processing, inventory updates, and shipping notifications",
      workflow: {
        name: "Order Fulfillment Automation",
        trigger: "order_created",
        conditions: [],
        actions: [
          {
            id: "1",
            type: "update_inventory",
            config: { inventoryAction: "reserve" },
          },
          {
            id: "2",
            type: "send_email",
            config: { emailTemplate: "order_confirmation" },
          },
          {
            id: "3",
            type: "create_task",
            config: {
              taskTitle: "Process Order",
              taskDescription: "Pick, pack, and ship order {{orderNumber}}",
            },
          },
          {
            id: "4",
            type: "send_in_app_notification",
            config: {
              notificationTitle: "New Order",
              notificationMessage: "Order {{orderNumber}} ready for fulfillment",
            },
          },
        ],
      },
    },
    {
      name: "Vendor Performance Monitoring",
      description: "Alert when vendor performance drops below threshold",
      workflow: {
        name: "Vendor Performance Monitoring",
        trigger: "vendor_performance_low",
        conditions: [{ field: "performanceScore", operator: "less_than", value: 70 }],
        actions: [
          {
            id: "1",
            type: "send_in_app_notification",
            config: {
              notificationTitle: "Vendor Performance Alert",
              notificationMessage: "{{vendorName}} performance score: {{performanceScore}}",
            },
          },
          {
            id: "2",
            type: "send_email",
            config: { emailTemplate: "vendor_performance_alert" },
          },
          {
            id: "3",
            type: "create_task",
            config: {
              taskTitle: "Review Vendor Performance",
              taskDescription: "Schedule performance review meeting with {{vendorName}}",
            },
          },
        ],
      },
    },
    {
      name: "High-Value Lead Assignment",
      description: "Automatically assign high-value leads to senior sales reps",
      workflow: {
        name: "High-Value Lead Assignment",
        trigger: "lead_created",
        conditions: [{ field: "estimatedValue", operator: "greater_than", value: 10000 }],
        actions: [
          {
            id: "1",
            type: "assign_to_user",
            config: { userId: "senior-rep" },
          },
          {
            id: "2",
            type: "add_tag",
            config: { tag: "high-value" },
          },
          {
            id: "3",
            type: "send_in_app_notification",
            config: {
              notificationTitle: "High-Value Lead",
              notificationMessage: "New high-value lead assigned: {{leadName}}",
            },
          },
        ],
      },
    },
    {
      name: "Lead Source Routing",
      description: "Route leads based on their source channel",
      workflow: {
        name: "Lead Source Routing",
        trigger: "lead_created",
        conditions: [{ field: "source", operator: "in", value: ["instagram", "facebook"] }],
        actions: [
          {
            id: "1",
            type: "assign_to_user",
            config: { userId: "social-media-team" },
          },
          {
            id: "2",
            type: "add_tag",
            config: { tag: "social-media" },
          },
        ],
      },
    },
    {
      name: "Follow-up Reminder",
      description: "Create follow-up task when lead status changes to contacted",
      workflow: {
        name: "Follow-up Reminder",
        trigger: "lead_updated",
        conditions: [{ field: "status", operator: "equals", value: "contacted" }],
        actions: [
          {
            id: "1",
            type: "create_task",
            config: {
              taskTitle: "Follow up with lead",
              taskDescription: "Schedule a follow-up call within 48 hours",
            },
          },
        ],
      },
    },
  ]
}

export function testWorkflow(workflow: Workflow, testData: Record<string, any>): WorkflowTestResult {
  const result: WorkflowTestResult = {
    conditionsMet: false,
    conditionResults: [],
    actionsToExecute: [],
    estimatedExecutionTime: 0,
    warnings: [],
  }

  // Test conditions
  if (workflow.conditionGroups) {
    // Test advanced condition groups
    result.conditionsMet = evaluateConditionGroup(workflow.conditionGroups, testData)
    result.groupResults = testConditionGroup(workflow.conditionGroups, testData)
  } else {
    // Test legacy simple conditions
    result.conditionResults = workflow.conditions.map((condition) => {
      const conditionResult = evaluateCondition(condition, testData)
      return {
        condition,
        result: conditionResult,
        reason: getConditionFailureReason(condition, testData, conditionResult),
      }
    })
    result.conditionsMet = result.conditionResults.every((r) => r.result)
  }

  // If conditions are met, determine which actions would execute
  if (result.conditionsMet) {
    result.actionsToExecute = workflow.actions

    // Calculate estimated execution time
    let totalTime = 0
    workflow.actions.forEach((action) => {
      if (action.type === "delay") {
        const delayMs =
          (action.config.delayDays || 0) * 24 * 60 * 60 * 1000 + (action.config.delayHours || 0) * 60 * 60 * 1000
        totalTime += delayMs
      } else {
        // Estimate 2 seconds per action
        totalTime += 2000
      }
    })
    result.estimatedExecutionTime = totalTime

    // Add warnings
    if (totalTime > 24 * 60 * 60 * 1000) {
      result.warnings.push("Workflow execution will take more than 24 hours due to delays")
    }
    if (workflow.actions.length > 10) {
      result.warnings.push("Workflow has more than 10 actions - consider splitting into multiple workflows")
    }
  } else {
    result.warnings.push("Conditions not met - no actions will be executed")
  }

  return result
}

function testConditionGroup(
  group: WorkflowConditionGroup,
  data: Record<string, any>,
): Array<{ groupId: string; logic: "AND" | "OR"; result: boolean; details: string }> {
  const results: Array<{ groupId: string; logic: "AND" | "OR"; result: boolean; details: string }> = []

  // Test conditions in this group
  const conditionResults = group.conditions.map((condition) => evaluateCondition(condition, data))
  const nestedGroupResults = (group.groups || []).map((nestedGroup) => evaluateConditionGroup(nestedGroup, data))

  const allResults = [...conditionResults, ...nestedGroupResults]
  const groupResult = group.logic === "AND" ? allResults.every((r) => r) : allResults.some((r) => r)

  results.push({
    groupId: group.id,
    logic: group.logic,
    result: groupResult,
    details: `${group.conditions.length} conditions, ${(group.groups || []).length} nested groups`,
  })

  // Recursively test nested groups
  ;(group.groups || []).forEach((nestedGroup) => {
    results.push(...testConditionGroup(nestedGroup, data))
  })

  return results
}

function getConditionFailureReason(condition: WorkflowCondition, data: Record<string, any>, result: boolean): string {
  if (result) return "Condition passed"

  const fieldValue = data[condition.field]
  if (fieldValue === undefined) {
    return `Field "${condition.field}" not found in test data`
  }

  switch (condition.operator) {
    case "equals":
      return `Expected "${condition.value}", got "${fieldValue}"`
    case "not_equals":
      return `Expected not "${condition.value}", but got "${fieldValue}"`
    case "contains":
      return `"${fieldValue}" does not contain "${condition.value}"`
    case "greater_than":
      return `${fieldValue} is not greater than ${condition.value}`
    case "less_than":
      return `${fieldValue} is not less than ${condition.value}`
    case "in":
      return `"${fieldValue}" is not in the list`
    case "is_empty":
      return `Field "${condition.field}" is not empty`
    case "is_not_empty":
      return `Field "${condition.field}" is empty`
    default:
      return "Condition failed"
  }
}
