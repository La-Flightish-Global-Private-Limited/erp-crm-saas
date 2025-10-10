/**
 * Comprehensive Audit Trail System
 * Tracks all user actions and system changes for compliance
 */

interface AuditEvent {
  id: string
  userId: string
  userName: string
  action: string
  resource: string
  resourceId: string
  changes?: Record<string, { old: any; new: any }>
  metadata?: Record<string, any>
  ipAddress?: string
  userAgent?: string
  timestamp: string
  tenantId: string
}

interface AuditQuery {
  userId?: string
  action?: string
  resource?: string
  dateFrom?: string
  dateTo?: string
  limit?: number
}

const AUDIT_KEY = "erp_audit_trail"

export function logAuditEvent(event: Omit<AuditEvent, "id" | "timestamp">): void {
  if (typeof window === "undefined") return
  
  const auditEvent: AuditEvent = {
    ...event,
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    ipAddress: "127.0.0.1", // In production, get real IP
    userAgent: navigator.userAgent
  }
  
  const events = getAuditEvents(event.tenantId)
  events.unshift(auditEvent)
  
  // Keep only last 10000 events per tenant
  if (events.length > 10000) {
    events.splice(10000)
  }
  
  const allEvents = JSON.parse(localStorage.getItem(AUDIT_KEY) || "[]")
  const otherEvents = allEvents.filter((e: AuditEvent) => e.tenantId !== event.tenantId)
  localStorage.setItem(AUDIT_KEY, JSON.stringify([...events, ...otherEvents]))
}

export function getAuditEvents(tenantId: string, query?: AuditQuery): AuditEvent[] {
  if (typeof window === "undefined") return []
  
  const allEvents = JSON.parse(localStorage.getItem(AUDIT_KEY) || "[]") as AuditEvent[]
  let events = allEvents.filter(e => e.tenantId === tenantId)
  
  if (query) {
    if (query.userId) events = events.filter(e => e.userId === query.userId)
    if (query.action) events = events.filter(e => e.action.includes(query.action))
    if (query.resource) events = events.filter(e => e.resource === query.resource)
    if (query.dateFrom) events = events.filter(e => e.timestamp >= query.dateFrom!)
    if (query.dateTo) events = events.filter(e => e.timestamp <= query.dateTo!)
    if (query.limit) events = events.slice(0, query.limit)
  }
  
  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export function exportAuditTrail(tenantId: string, format: "json" | "csv" = "json"): string {
  const events = getAuditEvents(tenantId)
  
  if (format === "csv") {
    const headers = ["Timestamp", "User", "Action", "Resource", "Resource ID", "IP Address"]
    const rows = events.map(e => [
      e.timestamp,
      e.userName,
      e.action,
      e.resource,
      e.resourceId,
      e.ipAddress || ""
    ])
    
    return [headers, ...rows].map(row => row.join(",")).join("\n")
  }
  
  return JSON.stringify(events, null, 2)
}

// Helper functions for common audit actions
export function auditCreate(userId: string, userName: string, resource: string, resourceId: string, data: any, tenantId: string) {
  logAuditEvent({
    userId,
    userName,
    action: "CREATE",
    resource,
    resourceId,
    metadata: { data },
    tenantId
  })
}

export function auditUpdate(userId: string, userName: string, resource: string, resourceId: string, changes: Record<string, { old: any; new: any }>, tenantId: string) {
  logAuditEvent({
    userId,
    userName,
    action: "UPDATE",
    resource,
    resourceId,
    changes,
    tenantId
  })
}

export function auditDelete(userId: string, userName: string, resource: string, resourceId: string, tenantId: string) {
  logAuditEvent({
    userId,
    userName,
    action: "DELETE",
    resource,
    resourceId,
    tenantId
  })
}

export function auditLogin(userId: string, userName: string, tenantId: string) {
  logAuditEvent({
    userId,
    userName,
    action: "LOGIN",
    resource: "AUTH",
    resourceId: userId,
    tenantId
  })
}