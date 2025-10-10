"use client"

/**
 * VENDOR PORTAL - RFQ/RFP PAGE
 *
 * Purpose: Allows vendors to view and respond to RFQs and RFPs
 *
 * Features:
 * - View assigned RFQs and RFPs
 * - Submit quotes/proposals
 * - Upload supporting documents
 * - Track submission status
 * - View evaluation results
 *
 * Backend Integration:
 * - GET /api/vendor-portal/rfq-rfp - Fetch assigned sourcing events
 * - POST /api/vendor-portal/rfq-rfp/:id/respond - Submit response
 * - POST /api/vendor-portal/rfq-rfp/:id/upload - Upload documents
 */

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { DataTable } from "@/components/ui/data-table"
import { showToast } from "@/lib/toast"
import { getVendorSourcingEvents, type VendorSourcingEvent } from "@/lib/vendor-portal"
import { FileText, Send, Clock, CheckCircle, XCircle, Upload } from "lucide-react"

export default function VendorRFQRFPPage() {
  const router = useRouter()
  const [events, setEvents] = useState<VendorSourcingEvent[]>([])
  const [selectedEvent, setSelectedEvent] = useState<VendorSourcingEvent | null>(null)
  const [showResponseModal, setShowResponseModal] = useState(false)
  const [responseData, setResponseData] = useState({
    quotedPrice: "",
    deliveryTime: "",
    proposal: "",
    technicalSpecs: "",
  })

  useEffect(() => {
    const vendorId = localStorage.getItem("vendorId")
    if (!vendorId) {
      router.push("/vendor-portal/login")
      return
    }

    // Fetch vendor's assigned sourcing events
    const vendorEvents = getVendorSourcingEvents(vendorId)
    setEvents(vendorEvents)
  }, [router])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />
      case "submitted":
        return <Send className="w-4 h-4" />
      case "awarded":
        return <CheckCircle className="w-4 h-4" />
      case "rejected":
        return <XCircle className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "submitted":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      case "awarded":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  const handleSubmitResponse = async () => {
    if (!selectedEvent) return

    // Validate form
    if (!responseData.quotedPrice || !responseData.deliveryTime || !responseData.proposal) {
      showToast("Please fill in all required fields", "error")
      return
    }

    try {
      const response = await fetch(`/api/vendor-portal/rfq-rfp/${selectedEvent.id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(responseData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to submit response")
      }

      showToast("Response submitted successfully", "success")

      // Update event status
      const updatedEvents = events.map((event) =>
        event.id === selectedEvent.id ? { ...event, responseStatus: "submitted" as const } : event,
      )
      setEvents(updatedEvents)

      setShowResponseModal(false)
      setSelectedEvent(null)
      setResponseData({
        quotedPrice: "",
        deliveryTime: "",
        proposal: "",
        technicalSpecs: "",
      })
    } catch (error) {
      console.error("Error submitting response:", error)
      showToast(error instanceof Error ? error.message : "Failed to submit response", "error")
    }
  }

  const columns = [
    {
      key: "eventNumber",
      label: "Event Number",
      render: (event: VendorSourcingEvent) => <span className="font-medium text-foreground">{event.eventNumber}</span>,
    },
    {
      key: "type",
      label: "Type",
      render: (event: VendorSourcingEvent) => (
        <span className="uppercase text-xs font-semibold text-foreground">{event.type}</span>
      ),
    },
    {
      key: "title",
      label: "Title",
      render: (event: VendorSourcingEvent) => <span className="text-foreground">{event.title}</span>,
    },
    {
      key: "deadline",
      label: "Deadline",
      render: (event: VendorSourcingEvent) => (
        <span className="text-foreground/70">{new Date(event.deadline).toLocaleDateString()}</span>
      ),
    },
    {
      key: "responseStatus",
      label: "Status",
      render: (event: VendorSourcingEvent) => (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
            event.responseStatus,
          )}`}
        >
          {getStatusIcon(event.responseStatus)}
          {event.responseStatus.charAt(0).toUpperCase() + event.responseStatus.slice(1)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (event: VendorSourcingEvent) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setSelectedEvent(event)}>
            View Details
          </Button>
          {event.responseStatus === "pending" && (
            <Button
              size="sm"
              onClick={() => {
                setSelectedEvent(event)
                setShowResponseModal(true)
              }}
            >
              Submit Response
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">RFQ/RFP Opportunities</h1>
            <p className="text-foreground/70 mt-1">View and respond to sourcing events</p>
          </div>
          <Button variant="outline" onClick={() => router.push("/vendor-portal/dashboard")}>
            Back to Dashboard
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Pending</p>
                <p className="text-2xl font-bold text-foreground">
                  {events.filter((e) => e.responseStatus === "pending").length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Send className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Submitted</p>
                <p className="text-2xl font-bold text-foreground">
                  {events.filter((e) => e.responseStatus === "submitted").length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Awarded</p>
                <p className="text-2xl font-bold text-foreground">
                  {events.filter((e) => e.responseStatus === "awarded").length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Not Selected</p>
                <p className="text-2xl font-bold text-foreground">
                  {events.filter((e) => e.responseStatus === "rejected").length}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Events Table */}
        <Card className="p-6">
          <DataTable columns={columns} data={events} />
        </Card>

        {/* Event Details Modal */}
        {selectedEvent && !showResponseModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">
                  {selectedEvent.type.toUpperCase()} - {selectedEvent.eventNumber}
                </h2>
                <Button variant="outline" onClick={() => setSelectedEvent(null)}>
                  Close
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Title</h3>
                  <p className="text-foreground/70">{selectedEvent.title}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-foreground mb-2">Description</h3>
                  <p className="text-foreground/70">{selectedEvent.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Deadline</h3>
                    <p className="text-foreground/70">{new Date(selectedEvent.deadline).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Status</h3>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        selectedEvent.responseStatus,
                      )}`}
                    >
                      {getStatusIcon(selectedEvent.responseStatus)}
                      {selectedEvent.responseStatus.charAt(0).toUpperCase() + selectedEvent.responseStatus.slice(1)}
                    </span>
                  </div>
                </div>

                {selectedEvent.requirements && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Requirements</h3>
                    <ul className="list-disc list-inside space-y-1 text-foreground/70">
                      {selectedEvent.requirements.map((req, index) => (
                        <li key={index}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedEvent.responseStatus === "pending" && (
                  <Button
                    className="w-full"
                    onClick={() => {
                      setShowResponseModal(true)
                    }}
                  >
                    Submit Response
                  </Button>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* Response Modal */}
        {showResponseModal && selectedEvent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">Submit Response</h2>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowResponseModal(false)
                    setSelectedEvent(null)
                  }}
                >
                  Cancel
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Quoted Price <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    placeholder="Enter your quoted price"
                    value={responseData.quotedPrice}
                    onChange={(e) => setResponseData({ ...responseData, quotedPrice: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Delivery Time (days) <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    placeholder="Enter delivery time in days"
                    value={responseData.deliveryTime}
                    onChange={(e) => setResponseData({ ...responseData, deliveryTime: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Proposal/Quote <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    placeholder="Describe your proposal or quote details..."
                    value={responseData.proposal}
                    onChange={(e) => setResponseData({ ...responseData, proposal: e.target.value })}
                    rows={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Technical Specifications</label>
                  <Textarea
                    placeholder="Provide technical specifications if applicable..."
                    value={responseData.technicalSpecs}
                    onChange={(e) => setResponseData({ ...responseData, technicalSpecs: e.target.value })}
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Supporting Documents</label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-foreground/70 mb-2">Click to upload or drag and drop</p>
                    <p className="text-xs text-foreground/50">PDF, DOC, DOCX up to 10MB</p>
                    <input type="file" className="hidden" accept=".pdf,.doc,.docx" multiple />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button className="flex-1" onClick={handleSubmitResponse}>
                    Submit Response
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowResponseModal(false)
                      setSelectedEvent(null)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
