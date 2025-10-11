"use client"

import { useState, useEffect } from "react"


import { getCurrentUser } from "@/lib/auth"
import {
  getBookings,
  saveBooking,
  deleteBooking,
  getPackages,
  savePackage,
  deletePackage,
  checkAvailability,
  calculateBookingAmount,
  type Booking,
  type BookingPackage,
  type BookingStatus,
  type BookingType,
} from "@/lib/bookings"
import { getContacts } from "@/lib/crm"
import { canUserPerform } from "@/lib/rbac"
import { DataTable } from "@/components/ui/data-table"
import { showToast } from "@/lib/toast"
import { sanitizeInput } from "@/lib/sanitize"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function BookingsPage() {
  const [user, setUser] = useState(getCurrentUser())
  const [activeTab, setActiveTab] = useState<"bookings" | "packages" | "calendar">("bookings")
  const [bookings, setBookings] = useState<Booking[]>([])
  const [packages, setPackages] = useState<BookingPackage[]>([])
  const [contacts, setContacts] = useState(getContacts(user?.tenantId || ""))
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showPackageModal, setShowPackageModal] = useState(false)
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null)
  const [editingPackage, setEditingPackage] = useState<BookingPackage | null>(null)
  const [selectedBookings, setSelectedBookings] = useState<string[]>([])

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = () => {
    if (!user) return
    setBookings(getBookings(user.tenantId))
    setPackages(getPackages(user.tenantId))
  }

  const handleCreateBooking = () => {
    setEditingBooking({
      id: Date.now().toString(),
      packageId: "",
      packageName: "",
      customerId: "",
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      startDate: "",
      endDate: "",
      participants: 1,
      status: "pending",
      totalAmount: 0,
      paidAmount: 0,
      paymentStatus: "unpaid",
      resources: [],
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tenantId: user!.tenantId,
    })
    setShowBookingModal(true)
  }

  const handleCreatePackage = () => {
    setEditingPackage({
      id: Date.now().toString(),
      name: "",
      description: "",
      type: "tour",
      duration: 1,
      durationUnit: "days",
      price: 0,
      currency: "USD",
      capacity: 10,
      resources: [],
      inclusions: [],
      exclusions: [],
      images: [],
      active: true,
      tenantId: user!.tenantId,
    })
    setShowPackageModal(true)
  }

  const handleSaveBooking = () => {
    if (!editingBooking || !user) return

    const availability = checkAvailability(
      editingBooking.packageId,
      editingBooking.startDate,
      editingBooking.endDate,
      editingBooking.participants,
      user.tenantId,
    )

    if (!availability.available && !bookings.find((b) => b.id === editingBooking.id)) {
      showToast(availability.message, "error")
      return
    }

    const totalAmount = calculateBookingAmount(editingBooking.packageId, editingBooking.participants, user.tenantId)
    saveBooking({ ...editingBooking, totalAmount })
    setShowBookingModal(false)
    setEditingBooking(null)
    loadData()
    showToast("Booking saved successfully", "success")
  }

  const handleSavePackage = () => {
    if (!editingPackage) return
    savePackage(editingPackage)
    setShowPackageModal(false)
    setEditingPackage(null)
    loadData()
    showToast("Package saved successfully", "success")
  }

  const handleDeleteBooking = (id: string) => {
    deleteBooking(id)
    loadData()
    showToast("Booking deleted successfully", "success")
  }

  const handleDeletePackage = (id: string) => {
    deletePackage(id)
    loadData()
    showToast("Package deleted successfully", "success")
  }

  const handleBulkDelete = () => {
    if (selectedBookings.length === 0) return
    if (confirm(`Delete ${selectedBookings.length} selected bookings?`)) {
      selectedBookings.forEach((id) => deleteBooking(id))
      setSelectedBookings([])
      loadData()
      showToast(`${selectedBookings.length} bookings deleted`, "success")
    }
  }

  const handleExport = (bookingsToExport: Booking[]) => {
    const csv = [
      ["Booking ID", "Customer", "Package", "Start Date", "End Date", "Participants", "Amount", "Status"].join(","),
      ...bookingsToExport.map((booking) =>
        [
          booking.id.slice(-6),
          booking.customerName,
          booking.packageName,
          new Date(booking.startDate).toLocaleDateString(),
          new Date(booking.endDate).toLocaleDateString(),
          booking.participants,
          booking.totalAmount,
          booking.status,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `bookings-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    showToast("Bookings exported successfully", "success")
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    revenue: bookings.filter((b) => b.status === "completed").reduce((sum, b) => sum + b.totalAmount, 0),
  }

  const canManage = user && canUserPerform(user, "manage_integrations")

  const columns = [
    {
      key: "id",
      label: "Booking ID",
      render: (booking: Booking) => `#${booking.id.slice(-6)}`,
    },
    {
      key: "customerName",
      label: "Customer",
      sortable: true,
      render: (booking: Booking) => (
        <div>
          <div className="text-sm font-medium text-foreground">{sanitizeInput(booking.customerName)}</div>
          <div className="text-sm text-foreground/70">{sanitizeInput(booking.customerEmail)}</div>
        </div>
      ),
    },
    {
      key: "packageName",
      label: "Package",
      sortable: true,
    },
    {
      key: "startDate",
      label: "Dates",
      sortable: true,
      render: (booking: Booking) =>
        `${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}`,
    },
    {
      key: "participants",
      label: "Participants",
      sortable: true,
    },
    {
      key: "totalAmount",
      label: "Amount",
      sortable: true,
      render: (booking: Booking) => `$${booking.totalAmount.toLocaleString()}`,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (booking: Booking) => (
        <span
          className={`text-xs px-2 py-1 rounded ${
            booking.status === "confirmed"
              ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
              : booking.status === "pending"
                ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                : booking.status === "completed"
                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
          }`}
        >
          {booking.status}
        </span>
      ),
    },
  ]

  const rowActions = canManage
    ? [
        {
          label: "Edit",
          onClick: (booking: Booking) => {
            setEditingBooking(booking)
            setShowBookingModal(true)
          },
        },
        {
          label: "Delete",
          onClick: (booking: Booking) => handleDeleteBooking(booking.id),
          className: "text-red-600 dark:text-red-400",
        },
      ]
    : []

  return (
    <div><div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Booking System</h1>
          <p className="text-muted-foreground">Manage bookings, packages, and availability</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-card rounded-lg border border-border-2 p-4">
            <div className="text-sm text-muted-foreground">Total Bookings</div>
            <div className="text-2xl font-bold text-foreground">{stats.total}</div>
          </div>
          <div className="bg-card rounded-lg border border-border-2 p-4">
            <div className="text-sm text-muted-foreground">Pending</div>
            <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
          </div>
          <div className="bg-card rounded-lg border border-border-2 p-4">
            <div className="text-sm text-muted-foreground">Confirmed</div>
            <div className="text-2xl font-bold text-green-600">{stats.confirmed}</div>
          </div>
          <div className="bg-card rounded-lg border border-border-2 p-4">
            <div className="text-sm text-muted-foreground">Revenue</div>
            <div className="text-2xl font-bold text-foreground">${stats.revenue.toLocaleString()}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-border-2">
          <button
            onClick={() => setActiveTab("bookings")}
            className={`px-4 py-2 font-medium ${
              activeTab === "bookings" ? "text-foreground border-b-2 border-foreground" : "text-muted-foreground"
            }`}
          >
            Bookings
          </button>
          <button
            onClick={() => setActiveTab("packages")}
            className={`px-4 py-2 font-medium ${
              activeTab === "packages" ? "text-foreground border-b-2 border-foreground" : "text-muted-foreground"
            }`}
          >
            Packages
          </button>
          <button
            onClick={() => setActiveTab("calendar")}
            className={`px-4 py-2 font-medium ${
              activeTab === "calendar" ? "text-foreground border-b-2 border-foreground" : "text-muted-foreground"
            }`}
          >
            Calendar
          </button>
        </div>

        {activeTab === "bookings" && (
          <div>
            <DataTable
              data={bookings}
              columns={columns}
              searchKeys={["customerName", "packageName", "customerEmail"]}
              filterOptions={[
                {
                  key: "status",
                  label: "Status",
                  options: [
                    { label: "Pending", value: "pending" },
                    { label: "Confirmed", value: "confirmed" },
                    { label: "Completed", value: "completed" },
                    { label: "Cancelled", value: "cancelled" },
                    { label: "No Show", value: "no_show" },
                  ],
                },
              ]}
              onAdd={canManage ? handleCreateBooking : undefined}
              addButtonLabel="New Booking"
              rowActions={rowActions}
              onExport={handleExport}
              onBulkDelete={canManage ? handleBulkDelete : undefined}
              selectedRows={selectedBookings}
              onSelectionChange={setSelectedBookings}
            />
          </div>
        )}

        {activeTab === "packages" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-foreground">Booking Packages</h2>
              {canManage && (
                <button
                  onClick={handleCreatePackage}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Create Package
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.length === 0 ? (
                <div className="col-span-full bg-card rounded-lg border border-border-2 p-8 text-center text-muted-foreground">
                  No packages created yet
                </div>
              ) : (
                packages.map((pkg) => (
                  <div key={pkg.id} className="bg-card rounded-lg border border-border-2 overflow-hidden">
                    <div className="h-48 bg-muted flex items-center justify-center text-4xl">
                      {pkg.type === "tour" ? "🗺️" : pkg.type === "accommodation" ? "🏨" : "🚗"}
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-foreground">{pkg.name}</h3>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            pkg.active
                              ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                          }`}
                        >
                          {pkg.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/70 mb-3 line-clamp-2">{pkg.description}</p>
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-2xl font-bold text-foreground">
                          ${pkg.price}
                          <span className="text-sm font-normal text-foreground/70">/{pkg.durationUnit}</span>
                        </span>
                        <span className="text-sm text-foreground/70">Capacity: {pkg.capacity}</span>
                      </div>
                      {canManage && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingPackage(pkg)
                              setShowPackageModal(true)
                            }}
                            className="flex-1 px-3 py-2 text-sm border border-border-2 text-foreground rounded-lg hover:bg-muted"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeletePackage(pkg.id)}
                            className="flex-1 px-3 py-2 text-sm border border-red-300 dark:border-2-red-600 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "calendar" && (
          <div className="bg-card rounded-lg border border-border-2 p-8">
            <h2 className="text-xl font-bold text-foreground mb-4">Booking Calendar</h2>
            <div className="text-center text-foreground/70">
              <div className="text-6xl mb-4">📅</div>
              <p>Calendar view coming soon</p>
              <p className="text-sm mt-2">View all bookings in a calendar format with availability tracking</p>
            </div>
          </div>
        )}

        {/* Booking Modal */}
        {showBookingModal && editingBooking && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-border-2">
              <div className="p-6 border-b border-border-2">
                <h2 className="text-2xl font-bold text-foreground">
                  {editingBooking.id && bookings.find((b) => b.id === editingBooking.id)
                    ? "Edit Booking"
                    : "New Booking"}
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Package</label>
                  <select
                    value={editingBooking.packageId}
                    onChange={(e) => {
                      const pkg = packages.find((p) => p.id === e.target.value)
                      setEditingBooking({
                        ...editingBooking,
                        packageId: e.target.value,
                        packageName: pkg?.name || "",
                      })
                    }}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select Package</option>
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} - ${pkg.price}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Customer</label>
                  <select
                    value={editingBooking.customerId}
                    onChange={(e) => {
                      const contact = contacts.find((c) => c.id === e.target.value)
                      setEditingBooking({
                        ...editingBooking,
                        customerId: e.target.value,
                        customerName: contact?.name || "",
                        customerEmail: contact?.email || "",
                        customerPhone: contact?.phone || "",
                      })
                    }}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select Customer</option>
                    {contacts.map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.name} - {contact.email}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Start Date</label>
                    <input
                      type="date"
                      value={editingBooking.startDate}
                      onChange={(e) => setEditingBooking({ ...editingBooking, startDate: e.target.value })}
                      className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">End Date</label>
                    <input
                      type="date"
                      value={editingBooking.endDate}
                      onChange={(e) => setEditingBooking({ ...editingBooking, endDate: e.target.value })}
                      className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Participants</label>
                  <input
                    type="number"
                    value={editingBooking.participants}
                    onChange={(e) =>
                      setEditingBooking({ ...editingBooking, participants: Number.parseInt(e.target.value) })
                    }
                    min="1"
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Status</label>
                  <select
                    value={editingBooking.status}
                    onChange={(e) => setEditingBooking({ ...editingBooking, status: e.target.value as BookingStatus })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="no_show">No Show</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Notes</label>
                  <textarea
                    value={editingBooking.notes}
                    onChange={(e) => setEditingBooking({ ...editingBooking, notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>
              <div className="p-6 border-t border-border-2 flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowBookingModal(false)
                    setEditingBooking(null)
                  }}
                  className="px-4 py-2 border border-2-input text-foreground rounded-lg hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveBooking}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Save Booking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Package Modal */}
        {showPackageModal && editingPackage && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-border-2">
              <div className="p-6 border-b border-border-2">
                <h2 className="text-2xl font-bold text-foreground">
                  {editingPackage.id && packages.find((p) => p.id === editingPackage.id)
                    ? "Edit Package"
                    : "New Package"}
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <input
                  type="text"
                  placeholder="Package Name"
                  value={editingPackage.name}
                  onChange={(e) => setEditingPackage({ ...editingPackage, name: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
                <textarea
                  placeholder="Description"
                  value={editingPackage.description}
                  onChange={(e) => setEditingPackage({ ...editingPackage, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Type</label>
                    <select
                      value={editingPackage.type}
                      onChange={(e) => setEditingPackage({ ...editingPackage, type: e.target.value as BookingType })}
                      className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    >
                      <option value="tour">Tour</option>
                      <option value="accommodation">Accommodation</option>
                      <option value="transport">Transport</option>
                      <option value="activity">Activity</option>
                      <option value="package">Package</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Price</label>
                    <input
                      type="number"
                      value={editingPackage.price}
                      onChange={(e) =>
                        setEditingPackage({ ...editingPackage, price: Number.parseFloat(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Duration</label>
                    <input
                      type="number"
                      value={editingPackage.duration}
                      onChange={(e) =>
                        setEditingPackage({ ...editingPackage, duration: Number.parseInt(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Capacity</label>
                    <input
                      type="number"
                      value={editingPackage.capacity}
                      onChange={(e) =>
                        setEditingPackage({ ...editingPackage, capacity: Number.parseInt(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="active"
                    checked={editingPackage.active}
                    onChange={(e) => setEditingPackage({ ...editingPackage, active: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="active" className="text-sm text-foreground">
                    Active (available for booking)
                  </label>
                </div>
              </div>
              <div className="p-6 border-t border-border-2 flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowPackageModal(false)
                    setEditingPackage(null)
                  }}
                  className="px-4 py-2 border border-2-input text-foreground rounded-lg hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePackage}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Save Package
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>)
}
