"use client"

import type React from "react"
import { TicketIcon, AlertCircle, Clock, Plus } from "lucide-react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"


import { getCurrentUser } from "@/lib/auth"
import { getContacts } from "@/lib/crm"
import { getInvoices } from "@/lib/finance"
import { getSubscriptions } from "@/lib/subscriptions"
import { getOrders } from "@/lib/orders"
import {
  getTickets,
  createTicket,
  updateTicket,
  deleteTicket,
  getTicketStats,
  calculateBillingContext,
  initializeSupportData,
  getStatusColor,
  getPriorityColor,
  getCategoryIcon,
  type SupportTicket,
} from "@/lib/support"
import { getCurrencyConfig, formatCurrency as formatCurrencyUtil } from "@/lib/currency"
import { DataTable } from "@/components/ui/data-table"
import { showToast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { sanitizeInput } from "@/lib/sanitize"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function SupportPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [contacts, setContacts] = useState<any[]>([])
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState<SupportTicket | null>(null)
  const [viewingTicket, setViewingTicket] = useState<SupportTicket | null>(null)
  const [formData, setFormData] = useState<any>({})
  const [selectedTickets, setSelectedTickets] = useState<string[]>([])

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/auth/login")
      return
    }
    setUser(currentUser)
    initializeSupportData(currentUser.tenantId)
    loadData(currentUser.tenantId)
  }, [router])

  const loadData = (tenantId: string) => {
    setTickets(getTickets(tenantId))
    setContacts(getContacts(tenantId))
  }

  const handleAddTicket = () => {
    setEditingTicket(null)
    setFormData({
      status: "open",
      priority: "normal",
      category: "general",
      tags: [],
      relatedInvoiceIds: [],
      relatedSubscriptionIds: [],
      relatedOrderIds: [],
    })
    setIsTicketModalOpen(true)
  }

  const handleEditTicket = (ticket: SupportTicket) => {
    setEditingTicket(ticket)
    setFormData({
      subject: ticket.subject,
      description: ticket.description,
      status: ticket.status,
      priority: ticket.priority,
      category: ticket.category,
      customerId: ticket.customerId,
      assignedTo: ticket.assignedTo,
      tags: ticket.tags,
      relatedInvoiceIds: ticket.relatedInvoiceIds,
      relatedSubscriptionIds: ticket.relatedSubscriptionIds,
      relatedOrderIds: ticket.relatedOrderIds,
    })
    setIsTicketModalOpen(true)
  }

  const handleViewTicket = (ticket: SupportTicket) => {
    setViewingTicket(ticket)
    setIsViewModalOpen(true)
  }

  const handleDeleteTicket = (id: string) => {
    if (confirm("Are you sure you want to delete this ticket?")) {
      deleteTicket(id)
      loadData(user.tenantId)
      showToast("Ticket deleted successfully", "success")
    }
  }

  const handleBulkDelete = () => {
    if (selectedTickets.length === 0) return
    if (confirm(`Delete ${selectedTickets.length} selected tickets?`)) {
      selectedTickets.forEach((id) => deleteTicket(id))
      setSelectedTickets([])
      loadData(user.tenantId)
      showToast(`${selectedTickets.length} tickets deleted`, "success")
    }
  }

  const handleExport = (ticketsToExport: SupportTicket[]) => {
    const csv = [
      ["Ticket #", "Subject", "Customer", "Status", "Priority", "Category", "Created"].join(","),
      ...ticketsToExport.map((ticket) =>
        [
          ticket.ticketNumber,
          `"${ticket.subject}"`,
          ticket.customerName || "N/A",
          ticket.status,
          ticket.priority,
          ticket.category,
          new Date(ticket.createdAt).toLocaleDateString(),
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `support-tickets-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    showToast("Tickets exported successfully", "success")
  }

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.subject || !formData.description) {
      showToast("Please fill in all required fields", "error")
      return
    }

    const customer = formData.customerId ? contacts.find((c) => c.id === formData.customerId) : null

    // Calculate billing context if customer is selected
    let billingContext
    if (customer) {
      const invoices = getInvoices(user.tenantId).filter((i) => i.customerId === customer.id)
      const subscriptions = getSubscriptions(user.tenantId).filter((s) => s.customerId === customer.id)
      const orders = getOrders(user.tenantId).filter((o) => o.customerId === customer.id)
      billingContext = calculateBillingContext(invoices, subscriptions, orders)
    }

    const ticketData = {
      tenantId: user.tenantId,
      subject: formData.subject,
      description: formData.description,
      status: formData.status,
      priority: formData.priority,
      category: formData.category,
      customerId: customer?.id,
      customerName: customer?.name,
      customerEmail: customer?.email,
      assignedTo: formData.assignedTo,
      assignedToName: formData.assignedTo === user.id ? user.name : undefined,
      tags: formData.tags || [],
      relatedInvoiceIds: formData.relatedInvoiceIds || [],
      relatedSubscriptionIds: formData.relatedSubscriptionIds || [],
      relatedOrderIds: formData.relatedOrderIds || [],
      billingContext,
      createdBy: user.id,
      createdByName: user.name,
    }

    if (editingTicket) {
      updateTicket(editingTicket.id, ticketData)
      showToast("Ticket updated successfully", "success")
    } else {
      createTicket(ticketData)
      showToast("Ticket created successfully", "success")
    }

    setIsTicketModalOpen(false)
    loadData(user.tenantId)
  }

  if (!user) return null

  const stats = getTicketStats(user.tenantId)
  const currencyConfig = getCurrencyConfig(user.tenantId)
  
  const formatCurrency = (amount: number, currency: string) => {
    return formatCurrencyUtil(amount, currency, currencyConfig)
  }

  const columns = [
    {
      key: "ticketNumber",
      label: "Ticket #",
      sortable: true,
    },
    {
      key: "subject",
      label: "Subject",
      sortable: true,
      render: (ticket: SupportTicket) => (
        <div className="flex items-center gap-2">
          <span className="text-xl">{getCategoryIcon(ticket.category)}</span>
          <span className="truncate max-w-xs">{sanitizeInput(ticket.subject)}</span>
        </div>
      ),
    },
    {
      key: "customerName",
      label: "Customer",
      sortable: true,
      render: (ticket: SupportTicket) => ticket.customerName || "N/A",
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (ticket: SupportTicket) => (
        <span className={`px-2 py-1 rounded text-xs ${getStatusColor(ticket.status)}`}>
          {ticket.status.toUpperCase().replace("-", " ")}
        </span>
      ),
    },
    {
      key: "priority",
      label: "Priority",
      sortable: true,
      render: (ticket: SupportTicket) => (
        <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(ticket.priority)}`}>
          {ticket.priority.toUpperCase()}
        </span>
      ),
    },
    {
      key: "assignedToName",
      label: "Assigned To",
      render: (ticket: SupportTicket) => ticket.assignedToName || "Unassigned",
    },
    {
      key: "createdAt",
      label: "Created",
      sortable: true,
      render: (ticket: SupportTicket) => new Date(ticket.createdAt).toLocaleDateString(),
    },
  ]

  const rowActions = [
    {
      label: "View",
      onClick: (ticket: SupportTicket) => handleViewTicket(ticket),
    },
    {
      label: "Edit",
      onClick: (ticket: SupportTicket) => handleEditTicket(ticket),
    },
    {
      label: "Delete",
      onClick: (ticket: SupportTicket) => handleDeleteTicket(ticket.id),
      className: "text-red-600 dark:text-red-400",
    },
  ]

  return (
    <div><div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <TicketIcon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Support Tickets</h1>
              <p className="text-foreground/70 mt-1">Manage customer support requests with billing context</p>
            </div>
          </div>
          <Button onClick={handleAddTicket} className="gap-2">
            <Plus className="w-4 h-4" />
            Create Ticket
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card p-6 rounded-lg border border-border-2 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-foreground">Total Tickets</div>
              <TicketIcon className="w-5 h-5 text-foreground/50" />
            </div>
            <div className="text-3xl font-bold text-foreground">{stats.total}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-foreground">Open / In Progress</div>
              <AlertCircle className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{stats.open + stats.inProgress}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-foreground">Urgent</div>
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400">{stats.urgent}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-foreground">Avg Response Time</div>
              <Clock className="w-5 h-5 text-foreground/50" />
            </div>
            <div className="text-3xl font-bold text-foreground">
              {stats.avgResponseTimeMinutes > 0 ? `${stats.avgResponseTimeMinutes}m` : "N/A"}
            </div>
          </div>
        </div>

        {/* Tickets Table */}
        <DataTable
          data={tickets}
          columns={columns}
          searchKeys={["ticketNumber", "subject", "customerName", "customerEmail"]}
          filterOptions={[
            {
              key: "status",
              label: "Status",
              options: [
                { label: "Open", value: "open" },
                { label: "In Progress", value: "in-progress" },
                { label: "Waiting Customer", value: "waiting-customer" },
                { label: "Resolved", value: "resolved" },
                { label: "Closed", value: "closed" },
              ],
            },
            {
              key: "priority",
              label: "Priority",
              options: [
                { label: "Low", value: "low" },
                { label: "Normal", value: "normal" },
                { label: "High", value: "high" },
                { label: "Urgent", value: "urgent" },
              ],
            },
            {
              key: "category",
              label: "Category",
              options: [
                { label: "Billing", value: "billing" },
                { label: "Technical", value: "technical" },
                { label: "Feature Request", value: "feature-request" },
                { label: "Bug Report", value: "bug-report" },
                { label: "Account", value: "account" },
                { label: "General", value: "general" },
                { label: "Other", value: "other" },
              ],
            },
          ]}
          onAdd={handleAddTicket}
          addButtonLabel="Create Ticket"
          rowActions={rowActions}
          onExport={handleExport}
          onBulkDelete={handleBulkDelete}
          selectedRows={selectedTickets}
          onSelectionChange={setSelectedTickets}
        />
      </div>

      {/* Ticket Modal */}
      {isTicketModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">
                {editingTicket ? "Edit Ticket" : "Create Ticket"}
              </h2>
            </div>
            <form onSubmit={handleTicketSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={formData.subject || ""}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  placeholder="Brief description of the issue"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  placeholder="Detailed description of the issue"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Customer</label>
                  <select
                    value={formData.customerId || ""}
                    onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select customer (optional)</option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Category *</label>
                  <select
                    required
                    value={formData.category || "general"}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="billing">Billing</option>
                    <option value="technical">Technical</option>
                    <option value="feature-request">Feature Request</option>
                    <option value="bug-report">Bug Report</option>
                    <option value="account">Account</option>
                    <option value="general">General</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Priority *</label>
                  <select
                    required
                    value={formData.priority || "normal"}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Status *</label>
                  <select
                    required
                    value={formData.status || "open"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="open">Open</option>
                    <option value="in-progress">In Progress</option>
                    <option value="waiting-customer">Waiting Customer</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsTicketModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingTicket ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Ticket Modal */}
      {isViewModalOpen && viewingTicket && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-foreground">{viewingTicket.ticketNumber}</h2>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded text-sm ${getStatusColor(viewingTicket.status)}`}>
                    {viewingTicket.status.toUpperCase().replace("-", " ")}
                  </span>
                  <span className={`px-3 py-1 rounded text-sm ${getPriorityColor(viewingTicket.priority)}`}>
                    {viewingTicket.priority.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
            <div className="p-6 space-y-6">
              {/* Ticket Details */}
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{viewingTicket.subject}</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{viewingTicket.description}</p>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4 bg-muted p-4 rounded-lg">
                <div>
                  <div className="text-sm text-foreground">Customer</div>
                  <div className="text-base font-medium text-foreground">{viewingTicket.customerName || "N/A"}</div>
                </div>
                <div>
                  <div className="text-sm text-foreground">Category</div>
                  <div className="text-base font-medium text-foreground flex items-center gap-2">
                    <span className="text-xl">{getCategoryIcon(viewingTicket.category)}</span>
                    {viewingTicket.category}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-foreground">Assigned To</div>
                  <div className="text-base font-medium text-foreground">
                    {viewingTicket.assignedToName || "Unassigned"}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-foreground">Created</div>
                  <div className="text-base font-medium text-foreground">
                    {new Date(viewingTicket.createdAt).toLocaleString()}
                  </div>
                </div>
                {viewingTicket.responseTimeMinutes && (
                  <div>
                    <div className="text-sm text-foreground">Response Time</div>
                    <div className="text-base font-medium text-foreground">{viewingTicket.responseTimeMinutes}m</div>
                  </div>
                )}
                {viewingTicket.resolutionTimeMinutes && (
                  <div>
                    <div className="text-sm text-foreground">Resolution Time</div>
                    <div className="text-base font-medium text-foreground">
                      {Math.round(viewingTicket.resolutionTimeMinutes / 60)}h
                    </div>
                  </div>
                )}
              </div>

              {/* Billing Context */}
              {viewingTicket.billingContext && (
                <div className="border border-border-2 rounded-lg p-4">
                  <h4 className="text-base font-semibold text-foreground mb-3">Billing Context</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-foreground">Total Invoices</div>
                      <div className="text-lg font-semibold text-foreground">
                        {viewingTicket.billingContext.totalInvoices}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-foreground">Total Paid</div>
                      <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                        {formatCurrency(
                          viewingTicket.billingContext.totalPaid,
                          viewingTicket.billingContext.currency || "USD",
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-foreground">Outstanding</div>
                      <div className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                        {formatCurrency(
                          viewingTicket.billingContext.totalOutstanding,
                          viewingTicket.billingContext.currency || "USD",
                        )}
                      </div>
                    </div>
                    {viewingTicket.billingContext.lastPaymentDate && (
                      <div>
                        <div className="text-sm text-foreground">Last Payment</div>
                        <div className="text-lg font-semibold text-foreground">
                          {new Date(viewingTicket.billingContext.lastPaymentDate).toLocaleDateString()}
                        </div>
                      </div>
                    )}
                    {viewingTicket.billingContext.subscriptionStatus && (
                      <div>
                        <div className="text-sm text-foreground">Subscription</div>
                        <div className="text-lg font-semibold text-foreground">
                          {viewingTicket.billingContext.subscriptionStatus}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tags */}
              {viewingTicket.tags.length > 0 && (
                <div>
                  <div className="text-sm text-foreground mb-2">Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {viewingTicket.tags.map((tag) => (
                      <span key={tag} className="px-3 py-1 bg-muted text-foreground rounded text-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>)
}
