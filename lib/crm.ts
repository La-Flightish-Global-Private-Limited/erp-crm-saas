export interface Contact {
  id: string
  tenantId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  position: string
  address: string
  city: string
  country: string
  notes: string
  tags: string[]
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface Lead {
  id: string
  tenantId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  jobTitle?: string
  industry?: string
  companySize?: string
  status: "new" | "contacted" | "qualified" | "proposal" | "negotiation" | "won" | "lost"
  source: "website" | "referral" | "social_media" | "email" | "cold_call" | "event" | "other"
  value: number
  score: number // Lead score (0-100)
  grade: "A" | "B" | "C" | "D" | "F" // Lead grade based on score
  assignedTo?: string // User ID
  assignedAt?: string
  lastContactedAt?: string
  notes: string
  tags: string[]
  customFields: Record<string, any>
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface LeadActivity {
  id: string
  leadId: string
  tenantId: string
  type: "email" | "call" | "meeting" | "note" | "status_change" | "score_change" | "assignment"
  title: string
  description: string
  metadata?: Record<string, any>
  createdAt: string
  createdBy: string
}

export interface LeadScoringRule {
  id: string
  tenantId: string
  name: string
  category: "demographic" | "firmographic" | "behavioral"
  field: string
  operator: "equals" | "contains" | "greater_than" | "less_than"
  value: any
  points: number
  active: boolean
}

export interface LeadRoutingRule {
  id: string
  tenantId: string
  name: string
  priority: number
  conditions: Array<{
    field: string
    operator: string
    value: any
  }>
  assignTo: string // User ID or "round_robin"
  active: boolean
}

export function getContacts(tenantId: string): Contact[] {
  if (typeof window === "undefined") return []
  const contacts = JSON.parse(localStorage.getItem("contacts") || "[]")
  return contacts.filter((c: Contact) => c.tenantId === tenantId)
}

export function saveContact(contact: Contact): void {
  if (typeof window === "undefined") return
  const contacts = JSON.parse(localStorage.getItem("contacts") || "[]")
  const existingIndex = contacts.findIndex((c: Contact) => c.id === contact.id)

  if (existingIndex >= 0) {
    contacts[existingIndex] = { ...contact, updatedAt: new Date().toISOString() }
  } else {
    contacts.push(contact)
  }

  localStorage.setItem("contacts", JSON.stringify(contacts))
}

export function deleteContact(contactId: string): void {
  if (typeof window === "undefined") return
  const contacts = JSON.parse(localStorage.getItem("contacts") || "[]")
  const filtered = contacts.filter((c: Contact) => c.id !== contactId)
  localStorage.setItem("contacts", JSON.stringify(filtered))
}

export function getLeads(tenantId: string): Lead[] {
  if (typeof window === "undefined") return []
  const leads = JSON.parse(localStorage.getItem("leads") || "[]")
  return leads.filter((l: Lead) => l.tenantId === tenantId)
}

export function saveLead(lead: Lead): void {
  if (typeof window === "undefined") return
  const leads = JSON.parse(localStorage.getItem("leads") || "[]")
  const existingIndex = leads.findIndex((l: Lead) => l.id === lead.id)

  if (existingIndex >= 0) {
    leads[existingIndex] = { ...lead, updatedAt: new Date().toISOString() }
  } else {
    leads.push(lead)
  }

  localStorage.setItem("leads", JSON.stringify(leads))
}

export function deleteLead(leadId: string): void {
  if (typeof window === "undefined") return
  const leads = JSON.parse(localStorage.getItem("leads") || "[]")
  const filtered = leads.filter((l: Lead) => l.id !== leadId)
  localStorage.setItem("leads", JSON.stringify(filtered))
}

export const leadStatusColors: Record<Lead["status"], string> = {
  new: "blue",
  contacted: "cyan",
  qualified: "green",
  proposal: "orange",
  negotiation: "purple",
  won: "success",
  lost: "error",
}

export const leadSourceLabels: Record<Lead["source"], string> = {
  website: "Website",
  referral: "Referral",
  social_media: "Social Media",
  email: "Email Campaign",
  cold_call: "Cold Call",
  event: "Event",
  other: "Other",
}

const STORAGE_KEY_SCORING_RULES = "lead_scoring_rules"
const STORAGE_KEY_ROUTING_RULES = "lead_routing_rules"
const STORAGE_KEY_ACTIVITIES = "lead_activities"

export function calculateLeadScore(lead: Lead, rules: LeadScoringRule[]): number {
  let score = 0

  rules.forEach((rule) => {
    if (!rule.active) return

    const fieldValue = (lead as any)[rule.field]
    let matches = false

    switch (rule.operator) {
      case "equals":
        matches = fieldValue === rule.value
        break
      case "contains":
        matches = String(fieldValue).toLowerCase().includes(String(rule.value).toLowerCase())
        break
      case "greater_than":
        matches = Number(fieldValue) > Number(rule.value)
        break
      case "less_than":
        matches = Number(fieldValue) < Number(rule.value)
        break
    }

    if (matches) {
      score += rule.points
    }
  })

  return Math.min(100, Math.max(0, score))
}

export function getLeadGrade(score: number): Lead["grade"] {
  if (score >= 80) return "A"
  if (score >= 60) return "B"
  if (score >= 40) return "C"
  if (score >= 20) return "D"
  return "F"
}

export function getScoringRules(tenantId: string): LeadScoringRule[] {
  if (typeof window === "undefined") return []
  const rules = JSON.parse(localStorage.getItem(STORAGE_KEY_SCORING_RULES) || "[]")
  return rules.filter((r: LeadScoringRule) => r.tenantId === tenantId)
}

export function saveScoringRule(rule: LeadScoringRule): void {
  if (typeof window === "undefined") return
  const rules = JSON.parse(localStorage.getItem(STORAGE_KEY_SCORING_RULES) || "[]")
  const existingIndex = rules.findIndex((r: LeadScoringRule) => r.id === rule.id)

  if (existingIndex >= 0) {
    rules[existingIndex] = rule
  } else {
    rules.push(rule)
  }

  localStorage.setItem(STORAGE_KEY_SCORING_RULES, JSON.stringify(rules))
}

export function getRoutingRules(tenantId: string): LeadRoutingRule[] {
  if (typeof window === "undefined") return []
  const rules = JSON.parse(localStorage.getItem(STORAGE_KEY_ROUTING_RULES) || "[]")
  return rules.filter((r: LeadRoutingRule) => r.tenantId === tenantId).sort((a, b) => a.priority - b.priority)
}

export function saveRoutingRule(rule: LeadRoutingRule): void {
  if (typeof window === "undefined") return
  const rules = JSON.parse(localStorage.getItem(STORAGE_KEY_ROUTING_RULES) || "[]")
  const existingIndex = rules.findIndex((r: LeadRoutingRule) => r.id === rule.id)

  if (existingIndex >= 0) {
    rules[existingIndex] = rule
  } else {
    rules.push(rule)
  }

  localStorage.setItem(STORAGE_KEY_ROUTING_RULES, JSON.stringify(rules))
}

export function applyLeadRouting(lead: Lead, rules: LeadRoutingRule[]): string | null {
  for (const rule of rules) {
    if (!rule.active) continue

    const allConditionsMet = rule.conditions.every((condition) => {
      const fieldValue = (lead as any)[condition.field]
      switch (condition.operator) {
        case "equals":
          return fieldValue === condition.value
        case "contains":
          return String(fieldValue).toLowerCase().includes(String(condition.value).toLowerCase())
        case "greater_than":
          return Number(fieldValue) > Number(condition.value)
        case "less_than":
          return Number(fieldValue) < Number(condition.value)
        default:
          return false
      }
    })

    if (allConditionsMet) {
      return rule.assignTo
    }
  }

  return null
}

export function getLeadActivities(leadId: string): LeadActivity[] {
  if (typeof window === "undefined") return []
  const activities = JSON.parse(localStorage.getItem(STORAGE_KEY_ACTIVITIES) || "[]")
  return activities
    .filter((a: LeadActivity) => a.leadId === leadId)
    .sort((a: LeadActivity, b: LeadActivity) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function saveLeadActivity(activity: LeadActivity): void {
  if (typeof window === "undefined") return
  const activities = JSON.parse(localStorage.getItem(STORAGE_KEY_ACTIVITIES) || "[]")
  activities.push(activity)
  localStorage.setItem(STORAGE_KEY_ACTIVITIES, JSON.stringify(activities))
}

export function initializeDefaultScoringRules(tenantId: string): void {
  const defaultRules: LeadScoringRule[] = [
    {
      id: `rule_${Date.now()}_1`,
      tenantId,
      name: "C-Level Executive",
      category: "demographic",
      field: "jobTitle",
      operator: "contains",
      value: "CEO|CTO|CFO|COO",
      points: 20,
      active: true,
    },
    {
      id: `rule_${Date.now()}_2`,
      tenantId,
      name: "Enterprise Company",
      category: "firmographic",
      field: "companySize",
      operator: "equals",
      value: "1000+",
      points: 25,
      active: true,
    },
    {
      id: `rule_${Date.now()}_3`,
      tenantId,
      name: "High Value Deal",
      category: "firmographic",
      field: "value",
      operator: "greater_than",
      value: 50000,
      points: 30,
      active: true,
    },
    {
      id: `rule_${Date.now()}_4`,
      tenantId,
      name: "Referral Source",
      category: "behavioral",
      field: "source",
      operator: "equals",
      value: "referral",
      points: 15,
      active: true,
    },
  ]

  defaultRules.forEach(saveScoringRule)
}
