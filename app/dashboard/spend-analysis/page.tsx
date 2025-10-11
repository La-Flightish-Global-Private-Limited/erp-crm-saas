"use client"

/**
 * Spend Analysis & Vendor Analytics Dashboard
 *
 * Purpose: Provides comprehensive spend analytics and insights for procurement optimization
 *
 * Features:
 * - Total spend overview with key metrics
 * - Spend by vendor analysis with trends
 * - Spend by category breakdown
 * - Spending trends over time
 * - Vendor performance metrics
 * - Cost savings opportunities
 * - Export capabilities for reports
 *
 * Backend Integration:
 * - Fetches data from spend-analysis library
 * - Real-time analytics calculations
 * - Filterable by date range and categories
 */

import { useState, useMemo } from "react"


import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { DataTable } from "@/components/ui/data-table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
import {
  getSpendAnalyticsSummary,
  getSpendByVendor,
  getSpendByCategory,
  getSpendTrends,
  getVendorPerformanceMetrics,
  getCostSavingsOpportunities,
} from "@/lib/spend-analysis"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Building2,
  Download,
  Calendar,
  AlertCircle,
  Target,
} from "lucide-react"

export default function SpendAnalysisPage() {
  const tenantId = "tenant-1" // Would come from auth context
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: "",
    end: "",
  })
  const [periodType, setPeriodType] = useState<"month" | "quarter">("month")

  // Fetch analytics data
  const summary = useMemo(() => getSpendAnalyticsSummary(tenantId), [tenantId])
  const spendByVendor = useMemo(() => getSpendByVendor(tenantId, dateRange.start, dateRange.end), [tenantId, dateRange])
  const spendByCategory = useMemo(() => getSpendByCategory(tenantId), [tenantId])
  const spendTrends = useMemo(() => getSpendTrends(tenantId, periodType), [tenantId, periodType])
  const vendorMetrics = useMemo(() => getVendorPerformanceMetrics(tenantId), [tenantId])
  const savingsOpportunities = useMemo(() => getCostSavingsOpportunities(tenantId), [tenantId])

  const handleExport = () => {
    // Would trigger export to CSV/Excel
    console.log("Exporting analytics data...")
  }

  // Vendor spend table columns
  const vendorColumns = [
    { key: "vendorName", label: "Vendor", sortable: true },
    { key: "totalSpend", label: "Total Spend", sortable: true },
    { key: "poCount", label: "Orders", sortable: true },
    { key: "averageOrderValue", label: "Avg Order Value", sortable: true },
    { key: "trend", label: "Trend", sortable: false },
  ]

  const vendorTableData = spendByVendor.map((vendor) => ({
    id: vendor.vendorId,
    vendorName: vendor.vendorName,
    totalSpend: `$${vendor.totalSpend.toLocaleString()}`,
    poCount: vendor.poCount,
    averageOrderValue: `$${vendor.averageOrderValue.toLocaleString()}`,
    trend: (
      <div className="flex items-center gap-2">
        {vendor.trend === "up" ? (
          <TrendingUp className="w-4 h-4 text-green-600" />
        ) : vendor.trend === "down" ? (
          <TrendingDown className="w-4 h-4 text-red-600" />
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
        <span className="text-sm">{vendor.trendPercentage}%</span>
      </div>
    ),
  }))

  // Category spend table columns
  const categoryColumns = [
    { key: "category", label: "Category", sortable: true },
    { key: "totalSpend", label: "Total Spend", sortable: true },
    { key: "percentage", label: "% of Total", sortable: true },
    { key: "itemCount", label: "Items", sortable: true },
  ]

  const categoryTableData = spendByCategory.map((cat, index) => ({
    id: index.toString(),
    category: cat.category,
    totalSpend: `$${cat.totalSpend.toLocaleString()}`,
    percentage: `${cat.percentage.toFixed(1)}%`,
    itemCount: cat.itemCount,
  }))

  return (
    <div><div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Spend Analysis</h1>
            <p className="text-foreground/70 mt-1">Comprehensive vendor spend analytics and insights</p>
          </div>
          <Button onClick={handleExport} className="gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>

        {/* Date Range Filter */}
        <div className="bg-card border border-border-2 rounded-lg p-4">
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="periodType">Period Type</Label>
              <Select
                id="periodType"
                value={periodType}
                onChange={(e) => setPeriodType(e.target.value as "month" | "quarter")}
              >
                <option value="month">Monthly</option>
                <option value="quarter">Quarterly</option>
              </Select>
            </div>
            <Button
              variant="outline"
              onClick={() => setDateRange({ start: "", end: "" })}
              className="whitespace-nowrap"
            >
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground/70">Total Spend</p>
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">${summary.totalSpend.toLocaleString()}</p>
            {summary.topVendor && (
              <p className="text-xs text-foreground/60 mt-2">
                Top: {summary.topVendor.name} ({summary.topVendor.percentage.toFixed(1)}%)
              </p>
            )}
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground/70">Purchase Orders</p>
              <ShoppingCart className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">{summary.totalPOs}</p>
            <p className="text-xs text-foreground/60 mt-2">
              Avg: ${(summary.totalSpend / summary.totalPOs).toLocaleString()}
            </p>
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground/70">Active Vendors</p>
              <Building2 className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">{summary.activeVendors}</p>
            {summary.topCategory && (
              <p className="text-xs text-foreground/60 mt-2">
                Top Category: {summary.topCategory.name} ({summary.topCategory.percentage.toFixed(1)}%)
              </p>
            )}
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground/70">Potential Savings</p>
              <Target className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">${summary.potentialSavings.toLocaleString()}</p>
            <p className="text-xs text-foreground/60 mt-2">{summary.savingsOpportunities} opportunities</p>
          </div>
        </div>

        {/* Tabs for different views */}
        <Tabs defaultValue="vendors" className="space-y-4">
          <TabsList>
            <TabsTrigger value="vendors">By Vendor</TabsTrigger>
            <TabsTrigger value="categories">By Category</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="savings">Savings</TabsTrigger>
          </TabsList>

          <TabsContent value="vendors" className="space-y-4">
            <div className="bg-card border border-border-2 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Spend by Vendor</h2>
              <DataTable columns={vendorColumns} data={vendorTableData} />
            </div>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4">
            <div className="bg-card border border-border-2 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Spend by Category</h2>
              <DataTable columns={categoryColumns} data={categoryTableData} />
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <div className="bg-card border border-border-2 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Spending Trends</h2>
              <div className="space-y-4">
                {spendTrends.map((trend) => (
                  <div
                    key={trend.period}
                    className="flex items-center justify-between p-4 border border-border-2 rounded"
                  >
                    <div className="flex items-center gap-4">
                      <Calendar className="w-5 h-5 text-foreground/60" />
                      <div>
                        <p className="font-medium text-foreground">{trend.period}</p>
                        <p className="text-sm text-foreground/60">{trend.poCount} orders</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-foreground">${trend.totalSpend.toLocaleString()}</p>
                      <p className="text-sm text-foreground/60">Avg: ${trend.averageOrderValue.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="bg-card border border-border-2 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Vendor Performance Metrics</h2>
              <div className="space-y-4">
                {vendorMetrics.slice(0, 10).map((metric) => (
                  <div key={metric.vendorId} className="p-4 border border-border-2 rounded">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-foreground">{metric.vendorName}</h3>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          metric.riskLevel === "low"
                            ? "bg-green-100 text-green-800"
                            : metric.riskLevel === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {metric.riskLevel} risk
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-foreground/60">Total Spend</p>
                        <p className="font-medium text-foreground">${metric.totalSpend.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-foreground/60">Orders</p>
                        <p className="font-medium text-foreground">{metric.orderCount}</p>
                      </div>
                      <div>
                        <p className="text-foreground/60">On-Time Delivery</p>
                        <p className="font-medium text-foreground">{metric.onTimeDeliveryRate}%</p>
                      </div>
                      <div>
                        <p className="text-foreground/60">Quality Score</p>
                        <p className="font-medium text-foreground">{metric.qualityScore.toFixed(1)}/5</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="savings" className="space-y-4">
            <div className="bg-card border border-border-2 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Cost Savings Opportunities</h2>
              <div className="space-y-4">
                {savingsOpportunities.map((opp) => (
                  <div key={opp.id} className="p-4 border border-border-2 rounded">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                        <div>
                          <h3 className="font-semibold text-foreground mb-1">{opp.description}</h3>
                          <div className="flex items-center gap-4 text-sm text-foreground/60">
                            <span>Type: {opp.type}</span>
                            <span>Effort: {opp.effort}</span>
                            <span>Priority: {opp.priority}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">${opp.potentialSavings.toLocaleString()}</p>
                        <p className="text-xs text-foreground/60">potential savings</p>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border-2">
                      <p className="text-sm text-foreground/70">Affected vendors: {opp.affectedVendors.join(", ")}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>)
}
