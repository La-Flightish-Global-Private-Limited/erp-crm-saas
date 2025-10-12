"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, getCurrentTenant, type User } from "@/lib/auth"
import { Permission, userHasPermission } from "@/lib/rbac"

import { contactsApi, activitiesApi, type Contact as ApiContact, type ContactActivity as ApiContactActivity } from "@/lib/api"
import { INDUSTRY_OPTIONS, COMPANY_SIZE_OPTIONS, contactTypeColors, contactStatusColors, type Contact, type ContactActivity } from "@/lib/crm"
import { dataSync } from "@/lib/realtime-fixes"
import { DataMapper } from "@/lib/data-mapping"
import { DataTable, type Column } from "@/components/ui/data-table"
import { BulkActions } from "@/components/ui/bulk-actions"
import { getConfig, type FieldConfig } from "@/lib/config"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
import { Eye, Edit, Mail, Phone, Trash2 } from "lucide-react"

/**
 * ContactsPage Component
 * 
 * Comprehensive contact management system for ERP-CRM SaaS
 * Features:
 * - Multi-channel contact capture (Website, Social Media, WhatsApp, etc.)
 * - Contact lifecycle management (Lead → Contact → Customer)
 * - Activity timeline tracking
 * - Duplicate detection
 * - Custom fields support
 * - Real-time synchronization
 * - Social media integration
 * - Bulk operations
 * - Configurable fields and labels
 */
export default function ContactsPage() {
  const router = useRouter()
  
  // User and authentication state
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Contact data state
  const [contacts, setContacts] = useState<Contact[]>([])
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal and form state
  const [modalVisible, setModalVisible] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [formData, setFormData] = useState<Partial<Contact>>({})
  
  // View and selection state
  const [view, setView] = useState<"list" | "grid">("list")
  const [selectedContacts, setSelectedContacts] = useState<string[]>([])
  const [filters, setFilters] = useState<FilterValues>({})
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null)
  
  // Configuration state
  const [config, setConfig] = useState(getConfig())
  const [contactFields, setContactFields] = useState<FieldConfig[]>([])
  const [customFields, setCustomFields] = useState<Array<{key: string, label: string, type: string}>>([])
  
  // Contact detail view state
  const [viewingContact, setViewingContact] = useState<Contact | null>(null)
  const [activities, setActivities] = useState<ContactActivity[]>([])
  
  // Activity modal state
  const [activityModalVisible, setActivityModalVisible] = useState(false)
  const [activityFormData, setActivityFormData] = useState<Partial<ContactActivity>>({})
  const [activityContactId, setActivityContactId] = useState<string | null>(null)
  
  // Duplicate detection state
  const [duplicates, setDuplicates] = useState<Contact[]>([])
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false)

  /**
   * Initialize component
   * - Verify user authentication
   * - Load contacts for current tenant
   * - Load field configuration
   * - Load custom fields
   */
  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadContacts(user.tenantId)

    // Load configurable fields from app configuration
    const appConfig = getConfig()
    setConfig(appConfig)
    const contactModule = appConfig.modules.find((m) => m.id === "contacts")
    if (contactModule) {
      setContactFields(contactModule.fields.filter((f) => f.visible))
    }
    
    // Load custom fields defined by user (keep in localStorage for now)
    const savedCustomFields = localStorage.getItem('contact_custom_fields')
    if (savedCustomFields) {
      setCustomFields(JSON.parse(savedCustomFields))
    }
  }, [router])

  /**
   * Load contacts for the current tenant from API
   */
  const loadContacts = async (tenantId: string) => {
    setLoading(true)
    try {
      const data = await contactsApi.getAll()
      setContacts(data)
      setFilteredContacts(data)
    } catch (error) {
      console.error('Failed to load contacts:', error)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Apply comprehensive filters and sorting to contact list
   */
  useEffect(() => {
    // Apply filters
    let filtered = applyFilters(
      contacts,
      filters,
      ["firstName", "lastName", "email", "company", "phone", "city", "country", "industry"]
    )

    // Apply sorting
    if (sortConfig) {
      filtered = sortData(filtered, sortConfig)
    }

    setFilteredContacts(filtered)
  }, [filters, contacts, sortConfig])

  /**
   * Open modal to add new contact
   * Resets form state and duplicate warnings
   */
  const handleAdd = () => {
    setEditingContact(null)
    setFormData({})
    setShowDuplicateWarning(false)
    setDuplicates([])
    setModalVisible(true)
  }

  /**
   * Open modal to edit existing contact
   * Pre-fills form with contact data
   */
  const handleEdit = (contact: Contact) => {
    setEditingContact(contact)
    setFormData(contact)
    setShowDuplicateWarning(false)
    setDuplicates([])
    setModalVisible(true)
  }

  /**
   * Open detailed contact view with activity timeline
   * Loads all activities for the contact from API
   */
  const handleView = async (contact: Contact) => {
    setActivities([]) // Clear previous activities first
    setViewingContact(contact)
    try {
      const contactActivities = await activitiesApi.getContactActivities(contact.id)
      setActivities(contactActivities)
    } catch (error) {
      console.error('Failed to load activities:', error)
      setActivities([])
    }
  }

  /**
   * Open modal to add activity to current contact
   */
  const handleAddActivity = () => {
    if (!viewingContact) return
    setActivityContactId(viewingContact.id)
    setActivityFormData({})
    setActivityModalVisible(true)
  }

  /**
   * Submit new activity for contact via API
   * Updates last contacted timestamp and syncs in real-time
   */
  const handleSubmitActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log('Activity Contact ID:', activityContactId)
    console.log('Current User:', currentUser)
    console.log('Activity Form Data:', activityFormData)
    
    if (!activityContactId || !currentUser) {
      console.error('Missing contact ID or currentUser')
      alert('Error: Missing contact information')
      return
    }

    try {
      console.log('Creating activity for contact:', activityContactId)
      // Create activity via API
      const activity = await activitiesApi.createContactActivity(activityContactId, {
        type: activityFormData.type || "note",
        title: activityFormData.title || "",
        description: activityFormData.description || "",
        direction: activityFormData.direction,
        duration: activityFormData.duration,
        metadata: activityFormData.metadata,
        createdBy: currentUser.id,
      })

      console.log('Activity created successfully:', activity)
      setActivities([activity, ...activities])
      setActivityModalVisible(false)
      setActivityFormData({})
      setActivityContactId(null)
      alert('Activity added successfully!')
      
      // Real-time sync: Broadcast activity creation
      dataSync.syncCreate('activities', activity)
      
      // Reload contact to get updated lastContactedAt if still viewing
      if (viewingContact) {
        const updatedContact = await contactsApi.getById(activityContactId)
        setViewingContact(updatedContact as any)
      }
    } catch (error: any) {
      console.error('Failed to create activity:', error)
      alert(`Failed to create activity: ${error.message || 'Unknown error'}`)
    }
  }

  /**
   * Delete contact with confirmation via API
   * Triggers real-time sync to notify other users
   */
  const handleDelete = async (contactId: string) => {
    if (confirm("Are you sure you want to delete this contact?")) {
      try {
        await contactsApi.delete(contactId)
        // Real-time sync: Broadcast delete event to other connected clients
        dataSync.syncDelete('contacts', contactId)
        loadContacts(currentUser!.tenantId)
      } catch (error) {
        console.error('Failed to delete contact:', error)
        alert('Failed to delete contact. Please try again.')
      }
    }
  }

  /**
   * Bulk delete selected contacts via API
   * Confirms before deletion and syncs each delete
   */
  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedContacts.length} contacts?`)) {
      try {
        await Promise.all(
          selectedContacts.map(async (id) => {
            await contactsApi.delete(id)
            // Real-time sync for each deleted contact
            dataSync.syncDelete('contacts', id)
          })
        )
        setSelectedContacts([])
        loadContacts(currentUser!.tenantId)
      } catch (error) {
        console.error('Failed to delete contacts:', error)
        alert('Failed to delete some contacts. Please try again.')
      }
    }
  }

  /**
   * Export contacts to CSV
   * Exports selected contacts or all filtered contacts
   */
  const handleExport = () => {
    const dataToExport =
      selectedContacts.length > 0 ? contacts.filter((c) => selectedContacts.includes(c.id)) : filteredContacts

    // Build CSV with headers and data
    const csv = [
      ["First Name", "Last Name", "Email", "Phone", "Company", "Position", "Type", "Status", "City", "Country", "Industry"].join(","),
      ...dataToExport.map((c) =>
        [c.firstName, c.lastName, c.email, c.phone, c.company, c.position, c.type, c.status, c.city, c.country, c.industry || ""].join(","),
      ),
    ].join("\n")

    // Trigger download
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `contacts-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const tenant = getCurrentTenant()
    if (!tenant || !currentUser) return

    try {
      // Build custom fields object from form data
      const customFieldsData: Record<string, any> = {}
      customFields.forEach(field => {
        if (formData[field.key as keyof Contact] !== undefined) {
          customFieldsData[field.key] = formData[field.key as keyof Contact]
        }
      })

      const contactData = {
        firstName: formData.firstName || "",
        lastName: formData.lastName || "",
        email: formData.email || "",
        phone: formData.phone,
        company: formData.company,
        position: formData.position,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        notes: formData.notes,
        type: formData.type,
        status: formData.status,
        source: formData.source,
        industry: formData.industry,
        website: formData.website,
        linkedin: formData.linkedin,
        whatsapp: formData.whatsapp,
        companySize: formData.companySize,
      }

      let savedContact
      if (editingContact) {
        savedContact = await contactsApi.update(editingContact.id, contactData)
        dataSync.syncUpdate('contacts', savedContact.id.toString(), savedContact)
      } else {
        savedContact = await contactsApi.create(contactData)
        dataSync.syncCreate('contacts', savedContact)
      }
      
      setModalVisible(false)
      setShowDuplicateWarning(false)
      setDuplicates([])
      loadContacts(currentUser.tenantId)
    } catch (error: any) {
      console.error('Failed to save contact:', error)
      const errorMessage = error?.message || 'Failed to save contact. Please try again.'
      alert(`Error: ${errorMessage}`)
    }
  }

  // Render form field based on field configuration
  const renderFormField = (field: FieldConfig) => {
    const fieldKey = field.id as keyof Contact
    const value = formData[fieldKey] || ""

    const inputClass = "w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none"

    switch (field.type) {
      case "email":
        return (
          <input
            type="email"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            placeholder={field.placeholder}
            className={inputClass}
          />
        )
      case "tel":
        return (
          <input
            type="tel"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            placeholder={field.placeholder}
            className={inputClass}
          />
        )
      case "url":
        return (
          <input
            type="url"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            placeholder={field.placeholder}
            className={inputClass}
          />
        )
      case "number":
        return (
          <input
            type="number"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            placeholder={field.placeholder}
            className={inputClass}
          />
        )
      case "date":
        return (
          <input
            type="date"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            className={inputClass}
          />
        )
      case "select":
        return (
          <select
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            className={inputClass}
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
            placeholder={field.placeholder}
            className={inputClass}
          />
        )
      default:
        return (
          <input
            type="text"
            required={field.required}
            value={value as string}
            onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
            placeholder={field.placeholder}
            className={inputClass}
          />
        )
    }
  }

  const canManage = userHasPermission(currentUser, Permission.MANAGE_CONTACTS)

  // Filter fields configuration
  const filterFields: FilterField[] = [
    { key: "type", label: "Type", type: "select", options: ["lead", "contact", "customer", "partner", "vendor"] },
    { key: "status", label: "Status", type: "select", options: ["active", "inactive", "blocked"] },
    { key: "source", label: "Source", type: "select", options: ["website", "referral", "social_media", "email", "cold_call", "event", "import", "other"] },
    { key: "industry", label: "Industry", type: "select", options: INDUSTRY_OPTIONS },
    { key: "companySize", label: "Company Size", type: "select", options: COMPANY_SIZE_OPTIONS },
    { key: "city", label: "City", type: "text", placeholder: "Filter by city" },
    { key: "country", label: "Country", type: "text", placeholder: "Filter by country" },
    { key: "created", label: "Created Date", type: "daterange" },
    { key: "lastContacted", label: "Last Contacted", type: "daterange" },
  ]

  // Sort options configuration
  const sortOptions = [
    { key: "firstName", label: "First Name" },
    { key: "lastName", label: "Last Name" },
    { key: "email", label: "Email" },
    { key: "company", label: "Company" },
    { key: "createdAt", label: "Created Date" },
    { key: "lastContactedAt", label: "Last Contacted" },
  ]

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
          className="w-4 h-4 rounded border-2-gray-300 dark:border-2-gray-600"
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
    {
      key: "type",
      label: "Type",
      sortable: true,
      render: (contact) => {
        const colors = contactTypeColors[contact.type] || { bg: "#f3f4f6", text: "#374151" }
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize"
            style={{ backgroundColor: colors.bg, color: colors.text }}>
            {contact.type}
          </span>
        )
      },
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (contact) => {
        const colors = contactStatusColors[contact.status] || { bg: "#f3f4f6", text: "#6b7280" }
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize"
            style={{ backgroundColor: colors.bg, color: colors.text }}>
            {contact.status}
          </span>
        )
      },
    },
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
            <DataViewControls
              view={view}
              onViewChange={setView}
              sortConfig={sortConfig}
              onSortChange={setSortConfig}
              sortOptions={sortOptions}
            />
            <button
              onClick={handleExport}
              className="px-4 py-2 border-2 border-border rounded-lg bg-card text-foreground hover:bg-accent transition-all duration-200 font-medium"
            >
              Export
            </button>
            {canManage && (
              <button
                onClick={handleAdd}
                className="rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 font-medium transition-all duration-200"
              >
                + Add Contact
              </button>
            )}
          </div>
        </div>

        <AdvancedFilters
          fields={filterFields}
          values={filters}
          onChange={setFilters}
          onClear={() => setFilters({})}
          searchPlaceholder="Search contacts by name, email, company, phone..."
        />

        {view === "list" ? (
          <DataTable
            data={filteredContacts}
            columns={columns}
            searchKeys={["firstName", "lastName", "email", "company"]}
            onRowClick={handleView}
            actions={(contact) => (
              <div className="flex gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleView(contact)
                  }}
                  className="p-1 text-primary hover:bg-primary/10 rounded"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>
                {canManage && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleEdit(contact)
                      }}
                      className="p-1 text-primary hover:bg-primary/10 rounded"
                      title="Edit Contact"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <a
                      href={`mailto:${contact.email}`}
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 text-primary hover:bg-primary/10 rounded inline-block"
                      title="Send Email"
                    >
                      <Mail className="w-4 h-4" />
                    </a>
                    <a
                      href={`tel:${contact.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 text-primary hover:bg-primary/10 rounded inline-block"
                      title="Call"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(contact.id)
                      }}
                      className="p-1 text-destructive hover:bg-destructive/10 rounded"
                      title="Delete Contact"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            )}
            emptyMessage="No contacts found"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="bg-card border-2 border-2-border-2 rounded-lg p-6 hover:shadow-lg hover:border-2-primary/50 transition-all duration-200 cursor-pointer"
                onClick={() => handleView(contact)}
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
                    className="w-4 h-4 rounded border-2-border-2"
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

        {viewingContact && (
          <Modal
            isOpen={!!viewingContact}
            onClose={() => setViewingContact(null)}
            size="2xl"
            showCloseButton={false}
          >
            <div className="border-2-b border-2-border-2 pb-4 mb-6 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {viewingContact.firstName} {viewingContact.lastName}
                </h2>
                <p className="text-sm text-muted-foreground">{viewingContact.position} at {viewingContact.company}</p>
              </div>
              <button onClick={() => setViewingContact(null)} className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-md hover:bg-accent">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-semibold text-foreground mb-3">Contact Information</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><span className="text-muted-foreground">Email:</span> {viewingContact.email}</div>
                      <div><span className="text-muted-foreground">Phone:</span> {viewingContact.phone}</div>
                      <div><span className="text-muted-foreground">Type:</span> <span className="capitalize">{viewingContact.type}</span></div>
                      <div><span className="text-muted-foreground">Status:</span> <span className="capitalize">{viewingContact.status}</span></div>
                      <div><span className="text-muted-foreground">Source:</span> <span className="capitalize">{viewingContact.source?.replace('_', ' ')}</span></div>
                      {viewingContact.industry && <div><span className="text-muted-foreground">Industry:</span> {viewingContact.industry}</div>}
                    </div>
                  </div>

                  {(viewingContact.linkedin || viewingContact.twitter || viewingContact.facebook || viewingContact.instagram || viewingContact.whatsapp) && (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <h3 className="font-semibold text-foreground mb-3">Social Media</h3>
                      <div className="flex gap-3">
                        {viewingContact.linkedin && <a href={viewingContact.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">LinkedIn</a>}
                        {viewingContact.twitter && <a href={viewingContact.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Twitter</a>}
                        {viewingContact.facebook && <a href={viewingContact.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">Facebook</a>}
                        {viewingContact.instagram && <a href={viewingContact.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:underline">Instagram</a>}
                        {viewingContact.whatsapp && <a href={`https://wa.me/${viewingContact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">WhatsApp</a>}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-foreground">Activity Timeline</h3>
                      <button onClick={handleAddActivity} className="text-sm px-3 py-1 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200">
                        + Add Activity
                      </button>
                    </div>
                    <div className="space-y-3">
                      {activities.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No activities yet</p>
                      ) : (
                        activities.map((activity) => (
                          <div key={activity.id} className="border-2-l-2 border-2-primary pl-4 pb-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium text-foreground">{activity.title}</p>
                                <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {new Date(activity.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex gap-2 mt-2">
                              <span className="text-xs px-2 py-1 bg-muted rounded capitalize">{activity.type}</span>
                              {activity.direction && <span className="text-xs px-2 py-1 bg-muted rounded capitalize">{activity.direction}</span>}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {canManage && (
                    <button
                      onClick={() => {
                        setViewingContact(null)
                        handleEdit(viewingContact)
                      }}
                      className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                    >
                      Edit Contact
                    </button>
                  )}
                  
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h3 className="font-semibold text-foreground mb-2">Quick Actions</h3>
                    <div className="space-y-2">
                      <a href={`mailto:${viewingContact.email}`} className="block text-sm text-primary hover:underline">Send Email</a>
                      <a href={`tel:${viewingContact.phone}`} className="block text-sm text-primary hover:underline">Call</a>
                      {viewingContact.whatsapp && (
                        <a href={`https://wa.me/${viewingContact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="block text-sm text-primary hover:underline">WhatsApp</a>
                      )}
                    </div>
                  </div>

                  {viewingContact.tags && viewingContact.tags.length > 0 && (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <h3 className="font-semibold text-foreground mb-2">Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {viewingContact.tags.map((tag, idx) => (
                          <span key={idx} className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
          </Modal>
        )}

        <Modal
          isOpen={activityModalVisible}
          onClose={() => setActivityModalVisible(false)}
          title="Add Activity"
          size="md"
        >
          <form onSubmit={(e) => {
            console.log('Form onSubmit triggered')
            handleSubmitActivity(e)
          }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Type *</label>
                  <select
                    required
                    value={activityFormData.type || ""}
                    onChange={(e) => setActivityFormData({ ...activityFormData, type: e.target.value as any })}
                    className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Select type</option>
                    <option value="email">📧 Email</option>
                    <option value="call">📞 Call</option>
                    <option value="meeting">🤝 Meeting</option>
                    <option value="note">📝 Note</option>
                    <option value="task">✅ Task</option>
                    <option value="whatsapp">💬 WhatsApp</option>
                    <option value="social">📱 Social Media</option>
                    <option value="status_change">🔄 Status Change</option>
                  </select>
                </div>
                
                {(activityFormData.type === 'email' || activityFormData.type === 'call' || activityFormData.type === 'whatsapp') && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Direction</label>
                    <select
                      value={activityFormData.direction || ""}
                      onChange={(e) => setActivityFormData({ ...activityFormData, direction: e.target.value as any })}
                      className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Select direction</option>
                      <option value="inbound">⬇️ Inbound (Received)</option>
                      <option value="outbound">⬆️ Outbound (Sent)</option>
                    </select>
                  </div>
                )}
                
                {(activityFormData.type === 'call' || activityFormData.type === 'meeting') && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Duration (minutes)</label>
                    <input
                      type="number"
                      min="1"
                      value={activityFormData.duration || ""}
                      onChange={(e) => setActivityFormData({ ...activityFormData, duration: parseInt(e.target.value) })}
                      className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="e.g., 30"
                    />
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Title *</label>
                  <input
                    type="text"
                    required
                    value={activityFormData.title || ""}
                    onChange={(e) => setActivityFormData({ ...activityFormData, title: e.target.value })}
                    className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="e.g., Follow-up call about proposal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                  <textarea
                    rows={4}
                    value={activityFormData.description || ""}
                    onChange={(e) => setActivityFormData({ ...activityFormData, description: e.target.value })}
                    className="w-full rounded-lg border border-input px-3 py-2 bg-background text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Add details about this activity..."
                  />
                </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setActivityModalVisible(false)}
                className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Add Activity
              </button>
            </div>
          </form>
        </Modal>

        <Modal
          isOpen={modalVisible}
          onClose={() => setModalVisible(false)}
          title={editingContact ? "Edit Contact" : "Add New Contact"}
          size="2xl"
        >
          <form onSubmit={handleSubmit}>

                {showDuplicateWarning && duplicates.length > 0 && (
                  <div className="mb-4 p-4 bg-yellow-50 border-2 border-2-yellow-200 rounded-lg">
                    <h3 className="font-semibold text-yellow-900 mb-2">⚠️ Potential Duplicates Found</h3>
                    <p className="text-sm text-yellow-800 mb-2">Similar contacts already exist:</p>
                    <ul className="text-sm text-yellow-800 space-y-1 mb-3">
                      {duplicates.map(dup => (
                        <li key={dup.id}>• {dup.firstName} {dup.lastName} - {dup.email}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => setShowDuplicateWarning(false)}
                      className="text-sm px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700"
                    >
                      Continue Anyway
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">Type *</label>
                    <select
                      required
                      value={(formData.type as string) || "contact"}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                    >
                      <option value="lead">Lead</option>
                      <option value="contact">Contact</option>
                      <option value="customer">Customer</option>
                      <option value="partner">Partner</option>
                      <option value="vendor">Vendor</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">Status *</label>
                    <select
                      required
                      value={(formData.status as string) || "active"}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="blocked">Blocked</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">Source</label>
                    <select
                      value={(formData.source as string) || "other"}
                      onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                      className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                    >
                      <option value="website">Website</option>
                      <option value="referral">Referral</option>
                      <option value="social_media">Social Media</option>
                      <option value="email">Email</option>
                      <option value="cold_call">Cold Call</option>
                      <option value="event">Event</option>
                      <option value="import">Import</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">Industry</label>
                    <select
                      value={(formData.industry as string) || ""}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                      className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                    >
                      <option value="">Select Industry</option>
                      {INDUSTRY_OPTIONS.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                    </select>
                  </div>
                  {contactFields.map((field) => (
                    <div key={field.id} className={field.type === "textarea" ? "md:col-span-2" : ""}>
                      <label className="mb-2 block text-sm font-medium text-foreground">
                        {field.label} {field.required && <span className="text-destructive">*</span>}
                      </label>
                      {renderFormField(field)}
                    </div>
                  ))}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">LinkedIn</label>
                    <input
                      type="text"
                      value={(formData.linkedin as string) || ""}
                      onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                      className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                      placeholder="https://linkedin.com/in/..."
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">WhatsApp</label>
                    <input
                      type="tel"
                      value={(formData.whatsapp as string) || ""}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                      placeholder="+1234567890"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">Website</label>
                    <input
                      type="text"
                      value={(formData.website as string) || ""}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                      placeholder="https://example.com"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">Company Size</label>
                    <select
                      value={(formData.companySize as string) || ""}
                      onChange={(e) => setFormData({ ...formData, companySize: e.target.value })}
                      className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                    >
                      <option value="">Select size</option>
                      {COMPANY_SIZE_OPTIONS.map((size) => (
                        <option key={size} value={size}>
                          {size} employees
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Custom Fields */}
                  {customFields.map((customField) => (
                    <div key={customField.key}>
                      <label className="mb-2 block text-sm font-medium text-foreground">{customField.label}</label>
                      <input
                        type={customField.type}
                        value={(formData[customField.key as keyof Contact] as string) || ""}
                        onChange={(e) => setFormData({ ...formData, [customField.key]: e.target.value })}
                        className="w-full rounded-lg border-2 border-2-input px-3 py-2 bg-background text-foreground"
                      />
                    </div>
                  ))}
                </div>
            <div className="mt-6 flex justify-end gap-3 pt-4 border-2-t border-2-border-2">
              <button
                type="button"
                onClick={() => setModalVisible(false)}
                className="rounded-lg border-2 border-2-border-2 px-6 py-2 text-foreground hover:bg-accent font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-primary px-6 py-2 text-primary-foreground hover:bg-primary/90 font-medium transition-colors"
              >
                {editingContact ? "Update Contact" : "Add Contact"}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    )
  }
