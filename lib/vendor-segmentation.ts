/**
 * VENDOR SEGMENTATION LIBRARY
 *
 * Purpose: Implements ABC Analysis and strategic vendor segmentation
 *
 * Features:
 * - ABC Analysis based on spend (Pareto principle)
 * - Strategic importance classification
 * - Risk assessment and categorization
 * - Vendor portfolio optimization
 * - Spend concentration analysis
 *
 * Backend Integration:
 * - GET /api/vendors/segmentation - Fetch segmentation data
 * - POST /api/vendors/segmentation/analyze - Run ABC analysis
 * - PUT /api/vendors/:id/segment - Update vendor segment
 * - GET /api/vendors/segmentation/recommendations - Get optimization recommendations
 */

import type { Vendor } from "./vendors"

export type ABCCategory = "A" | "B" | "C"
export type StrategicImportance = "critical" | "important" | "standard" | "commodity"
export type RiskLevel = "high" | "medium" | "low"

export interface VendorSegmentation {
  vendorId: string
  vendorName: string

  // ABC Analysis
  abcCategory: ABCCategory
  annualSpend: number
  spendPercentage: number
  cumulativeSpendPercentage: number

  // Strategic Classification
  strategicImportance: StrategicImportance
  businessImpact: number // 1-10 scale

  // Risk Assessment
  riskLevel: RiskLevel
  riskFactors: string[]

  // Relationship Management
  relationshipTier: "strategic-partner" | "preferred-vendor" | "approved-vendor" | "transactional"
  accountManager?: string
  reviewFrequency: "monthly" | "quarterly" | "semi-annual" | "annual"

  // Performance
  performanceScore?: number

  // Metadata
  lastAnalyzed: string
  nextReviewDate: string
}

export interface SegmentationSummary {
  totalVendors: number
  totalSpend: number

  // ABC Distribution
  categoryA: {
    count: number
    spend: number
    percentage: number
  }
  categoryB: {
    count: number
    spend: number
    percentage: number
  }
  categoryC: {
    count: number
    spend: number
    percentage: number
  }

  // Strategic Distribution
  critical: number
  important: number
  standard: number
  commodity: number

  // Risk Distribution
  highRisk: number
  mediumRisk: number
  lowRisk: number

  // Recommendations
  recommendations: SegmentationRecommendation[]
}

export interface SegmentationRecommendation {
  id: string
  type: "consolidation" | "diversification" | "renegotiation" | "risk-mitigation" | "relationship-upgrade"
  priority: "high" | "medium" | "low"
  title: string
  description: string
  potentialSavings?: number
  affectedVendors: string[]
}

// Sample segmentation data
const vendorSegmentations: VendorSegmentation[] = [
  {
    vendorId: "1",
    vendorName: "Acme Supplies Inc.",
    abcCategory: "A",
    annualSpend: 250000,
    spendPercentage: 35,
    cumulativeSpendPercentage: 35,
    strategicImportance: "critical",
    businessImpact: 9,
    riskLevel: "low",
    riskFactors: [],
    relationshipTier: "strategic-partner",
    accountManager: "John Smith",
    reviewFrequency: "quarterly",
    performanceScore: 4.6,
    lastAnalyzed: new Date().toISOString(),
    nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    vendorId: "2",
    vendorName: "Tech Solutions Ltd",
    abcCategory: "A",
    annualSpend: 180000,
    spendPercentage: 25,
    cumulativeSpendPercentage: 60,
    strategicImportance: "critical",
    businessImpact: 8,
    riskLevel: "medium",
    riskFactors: ["Single source", "No backup vendor"],
    relationshipTier: "strategic-partner",
    accountManager: "Sarah Johnson",
    reviewFrequency: "quarterly",
    performanceScore: 4.2,
    lastAnalyzed: new Date().toISOString(),
    nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    vendorId: "3",
    vendorName: "Office Depot",
    abcCategory: "B",
    annualSpend: 85000,
    spendPercentage: 12,
    cumulativeSpendPercentage: 72,
    strategicImportance: "important",
    businessImpact: 6,
    riskLevel: "low",
    riskFactors: [],
    relationshipTier: "preferred-vendor",
    reviewFrequency: "semi-annual",
    performanceScore: 4.5,
    lastAnalyzed: new Date().toISOString(),
    nextReviewDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    vendorId: "4",
    vendorName: "Cleaning Services Co",
    abcCategory: "C",
    annualSpend: 25000,
    spendPercentage: 3.5,
    cumulativeSpendPercentage: 95,
    strategicImportance: "standard",
    businessImpact: 3,
    riskLevel: "low",
    riskFactors: [],
    relationshipTier: "approved-vendor",
    reviewFrequency: "annual",
    performanceScore: 4.0,
    lastAnalyzed: new Date().toISOString(),
    nextReviewDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

/**
 * Performs ABC Analysis on vendors based on annual spend
 * A: Top 20% of vendors contributing to 80% of spend
 * B: Next 30% of vendors contributing to 15% of spend
 * C: Remaining 50% of vendors contributing to 5% of spend
 */
export function performABCAnalysis(vendors: Vendor[], spendData: Map<string, number>): VendorSegmentation[] {
  // Sort vendors by spend (descending)
  const vendorsWithSpend = vendors
    .map((vendor) => ({
      vendor,
      spend: spendData.get(vendor.id) || 0,
    }))
    .sort((a, b) => b.spend - a.spend)

  const totalSpend = vendorsWithSpend.reduce((sum, v) => sum + v.spend, 0)
  let cumulativeSpend = 0

  return vendorsWithSpend.map((item, index) => {
    cumulativeSpend += item.spend
    const spendPercentage = (item.spend / totalSpend) * 100
    const cumulativePercentage = (cumulativeSpend / totalSpend) * 100

    // Determine ABC category
    let abcCategory: ABCCategory
    if (cumulativePercentage <= 80) {
      abcCategory = "A"
    } else if (cumulativePercentage <= 95) {
      abcCategory = "B"
    } else {
      abcCategory = "C"
    }

    // Determine strategic importance based on category and performance
    let strategicImportance: StrategicImportance
    if (abcCategory === "A") {
      strategicImportance = item.vendor.performance?.overallScore >= 4.5 ? "critical" : "important"
    } else if (abcCategory === "B") {
      strategicImportance = "important"
    } else {
      strategicImportance = item.vendor.category.toLowerCase().includes("commodity") ? "commodity" : "standard"
    }

    // Determine relationship tier
    let relationshipTier: VendorSegmentation["relationshipTier"]
    if (abcCategory === "A" && strategicImportance === "critical") {
      relationshipTier = "strategic-partner"
    } else if (abcCategory === "A" || strategicImportance === "important") {
      relationshipTier = "preferred-vendor"
    } else if (abcCategory === "B") {
      relationshipTier = "approved-vendor"
    } else {
      relationshipTier = "transactional"
    }

    return {
      vendorId: item.vendor.id,
      vendorName: item.vendor.name,
      abcCategory,
      annualSpend: item.spend,
      spendPercentage,
      cumulativeSpendPercentage: cumulativePercentage,
      strategicImportance,
      businessImpact: abcCategory === "A" ? 8 : abcCategory === "B" ? 5 : 3,
      riskLevel: assessRiskLevel(item.vendor, item.spend, totalSpend),
      riskFactors: identifyRiskFactors(item.vendor, item.spend, totalSpend),
      relationshipTier,
      accountManager: abcCategory === "A" ? "Assigned Manager" : undefined,
      reviewFrequency: abcCategory === "A" ? "quarterly" : abcCategory === "B" ? "semi-annual" : "annual",
      performanceScore: item.vendor.performance?.overallScore,
      lastAnalyzed: new Date().toISOString(),
      nextReviewDate: new Date(
        Date.now() + (abcCategory === "A" ? 90 : abcCategory === "B" ? 180 : 365) * 24 * 60 * 60 * 1000,
      ).toISOString(),
    }
  })
}

function assessRiskLevel(vendor: Vendor, spend: number, totalSpend: number): RiskLevel {
  const spendConcentration = (spend / totalSpend) * 100
  const hasPerformanceIssues = vendor.performance ? vendor.performance.overallScore < 3.5 : false
  const isHighSpend = spendConcentration > 15

  if ((isHighSpend && hasPerformanceIssues) || spendConcentration > 25) {
    return "high"
  } else if (isHighSpend || hasPerformanceIssues) {
    return "medium"
  }
  return "low"
}

function identifyRiskFactors(vendor: Vendor, spend: number, totalSpend: number): string[] {
  const factors: string[] = []
  const spendConcentration = (spend / totalSpend) * 100

  if (spendConcentration > 25) {
    factors.push("High spend concentration")
  }
  if (vendor.performance && vendor.performance.overallScore < 3.5) {
    factors.push("Poor performance score")
  }
  if (vendor.performance && vendor.performance.onTimeDeliveryRate < 85) {
    factors.push("Low on-time delivery rate")
  }
  if (vendor.status === "on-hold" || vendor.status === "blocked") {
    factors.push("Vendor status issues")
  }

  return factors
}

export function getVendorSegmentations(): VendorSegmentation[] {
  return vendorSegmentations
}

export function getVendorSegmentation(vendorId: string): VendorSegmentation | undefined {
  return vendorSegmentations.find((s) => s.vendorId === vendorId)
}

export function getSegmentationSummary(): SegmentationSummary {
  const totalVendors = vendorSegmentations.length
  const totalSpend = vendorSegmentations.reduce((sum, s) => sum + s.annualSpend, 0)

  const categoryA = vendorSegmentations.filter((s) => s.abcCategory === "A")
  const categoryB = vendorSegmentations.filter((s) => s.abcCategory === "B")
  const categoryC = vendorSegmentations.filter((s) => s.abcCategory === "C")

  return {
    totalVendors,
    totalSpend,
    categoryA: {
      count: categoryA.length,
      spend: categoryA.reduce((sum, s) => sum + s.annualSpend, 0),
      percentage: (categoryA.length / totalVendors) * 100,
    },
    categoryB: {
      count: categoryB.length,
      spend: categoryB.reduce((sum, s) => sum + s.annualSpend, 0),
      percentage: (categoryB.length / totalVendors) * 100,
    },
    categoryC: {
      count: categoryC.length,
      spend: categoryC.reduce((sum, s) => sum + s.annualSpend, 0),
      percentage: (categoryC.length / totalVendors) * 100,
    },
    critical: vendorSegmentations.filter((s) => s.strategicImportance === "critical").length,
    important: vendorSegmentations.filter((s) => s.strategicImportance === "important").length,
    standard: vendorSegmentations.filter((s) => s.strategicImportance === "standard").length,
    commodity: vendorSegmentations.filter((s) => s.strategicImportance === "commodity").length,
    highRisk: vendorSegmentations.filter((s) => s.riskLevel === "high").length,
    mediumRisk: vendorSegmentations.filter((s) => s.riskLevel === "medium").length,
    lowRisk: vendorSegmentations.filter((s) => s.riskLevel === "low").length,
    recommendations: generateRecommendations(vendorSegmentations),
  }
}

function generateRecommendations(segmentations: VendorSegmentation[]): SegmentationRecommendation[] {
  const recommendations: SegmentationRecommendation[] = []

  // Check for high spend concentration
  const highSpendVendors = segmentations.filter((s) => s.spendPercentage > 20)
  if (highSpendVendors.length > 0) {
    recommendations.push({
      id: "rec-1",
      type: "diversification",
      priority: "high",
      title: "Reduce Spend Concentration Risk",
      description: `${highSpendVendors.length} vendor(s) account for more than 20% of total spend. Consider diversifying to reduce dependency.`,
      affectedVendors: highSpendVendors.map((s) => s.vendorId),
    })
  }

  // Check for Category C consolidation opportunities
  const categoryC = segmentations.filter((s) => s.abcCategory === "C")
  if (categoryC.length > 10) {
    recommendations.push({
      id: "rec-2",
      type: "consolidation",
      priority: "medium",
      title: "Consolidate Category C Vendors",
      description: `You have ${categoryC.length} Category C vendors. Consider consolidating to reduce administrative overhead.`,
      potentialSavings: categoryC.reduce((sum, s) => sum + s.annualSpend, 0) * 0.1,
      affectedVendors: categoryC.map((s) => s.vendorId),
    })
  }

  // Check for high-risk vendors
  const highRiskVendors = segmentations.filter((s) => s.riskLevel === "high")
  if (highRiskVendors.length > 0) {
    recommendations.push({
      id: "rec-3",
      type: "risk-mitigation",
      priority: "high",
      title: "Address High-Risk Vendors",
      description: `${highRiskVendors.length} vendor(s) identified as high-risk. Review and implement mitigation strategies.`,
      affectedVendors: highRiskVendors.map((s) => s.vendorId),
    })
  }

  // Check for renegotiation opportunities
  const categoryAVendors = segmentations.filter((s) => s.abcCategory === "A")
  if (categoryAVendors.length > 0) {
    recommendations.push({
      id: "rec-4",
      type: "renegotiation",
      priority: "medium",
      title: "Renegotiate Category A Contracts",
      description: `Category A vendors represent ${((categoryAVendors.reduce((sum, s) => sum + s.annualSpend, 0) / segmentations.reduce((sum, s) => sum + s.annualSpend, 0)) * 100).toFixed(1)}% of spend. Leverage volume for better terms.`,
      potentialSavings: categoryAVendors.reduce((sum, s) => sum + s.annualSpend, 0) * 0.05,
      affectedVendors: categoryAVendors.map((s) => s.vendorId),
    })
  }

  return recommendations
}

export function getABCCategoryColor(category: ABCCategory): string {
  const colors = {
    A: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    B: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    C: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  }
  return colors[category]
}

export function getStrategicImportanceColor(importance: StrategicImportance): string {
  const colors = {
    critical: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    important: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    standard: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
    commodity: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  }
  return colors[importance]
}

export function getRiskLevelColor(risk: RiskLevel): string {
  const colors = {
    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  }
  return colors[risk]
}
