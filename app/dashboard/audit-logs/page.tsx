"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


interface AuditLog {
  id: string
  timestamp: string
  userId: string
  userName: string
  action: string
  resource: string
  resourceId: string
  details: string
  ipAddress: string
  userAgent: string
  severity: "low" | "medium" | "high" | "critical"
}

export default function AuditLogsPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([])
  const [filters, setFilters] = useState({
    action: "",
    resource: "",
    severity: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadAuditLogs()
  }, [router])

  const loadAuditLogs = () => {
    const stored = localStorage.getItem("audit_logs")
    if (stored) {
      try {
        setLogs(JSON.parse(stored))
      } catch {
        setLogs(getSampleLogs())
      }
    } else {
      setLogs(getSampleLogs())
    }
  }

  const getSampleLogs = (): AuditLog[] => [
    {
      id: "1",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      userId: "user1",
      userName: "John Doe",
      action: "CREATE",
      resource: "Contact",
      resourceId: "contact_123",
      details: "Created new contact: Jane Smith",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0...",
      severity: "low",
    },
    {
      id: "2", 
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      userId: "user2",
      userName: "Admin User",
      action: "UPDATE",
      resource: "User",
      resourceId: "user_456",
      details: "Updated user permissions",
      ipAddress: "192.168.1.101",
      userAgent: "Mozilla/5.0...",
      severity: "medium",
    },
    {
      id: "3",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      userId: "user1",
      userName: "John Doe",
      action: "DELETE",
      resource: "Order",
      resourceId: "order_789",
      details: "Deleted order #ORD-789",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0...",
      severity: "high",
    },
    {
      id: "4",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      userId: "system",
      userName: "System",
      action: "LOGIN_FAILED",
      resource: "Authentication",
      resourceId: "auth_attempt",
      details: "Failed login attempt from unknown IP",
      ipAddress: "203.0.113.1",
      userAgent: "curl/7.68.0",
      severity: "critical",
    },
  ]

  useEffect(() => {
    let filtered = [...logs]

    if (filters.action) {
      filtered = filtered.filter(log => log.action.toLowerCase().includes(filters.action.toLowerCase()))
    }
    if (filters.resource) {
      filtered = filtered.filter(log => log.resource.toLowerCase().includes(filters.resource.toLowerCase()))
    }
    if (filters.severity) {
      filtered = filtered.filter(log => log.severity === filters.severity)
    }
    if (filters.search) {
      filtered = filtered.filter(log => 
        log.details.toLowerCase().includes(filters.search.toLowerCase()) ||
        log.userName.toLowerCase().includes(filters.search.toLowerCase())
      )
    }
    if (filters.dateFrom) {
      filtered = filtered.filter(log => new Date(log.timestamp) >= new Date(filters.dateFrom))
    }
    if (filters.dateTo) {
      filtered = filtered.filter(log => new Date(log.timestamp) <= new Date(filters.dateTo))
    }

    setFilteredLogs(filtered)
  }, [logs, filters])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "bg-green-100 text-green-800"
      case "medium": return "bg-yellow-100 text-yellow-800"
      case "high": return "bg-orange-100 text-orange-800"
      case "critical": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case "create": return "bg-blue-100 text-blue-800"
      case "update": return "bg-purple-100 text-purple-800"
      case "delete": return "bg-red-100 text-red-800"
      case "login": return "bg-green-100 text-green-800"
      case "login_failed": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const exportLogs = () => {
    const csv = [
      ["Timestamp", "User", "Action", "Resource", "Details", "Severity", "IP Address"].join(","),
      ...filteredLogs.map(log => [
        log.timestamp,
        log.userName,
        log.action,
        log.resource,
        `"${log.details}"`,
        log.severity,
        log.ipAddress
      ].join(","))
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `audit-logs-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  if (!currentUser) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Audit Logs</h1>
          <p className="text-muted-foreground mt-1">Track all system activities and user actions</p>
        </div>
        <button
          onClick={exportLogs}
          className="px-4 py-2 border border-border-2 rounded-lg hover:bg-muted text-foreground transition-all duration-200"
        >
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border-2 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Search</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search logs..."
              className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Action</label>
            <select
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value })}
              className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
            >
              <option value="">All Actions</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="LOGIN">Login</option>
              <option value="LOGIN_FAILED">Login Failed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Resource</label>
            <select
              value={filters.resource}
              onChange={(e) => setFilters({ ...filters, resource: e.target.value })}
              className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
            >
              <option value="">All Resources</option>
              <option value="Contact">Contact</option>
              <option value="User">User</option>
              <option value="Order">Order</option>
              <option value="Invoice">Invoice</option>
              <option value="Authentication">Authentication</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Severity</label>
            <select
              value={filters.severity}
              onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
              className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
            >
              <option value="">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">From Date</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">To Date</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm"
            />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setFilters({
              action: "",
              resource: "",
              severity: "",
              dateFrom: "",
              dateTo: "",
              search: "",
            })}
            className="px-3 py-1 text-sm border border-border-2 rounded hover:bg-muted text-foreground"
          >
            Clear Filters
          </button>
          <span className="text-sm text-muted-foreground py-1">
            Showing {filteredLogs.length} of {logs.length} logs
          </span>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-card border border-border-2 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Timestamp</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Action</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Resource</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Details</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Severity</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-2">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-muted/50">
                  <td className="px-4 py-3 text-sm text-foreground">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground">{log.userName}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground">{log.resource}</td>
                  <td className="px-4 py-3 text-sm text-foreground max-w-xs truncate" title={log.details}>
                    {log.details}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(log.severity)}`}>
                      {log.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-foreground mb-2">No audit logs found</h3>
            <p className="text-muted-foreground">Try adjusting your filters to see more results</p>
          </div>
        )}
      </div>
    </div>
  )
}