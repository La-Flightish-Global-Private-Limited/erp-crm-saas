/**
 * Spend Analysis & Vendor Analytics System
 *
 * Purpose: Provides comprehensive spend analytics and vendor performance insights
 *
 * Features:
 * - Total spend tracking by vendor, category, and department
 * - Spend trends over time with historical analysis
 * - Vendor comparison and benchmarking
 * - Cost savings opportunities identification
 * - Budget vs actual spend tracking
 * - Top vendors and categories analysis
 *
 * Backend Integration Points:
 * - GET /api/analytics/spend - Get spend analytics with filters
 * - GET /api/analytics/vendors - Get vendor performance analytics
 * - GET /api/analytics/trends - Get spending trends over time
 * - GET /api/analytics/savings - Get cost savings opportunities
 * - POST /api/analytics/export - Export analytics data
 */

import { getPurchaseOrders } from "./purchase-orders"
import { getExpenses } from "./finance"
import { getVendors } from "./vendors"

export interface SpendByVendor {
  vendorId: string
  vendorName: string
  totalSpend: number
  poCount: number
  averageOrderValue: number
  lastOrderDate: string
  trend: "up" | "down" | "stable"
  trendPercentage: number
}

export interface SpendByCategory {
  category: string
  totalSpend: number
  percentage: number
  itemCount: number
  topVendors: string[]
}

export interface SpendByDepartment {
  department: string
  totalSpend: number
  percentage: number
  budget: number
  variance: number
}

export interface SpendTrend {
  period: string // e.g., "2024-01", "2024-Q1"
  totalSpend: number
  poCount: number
  averageOrderValue: number
}

export interface VendorPerformanceMetrics {
  vendorId: string
  vendorName: string
  totalSpend: number
  orderCount: number
  onTimeDeliveryRate: number
  qualityScore: number
  costSavings: number
  riskLevel: "low" | "medium" | "high"
}

export interface CostSavingsOpportunity {
  id: string
  type: "consolidation" | "negotiation" | "alternative-vendor" | "volume-discount"
  description: string
  potentialSavings: number
  effort: "low" | "medium" | "high"
  priority: "low" | "medium" | "high"
  affectedVendors: string[]
}

/**
 * Get spend analysis by vendor
 */
export function getSpendByVendor(tenantId: string, startDate?: string, endDate?: string): SpendByVendor[] {
  const pos = getPurchaseOrders(tenantId)
  const expenses = getExpenses(tenantId)

  // Filter by date range if provided
  let filteredPOs = pos
  if (startDate) {
    filteredPOs = filteredPOs.filter((po) => po.orderDate >= startDate)
  }
  if (endDate) {
    filteredPOs = filteredPOs.filter((po) => po.orderDate <= endDate)
  }

  // Group by vendor
  const vendorSpendMap = new Map<string, { total: number; count: number; lastDate: string }>()

  filteredPOs.forEach((po) => {
    if (po.status !== "cancelled") {
      const existing = vendorSpendMap.get(po.vendorId) || { total: 0, count: 0, lastDate: po.orderDate }
      vendorSpendMap.set(po.vendorId, {
        total: existing.total + po.total,
        count: existing.count + 1,
        lastDate: po.orderDate > existing.lastDate ? po.orderDate : existing.lastDate,
      })
    }
  })

  // Convert to array and calculate trends
  const result: SpendByVendor[] = []
  vendorSpendMap.forEach((data, vendorId) => {
    const vendor = getVendors().find((v) => v.id === vendorId)
    if (vendor) {
      result.push({
        vendorId,
        vendorName: vendor.name,
        totalSpend: data.total,
        poCount: data.count,
        averageOrderValue: data.total / data.count,
        lastOrderDate: data.lastDate,
        trend: "stable", // Simplified - would calculate from historical data
        trendPercentage: 0,
      })
    }
  })

  return result.sort((a, b) => b.totalSpend - a.totalSpend)
}

/**
 * Get spend analysis by category
 */
export function getSpendByCategory(tenantId: string): SpendByCategory[] {
  const pos = getPurchaseOrders(tenantId)
  const vendors = getVendors()

  // Group by vendor category
  const categoryMap = new Map<string, { total: number; count: number; vendors: Set<string> }>()

  pos.forEach((po) => {
    if (po.status !== "cancelled") {
      const vendor = vendors.find((v) => v.id === po.vendorId)
      if (vendor) {
        const category = vendor.category
        const existing = categoryMap.get(category) || { total: 0, count: 0, vendors: new Set() }
        categoryMap.set(category, {
          total: existing.total + po.total,
          count: existing.count + 1,
          vendors: existing.vendors.add(vendor.name),
        })
      }
    }
  })

  const totalSpend = Array.from(categoryMap.values()).reduce((sum, data) => sum + data.total, 0)

  const result: SpendByCategory[] = []
  categoryMap.forEach((data, category) => {
    result.push({
      category,
      totalSpend: data.total,
      percentage: (data.total / totalSpend) * 100,
      itemCount: data.count,
      topVendors: Array.from(data.vendors).slice(0, 3),
    })
  })

  return result.sort((a, b) => b.totalSpend - a.totalSpend)
}

/**
 * Get spending trends over time
 */
export function getSpendTrends(tenantId: string, periodType: "month" | "quarter" = "month"): SpendTrend[] {
  const pos = getPurchaseOrders(tenantId)

  // Group by period
  const trendMap = new Map<string, { total: number; count: number }>()

  pos.forEach((po) => {
    if (po.status !== "cancelled") {
      const date = new Date(po.orderDate)
      let period: string

      if (periodType === "month") {
        period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      } else {
        const quarter = Math.floor(date.getMonth() / 3) + 1
        period = `${date.getFullYear()}-Q${quarter}`
      }

      const existing = trendMap.get(period) || { total: 0, count: 0 }
      trendMap.set(period, {
        total: existing.total + po.total,
        count: existing.count + 1,
      })
    }
  })

  const result: SpendTrend[] = []
  trendMap.forEach((data, period) => {
    result.push({
      period,
      totalSpend: data.total,
      poCount: data.count,
      averageOrderValue: data.total / data.count,
    })
  })

  return result.sort((a, b) => a.period.localeCompare(b.period))
}

/**
 * Get vendor performance metrics
 */
export function getVendorPerformanceMetrics(tenantId: string): VendorPerformanceMetrics[] {
  const vendors = getVendors()
  const spendByVendor = getSpendByVendor(tenantId)

  return spendByVendor.map((spend) => {
    const vendor = vendors.find((v) => v.id === spend.vendorId)
    const performance = vendor?.performance

    return {
      vendorId: spend.vendorId,
      vendorName: spend.vendorName,
      totalSpend: spend.totalSpend,
      orderCount: spend.poCount,
      onTimeDeliveryRate: performance?.onTimeDeliveryRate || 0,
      qualityScore: performance?.qualityScore || 0,
      costSavings: 0, // Would calculate from historical pricing data
      riskLevel: vendor?.status === "active" ? "low" : "medium",
    }
  })
}

/**
 * Identify cost savings opportunities
 */
export function getCostSavingsOpportunities(tenantId: string): CostSavingsOpportunity[] {
  const spendByCategory = getSpendByCategory(tenantId)
  const spendByVendor = getSpendByVendor(tenantId)

  const opportunities: CostSavingsOpportunity[] = []

  // Opportunity 1: Vendor consolidation for categories with many vendors
  spendByCategory.forEach((category) => {
    if (category.topVendors.length > 3) {
      opportunities.push({
        id: `consolidation-${category.category}`,
        type: "consolidation",
        description: `Consolidate ${category.category} purchases with fewer vendors to negotiate better rates`,
        potentialSavings: category.totalSpend * 0.1, // Estimate 10% savings
        effort: "medium",
        priority: category.totalSpend > 50000 ? "high" : "medium",
        affectedVendors: category.topVendors,
      })
    }
  })

  // Opportunity 2: Volume discounts for high-spend vendors
  spendByVendor.forEach((vendor) => {
    if (vendor.totalSpend > 100000 && vendor.poCount > 20) {
      opportunities.push({
        id: `volume-${vendor.vendorId}`,
        type: "volume-discount",
        description: `Negotiate volume discounts with ${vendor.vendorName} based on high order frequency`,
        potentialSavings: vendor.totalSpend * 0.05, // Estimate 5% savings
        effort: "low",
        priority: "high",
        affectedVendors: [vendor.vendorName],
      })
    }
  })

  return opportunities.sort((a, b) => b.potentialSavings - a.potentialSavings)
}

/**
 * Get comprehensive spend analytics summary
 */
export function getSpendAnalyticsSummary(tenantId: string) {
  const pos = getPurchaseOrders(tenantId)
  const expenses = getExpenses(tenantId)
  const spendByVendor = getSpendByVendor(tenantId)
  const spendByCategory = getSpendByCategory(tenantId)
  const opportunities = getCostSavingsOpportunities(tenantId)

  const totalSpend = pos.filter((po) => po.status !== "cancelled").reduce((sum, po) => sum + po.total, 0)

  const totalExpenses = expenses.filter((e) => e.status === "paid").reduce((sum, e) => sum + e.amount, 0)

  const topVendor = spendByVendor[0]
  const topCategory = spendByCategory[0]

  const potentialSavings = opportunities.reduce((sum, opp) => sum + opp.potentialSavings, 0)

  return {
    totalSpend: totalSpend + totalExpenses,
    totalPOs: pos.length,
    totalExpenses: expenses.length,
    activeVendors: spendByVendor.length,
    topVendor: topVendor
      ? {
          name: topVendor.vendorName,
          spend: topVendor.totalSpend,
          percentage: (topVendor.totalSpend / totalSpend) * 100,
        }
      : null,
    topCategory: topCategory
      ? {
          name: topCategory.category,
          spend: topCategory.totalSpend,
          percentage: topCategory.percentage,
        }
      : null,
    potentialSavings,
    savingsOpportunities: opportunities.length,
  }
}
