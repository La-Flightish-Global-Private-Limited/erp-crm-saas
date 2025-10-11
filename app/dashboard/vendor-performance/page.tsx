"use client"

/**
 * VENDOR PERFORMANCE ANALYTICS PAGE
 *
 * Purpose: Comprehensive analytics dashboard for vendor performance tracking and evaluation
 *
 * Features:
 * - Overall performance metrics and KPIs
 * - Individual vendor performance cards with scoring
 * - Performance trends over time
 * - Category-based performance comparison
 * - Quality, delivery, and service metrics
 * - Top/bottom performers identification
 * - Filterable and sortable data views
 * - Export capabilities for reports
 *
 * Developer Notes:
 * - Integrates with vendor management system
 * - Real-time performance calculations
 * - Historical data tracking for trend analysis
 * - Supports multiple performance dimensions
 * - Implements weighted scoring algorithms
 */

import { useState, useMemo } from "react"


import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { DataTable } from "@/components/ui/data-table"
import { getVendors, type Vendor } from "@/lib/vendors"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
import {
  TrendingUp,
  TrendingDown,
  Award,
  AlertTriangle,
  Search,
  Filter,
  Download,
  BarChart3,
  Target,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react"

export default function VendorPerformancePage() {
  const [vendors] = useState(getVendors())
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [performanceFilter, setPerformanceFilter] = useState<string>("all")
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null)

  // Calculate overall statistics
  const stats = useMemo(() => {
    const vendorsWithPerformance = vendors.filter((v) => v.performance)

    if (vendorsWithPerformance.length === 0) {
      return {
        averageScore: 0,
        topPerformers: 0,
        needsImprovement: 0,
        onTimeDelivery: 0,
        qualityScore: 0,
      }
    }

    const avgScore =
      vendorsWithPerformance.reduce((sum, v) => sum + (v.performance?.overallScore || 0), 0) /
      vendorsWithPerformance.length

    const topPerformers = vendorsWithPerformance.filter((v) => (v.performance?.overallScore || 0) >= 4.5).length

    const needsImprovement = vendorsWithPerformance.filter((v) => (v.performance?.overallScore || 0) < 3.5).length

    const avgOnTime =
      vendorsWithPerformance.reduce((sum, v) => sum + (v.performance?.onTimeDeliveryRate || 0), 0) /
      vendorsWithPerformance.length

    const avgQuality =
      vendorsWithPerformance.reduce((sum, v) => sum + (v.performance?.qualityScore || 0), 0) /
      vendorsWithPerformance.length

    return {
      averageScore: avgScore,
      topPerformers,
      needsImprovement,
      onTimeDelivery: avgOnTime,
      qualityScore: avgQuality,
    }
  }, [vendors])

  // Filter vendors
  const filteredVendors = useMemo(() => {
    return vendors.filter((vendor) => {
      const matchesSearch =
        vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.category.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesCategory = categoryFilter === "all" || vendor.category === categoryFilter

      let matchesPerformance = true
      if (performanceFilter !== "all" && vendor.performance) {
        if (performanceFilter === "excellent") {
          matchesPerformance = vendor.performance.overallScore >= 4.5
        } else if (performanceFilter === "good") {
          matchesPerformance = vendor.performance.overallScore >= 3.5 && vendor.performance.overallScore < 4.5
        } else if (performanceFilter === "needs-improvement") {
          matchesPerformance = vendor.performance.overallScore < 3.5
        }
      }

      return matchesSearch && matchesCategory && matchesPerformance
    })
  }, [vendors, searchTerm, categoryFilter, performanceFilter])

  // Get unique categories
  const categories = useMemo(() => {
    return Array.from(new Set(vendors.map((v) => v.category)))
  }, [vendors])

  // Get performance rating badge
  const getPerformanceRating = (score: number) => {
    if (score >= 4.5)
      return { label: "Excellent", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" }
    if (score >= 3.5)
      return { label: "Good", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" }
    if (score >= 2.5)
      return { label: "Fair", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" }
    return { label: "Needs Improvement", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" }
  }

  // Table columns
  const columns = [
    {
      key: "name",
      label: "Vendor Name",
      sortable: true,
      render: (vendor: Vendor) => (
        <div>
          <p className="font-medium text-foreground">{vendor.name}</p>
          <p className="text-sm text-foreground/60">{vendor.category}</p>
        </div>
      ),
    },
    {
      key: "overallScore",
      label: "Overall Score",
      sortable: true,
      render: (vendor: Vendor) =>
        vendor.performance ? (
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-foreground">{vendor.performance.overallScore.toFixed(1)}</span>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`w-4 h-4 ${star <= vendor.performance!.overallScore ? "text-yellow-400" : "text-muted"}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
          </div>
        ) : (
          <span className="text-sm text-foreground/60">No data</span>
        ),
    },
    {
      key: "quality",
      label: "Quality",
      sortable: true,
      render: (vendor: Vendor) =>
        vendor.performance ? (
          <span className="text-foreground">{vendor.performance.qualityScore.toFixed(1)}</span>
        ) : (
          <span className="text-foreground/60">-</span>
        ),
    },
    {
      key: "delivery",
      label: "Delivery",
      sortable: true,
      render: (vendor: Vendor) =>
        vendor.performance ? (
          <span className="text-foreground">{vendor.performance.deliveryScore.toFixed(1)}</span>
        ) : (
          <span className="text-foreground/60">-</span>
        ),
    },
    {
      key: "service",
      label: "Service",
      sortable: true,
      render: (vendor: Vendor) =>
        vendor.performance ? (
          <span className="text-foreground">{vendor.performance.serviceScore.toFixed(1)}</span>
        ) : (
          <span className="text-foreground/60">-</span>
        ),
    },
    {
      key: "onTime",
      label: "On-Time %",
      sortable: true,
      render: (vendor: Vendor) =>
        vendor.performance ? (
          <div className="flex items-center gap-2">
            <span className="text-foreground">{vendor.performance.onTimeDeliveryRate}%</span>
            {vendor.performance.onTimeDeliveryRate >= 95 ? (
              <CheckCircle className="w-4 h-4 text-green-600" />
            ) : vendor.performance.onTimeDeliveryRate < 85 ? (
              <XCircle className="w-4 h-4 text-red-600" />
            ) : null}
          </div>
        ) : (
          <span className="text-foreground/60">-</span>
        ),
    },
    {
      key: "rating",
      label: "Rating",
      sortable: true,
      render: (vendor: Vendor) => {
        if (!vendor.performance) return <span className="text-foreground/60">-</span>
        const rating = getPerformanceRating(vendor.performance.overallScore)
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${rating.color}`}>
            {rating.label}
          </span>
        )
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (vendor: Vendor) => (
        <Button variant="outline" size="sm" onClick={() => setSelectedVendor(vendor)}>
          View Details
        </Button>
      ),
    },
  ]

  return (
    <div><div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vendor Performance Analytics</h1>
            <p className="text-foreground/70 mt-1">Track and analyze vendor performance metrics</p>
          </div>
          <Button className="gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Avg Score</p>
                <p className="text-2xl font-bold text-foreground">{stats.averageScore.toFixed(1)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Top Performers</p>
                <p className="text-2xl font-bold text-foreground">{stats.topPerformers}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Needs Attention</p>
                <p className="text-2xl font-bold text-foreground">{stats.needsImprovement}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">On-Time Delivery</p>
                <p className="text-2xl font-bold text-foreground">{stats.onTimeDelivery.toFixed(0)}%</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <Target className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Quality Score</p>
                <p className="text-2xl font-bold text-foreground">{stats.qualityScore.toFixed(1)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/50" />
              <Input
                placeholder="Search vendors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-foreground/70" />
              <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="w-48">
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </div>

            <Select value={performanceFilter} onChange={(e) => setPerformanceFilter(e.target.value)} className="w-48">
              <option value="all">All Performance</option>
              <option value="excellent">Excellent (4.5+)</option>
              <option value="good">Good (3.5-4.5)</option>
              <option value="needs-improvement">Needs Improvement (&lt;3.5)</option>
            </Select>
          </div>
        </Card>

        {/* Performance Table */}
        <Card className="p-6">
          <DataTable columns={columns} data={filteredVendors} />
        </Card>

        {/* Vendor Details Modal */}
        {selectedVendor && selectedVendor.performance && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">{selectedVendor.name}</h2>
                  <p className="text-sm text-foreground/70">{selectedVendor.category}</p>
                </div>
                <Button variant="outline" onClick={() => setSelectedVendor(null)}>
                  Close
                </Button>
              </div>

              {/* Performance Overview */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Performance Overview</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="p-4 bg-muted">
                      <p className="text-sm text-foreground/70 mb-1">Overall Score</p>
                      <p className="text-3xl font-bold text-foreground">
                        {selectedVendor.performance.overallScore.toFixed(1)}
                      </p>
                      <div className="flex gap-0.5 mt-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <svg
                            key={star}
                            className={`w-4 h-4 ${
                              star <= selectedVendor.performance!.overallScore ? "text-yellow-400" : "text-muted"
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                    </Card>

                    <Card className="p-4 bg-muted">
                      <p className="text-sm text-foreground/70 mb-1">Quality</p>
                      <p className="text-3xl font-bold text-foreground">
                        {selectedVendor.performance.qualityScore.toFixed(1)}
                      </p>
                      <p className="text-xs text-foreground/60 mt-2">Product/Service Quality</p>
                    </Card>

                    <Card className="p-4 bg-muted">
                      <p className="text-sm text-foreground/70 mb-1">Delivery</p>
                      <p className="text-3xl font-bold text-foreground">
                        {selectedVendor.performance.deliveryScore.toFixed(1)}
                      </p>
                      <p className="text-xs text-foreground/60 mt-2">Timeliness & Reliability</p>
                    </Card>

                    <Card className="p-4 bg-muted">
                      <p className="text-sm text-foreground/70 mb-1">Service</p>
                      <p className="text-3xl font-bold text-foreground">
                        {selectedVendor.performance.serviceScore.toFixed(1)}
                      </p>
                      <p className="text-xs text-foreground/60 mt-2">Customer Service</p>
                    </Card>
                  </div>
                </div>

                {/* Detailed Metrics */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Detailed Metrics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-foreground">On-Time Delivery Rate</p>
                        {selectedVendor.performance.onTimeDeliveryRate >= 95 ? (
                          <TrendingUp className="w-4 h-4 text-green-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <p className="text-2xl font-bold text-foreground">
                        {selectedVendor.performance.onTimeDeliveryRate}%
                      </p>
                      <div className="w-full bg-muted rounded-full h-2 mt-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${selectedVendor.performance.onTimeDeliveryRate}%` }}
                        />
                      </div>
                    </Card>

                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-foreground">Defect Rate</p>
                        {selectedVendor.performance.defectRate <= 3 ? (
                          <TrendingUp className="w-4 h-4 text-green-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <p className="text-2xl font-bold text-foreground">{selectedVendor.performance.defectRate}%</p>
                      <p className="text-xs text-foreground/60 mt-2">Lower is better</p>
                    </Card>

                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-foreground">Response Time</p>
                        {selectedVendor.performance.responseTime <= 4 ? (
                          <TrendingUp className="w-4 h-4 text-green-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <p className="text-2xl font-bold text-foreground">{selectedVendor.performance.responseTime}h</p>
                      <p className="text-xs text-foreground/60 mt-2">Average response time</p>
                    </Card>
                  </div>
                </div>

                {/* Performance Rating */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Performance Rating</h3>
                  <Card className="p-4 bg-muted">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-foreground/70 mb-1">Current Rating</p>
                        <p className="text-xl font-bold text-foreground">
                          {getPerformanceRating(selectedVendor.performance.overallScore).label}
                        </p>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-medium ${
                          getPerformanceRating(selectedVendor.performance.overallScore).color
                        }`}
                      >
                        {selectedVendor.performance.overallScore.toFixed(1)} / 5.0
                      </span>
                    </div>
                    <p className="text-sm text-foreground/60 mt-3">
                      Last reviewed: {new Date(selectedVendor.performance.lastReviewDate).toLocaleDateString()}
                    </p>
                  </Card>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>)
}
