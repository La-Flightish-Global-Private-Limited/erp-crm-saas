import type { Currency } from "./currency"

export type TicketStatus = "open" | "in-progress" | "waiting-customer" | "resolved" | "closed"
export type TicketPriority = "low" | "normal" | "high" | "urgent"
export type TicketCategory =
  | "billing"
  | "technical"
  | "feature-request"
  | "bug-report"
  | "account"
  | "general"
  | "other"

export interface TicketComment {
  id: string
  ticketId: string
  authorId: string
  authorName: string
  body: string
  isInternal: boolean
  createdAt: string
}

export interface Ticket {
  id: string
  tenantId: string
  ticketNumber: string
  subject: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  customerId?: string
  customerName?: string
  customerEmail?: string
  assignedTo?: string
  assignedToName?: string
  tags: string[]
  // Billing context
  relatedInvoiceIds: string[]
  relatedSubscriptionIds: string[]
  relatedOrderIds: string[]
  billingContext?: {
    totalInvoices: number
    totalPaid: number
    totalOutstanding: number
    lastPaymentDate?: string
    subscriptionStatus?: string
    currency?: Currency
  }
  // SLA tracking
  firstResponseAt?: string
  resolvedAt?: string
  closedAt?: string
  responseTimeMinutes?: number
  resolutionTimeMinutes?: number
  // Metadata
  createdBy: string
  createdByName: string
  createdAt: string
  updatedAt: string
}

const STORAGE_KEYS = {
  TICKETS: "support_tickets",
  COMMENTS: "support_comments",
}

// Tickets
export function getTickets(tenantId: string): Ticket[] {
  if (typeof window === "undefined") return []
  const tickets = JSON.parse(localStorage.getItem(STORAGE_KEYS.TICKETS) || "[]")
  return tickets.filter((t: Ticket) => t.tenantId === tenantId)
}

export function getTicket(id: string): Ticket | null {
  if (typeof window === "undefined") return null
  const tickets = JSON.parse(localStorage.getItem(STORAGE_KEYS.TICKETS) || "[]")
  return tickets.find((t: Ticket) => t.id === id) || null
}

export function createTicket(ticket: Omit<Ticket, "id" | "ticketNumber" | "createdAt" | "updatedAt">): Ticket {
  const tickets = JSON.parse(localStorage.getItem(STORAGE_KEYS.TICKETS) || "[]")
  const ticketNumber = `TKT-${Date.now()}`
  const newTicket: Ticket = {
    ...ticket,
    id: Date.now().toString(),
    ticketNumber,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  tickets.push(newTicket)
  localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets))
  return newTicket
}

export function updateTicket(id: string, updates: Partial<Ticket>): Ticket | null {
  const tickets = JSON.parse(localStorage.getItem(STORAGE_KEYS.TICKETS) || "[]")
  const index = tickets.findIndex((t: Ticket) => t.id === id)
  if (index === -1) return null

  const ticket = tickets[index]
  const now = new Date().toISOString()

  // Track first response time
  if (!ticket.firstResponseAt && updates.status === "in-progress") {
    const createdTime = new Date(ticket.createdAt).getTime()
    const responseTime = new Date(now).getTime()
    updates.firstResponseAt = now
    updates.responseTimeMinutes = Math.round((responseTime - createdTime) / 60000)
  }

  // Track resolution time
  if (!ticket.resolvedAt && updates.status === "resolved") {
    const createdTime = new Date(ticket.createdAt).getTime()
    const resolvedTime = new Date(now).getTime()
    updates.resolvedAt = now
    updates.resolutionTimeMinutes = Math.round((resolvedTime - createdTime) / 60000)
  }

  // Track closed time
  if (!ticket.closedAt && updates.status === "closed") {
    updates.closedAt = now
  }

  tickets[index] = {
    ...ticket,
    ...updates,
    updatedAt: now,
  }
  localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets))
  return tickets[index]
}

export function deleteTicket(id: string): boolean {
  const tickets = JSON.parse(localStorage.getItem(STORAGE_KEYS.TICKETS) || "[]")
  const filtered = tickets.filter((t: Ticket) => t.id !== id)
  localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(filtered))

  // Also delete associated comments
  const comments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]")
  const filteredComments = comments.filter((c: TicketComment) => c.ticketId !== id)
  localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(filteredComments))

  return filtered.length < tickets.length
}

// Comments
export function getTicketComments(ticketId: string): TicketComment[] {
  if (typeof window === "undefined") return []
  const comments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]")
  return comments.filter((c: TicketComment) => c.ticketId === ticketId)
}

export function createComment(comment: Omit<TicketComment, "id" | "createdAt">): TicketComment {
  const comments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]")
  const newComment: TicketComment = {
    ...comment,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  comments.push(newComment)
  localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments))
  return newComment
}

export function deleteComment(id: string): boolean {
  const comments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || "[]")
  const filtered = comments.filter((c: TicketComment) => c.id !== id)
  localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(filtered))
  return filtered.length < comments.length
}

// Statistics
export function getTicketStats(tenantId: string) {
  const tickets = getTickets(tenantId)

  const avgResponseTime =
    tickets.filter((t) => t.responseTimeMinutes).reduce((sum, t) => sum + (t.responseTimeMinutes || 0), 0) /
      tickets.filter((t) => t.responseTimeMinutes).length || 0

  const avgResolutionTime =
    tickets.filter((t) => t.resolutionTimeMinutes).reduce((sum, t) => sum + (t.resolutionTimeMinutes || 0), 0) /
      tickets.filter((t) => t.resolutionTimeMinutes).length || 0

  return {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in-progress").length,
    waitingCustomer: tickets.filter((t) => t.status === "waiting-customer").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
    urgent: tickets.filter((t) => t.priority === "urgent" && t.status !== "closed" && t.status !== "resolved").length,
    avgResponseTimeMinutes: Math.round(avgResponseTime),
    avgResolutionTimeMinutes: Math.round(avgResolutionTime),
  }
}

// Billing context helper
export function calculateBillingContext(
  invoices: any[],
  subscriptions: any[],
  orders: any[],
): Ticket["billingContext"] {
  const totalInvoices = invoices.length
  const totalPaid = invoices.filter((i) => i.status === "paid").reduce((sum, i) => sum + i.total, 0)
  const totalOutstanding = invoices
    .filter((i) => i.status === "sent" || i.status === "overdue")
    .reduce((sum, i) => sum + i.total, 0)

  const paidInvoices = invoices.filter((i) => i.status === "paid").sort((a, b) => b.date.localeCompare(a.date))
  const lastPaymentDate = paidInvoices.length > 0 ? paidInvoices[0].date : undefined

  const activeSubscription = subscriptions.find((s) => s.status === "active")
  const subscriptionStatus = activeSubscription?.status

  const currency = invoices.length > 0 ? invoices[0].currency : undefined

  return {
    totalInvoices,
    totalPaid,
    totalOutstanding,
    lastPaymentDate,
    subscriptionStatus,
    currency,
  }
}

// Initialize with sample data
export function initializeSupportData(tenantId: string) {
  const tickets = getTickets(tenantId)
  if (tickets.length === 0) {
    const sampleTickets = [
      {
        tenantId,
        subject: "Unable to process payment",
        description:
          "I've been trying to pay my invoice for the past 2 days but keep getting an error message. Can you help?",
        status: "open" as const,
        priority: "high" as const,
        category: "billing" as const,
        customerId: "1",
        customerName: "John Doe",
        customerEmail: "john@example.com",
        tags: ["payment-issue", "urgent"],
        relatedInvoiceIds: ["1"],
        relatedSubscriptionIds: [],
        relatedOrderIds: [],
        billingContext: {
          totalInvoices: 5,
          totalPaid: 4500,
          totalOutstanding: 1620,
          lastPaymentDate: "2024-01-15",
          subscriptionStatus: "active",
          currency: "USD" as Currency,
        },
        createdBy: "customer",
        createdByName: "John Doe",
      },
      {
        tenantId,
        subject: "Feature request: Export to Excel",
        description: "It would be great if we could export reports directly to Excel format instead of just CSV.",
        status: "in-progress" as const,
        priority: "normal" as const,
        category: "feature-request" as const,
        customerId: "2",
        customerName: "Jane Smith",
        customerEmail: "jane@example.com",
        assignedTo: "admin",
        assignedToName: "Admin User",
        tags: ["enhancement", "reporting"],
        relatedInvoiceIds: [],
        relatedSubscriptionIds: ["1"],
        relatedOrderIds: [],
        billingContext: {
          totalInvoices: 12,
          totalPaid: 15000,
          totalOutstanding: 0,
          lastPaymentDate: "2024-02-01",
          subscriptionStatus: "active",
          currency: "EUR" as Currency,
        },
        firstResponseAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        responseTimeMinutes: 45,
        createdBy: "customer",
        createdByName: "Jane Smith",
      },
      {
        tenantId,
        subject: "Dashboard not loading",
        description: "When I try to access the dashboard, I just see a blank screen. Using Chrome on Windows 11.",
        status: "resolved" as const,
        priority: "urgent" as const,
        category: "technical" as const,
        customerId: "1",
        customerName: "John Doe",
        customerEmail: "john@example.com",
        assignedTo: "admin",
        assignedToName: "Admin User",
        tags: ["bug", "dashboard"],
        relatedInvoiceIds: [],
        relatedSubscriptionIds: [],
        relatedOrderIds: [],
        firstResponseAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        resolvedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        responseTimeMinutes: 15,
        resolutionTimeMinutes: 720,
        createdBy: "customer",
        createdByName: "John Doe",
      },
    ]

    sampleTickets.forEach((ticket) => createTicket(ticket))

    // Add sample comments
    const sampleComments = [
      {
        ticketId: "2",
        authorId: "admin",
        authorName: "Admin User",
        body: "Thanks for the suggestion! We're currently evaluating Excel export functionality. I'll keep you updated on the progress.",
        isInternal: false,
      },
      {
        ticketId: "2",
        authorId: "admin",
        authorName: "Admin User",
        body: "Internal note: Check with dev team about Excel library options. Priority: Medium",
        isInternal: true,
      },
      {
        ticketId: "3",
        authorId: "admin",
        authorName: "Admin User",
        body: "Hi John, I've identified the issue. It was related to a recent update. I've deployed a fix. Can you please try clearing your browser cache and reloading?",
        isInternal: false,
      },
      {
        ticketId: "3",
        authorId: "1",
        authorName: "John Doe",
        body: "That worked! Dashboard is loading perfectly now. Thank you!",
        isInternal: false,
      },
    ]

    sampleComments.forEach((comment) => createComment(comment))
  }
}

export function getStatusColor(status: TicketStatus): string {
  const colors: Record<TicketStatus, string> = {
    open: "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200",
    "in-progress": "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200",
    "waiting-customer": "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200",
    resolved: "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200",
    closed: "bg-muted text-muted-foreground",
  }
  return colors[status]
}

export function getPriorityColor(priority: TicketPriority): string {
  const colors: Record<TicketPriority, string> = {
    low: "bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-200",
    normal: "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200",
    high: "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200",
    urgent: "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200",
  }
  return colors[priority]
}

export function getCategoryIcon(category: TicketCategory): string {
  const icons: Record<TicketCategory, string> = {
    billing: "💳",
    technical: "🔧",
    "feature-request": "💡",
    "bug-report": "🐛",
    account: "👤",
    general: "📋",
    other: "❓",
  }
  return icons[category]
}
