"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, getCurrentTenant, type User } from "@/lib/auth"
import { Permission, userHasPermission } from "@/lib/rbac"


import { leadsApi } from "@/lib/api"
import { type Lead } from "@/lib/crm"
import { DataTable, type Column } from "@/components/ui/data-table"
import { ViewToggle } from "@/components/ui/view-toggle"
import type { Filter } from "@/components/ui/filter-panel"
import { BulkActions } from "@/components/ui/bulk-actions"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

const statusColors: Record<Lead["status"], string> = {
  new: "bg-blue-100 text-blue-800",
  contacted: "bg-cyan-100 text-cyan-800",
  qualified: "bg-green-100 text-green-800",
  proposal: "bg-orange-100 text-orange-800",
  negotiation: "bg-purple-100 text-purple-800",
  won: "bg-emerald-100 text-emerald-800",
  lost: "bg-red-100 text-red-800",
}

const sourceLabels: Record<Lead["source"], string> = {
  website: "Website",
  referral: "Referral",
  social_media: "Social Media",
  email: "Email Campaign",
  cold_call: "Cold Call",
  event: "Event",
  other: "Other",
}

export default function LeadsPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [formData, setFormData] = useState<Partial<Lead>>({})
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")
  const [selectedItems, setSelectedItems] = useState<string[]>([])

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadLeads(user.tenantId)
  }, [router])

  const loadLeads = async (tenantId: string) => {
    setLoading(true)
    try {
      const data = await leadsApi.getAll()
      setLeads(data)
    } catch (error) {
      console.error('Failed to load leads:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingLead(null)
    setFormData({ status: "new", source: "website", value: 0 })
    setModalVisible(true)
  }

  const handleEdit = (lead: Lead) => {
    setEditingLead(lead)
    setFormData(lead)
    setModalVisible(true)
  }

  const handleDelete = async (leadId: string) => {
    if (confirm("Are you sure you want to delete this lead?")) {
      try {
        await leadsApi.delete(Number(leadId))
        loadLeads(currentUser!.tenantId)
      } catch (error) {
        console.error('Failed to delete lead:', error)
        alert('Failed to delete lead. Please try again.')
      }
    }
  }

  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedItems.length} lead(s)?`)) {
      try {
        await Promise.all(selectedItems.map((id) => leadsApi.delete(Number(id))))
        setSelectedItems([])
        loadLeads(currentUser!.tenantId)
      } catch (error) {
        console.error('Failed to delete leads:', error)
        alert('Failed to delete some leads. Please try again.')
      }
    }
  }

  const handleExport = () => {
    const dataToExport = selectedItems.length > 0 ? leads.filter((lead) => selectedItems.includes(lead.id)) : leads

    const csv = [
      ["Name", "Email", "Phone", "Company", "Status", "Source", "Value", "Notes"],
      ...dataToExport.map((lead) => [
        `${lead.firstName} ${lead.lastName}`,
        lead.email,
        lead.phone,
        lead.company,
        lead.status,
        lead.source,
        lead.value.toString(),
        lead.notes,
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `leads-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const tenant = getCurrentTenant()
    if (!tenant || !currentUser) return

    try {
      const leadData = {
        firstName: formData.firstName || "",
        lastName: formData.lastName || "",
        email: formData.email || "",
        phone: formData.phone || "",
        company: formData.company || "",
        status: (formData.status as Lead["status"]) || "new",
        source: (formData.source as Lead["source"]) || "website",
        value: formData.value || 0,
        notes: formData.notes || "",
      }

      if (editingLead) {
        await leadsApi.update(Number(editingLead.id), leadData)
      } else {
        await leadsApi.create(leadData)
      }

      setModalVisible(false)
      loadLeads(currentUser.tenantId)
    } catch (error) {
      console.error('Failed to save lead:', error)
      alert('Failed to save lead. Please try again.')
    }
  }

  const canManage = userHasPermission(currentUser, Permission.MANAGE_LEADS)

  const columns: Column<Lead>[] = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (lead) => `${lead.firstName} ${lead.lastName}`,
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
    },
    {
      key: "company",
      label: "Company",
      sortable: true,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (lead) => (
        <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[lead.status]}`}>
          {lead.status.toUpperCase()}
        </span>
      ),
    },
    {
      key: "source",
      label: "Source",
      sortable: true,
      render: (lead) => sourceLabels[lead.source],
    },
    {
      key: "value",
      label: "Value",
      sortable: true,
      render: (lead) => `$${lead.value.toLocaleString()}`,
    },
  ]

  const filters: Filter[] = [
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        { label: "New", value: "new" },
        { label: "Contacted", value: "contacted" },
        { label: "Qualified", value: "qualified" },
        { label: "Proposal", value: "proposal" },
        { label: "Negotiation", value: "negotiation" },
        { label: "Won", value: "won" },
        { label: "Lost", value: "lost" },
      ],
    },
    {
      key: "source",
      label: "Source",
      type: "select",
      options: [
        { label: "Website", value: "website" },
        { label: "Referral", value: "referral" },
        { label: "Social Media", value: "social_media" },
        { label: "Email Campaign", value: "email" },
        { label: "Cold Call", value: "cold_call" },
        { label: "Event", value: "event" },
        { label: "Other", value: "other" },
      ],
    },
    {
      key: "value",
      label: "Min Value",
      type: "number",
    },
  ]

  if (!currentUser) return null

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Leads</h2>
        <div className="flex gap-3">
          <ViewToggle view={viewMode} onViewChange={setViewMode} />
          {canManage && (
            <button
              onClick={handleAdd}
              className="rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 font-medium transition-all duration-200"
            >
              + Add Lead
            </button>
          )}
        </div>
      </div>

      {viewMode === "list" ? (
        <DataTable
          data={leads}
          columns={columns}
          searchKeys={["firstName", "lastName", "email", "company"]}
          filters={filters}
          onEdit={canManage ? handleEdit : undefined}
          onDelete={canManage ? handleDelete : undefined}
          selectable={canManage}
          selectedItems={selectedItems}
          onSelectionChange={setSelectedItems}
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="rounded-lg border border-border-2 bg-card p-4 hover:shadow-md transition-shadow"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {lead.firstName} {lead.lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{lead.company}</p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[lead.status]}`}>
                    {lead.status.toUpperCase()}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">{lead.email}</p>
                  <p className="text-muted-foreground">{lead.phone}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-border-2">
                    <span className="text-muted-foreground">{sourceLabels[lead.source]}</span>
                    <span className="font-semibold text-foreground">${lead.value.toLocaleString()}</span>
                  </div>
                </div>
                {canManage && (
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleEdit(lead)}
                      className="flex-1 rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary/90"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(lead.id)}
                      className="flex-1 rounded border border-border-2 px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {canManage && selectedItems.length > 0 && (
        <BulkActions
          selectedCount={selectedItems.length}
          onDelete={handleBulkDelete}
          onExport={handleExport}
          onClearSelection={() => setSelectedItems([])}
        />
      )}

      {modalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-card border border-border-2 p-6">
            <h3 className="mb-4 text-xl font-bold text-foreground">{editingLead ? "Edit Lead" : "Add Lead"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">First Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName || ""}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName || ""}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email || ""}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone || ""}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Company</label>
                  <input
                    type="text"
                    value={formData.company || ""}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Status *</label>
                  <select
                    required
                    value={formData.status || "new"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as Lead["status"] })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="proposal">Proposal</option>
                    <option value="negotiation">Negotiation</option>
                    <option value="won">Won</option>
                    <option value="lost">Lost</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Source *</label>
                  <select
                    required
                    value={formData.source || "website"}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value as Lead["source"] })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  >
                    <option value="website">Website</option>
                    <option value="referral">Referral</option>
                    <option value="social_media">Social Media</option>
                    <option value="email">Email Campaign</option>
                    <option value="cold_call">Cold Call</option>
                    <option value="event">Event</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Estimated Value *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.value || 0}
                    onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="mb-1 block text-sm font-medium text-foreground">Notes</label>
                <textarea
                  rows={4}
                  value={formData.notes || ""}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="rounded border border-border-2 px-4 py-2 hover:bg-accent text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 transition-all duration-200"
                >
                  {editingLead ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
      </div>
    )}
  </div>
  )
}
