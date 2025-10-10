"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, getCurrentTenant, type User } from "@/lib/auth"
import { Permission, userHasPermission } from "@/lib/rbac"

import { getContacts, saveContact, deleteContact, type Contact } from "@/lib/crm"
import { dataSync } from "@/lib/realtime-fixes"
import { DataMapper } from "@/lib/data-mapping"
import { DataTable, type Column } from "@/components/ui/data-table"
import { ViewToggle } from "@/components/ui/view-toggle"
import { FilterPanel, type FilterOption } from "@/components/ui/filter-panel"
import { BulkActions } from "@/components/ui/bulk-actions"
import { getConfig, type FieldConfig } from "@/lib/config"

export default function ContactsPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [contacts, setContacts] = useState<Contact[]>([])
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [formData, setFormData] = useState<Partial<Contact>>({})
  const [view, setView] = useState<"list" | "grid">("list")
  const [selectedContacts, setSelectedContacts] = useState<string[]>([])
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [config, setConfig] = useState(getConfig())
  const [contactFields, setContactFields] = useState<FieldConfig[]>([])

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadContacts(user.tenantId)

    const appConfig = getConfig()
    setConfig(appConfig)
    const contactModule = appConfig.modules.find((m) => m.id === "contacts")
    if (contactModule) {
      setContactFields(contactModule.fields.filter((f) => f.visible))
    }
  }, [router])

  const loadContacts = (tenantId: string) => {
    setLoading(true)
    const data = getContacts(tenantId)
    setContacts(data)
    setFilteredContacts(data)
    setLoading(false)
  }

  useEffect(() => {
    let filtered = [...contacts]

    if (filters.city) {
      filtered = filtered.filter((c) => c.city?.toLowerCase().includes(filters.city.toLowerCase()))
    }
    if (filters.country) {
      filtered = filtered.filter((c) => c.country?.toLowerCase().includes(filters.country.toLowerCase()))
    }
    if (filters.company) {
      filtered = filtered.filter((c) => c.company?.toLowerCase().includes(filters.company.toLowerCase()))
    }

    setFilteredContacts(filtered)
  }, [filters, contacts])

  const handleAdd = () => {
    setEditingContact(null)
    setFormData({})
    setModalVisible(true)
  }

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact)
    setFormData(contact)
    setModalVisible(true)
  }

  const handleDelete = (contactId: string) => {
    if (confirm("Are you sure you want to delete this contact?")) {
      deleteContact(contactId)
      dataSync.syncDelete('contacts', contactId)
      loadContacts(currentUser!.tenantId)
    }
  }

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedContacts.length} contacts?`)) {
      selectedContacts.forEach((id) => deleteContact(id))
      setSelectedContacts([])
      loadContacts(currentUser!.tenantId)
    }
  }

  const handleExport = () => {
    const dataToExport =
      selectedContacts.length > 0 ? contacts.filter((c) => selectedContacts.includes(c.id)) : filteredContacts

    const csv = [
      ["First Name", "Last Name", "Email", "Phone", "Company", "Position", "City", "Country"].join(","),
      ...dataToExport.map((c) =>
        [c.firstName, c.lastName, c.email, c.phone, c.company, c.position, c.city, c.country].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `contacts-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const tenant = getCurrentTenant()
    if (!tenant || !currentUser) return

    const contact: Contact = editingContact
      ? { ...editingContact, ...formData, updatedAt: new Date().toISOString() }
      : {
          id: `contact_${Date.now()}`,
          tenantId: tenant.id,
          firstName: formData.firstName || "",
          lastName: formData.lastName || "",
          email: formData.email || "",
          phone: formData.phone || "",
          company: formData.company || "",
          position: formData.position || "",
          address: formData.address || "",
          city: formData.city || "",
          country: formData.country || "",
          notes: formData.notes || "",
          tags: formData.tags || [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: currentUser.id,
        }

    saveContact(contact)
    
    // Real-time sync
    if (editingContact) {
      dataSync.syncUpdate('contacts', contact.id, contact)
    } else {
      dataSync.syncCreate('contacts', contact)
    }
    
    setModalVisible(false)
    loadContacts(currentUser.tenantId)
  }

  const renderFormField = (field: FieldConfig) => {
    const fieldKey = field.id as keyof Contact
    const value = formData[fieldKey] || ""

    switch (field.type) {
      case "email":
        return (
          <input
            type="email"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none"
          />
        )
      case "number":
        return (
          <input
            type="number"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none"
          />
        )
      case "date":
        return (
          <input
            type="date"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none"
          />
        )
      case "select":
        return (
          <select
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none"
          >
            <option value="">Select {field.label}</option>
            {field.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )
      case "textarea":
        return (
          <textarea
            required={field.required}
            rows={4}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none"
          />
        )
      default:
        return (
          <input
            type="text"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none"
          />
        )
    }
  }

  const canManage = userHasPermission(currentUser, Permission.MANAGE_CONTACTS)

  const columns: Column<Contact>[] = [
    {
      key: "checkbox",
      label: "",
      width: "50px",
      render: (contact) => (
        <input
          type="checkbox"
          checked={selectedContacts.includes(contact.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedContacts([...selectedContacts, contact.id])
            } else {
              setSelectedContacts(selectedContacts.filter((id) => id !== contact.id))
            }
          }}
          className="w-4 h-4 rounded border-gray-300 dark:border-gray-600"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    {
      key: "firstName",
      label: "Name",
      sortable: true,
      render: (contact) => `${contact.firstName} ${contact.lastName}`,
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
    },
    {
      key: "phone",
      label: "Phone",
      sortable: false,
    },
    {
      key: "company",
      label: "Company",
      sortable: true,
    },
    {
      key: "position",
      label: "Position",
      sortable: false,
    },
  ]

  const filterOptions: FilterOption[] = [
    { key: "city", label: "City", type: "text" },
    { key: "country", label: "Country", type: "text" },
    { key: "company", label: "Company", type: "text" },
  ]

  if (!currentUser) return null

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Contacts</h1>
            <p className="text-muted-foreground mt-1">Manage your customer contacts</p>
          </div>
          <div className="flex gap-3">
            <ViewToggle view={view} onViewChange={setView} />
            <FilterPanel filters={filterOptions} onFilterChange={setFilters} onClear={() => setFilters({})} />
            <button
              onClick={handleExport}
              className="px-4 py-2 border border-border rounded-lg bg-card text-foreground hover:bg-accent transition-colors"
            >
              Export
            </button>
            {canManage && (
              <button
                onClick={handleAdd}
                className="rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 font-medium"
              >
                + Add Contact
              </button>
            )}
          </div>
        </div>

        {view === "list" ? (
          <DataTable
            data={filteredContacts}
            columns={columns}
            searchKeys={["firstName", "lastName", "email", "company"]}
            onRowClick={canManage ? handleEdit : undefined}
            actions={
              canManage
                ? (contact) => (
                    <div className="flex gap-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleEdit(contact)
                        }}
                        className="text-primary hover:underline font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(contact.id)
                        }}
                        className="text-destructive hover:underline font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  )
                : undefined
            }
            emptyMessage="No contacts found"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => canManage && handleEdit(contact)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-foreground">
                      {contact.firstName} {contact.lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{contact.position}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedContacts.includes(contact.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedContacts([...selectedContacts, contact.id])
                      } else {
                        setSelectedContacts(selectedContacts.filter((id) => id !== contact.id))
                      }
                    }}
                    className="w-4 h-4 rounded border-border"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    {contact.email}
                  </div>
                  {contact.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      {contact.phone}
                    </div>
                  )}
                  {contact.company && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                      {contact.company}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <BulkActions selectedCount={selectedContacts.length} onDelete={handleBulkDelete} onExport={handleExport} />

        {modalVisible && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-card shadow-xl">
              <div className="border-b border-border px-6 py-4">
                <h2 className="text-xl font-bold text-foreground">
                  {editingContact ? "Edit Contact" : "Add New Contact"}
                </h2>
              </div>
              <form onSubmit={handleSubmit} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {contactFields.map((field) => (
                    <div key={field.id} className={field.type === "textarea" ? "md:col-span-2" : ""}>
                      <label className="mb-2 block text-sm font-medium text-foreground">
                        {field.label} {field.required && <span className="text-destructive">*</span>}
                      </label>
                      {renderFormField(field)}
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setModalVisible(false)}
                    className="rounded-lg border border-border px-6 py-2 text-foreground hover:bg-accent font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-primary px-6 py-2 text-primary-foreground hover:bg-primary/90 font-medium"
                  >
                    {editingContact ? "Update Contact" : "Add Contact"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    )
  }
