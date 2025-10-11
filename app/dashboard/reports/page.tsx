"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {

  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { getCurrentUser, type User } from "@/lib/auth"

import { getSalesMetrics, getCRMMetrics, getRevenueByMonth, getDealsByStageReport, exportToCSV } from "@/lib/reports"
import { getContacts, getLeads } from "@/lib/crm"
import { getDeals } from "@/lib/sales"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

const COLORS = ["#000000", "#404040", "#737373", "#a3a3a3", "#d4d4d4", "#e5e5e5"]

export default function ReportsPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<"sales" | "crm">("sales")
  const [salesMetrics, setSalesMetrics] = useState<any>(null)
  const [crmMetrics, setCRMMetrics] = useState<any>(null)
  const [revenueData, setRevenueData] = useState<any>(null)
  const [dealsByStage, setDealsByStage] = useState<any>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadReports(user.tenantId)
  }, [router])

  const loadReports = (tenantId: string) => {
    const sales = getSalesMetrics(tenantId)
    const crm = getCRMMetrics(tenantId)
    const revenue = getRevenueByMonth(tenantId, 6)
    const stages = getDealsByStageReport(tenantId)

    setSalesMetrics(sales)
    setCRMMetrics(crm)
    setRevenueData(revenue)
    setDealsByStage(stages)
  }

  const handleExportSales = () => {
    if (!currentUser) return
    const deals = getDeals(currentUser.tenantId)
    const exportData = deals.map((deal) => ({
      Title: deal.title,
      Company: deal.company,
      Contact: deal.contactName,
      Value: deal.value,
      Stage: deal.stage,
      Probability: deal.probability,
      "Expected Close": new Date(deal.expectedCloseDate).toLocaleDateString(),
      Created: new Date(deal.createdAt).toLocaleDateString(),
    }))
    exportToCSV(exportData, "sales-report.csv")
  }

  const handleExportCRM = () => {
    if (!currentUser) return
    const contacts = getContacts(currentUser.tenantId)
    const leads = getLeads(currentUser.tenantId)

    const contactsData = contacts.map((c) => ({
      Type: "Contact",
      "First Name": c.firstName,
      "Last Name": c.lastName,
      Email: c.email,
      Phone: c.phone,
      Company: c.company,
      Position: c.position,
      Created: new Date(c.createdAt).toLocaleDateString(),
    }))

    const leadsData = leads.map((l) => ({
      Type: "Lead",
      "First Name": l.firstName,
      "Last Name": l.lastName,
      Email: l.email,
      Phone: l.phone,
      Company: l.company,
      Status: l.status,
      Source: l.source,
      Value: l.value,
      Created: new Date(l.createdAt).toLocaleDateString(),
    }))

    exportToCSV([...contactsData, ...leadsData], "crm-report.csv")
  }

  if (!currentUser || !salesMetrics || !crmMetrics) return null

  const revenueChartData = revenueData
    ? revenueData.labels.map((label: string, index: number) => ({
        month: label,
        revenue: revenueData.values[index],
      }))
    : []

  const stageChartData = dealsByStage
    ? dealsByStage.labels.map((label: string, index: number) => ({
        stage: label,
        count: dealsByStage.values[index],
      }))
    : []

  const leadStatusData = crmMetrics.leadsByStatus
    ? Object.entries(crmMetrics.leadsByStatus).map(([status, count]) => ({
        name: status.toUpperCase(),
        value: count as number,
      }))
    : []

  const leadSourceData = crmMetrics.leadsBySource
    ? Object.entries(crmMetrics.leadsBySource).map(([source, count]) => ({
        name: source.replace("_", " ").toUpperCase(),
        value: count as number,
      }))
    : []

  return (
    <div>
      <div className="mb-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-foreground mb-2">Reports & Analytics</h2>
          <p className="text-foreground/70 text-lg">Comprehensive insights into your sales and CRM performance</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border-2">
          <button
            onClick={() => setActiveTab("sales")}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === "sales"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Sales Reports
            </div>
          </button>
          <button
            onClick={() => setActiveTab("crm")}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === "crm"
                ? "border-b-2 border-primary text-primary"
                : "text-foreground/60 hover:text-foreground/80"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              CRM Reports
            </div>
          </button>
        </div>
      </div>

      {activeTab === "sales" && (
        <div>
          <div className="mb-6 flex justify-end">
            <button
              onClick={handleExportSales}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export Sales Data
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Total Revenue</div>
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
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-foreground">${salesMetrics.totalRevenue.toFixed(2)}</div>
              <div className="text-sm text-foreground/60 mt-2">Across all deals</div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Deals Won</div>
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
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">{salesMetrics.dealsWon}</div>
              <div className="text-sm text-foreground/60 mt-2">Successfully closed</div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Deals Lost</div>
                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                  <svg
                    className="w-5 h-5 text-red-600 dark:text-red-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 14l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-red-600 dark:text-red-400">{salesMetrics.dealsLost}</div>
              <div className="text-sm text-foreground/60 mt-2">Opportunities missed</div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Conversion Rate</div>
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
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-foreground">{salesMetrics.conversionRate.toFixed(1)}%</div>
              <div className="text-sm text-foreground/60 mt-2">Win rate</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card p-6 rounded-xl border border-border-2 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground">Revenue by Month</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="month" stroke="#737373" />
                  <YAxis stroke="#737373" />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e5e5" }} />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#000" strokeWidth={2} name="Revenue ($)" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border-2 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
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
                <h3 className="text-lg font-semibold text-foreground">Deals by Stage</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stageChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="stage" stroke="#737373" />
                  <YAxis stroke="#737373" />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e5e5" }} />
                  <Legend />
                  <Bar dataKey="count" fill="#000" name="Number of Deals" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === "crm" && (
        <div>
          <div className="mb-6 flex justify-end">
            <button
              onClick={handleExportCRM}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export CRM Data
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Total Contacts</div>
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
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-foreground">{crmMetrics.totalContacts}</div>
              <div className="text-sm text-foreground/60 mt-2">In your database</div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Total Leads</div>
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <svg
                    className="w-5 h-5 text-purple-600 dark:text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-foreground">{crmMetrics.totalLeads}</div>
              <div className="text-sm text-foreground/60 mt-2">Active opportunities</div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">
                  Contacts This Month
                </div>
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
                      d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                    />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-foreground">{crmMetrics.contactsThisMonth}</div>
              <div className="text-sm text-foreground/60 mt-2">New this month</div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border-2 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">Leads This Month</div>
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
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-foreground">{crmMetrics.leadsThisMonth}</div>
              <div className="text-sm text-foreground/60 mt-2">New this month</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card p-6 rounded-xl border border-border-2 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground">Leads by Status</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={leadStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {leadStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border-2 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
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
                <h3 className="text-lg font-semibold text-foreground">Leads by Source</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={leadSourceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="name" stroke="#737373" />
                  <YAxis stroke="#737373" />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e5e5" }} />
                  <Legend />
                  <Bar dataKey="value" fill="#000" name="Number of Leads" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
      </div>
    )}
  </div>
  )
}
