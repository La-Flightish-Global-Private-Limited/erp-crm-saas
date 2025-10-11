/**
 * SOURCING PAGE
 *
 * Purpose: Manage RFQ (Request for Quotation) and RFP (Request for Proposal) workflows
 *
 * Features:
 * - Create and manage RFQ/RFP events
 * - Invite vendors and track responses
 * - Compare bids and evaluate proposals
 * - Award contracts and convert to POs
 * - Track sourcing pipeline and metrics
 *
 * Backend Integration:
 * - Fetches sourcing events from /api/sourcing
 * - Creates new events via POST /api/sourcing
 * - Updates event status and awards via PUT /api/sourcing/:id
 * - Manages vendor invitations and responses
 */

"use client"

import { useState } from "react"
import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { showToast } from "@/lib/toast"
import {

  getSourcingEvents,
  createSourcingEvent,
  updateSourcingEvent,
  inviteVendors,
  awardToVendor,
  getStatusColor,
  getResponseStatusColor,
  type SourcingEvent,
  type SourcingType,
  type SourcingStatus,
} from "@/lib/sourcing"
import { getVendors } from "@/lib/vendors"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function SourcingPage() {
  const [events, setEvents] = useState<SourcingEvent[]>(getSourcingEvents())
  const [selectedEvent, setSelectedEvent] = useState<SourcingEvent | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [showAwardModal, setShowAwardModal] = useState(false)
  const [filterType, setFilterType] = useState<"all" | SourcingType>("all")
  const [filterStatus, setFilterStatus] = useState<"all" | SourcingStatus>("all")

  // Form state
  const [formData, setFormData] = useState({
    type: "rfq" as SourcingType,
    title: "",
    description: "",
    category: "",
    responseDeadline: "",
    requirements: "",
  })

  const vendors = getVendors()

  // Filter events
  const filteredEvents = events.filter((event) => {
    if (filterType !== "all" && event.type !== filterType) return false
    if (filterStatus !== "all" && event.status !== filterStatus) return false
    return true
  })

  // Calculate statistics
  const stats = {
    total: events.length,
    active: events.filter((e) => e.status === "in_progress" || e.status === "evaluation").length,
    awarded: events.filter((e) => e.status === "awarded").length,
    totalValue: events.reduce((sum, e) => sum + (e.awardedAmount || 0), 0),
  }

  const handleCreateEvent = () => {
    if (!formData.title || !formData.responseDeadline) {
      showToast("Please fill in all required fields", "error")
      return
    }

    const newEvent = createSourcingEvent({
      type: formData.type,
      title: formData.title,
      description: formData.description,
      status: "draft",
      category: formData.category,
      publishDate: new Date().toISOString().split("T")[0],
      responseDeadline: formData.responseDeadline,
      requirements: formData.requirements.split("\n").map((req, idx) => ({
        id: `req-${idx}`,
        category: formData.category,
        description: req,
        mandatory: true,
      })),
      documents: [],
      evaluationCriteria: [
        { id: "crit-1", name: "Price", description: "Cost competitiveness", weight: 50, type: "price" },
        { id: "crit-2", name: "Quality", description: "Product/service quality", weight: 30, type: "quality" },
        { id: "crit-3", name: "Delivery", description: "Delivery time", weight: 20, type: "delivery" },
      ],
      invitedVendors: [],
      responses: [],
      createdBy: "current-user",
    })

    setEvents([...events, newEvent])
    setShowCreateModal(false)
    setFormData({
      type: "rfq",
      title: "",
      description: "",
      category: "",
      responseDeadline: "",
      requirements: "",
    })
    showToast("Sourcing event created successfully", "success")
  }

  const handlePublishEvent = (eventId: string) => {
    updateSourcingEvent(eventId, { status: "published" })
    setEvents(getSourcingEvents())
    showToast("Event published successfully", "success")
  }

  const handleInviteVendors = (selectedVendorIds: string[]) => {
    if (!selectedEvent || selectedVendorIds.length === 0) return

    inviteVendors(selectedEvent.id, selectedVendorIds)
    setEvents(getSourcingEvents())
    setShowInviteModal(false)
    showToast(`Invited ${selectedVendorIds.length} vendors`, "success")
  }

  const handleAwardVendor = (vendorId: string, amount: number, reason: string) => {
    if (!selectedEvent) return

    awardToVendor(selectedEvent.id, vendorId, amount, reason)
    setEvents(getSourcingEvents())
    setShowAwardModal(false)
    showToast("Contract awarded successfully", "success")
  }

  const columns = [
    {
      key: "type",
      label: "Type",
      render: (event: SourcingEvent) => <span className="uppercase font-medium text-foreground">{event.type}</span>,
    },
    {
      key: "title",
      label: "Title",
      render: (event: SourcingEvent) => (
        <div>
          <div className="font-medium text-foreground">{event.title}</div>
          <div className="text-sm text-foreground/70">{event.category}</div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (event: SourcingEvent) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
          {event.status.replace("_", " ")}
        </span>
      ),
    },
    {
      key: "deadline",
      label: "Deadline",
      render: (event: SourcingEvent) => (
        <span className="text-foreground/70">{new Date(event.responseDeadline).toLocaleDateString()}</span>
      ),
    },
    {
      key: "responses",
      label: "Responses",
      render: (event: SourcingEvent) => (
        <span className="text-foreground">
          {event.responses.length} / {event.invitedVendors.length}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (event: SourcingEvent) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSelectedEvent(event)
              setShowDetailModal(true)
            }}
          >
            View
          </Button>
          {event.status === "draft" && (
            <Button size="sm" onClick={() => handlePublishEvent(event.id)}>
              Publish
            </Button>
          )}
          {event.status === "published" && (
            <Button
              size="sm"
              onClick={() => {
                setSelectedEvent(event)
                setShowInviteModal(true)
              }}
            >
              Invite Vendors
            </Button>
          )}
          {event.status === "evaluation" && (
            <Button
              size="sm"
              onClick={() => {
                setSelectedEvent(event)
                setShowAwardModal(true)
              }}
            >
              Award
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Strategic Sourcing</h1>
          <p className="text-foreground/70 mt-1">Manage RFQ and RFP workflows</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>Create RFQ/RFP</Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border-2 rounded-lg p-4">
          <div className="text-sm font-medium text-foreground/70">Total Events</div>
          <div className="text-2xl font-bold text-foreground mt-1">{stats.total}</div>
        </div>
        <div className="bg-card border border-border-2 rounded-lg p-4">
          <div className="text-sm font-medium text-foreground/70">Active</div>
          <div className="text-2xl font-bold text-foreground mt-1">{stats.active}</div>
        </div>
        <div className="bg-card border border-border-2 rounded-lg p-4">
          <div className="text-sm font-medium text-foreground/70">Awarded</div>
          <div className="text-2xl font-bold text-foreground mt-1">{stats.awarded}</div>
        </div>
        <div className="bg-card border border-border-2 rounded-lg p-4">
          <div className="text-sm font-medium text-foreground/70">Total Value</div>
          <div className="text-2xl font-bold text-foreground mt-1">${stats.totalValue.toLocaleString()}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Select value={filterType} onChange={(e) => setFilterType(e.target.value as any)}>
          <option value="all">All Types</option>
          <option value="rfq">RFQ</option>
          <option value="rfp">RFP</option>
        </Select>
        <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)}>
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="in_progress">In Progress</option>
          <option value="evaluation">Evaluation</option>
          <option value="awarded">Awarded</option>
        </Select>
      </div>

      {/* Events Table */}
      <DataTable data={filteredEvents} columns={columns} searchKey="title" searchPlaceholder="Search events..." />

      {/* Create Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-foreground mb-4">Create Sourcing Event</h2>

            <div className="space-y-4">
              <div>
                <Label>Type</Label>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as SourcingType })}
                >
                  <option value="rfq">RFQ (Request for Quotation)</option>
                  <option value="rfp">RFP (Request for Proposal)</option>
                </Select>
              </div>

              <div>
                <Label>Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Office Supplies Q1 2024"
                />
              </div>

              <div>
                <Label>Category</Label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Office Supplies"
                />
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the sourcing requirements..."
                  rows={3}
                />
              </div>

              <div>
                <Label>Response Deadline *</Label>
                <Input
                  type="date"
                  value={formData.responseDeadline}
                  onChange={(e) => setFormData({ ...formData, responseDeadline: e.target.value })}
                />
              </div>

              <div>
                <Label>Requirements (one per line)</Label>
                <Textarea
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  placeholder="A4 Paper (80gsm) - 100 reams&#10;Ballpoint Pens (Blue) - 500 pieces"
                  rows={5}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateEvent}>Create Event</Button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-foreground">{selectedEvent.title}</h2>
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-2 ${getStatusColor(selectedEvent.status)}`}
                >
                  {selectedEvent.status.replace("_", " ")}
                </span>
              </div>
              <Button variant="outline" onClick={() => setShowDetailModal(false)}>
                Close
              </Button>
            </div>

            <div className="space-y-6">
              {/* Event Details */}
              <div>
                <h3 className="font-semibold text-foreground mb-2">Event Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-foreground/70">Type:</span>
                    <span className="ml-2 text-foreground uppercase">{selectedEvent.type}</span>
                  </div>
                  <div>
                    <span className="text-foreground/70">Category:</span>
                    <span className="ml-2 text-foreground">{selectedEvent.category}</span>
                  </div>
                  <div>
                    <span className="text-foreground/70">Deadline:</span>
                    <span className="ml-2 text-foreground">
                      {new Date(selectedEvent.responseDeadline).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-foreground/70">Invited Vendors:</span>
                    <span className="ml-2 text-foreground">{selectedEvent.invitedVendors.length}</span>
                  </div>
                </div>
                <p className="text-foreground/70 mt-2">{selectedEvent.description}</p>
              </div>

              {/* Requirements */}
              <div>
                <h3 className="font-semibold text-foreground mb-2">Requirements</h3>
                <div className="space-y-2">
                  {selectedEvent.requirements.map((req) => (
                    <div key={req.id} className="bg-muted/50 p-3 rounded">
                      <div className="font-medium text-foreground">{req.description}</div>
                      {req.quantity && (
                        <div className="text-sm text-foreground/70">
                          Quantity: {req.quantity} {req.unit}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Vendor Responses */}
              <div>
                <h3 className="font-semibold text-foreground mb-2">
                  Vendor Responses ({selectedEvent.responses.length})
                </h3>
                <div className="space-y-3">
                  {selectedEvent.responses.map((response) => (
                    <div key={response.id} className="border border-border-2 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-medium text-foreground">{response.vendorName}</div>
                          <span
                            className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${getResponseStatusColor(response.status)}`}
                          >
                            {response.status}
                          </span>
                        </div>
                        {response.totalAmount && (
                          <div className="text-right">
                            <div className="text-lg font-bold text-foreground">
                              ${response.totalAmount.toLocaleString()}
                            </div>
                            {response.evaluationScore && (
                              <div className="text-sm text-foreground/70">Score: {response.evaluationScore}/100</div>
                            )}
                          </div>
                        )}
                      </div>
                      {response.submittedAt && (
                        <div className="text-sm text-foreground/70">
                          Submitted: {new Date(response.submittedAt).toLocaleDateString()}
                        </div>
                      )}
                      {response.deliveryTime && (
                        <div className="text-sm text-foreground/70">Delivery: {response.deliveryTime} days</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Award Information */}
              {selectedEvent.awardedVendorId && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-2-green-800 rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2">Award Details</h3>
                  <div className="text-sm space-y-1">
                    <div>
                      <span className="text-foreground/70">Awarded to:</span>
                      <span className="ml-2 text-foreground font-medium">
                        {selectedEvent.responses.find((r) => r.vendorId === selectedEvent.awardedVendorId)?.vendorName}
                      </span>
                    </div>
                    <div>
                      <span className="text-foreground/70">Amount:</span>
                      <span className="ml-2 text-foreground font-medium">
                        ${selectedEvent.awardedAmount?.toLocaleString()}
                      </span>
                    </div>
                    {selectedEvent.awardReason && (
                      <div>
                        <span className="text-foreground/70">Reason:</span>
                        <span className="ml-2 text-foreground">{selectedEvent.awardReason}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Invite Vendors Modal */}
      {showInviteModal && selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-2xl">
            <h2 className="text-xl font-bold text-foreground mb-4">Invite Vendors</h2>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {vendors.map((vendor) => (
                <label
                  key={vendor.id}
                  className="flex items-center gap-3 p-3 border border-border-2 rounded hover:bg-muted/50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    defaultChecked={selectedEvent.invitedVendors.includes(vendor.id)}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-foreground">{vendor.name}</div>
                    <div className="text-sm text-foreground/70">{vendor.category}</div>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowInviteModal(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked')
                  const selectedIds = Array.from(checkboxes).map(
                    (cb: any) =>
                      vendors[Array.from(cb.parentElement?.parentElement?.children || []).indexOf(cb.parentElement!)]
                        .id,
                  )
                  handleInviteVendors(selectedIds)
                }}
              >
                Send Invitations
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Award Modal */}
      {showAwardModal && selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-2xl">
            <h2 className="text-xl font-bold text-foreground mb-4">Award Contract</h2>

            <div className="space-y-4">
              <div>
                <Label>Select Vendor</Label>
                <Select id="award-vendor">
                  {selectedEvent.responses.map((response) => (
                    <option key={response.vendorId} value={response.vendorId}>
                      {response.vendorName} - ${response.totalAmount?.toLocaleString()} (Score:{" "}
                      {response.evaluationScore})
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label>Award Amount</Label>
                <Input id="award-amount" type="number" placeholder="Enter award amount" />
              </div>

              <div>
                <Label>Award Reason</Label>
                <Textarea id="award-reason" placeholder="Explain why this vendor was selected..." rows={3} />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowAwardModal(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  const vendorId = (document.getElementById("award-vendor") as HTMLSelectElement).value
                  const amount = Number.parseFloat((document.getElementById("award-amount") as HTMLInputElement).value)
                  const reason = (document.getElementById("award-reason") as HTMLTextAreaElement).value
                  handleAwardVendor(vendorId, amount, reason)
                }}
              >
                Award Contract
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
