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
  type: "lead" | "contact" | "customer" | "partner" | "vendor"
  status: "active" | "inactive" | "blocked"
  source: "website" | "referral" | "social_media" | "email" | "cold_call" | "event" | "import" | "other"
  assignedTo?: string
  website?: string
  linkedin?: string
  twitter?: string
  facebook?: string
  instagram?: string
  whatsapp?: string
  industry?: string
  companySize?: string
  revenue?: number
  customFields?: Record<string, any>
  lastContactedAt?: string
  nextFollowUpAt?: string
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface ContactActivity {
  id: string
  contactId: string
  tenantId: string
  type: "email" | "call" | "meeting" | "note" | "task" | "whatsapp" | "social" | "status_change"
  title: string
  description: string
  direction?: "inbound" | "outbound"
  duration?: number
  metadata?: Record<string, any>
  createdAt: string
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

export function getContactActivities(contactId: string): ContactActivity[] {
  if (typeof window === "undefined") return []
  const activities = JSON.parse(localStorage.getItem("contact_activities") || "[]")
  return activities
    .filter((a: ContactActivity) => a.contactId === contactId)
    .sort((a: ContactActivity, b: ContactActivity) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function saveContactActivity(activity: ContactActivity): void {
  if (typeof window === "undefined") return
  const activities = JSON.parse(localStorage.getItem("contact_activities") || "[]")
  activities.push(activity)
  localStorage.setItem("contact_activities", JSON.stringify(activities))
}

export function convertLeadToContact(leadId: string): Contact | null {
  if (typeof window === "undefined") return null
  const leads = getLeads("")
  const lead = leads.find(l => l.id === leadId)
  if (!lead) return null

  const contact: Contact = {
    id: `contact_${Date.now()}`,
    tenantId: lead.tenantId,
    firstName: lead.firstName,
    lastName: lead.lastName,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    position: lead.jobTitle || "",
    address: "",
    city: "",
    country: "",
    notes: lead.notes,
    tags: lead.tags,
    type: "contact",
    status: "active",
    source: lead.source,
    assignedTo: lead.assignedTo,
    industry: lead.industry,
    companySize: lead.companySize,
    customFields: lead.customFields,
    lastContactedAt: lead.lastContactedAt,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: lead.createdBy,
  }

  saveContact(contact)
  return contact
}

export function findDuplicateContacts(contact: Partial<Contact>, tenantId: string): Contact[] {
  if (typeof window === "undefined") return []
  const contacts = getContacts(tenantId)
  
  return contacts.filter(c => {
    if (contact.id && c.id === contact.id) return false
    
    const emailMatch = contact.email && c.email.toLowerCase() === contact.email.toLowerCase()
    const phoneMatch = contact.phone && c.phone.replace(/\D/g, '') === contact.phone.replace(/\D/g, '')
    const nameMatch = contact.firstName && contact.lastName && 
      c.firstName.toLowerCase() === contact.firstName.toLowerCase() &&
      c.lastName.toLowerCase() === contact.lastName.toLowerCase()
    
    return emailMatch || phoneMatch || nameMatch
  })
}

// Industry options for contact management
export const INDUSTRY_OPTIONS = [
  "Technology",
  "Software & IT Services",
  "Healthcare & Medical",
  "Finance & Banking",
  "Insurance",
  "Real Estate",
  "Manufacturing",
  "Retail & E-commerce",
  "Education",
  "Hospitality & Tourism",
  "Transportation & Logistics",
  "Construction",
  "Energy & Utilities",
  "Telecommunications",
  "Media & Entertainment",
  "Professional Services",
  "Legal Services",
  "Consulting",
  "Marketing & Advertising",
  "Agriculture",
  "Automotive",
  "Aerospace & Defense",
  "Pharmaceuticals",
  "Food & Beverage",
  "Fashion & Apparel",
  "Non-Profit",
  "Government",
  "Other"
]

// Company size options
export const COMPANY_SIZE_OPTIONS = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1001-5000",
  "5000+"
]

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

// Contact type colors
export const contactTypeColors: Record<Contact["type"], { bg: string; text: string }> = {
  lead: { bg: "#dbeafe", text: "#1e40af" },
  contact: { bg: "#f3f4f6", text: "#374151" },
  customer: { bg: "#dcfce7", text: "#166534" },
  partner: { bg: "#fef3c7", text: "#92400e" },
  vendor: { bg: "#e0e7ff", text: "#3730a3" },
}

// Contact status colors
export const contactStatusColors: Record<Contact["status"], { bg: string; text: string }> = {
  active: { bg: "#dcfce7", text: "#166534" },
  inactive: { bg: "#f3f4f6", text: "#6b7280" },
  blocked: { bg: "#fee2e2", text: "#991b1b" },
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

// Contact source labels (extended for contacts)
export const contactSourceLabels: Record<Contact["source"], string> = {
  website: "Website",
  referral: "Referral",
  social_media: "Social Media",
  email: "Email Campaign",
  cold_call: "Cold Call",
  event: "Event",
  import: "Import",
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
