import { getContacts, getLeads } from "./crm"
import { getDeals } from "./sales"

export interface ReportData {
  labels: string[]
  values: number[]
}

export interface SalesMetrics {
  totalRevenue: number
  dealsWon: number
  dealsLost: number
  averageDealSize: number
  conversionRate: number
  totalDeals: number
}

export interface CRMMetrics {
  totalContacts: number
  totalLeads: number
  leadsByStatus: Record<string, number>
  leadsBySource: Record<string, number>
  contactsThisMonth: number
  leadsThisMonth: number
}

export function getSalesMetrics(tenantId: string, startDate?: Date, endDate?: Date): SalesMetrics {
  let deals = getDeals(tenantId)

  // Filter by date range if provided
  if (startDate || endDate) {
    deals = deals.filter((deal) => {
      const dealDate = new Date(deal.createdAt)
      if (startDate && dealDate < startDate) return false
      if (endDate && dealDate > endDate) return false
      return true
    })
  }

  const dealsWon = deals.filter((d) => d.stage === "closed_won")
  const dealsLost = deals.filter((d) => d.stage === "closed_lost")
  const totalRevenue = dealsWon.reduce((sum, deal) => sum + deal.value, 0)
  const averageDealSize = dealsWon.length > 0 ? totalRevenue / dealsWon.length : 0
  const conversionRate = deals.length > 0 ? (dealsWon.length / deals.length) * 100 : 0

  return {
    totalRevenue,
    dealsWon: dealsWon.length,
    dealsLost: dealsLost.length,
    averageDealSize,
    conversionRate,
    totalDeals: deals.length,
  }
}

export function getCRMMetrics(tenantId: string, startDate?: Date, endDate?: Date): CRMMetrics {
  let contacts = getContacts(tenantId)
  let leads = getLeads(tenantId)

  // Filter by date range if provided
  if (startDate || endDate) {
    contacts = contacts.filter((contact) => {
      const contactDate = new Date(contact.createdAt)
      if (startDate && contactDate < startDate) return false
      if (endDate && contactDate > endDate) return false
      return true
    })

    leads = leads.filter((lead) => {
      const leadDate = new Date(lead.createdAt)
      if (startDate && leadDate < startDate) return false
      if (endDate && leadDate > endDate) return false
      return true
    })
  }

  // Count leads by status
  const leadsByStatus: Record<string, number> = {}
  leads.forEach((lead) => {
    leadsByStatus[lead.status] = (leadsByStatus[lead.status] || 0) + 1
  })

  // Count leads by source
  const leadsBySource: Record<string, number> = {}
  leads.forEach((lead) => {
    leadsBySource[lead.source] = (leadsBySource[lead.source] || 0) + 1
  })

  // Count this month
  const now = new Date()
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const contactsThisMonth = getContacts(tenantId).filter((c) => new Date(c.createdAt) >= firstDayOfMonth).length
  const leadsThisMonth = getLeads(tenantId).filter((l) => new Date(l.createdAt) >= firstDayOfMonth).length

  return {
    totalContacts: contacts.length,
    totalLeads: leads.length,
    leadsByStatus,
    leadsBySource,
    contactsThisMonth,
    leadsThisMonth,
  }
}

export function getRevenueByMonth(tenantId: string, months = 6): ReportData {
  const deals = getDeals(tenantId).filter((d) => d.stage === "closed_won")
  const now = new Date()
  const labels: string[] = []
  const values: number[] = []

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthName = date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    labels.push(monthName)

    const monthDeals = deals.filter((deal) => {
      const dealDate = new Date(deal.updatedAt)
      return dealDate.getMonth() === date.getMonth() && dealDate.getFullYear() === date.getFullYear()
    })

    const monthRevenue = monthDeals.reduce((sum, deal) => sum + deal.value, 0)
    values.push(monthRevenue)
  }

  return { labels, values }
}

export function getDealsByStageReport(tenantId: string): ReportData {
  const deals = getDeals(tenantId)
  const stages = ["prospecting", "qualification", "proposal", "negotiation", "closed_won", "closed_lost"]
  const labels = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Won", "Lost"]
  const values = stages.map((stage) => deals.filter((d) => d.stage === stage).length)

  return { labels, values }
}

export function exportToCSV(data: any[], filename: string): void {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(","),
    ...data.map((row) => headers.map((header) => JSON.stringify(row[header] || "")).join(",")),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
