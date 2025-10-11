"use client"

import type React from "react"


import { useState, useEffect } from "react"

import { useAuth } from "@/lib/auth"
import { useRouter } from "next/navigation"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
  getResourceDemands,
  createResourceDemand,
  calculateResourceCapacity,
  forecastResourceDemand,
  getResourceRecommendations,
  allocateResource,
  type ResourceDemand,
  type ResourceCapacity,
  type ResourceForecast,
} from "@/lib/resource-planning"

export default function ResourcePlanningPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"demands" | "capacity" | "forecast" | "recommendations">("demands")
  const [demands, setDemands] = useState<ResourceDemand[]>([])
  const [capacity, setCapacity] = useState<ResourceCapacity[]>([])
  const [forecasts, setForecast] = useState<ResourceForecast[]>([])
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [showDemandModal, setShowDemandModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (!user) {
      router.push("/auth/login")
      return
    }
    loadData()
  }, [user, router, selectedDate])

  const loadData = () => {
    setDemands(getResourceDemands())
    setCapacity(calculateResourceCapacity(selectedDate))
    setForecast(forecastResourceDemand(30))
    setRecommendations(getResourceRecommendations())
  }

  const handleCreateDemand = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    createResourceDemand({
      leadId: formData.get("leadId") as string,
      leadName: formData.get("leadName") as string,
      resourceType: formData.get("resourceType") as any,
      resourceId: formData.get("resourceId") as string,
      resourceName: formData.get("resourceName") as string,
      quantity: Number.parseInt(formData.get("quantity") as string),
      requestedDate: formData.get("requestedDate") as string,
      status: "pending",
      priority: formData.get("priority") as any,
      estimatedValue: Number.parseFloat(formData.get("estimatedValue") as string),
      notes: formData.get("notes") as string,
    })

    setShowDemandModal(false)
    loadData()
  }

  const handleAllocate = (demandId: string) => {
    if (user && allocateResource(demandId, user.id)) {
      loadData()
    }
  }

  const filteredDemands = demands.filter(
    (d) =>
      d.leadName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.resourceName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const stats = {
    totalDemands: demands.length,
    pendingDemands: demands.filter((d) => d.status === "pending").length,
    allocatedDemands: demands.filter((d) => d.status === "allocated").length,
    avgUtilization:
      capacity.length > 0 ? Math.round(capacity.reduce((sum, c) => sum + c.utilizationRate, 0) / capacity.length) : 0,
  }

  return (
    <div><div className="space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Resource Planning</h1>
            <p className="text-foreground/70 text-lg">Connect leads to resources and optimize capacity</p>
          </div>
          <button
            onClick={() => setShowDemandModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Demand
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Total Demands</div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <svg
                  className="w-5 h-5 text-blue-600 dark:text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                  />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground">{stats.totalDemands}</div>
            <div className="text-sm text-foreground/60 mt-2">All resource requests</div>
          </div>

          <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Pending</div>
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <svg
                  className="w-5 h-5 text-orange-600 dark:text-orange-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">{stats.pendingDemands}</div>
            <div className="text-sm text-foreground/60 mt-2">Awaiting allocation</div>
          </div>

          <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Allocated</div>
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <svg
                  className="w-5 h-5 text-green-600 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">{stats.allocatedDemands}</div>
            <div className="text-sm text-foreground/60 mt-2">Successfully assigned</div>
          </div>

          <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Avg Utilization</div>
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <svg
                  className="w-5 h-5 text-purple-600 dark:text-purple-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground">{stats.avgUtilization}%</div>
            <div className="text-sm text-foreground/60 mt-2">Resource efficiency</div>
          </div>
        </div>

        <div className="border-b border-border-2">
          <div className="flex space-x-1">
            {(["demands", "capacity", "forecast", "recommendations"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-semibold text-sm capitalize transition-colors ${
                  activeTab === tab
                    ? "border-b-2 border-primary text-primary"
                    : "text-foreground/60 hover:text-foreground/80"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border-2 shadow-sm">
          {activeTab === "demands" && (
            <div className="p-6">
              <div className="mb-6">
                <div className="relative">
                  <svg
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-foreground/40"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search demands..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-2">
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Lead</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Resource</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Type</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Quantity</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Date</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Priority</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Status</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Value</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDemands.map((demand) => (
                      <tr key={demand.id} className="border-b border-border-2 hover:bg-accent/50 transition-colors">
                        <td className="py-4 px-4 text-sm text-foreground font-medium">{demand.leadName}</td>
                        <td className="py-4 px-4 text-sm text-foreground">{demand.resourceName}</td>
                        <td className="py-4 px-4 text-sm text-foreground/70 capitalize">
                          {demand.resourceType.replace("_", " ")}
                        </td>
                        <td className="py-4 px-4 text-sm text-foreground">{demand.quantity}</td>
                        <td className="py-4 px-4 text-sm text-foreground/70">{demand.requestedDate}</td>
                        <td className="py-4 px-4">
                          <span
                            className={`px-3 py-1 text-xs rounded-full font-semibold ${
                              demand.priority === "urgent"
                                ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                                : demand.priority === "high"
                                  ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                                  : demand.priority === "medium"
                                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                    : "bg-muted text-foreground/70"
                            }`}
                          >
                            {demand.priority}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`px-3 py-1 text-xs rounded-full font-semibold ${
                              demand.status === "allocated"
                                ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                                : demand.status === "pending"
                                  ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                                  : demand.status === "unavailable"
                                    ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                                    : "bg-muted text-foreground/70"
                            }`}
                          >
                            {demand.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm text-foreground font-semibold">
                          ${demand.estimatedValue.toLocaleString()}
                        </td>
                        <td className="py-4 px-4">
                          {demand.status === "pending" && (
                            <button
                              onClick={() => handleAllocate(demand.id)}
                              className="text-sm text-primary hover:text-primary/80 font-semibold transition-colors"
                            >
                              Allocate
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "capacity" && (
            <div className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-semibold text-foreground mb-2">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-2">
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Resource</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Type</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Total Capacity</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Allocated</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Available</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Utilization</th>
                    </tr>
                  </thead>
                  <tbody>
                    {capacity.map((cap) => (
                      <tr key={cap.id} className="border-b border-border-2 hover:bg-accent/50 transition-colors">
                        <td className="py-4 px-4 text-sm text-foreground font-medium">{cap.resourceName}</td>
                        <td className="py-4 px-4 text-sm text-foreground/70 capitalize">
                          {cap.resourceType.replace("_", " ")}
                        </td>
                        <td className="py-4 px-4 text-sm text-foreground">{cap.totalCapacity}</td>
                        <td className="py-4 px-4 text-sm text-foreground">{cap.allocatedCapacity}</td>
                        <td className="py-4 px-4 text-sm text-foreground font-semibold">{cap.availableCapacity}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="flex-1 bg-muted rounded-full h-2.5">
                              <div
                                className={`h-2.5 rounded-full transition-all ${
                                  cap.utilizationRate > 80
                                    ? "bg-red-500"
                                    : cap.utilizationRate > 60
                                      ? "bg-orange-500"
                                      : "bg-green-500"
                                }`}
                                style={{ width: `${Math.min(cap.utilizationRate, 100)}%` }}
                              />
                            </div>
                            <span className="text-sm text-foreground/70 font-semibold min-w-[3rem] text-right">
                              {Math.round(cap.utilizationRate)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "forecast" && (
            <div className="p-6">
              <div className="space-y-8">
                {["tour_package", "vehicle", "guide", "accommodation", "equipment"].map((type) => {
                  const typeForecast = forecasts.filter((f) => f.resourceType === type).slice(0, 7)
                  return (
                    <div key={type} className="border-b border-border pb-8 last:border-2-0">
                      <h3 className="text-xl font-semibold text-foreground mb-4 capitalize flex items-center gap-2">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                            />
                          </svg>
                        </div>
                        {type.replace("_", " ")}
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-border-2">
                              <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Date</th>
                              <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">
                                Predicted Demand
                              </th>
                              <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">
                                Current Capacity
                              </th>
                              <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Gap</th>
                              <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Confidence</th>
                            </tr>
                          </thead>
                          <tbody>
                            {typeForecast.map((forecast, idx) => (
                              <tr key={idx} className="border-b border-border-2 hover:bg-accent/50 transition-colors">
                                <td className="py-3 px-4 text-sm text-foreground">{forecast.date}</td>
                                <td className="py-3 px-4 text-sm text-foreground font-semibold">
                                  {forecast.predictedDemand}
                                </td>
                                <td className="py-3 px-4 text-sm text-foreground">{forecast.currentCapacity}</td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`text-sm font-semibold ${forecast.gap < 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}
                                  >
                                    {forecast.gap > 0 ? "+" : ""}
                                    {forecast.gap}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-sm text-foreground/70">
                                  {Math.round(forecast.confidence * 100)}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {activeTab === "recommendations" && (
            <div className="p-6">
              <div className="space-y-4">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="p-6 border border-border-2 rounded-xl bg-card hover:shadow-lg transition-all">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                              />
                            </svg>
                          </div>
                          <h4 className="font-semibold text-foreground text-lg">{rec.leadName}</h4>
                        </div>
                        <p className="text-sm text-foreground/70 mb-3 capitalize">
                          {rec.resourceType.replace("_", " ")}
                        </p>
                        <p className="text-sm text-foreground mb-2">
                          <span className="font-semibold">Recommended:</span> {rec.recommendedResource}
                        </p>
                        <p className="text-sm text-foreground/70 leading-relaxed">{rec.reason}</p>
                      </div>
                      <div className="text-right ml-6">
                        <div className="text-sm text-foreground/70 mb-1">Confidence</div>
                        <div className="text-2xl font-bold text-primary">{Math.round(rec.confidence * 100)}%</div>
                      </div>
                    </div>
                  </div>
                ))}
                {recommendations.length === 0 && (
                  <div className="text-center py-16">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                      <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">All caught up!</h3>
                    <p className="text-foreground/70">No pending demands requiring recommendations</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Demand Modal */}
      {showDemandModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto border border-border-2 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-foreground">Create Resource Demand</h2>
            </div>
            <form onSubmit={handleCreateDemand} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Lead ID</label>
                <input
                  type="text"
                  name="leadId"
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Lead Name</label>
                <input
                  type="text"
                  name="leadName"
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Resource Type</label>
                <select
                  name="resourceType"
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                >
                  <option value="tour_package">Tour Package</option>
                  <option value="vehicle">Vehicle</option>
                  <option value="guide">Guide</option>
                  <option value="accommodation">Accommodation</option>
                  <option value="equipment">Equipment</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Resource ID</label>
                <input
                  type="text"
                  name="resourceId"
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Resource Name</label>
                <input
                  type="text"
                  name="resourceName"
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  required
                  min="1"
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Requested Date</label>
                <input
                  type="date"
                  name="requestedDate"
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Priority</label>
                <select
                  name="priority"
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Estimated Value ($)</label>
                <input
                  type="number"
                  name="estimatedValue"
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Notes</label>
                <textarea
                  name="notes"
                  rows={3}
                  className="w-full px-4 py-3 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all resize-none"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                >
                  Create Demand
                </button>
                <button
                  type="button"
                  onClick={() => setShowDemandModal(false)}
                  className="flex-1 px-4 py-3 border border-border-2 text-foreground rounded-lg hover:bg-accent font-semibold transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>)
}
