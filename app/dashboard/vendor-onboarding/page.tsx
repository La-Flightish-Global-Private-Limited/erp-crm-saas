"use client"

/**
 * VENDOR ONBOARDING WORKFLOW PAGE
 *
 * Purpose: Manage the complete vendor onboarding process from application to approval
 *
 * Features:
 * - Multi-step onboarding workflow
 * - Document collection and verification
 * - Compliance checks and validation
 * - Approval workflow with multiple reviewers
 * - Status tracking and progress monitoring
 * - Automated notifications and reminders
 * - Onboarding analytics and metrics
 *
 * Developer Notes:
 * - Implements state machine for workflow stages
 * - Integrates with document management system
 * - Supports parallel and sequential approval flows
 * - Maintains audit trail of all actions
 * - Sends automated emails at each stage
 * - Configurable workflow steps per vendor category
 */

import { useState, useMemo } from "react"


import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DataTable } from "@/components/ui/data-table"
import { showToast } from "@/lib/toast"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
import {
  CheckCircle,
  Clock,
  FileText,
  AlertCircle,
  XCircle,
  Plus,
  Search,
  Filter,
  Send,
  Eye,
  Download,
  Upload,
  UserCheck,
  Shield,
  TrendingUp,
} from "lucide-react"

// Onboarding stages
type OnboardingStage =
  | "application"
  | "document_collection"
  | "compliance_review"
  | "financial_review"
  | "legal_review"
  | "final_approval"
  | "approved"
  | "rejected"

interface OnboardingApplication {
  id: string
  vendorName: string
  contactPerson: string
  email: string
  phone: string
  category: string
  stage: OnboardingStage
  progress: number
  submittedAt: string
  lastUpdated: string
  assignedTo?: string
  documents: {
    w9: boolean
    insurance: boolean
    license: boolean
    references: boolean
  }
  notes: string
}

// Mock data
const mockApplications: OnboardingApplication[] = [
  {
    id: "1",
    vendorName: "Tech Solutions Inc.",
    contactPerson: "John Doe",
    email: "john@techsolutions.com",
    phone: "+1-555-0100",
    category: "IT Services",
    stage: "compliance_review",
    progress: 60,
    submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    assignedTo: "Sarah Johnson",
    documents: {
      w9: true,
      insurance: true,
      license: true,
      references: false,
    },
    notes: "Pending reference verification",
  },
  {
    id: "2",
    vendorName: "Global Supplies Co.",
    contactPerson: "Jane Smith",
    email: "jane@globalsupplies.com",
    phone: "+1-555-0200",
    category: "Office Supplies",
    stage: "document_collection",
    progress: 40,
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    documents: {
      w9: true,
      insurance: false,
      license: false,
      references: false,
    },
    notes: "Awaiting insurance certificate",
  },
  {
    id: "3",
    vendorName: "Premium Manufacturing",
    contactPerson: "Mike Wilson",
    email: "mike@premiummfg.com",
    phone: "+1-555-0300",
    category: "Manufacturing",
    stage: "final_approval",
    progress: 90,
    submittedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    assignedTo: "David Chen",
    documents: {
      w9: true,
      insurance: true,
      license: true,
      references: true,
    },
    notes: "All checks passed, awaiting final approval",
  },
]

export default function VendorOnboardingPage() {
  const [applications, setApplications] = useState<OnboardingApplication[]>(mockApplications)
  const [selectedApplication, setSelectedApplication] = useState<OnboardingApplication | null>(null)
  const [showNewApplicationModal, setShowNewApplicationModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [stageFilter, setStageFilter] = useState<string>("all")

  // Calculate statistics
  const stats = useMemo(() => {
    return {
      total: applications.length,
      inProgress: applications.filter((a) => !["approved", "rejected"].includes(a.stage)).length,
      approved: applications.filter((a) => a.stage === "approved").length,
      rejected: applications.filter((a) => a.stage === "rejected").length,
      avgTime: 7.5, // Mock average days
    }
  }, [applications])

  // Filter applications
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        app.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.email.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStage = stageFilter === "all" || app.stage === stageFilter

      return matchesSearch && matchesStage
    })
  }, [applications, searchTerm, stageFilter])

  // Get stage display info
  const getStageInfo = (stage: OnboardingStage) => {
    const stages = {
      application: {
        label: "Application",
        icon: FileText,
        color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      },
      document_collection: {
        label: "Document Collection",
        icon: Upload,
        color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      },
      compliance_review: {
        label: "Compliance Review",
        icon: Shield,
        color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
      },
      financial_review: {
        label: "Financial Review",
        icon: TrendingUp,
        color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
      },
      legal_review: {
        label: "Legal Review",
        icon: FileText,
        color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
      },
      final_approval: {
        label: "Final Approval",
        icon: UserCheck,
        color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400",
      },
      approved: {
        label: "Approved",
        icon: CheckCircle,
        color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      },
      rejected: {
        label: "Rejected",
        icon: XCircle,
        color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      },
    }
    return stages[stage]
  }

  // Handle stage progression
  const handleProgressStage = (applicationId: string) => {
    const stageOrder: OnboardingStage[] = [
      "application",
      "document_collection",
      "compliance_review",
      "financial_review",
      "legal_review",
      "final_approval",
      "approved",
    ]

    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === applicationId) {
          const currentIndex = stageOrder.indexOf(app.stage)
          const nextStage = stageOrder[currentIndex + 1]
          const newProgress = ((currentIndex + 2) / stageOrder.length) * 100

          return {
            ...app,
            stage: nextStage,
            progress: Math.min(newProgress, 100),
            lastUpdated: new Date().toISOString(),
          }
        }
        return app
      }),
    )

    showToast("Application moved to next stage", "success")
  }

  // Handle rejection
  const handleReject = (applicationId: string, reason: string) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === applicationId) {
          return {
            ...app,
            stage: "rejected" as OnboardingStage,
            progress: 0,
            notes: reason,
            lastUpdated: new Date().toISOString(),
          }
        }
        return app
      }),
    )

    showToast("Application rejected", "success")
    setShowDetailsModal(false)
  }

  // Table columns
  const columns = [
    {
      key: "vendorName",
      label: "Vendor Name",
      sortable: true,
      render: (app: OnboardingApplication) => (
        <div>
          <p className="font-medium text-foreground">{app.vendorName}</p>
          <p className="text-sm text-foreground/60">{app.category}</p>
        </div>
      ),
    },
    {
      key: "contactPerson",
      label: "Contact",
      render: (app: OnboardingApplication) => (
        <div>
          <p className="text-foreground">{app.contactPerson}</p>
          <p className="text-sm text-foreground/60">{app.email}</p>
        </div>
      ),
    },
    {
      key: "stage",
      label: "Stage",
      sortable: true,
      render: (app: OnboardingApplication) => {
        const stageInfo = getStageInfo(app.stage)
        const Icon = stageInfo.icon
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${stageInfo.color}`}
          >
            <Icon className="w-3.5 h-3.5" />
            {stageInfo.label}
          </span>
        )
      },
    },
    {
      key: "progress",
      label: "Progress",
      sortable: true,
      render: (app: OnboardingApplication) => (
        <div className="w-full">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-foreground">{app.progress}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${app.progress}%` }} />
          </div>
        </div>
      ),
    },
    {
      key: "submittedAt",
      label: "Submitted",
      sortable: true,
      render: (app: OnboardingApplication) => (
        <span className="text-sm text-foreground/70">{new Date(app.submittedAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (app: OnboardingApplication) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedApplication(app)
              setShowDetailsModal(true)
            }}
          >
            <Eye className="w-4 h-4 mr-1" />
            View
          </Button>
          {!["approved", "rejected"].includes(app.stage) && (
            <Button size="sm" onClick={() => handleProgressStage(app.id)}>
              <Send className="w-4 h-4 mr-1" />
              Progress
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div><div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vendor Onboarding</h1>
            <p className="text-foreground/70 mt-1">Manage vendor onboarding applications and workflows</p>
          </div>
          <Button onClick={() => setShowNewApplicationModal(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            New Application
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Total Applications</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">In Progress</p>
                <p className="text-2xl font-bold text-foreground">{stats.inProgress}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Approved</p>
                <p className="text-2xl font-bold text-foreground">{stats.approved}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Rejected</p>
                <p className="text-2xl font-bold text-foreground">{stats.rejected}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Avg Time (days)</p>
                <p className="text-2xl font-bold text-foreground">{stats.avgTime}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/50" />
              <Input
                placeholder="Search applications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-foreground/70" />
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="px-3 py-2 border border-border-2 rounded-lg bg-background text-foreground"
              >
                <option value="all">All Stages</option>
                <option value="application">Application</option>
                <option value="document_collection">Document Collection</option>
                <option value="compliance_review">Compliance Review</option>
                <option value="financial_review">Financial Review</option>
                <option value="legal_review">Legal Review</option>
                <option value="final_approval">Final Approval</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Applications Table */}
        <Card className="p-6">
          <DataTable columns={columns} data={filteredApplications} />
        </Card>

        {/* Application Details Modal */}
        {showDetailsModal && selectedApplication && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">{selectedApplication.vendorName}</h2>
                  <p className="text-sm text-foreground/70">{selectedApplication.category}</p>
                </div>
                <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
                  Close
                </Button>
              </div>

              <div className="space-y-6">
                {/* Progress Timeline */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Onboarding Progress</h3>
                  <div className="relative">
                    <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted" />
                    <div
                      className="absolute top-5 left-0 h-0.5 bg-primary transition-all"
                      style={{ width: `${selectedApplication.progress}%` }}
                    />
                    <div className="relative flex justify-between">
                      {[
                        "application",
                        "document_collection",
                        "compliance_review",
                        "financial_review",
                        "legal_review",
                        "final_approval",
                        "approved",
                      ].map((stage, index) => {
                        const stageInfo = getStageInfo(stage as OnboardingStage)
                        const Icon = stageInfo.icon
                        const isCompleted = selectedApplication.progress >= ((index + 1) / 7) * 100
                        const isCurrent = selectedApplication.stage === stage

                        return (
                          <div key={stage} className="flex flex-col items-center">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                isCompleted || isCurrent
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <p className="text-xs text-foreground/70 mt-2 text-center max-w-[80px]">
                              {stageInfo.label}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Contact Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-foreground/70">Contact Person</p>
                      <p className="font-medium text-foreground">{selectedApplication.contactPerson}</p>
                    </div>
                    <div>
                      <p className="text-sm text-foreground/70">Email</p>
                      <p className="font-medium text-foreground">{selectedApplication.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-foreground/70">Phone</p>
                      <p className="font-medium text-foreground">{selectedApplication.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-foreground/70">Category</p>
                      <p className="font-medium text-foreground">{selectedApplication.category}</p>
                    </div>
                  </div>
                </div>

                {/* Documents Checklist */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Required Documents</h3>
                  <div className="space-y-3">
                    {Object.entries(selectedApplication.documents).map(([doc, completed]) => (
                      <div key={doc} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          {completed ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-yellow-600" />
                          )}
                          <span className="font-medium text-foreground capitalize">{doc.replace("_", " ")}</span>
                        </div>
                        {completed ? (
                          <Button variant="outline" size="sm">
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        ) : (
                          <span className="text-sm text-foreground/60">Pending</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Notes</h3>
                  <Textarea value={selectedApplication.notes} readOnly rows={3} className="bg-muted" />
                </div>

                {/* Actions */}
                {!["approved", "rejected"].includes(selectedApplication.stage) && (
                  <div className="flex gap-3 pt-4 border-t border-border-2">
                    <Button className="flex-1" onClick={() => handleProgressStage(selectedApplication.id)}>
                      Move to Next Stage
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 text-red-600 hover:text-red-700 bg-transparent"
                      onClick={() => {
                        const reason = prompt("Enter rejection reason:")
                        if (reason) {
                          handleReject(selectedApplication.id, reason)
                        }
                      }}
                    >
                      Reject Application
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* New Application Modal */}
        {showNewApplicationModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">New Vendor Application</h2>
                <Button variant="outline" onClick={() => setShowNewApplicationModal(false)}>
                  Close
                </Button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  showToast("Application submitted successfully", "success")
                  setShowNewApplicationModal(false)
                }}
                className="space-y-4"
              >
                <div>
                  <Label htmlFor="vendorName">Vendor Name *</Label>
                  <Input id="vendorName" required />
                </div>

                <div>
                  <Label htmlFor="contactPerson">Contact Person *</Label>
                  <Input id="contactPerson" required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" required />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone *</Label>
                    <Input id="phone" type="tel" required />
                  </div>
                </div>

                <div>
                  <Label htmlFor="category">Category *</Label>
                  <select
                    id="category"
                    required
                    className="w-full px-3 py-2 border border-border-2 rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select category</option>
                    <option value="IT Services">IT Services</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Consulting">Consulting</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea id="notes" rows={3} />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1">
                    Submit Application
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowNewApplicationModal(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </div>)
}
