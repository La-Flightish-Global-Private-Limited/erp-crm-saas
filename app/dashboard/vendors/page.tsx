"use client"

import type React from "react"
import { useState, useEffect } from "react"


import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DataTable } from "@/components/ui/data-table"
import { Collapsible } from "@/components/ui/collapsible"
import { showToast } from "@/lib/toast"
import { vendorsApi } from "@/lib/api"
import type { Vendor } from "@/lib/vendors"
import { AlertCircle, Plus, Search, Filter } from "lucide-react"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadVendors()
  }, [])

  const loadVendors = async () => {
    try {
      const data = await vendorsApi.getAll()
      setVendors(data)
    } catch (error) {
      showToast("Failed to load vendors", "error")
    } finally {
      setLoading(false)
    }
  }
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const filteredVendors = vendors.filter((vendor) => {
    const matchesSearch =
      vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.legalName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || vendor.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleAddVendor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    try {
      await vendorsApi.create({
        name: formData.get("name") as string,
        legalName: formData.get("legalName") as string,
        dba: (formData.get("dba") as string) || undefined,
        status: "prospective",
        website: (formData.get("website") as string) || undefined,
        primaryContact: {
          id: "1",
          name: formData.get("contactName") as string,
          role: formData.get("contactRole") as string,
          email: formData.get("contactEmail") as string,
          phone: formData.get("contactPhone") as string,
          isPrimary: true,
        },
        additionalContacts: [],
        physicalAddress: {
          street: formData.get("street") as string,
          city: formData.get("city") as string,
          state: formData.get("state") as string,
          zip: formData.get("zip") as string,
          country: formData.get("country") as string,
        },
        billingAddress: {
          street: formData.get("street") as string,
          city: formData.get("city") as string,
          state: formData.get("state") as string,
          zip: formData.get("zip") as string,
          country: formData.get("country") as string,
        },
        taxId: formData.get("taxId") as string,
        businessRegistrationNumber: (formData.get("businessReg") as string) || undefined,
        paymentTerms: formData.get("paymentTerms") as string,
        paymentMethod: formData.get("paymentMethod") as any,
        currency: formData.get("currency") as string,
        category: formData.get("category") as string,
        tags: [],
        certifications: [],
        createdBy: "current-user",
        updatedBy: "current-user",
      })
      await loadVendors()
      setShowAddModal(false)
      showToast("Vendor added successfully", "success")
    } catch (error) {
      showToast("Failed to add vendor", "error")
    }
  }

  const handleDeleteVendor = async (id: string) => {
    try {
      await vendorsApi.delete(id)
      await loadVendors()
      showToast("Vendor deleted successfully", "success")
    } catch (error) {
      showToast("Failed to delete vendor", "error")
    }
  }

  const handleViewDetails = (vendor: Vendor) => {
    setSelectedVendor(vendor)
    setShowDetailsModal(true)
  }

  const handleUpdateStatus = async (id: string, status: Vendor["status"]) => {
    try {
      await vendorsApi.update(id, { status, updatedBy: "current-user" })
      await loadVendors()
      showToast("Vendor status updated", "success")
    } catch (error) {
      showToast("Failed to update vendor status", "error")
    }
  }

  const columns = [
    { key: "name", label: "Vendor Name", sortable: true },
    { key: "category", label: "Category", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "paymentTerms", label: "Payment Terms", sortable: true },
    { key: "performance", label: "Performance", sortable: true },
  ]

  const tableData = filteredVendors.map((vendor) => ({
    id: vendor.id,
    name: vendor.name,
    category: vendor.category,
    status: (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          vendor.status === "active"
            ? "bg-green-100 text-green-800"
            : vendor.status === "approved"
              ? "bg-blue-100 text-blue-800"
              : vendor.status === "in-review"
                ? "bg-yellow-100 text-yellow-800"
                : vendor.status === "on-hold"
                  ? "bg-orange-100 text-orange-800"
                  : vendor.status === "blocked"
                    ? "bg-red-100 text-red-800"
                    : "bg-gray-100 text-gray-800"
        }`}
      >
        {vendor.status}
      </span>
    ),
    paymentTerms: vendor.paymentTerms,
    performance: vendor.performance ? (
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{vendor.performance.overallScore.toFixed(1)}</span>
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className={`w-4 h-4 ${star <= vendor.performance!.overallScore ? "text-yellow-400" : "text-gray-300"}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
      </div>
    ) : (
      <span className="text-sm text-foreground/60">No data</span>
    ),
    _actions: (
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => handleViewDetails(vendor)}>
          View
        </Button>
        <Select
          value={vendor.status}
          onChange={(e) => handleUpdateStatus(vendor.id, e.target.value as Vendor["status"])}
          className="text-sm"
        >
          <option value="prospective">Prospective</option>
          <option value="in-review">In Review</option>
          <option value="approved">Approved</option>
          <option value="active">Active</option>
          <option value="on-hold">On Hold</option>
          <option value="blocked">Blocked</option>
          <option value="inactive">Inactive</option>
        </Select>
      </div>
    ),
  }))

  const expiringDocs: any[] = []
  const expiringContracts: any[] = []

  return (
    <div><div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vendor Management</h1>
            <p className="text-foreground/70 mt-1">Manage vendors, contracts, and performance</p>
          </div>
          <Button onClick={() => setShowAddModal(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Vendor
          </Button>
        </div>

        {(expiringDocs.length > 0 || expiringContracts.length > 0) && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-2-yellow-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Expiration Alerts</h3>
                {expiringDocs.length > 0 && (
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    {expiringDocs.length} document(s) expiring in the next 30 days
                  </p>
                )}
                {expiringContracts.length > 0 && (
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    {expiringContracts.length} contract(s) expiring in the next 30 days
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/50" />
            <Input
              placeholder="Search vendors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-foreground/70" />
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48">
              <option value="all">All Statuses</option>
              <option value="prospective">Prospective</option>
              <option value="in-review">In Review</option>
              <option value="approved">Approved</option>
              <option value="active">Active</option>
              <option value="on-hold">On Hold</option>
              <option value="blocked">Blocked</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        </div>

        {/* Vendors Table */}
        <DataTable columns={columns} data={tableData} onDelete={handleDeleteVendor} />

        {/* Add Vendor Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-border-2">
                <h2 className="text-xl font-semibold text-foreground">Add New Vendor</h2>
              </div>
              <form onSubmit={handleAddVendor} className="p-6 space-y-6">
                <Collapsible title="Basic Information" defaultOpen>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Vendor Name *</Label>
                      <Input id="name" name="name" required />
                    </div>
                    <div>
                      <Label htmlFor="legalName">Legal Name *</Label>
                      <Input id="legalName" name="legalName" required />
                    </div>
                    <div>
                      <Label htmlFor="dba">DBA (Doing Business As)</Label>
                      <Input id="dba" name="dba" />
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input id="website" name="website" type="url" />
                    </div>
                    <div>
                      <Label htmlFor="category">Category *</Label>
                      <Input id="category" name="category" required />
                    </div>
                    <div>
                      <Label htmlFor="taxId">Tax ID *</Label>
                      <Input id="taxId" name="taxId" required />
                    </div>
                  </div>
                </Collapsible>

                <Collapsible title="Primary Contact">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contactName">Contact Name *</Label>
                      <Input id="contactName" name="contactName" required />
                    </div>
                    <div>
                      <Label htmlFor="contactRole">Role *</Label>
                      <Input id="contactRole" name="contactRole" required />
                    </div>
                    <div>
                      <Label htmlFor="contactEmail">Email *</Label>
                      <Input id="contactEmail" name="contactEmail" type="email" required />
                    </div>
                    <div>
                      <Label htmlFor="contactPhone">Phone *</Label>
                      <Input id="contactPhone" name="contactPhone" type="tel" required />
                    </div>
                  </div>
                </Collapsible>

                <Collapsible title="Address">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label htmlFor="street">Street Address *</Label>
                      <Input id="street" name="street" required />
                    </div>
                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input id="city" name="city" required />
                    </div>
                    <div>
                      <Label htmlFor="state">State *</Label>
                      <Input id="state" name="state" required />
                    </div>
                    <div>
                      <Label htmlFor="zip">ZIP Code *</Label>
                      <Input id="zip" name="zip" required />
                    </div>
                    <div>
                      <Label htmlFor="country">Country *</Label>
                      <Input id="country" name="country" defaultValue="USA" required />
                    </div>
                  </div>
                </Collapsible>

                <Collapsible title="Payment Information">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="paymentTerms">Payment Terms *</Label>
                      <Select id="paymentTerms" name="paymentTerms" required>
                        <option value="Net 15">Net 15</option>
                        <option value="Net 30">Net 30</option>
                        <option value="Net 60">Net 60</option>
                        <option value="Net 90">Net 90</option>
                        <option value="Due on Receipt">Due on Receipt</option>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="paymentMethod">Payment Method *</Label>
                      <Select id="paymentMethod" name="paymentMethod" required>
                        <option value="ach">ACH</option>
                        <option value="wire">Wire Transfer</option>
                        <option value="check">Check</option>
                        <option value="credit-card">Credit Card</option>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="currency">Currency *</Label>
                      <Select id="currency" name="currency" required>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="CAD">CAD</option>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="businessReg">Business Registration Number</Label>
                      <Input id="businessReg" name="businessReg" />
                    </div>
                  </div>
                </Collapsible>

                <div className="flex justify-end gap-3 pt-4 border-t border-border-2">
                  <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Vendor</Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Vendor Details Modal */}
        {showDetailsModal && selectedVendor && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-border-2 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">{selectedVendor.name}</h2>
                  <p className="text-sm text-foreground/70">{selectedVendor.legalName}</p>
                </div>
                <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
                  Close
                </Button>
              </div>

              <Tabs defaultValue="overview" className="p-6">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                  <TabsTrigger value="contracts">Contracts</TabsTrigger>
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium text-foreground/70">Status</h3>
                        <p className="text-foreground mt-1">{selectedVendor.status}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-foreground/70">Category</h3>
                        <p className="text-foreground mt-1">{selectedVendor.category}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-foreground/70">Tax ID</h3>
                        <p className="text-foreground mt-1">{selectedVendor.taxId}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-foreground/70">Payment Terms</h3>
                        <p className="text-foreground mt-1">{selectedVendor.paymentTerms}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium text-foreground/70">Primary Contact</h3>
                        <p className="text-foreground mt-1">{selectedVendor.primaryContact.name}</p>
                        <p className="text-sm text-foreground/70">{selectedVendor.primaryContact.email}</p>
                        <p className="text-sm text-foreground/70">{selectedVendor.primaryContact.phone}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-foreground/70">Address</h3>
                        <p className="text-foreground mt-1">
                          {selectedVendor.physicalAddress.street}
                          <br />
                          {selectedVendor.physicalAddress.city}, {selectedVendor.physicalAddress.state}{" "}
                          {selectedVendor.physicalAddress.zip}
                          <br />
                          {selectedVendor.physicalAddress.country}
                        </p>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="documents">
                  <div className="space-y-4">
                    {getVendorDocuments(selectedVendor.id).map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-4 border border-border-2 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-foreground">{doc.name}</p>
                          <p className="text-sm text-foreground/70">Type: {doc.type}</p>
                          {doc.expiryDate && (
                            <p className="text-sm text-foreground/70">
                              Expires: {new Date(doc.expiryDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <Button variant="outline" size="sm">
                          Download
                        </Button>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="contracts">
                  <div className="space-y-4">
                    {getVendorContracts(selectedVendor.id).map((contract) => (
                      <div key={contract.id} className="p-4 border border-border-2 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-foreground">{contract.name}</h3>
                          <span
                            className={`px-2 py-1 rounded text-xs ${
                              contract.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {contract.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-foreground/70">Value:</span>
                            <span className="ml-2 text-foreground">
                              {contract.currency} {contract.value.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-foreground/70">Term:</span>
                            <span className="ml-2 text-foreground">
                              {new Date(contract.startDate).toLocaleDateString()} -{" "}
                              {new Date(contract.endDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        {contract.sla && <p className="text-sm text-foreground/70 mt-2">SLA: {contract.sla}</p>}
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="performance">
                  {selectedVendor.performance ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-4 gap-4">
                        <div className="p-4 border border-border-2 rounded-lg">
                          <p className="text-sm text-foreground/70">Overall Score</p>
                          <p className="text-2xl font-bold text-foreground mt-1">
                            {selectedVendor.performance.overallScore.toFixed(1)}
                          </p>
                        </div>
                        <div className="p-4 border border-border-2 rounded-lg">
                          <p className="text-sm text-foreground/70">Quality</p>
                          <p className="text-2xl font-bold text-foreground mt-1">
                            {selectedVendor.performance.qualityScore.toFixed(1)}
                          </p>
                        </div>
                        <div className="p-4 border border-border-2 rounded-lg">
                          <p className="text-sm text-foreground/70">Delivery</p>
                          <p className="text-2xl font-bold text-foreground mt-1">
                            {selectedVendor.performance.deliveryScore.toFixed(1)}
                          </p>
                        </div>
                        <div className="p-4 border border-border-2 rounded-lg">
                          <p className="text-sm text-foreground/70">Service</p>
                          <p className="text-2xl font-bold text-foreground mt-1">
                            {selectedVendor.performance.serviceScore.toFixed(1)}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 border border-border-2 rounded-lg">
                          <p className="text-sm text-foreground/70">On-Time Delivery</p>
                          <p className="text-xl font-semibold text-foreground mt-1">
                            {selectedVendor.performance.onTimeDeliveryRate}%
                          </p>
                        </div>
                        <div className="p-4 border border-border-2 rounded-lg">
                          <p className="text-sm text-foreground/70">Defect Rate</p>
                          <p className="text-xl font-semibold text-foreground mt-1">
                            {selectedVendor.performance.defectRate}%
                          </p>
                        </div>
                        <div className="p-4 border border-border-2 rounded-lg">
                          <p className="text-sm text-foreground/70">Response Time</p>
                          <p className="text-xl font-semibold text-foreground mt-1">
                            {selectedVendor.performance.responseTime}h
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-foreground/60">No performance data available</p>
                  )}
                </TabsContent>

                <TabsContent value="activity">
                  <div className="space-y-4">
                    {getVendorActivities(selectedVendor.id).map((activity) => (
                      <div key={activity.id} className="p-4 border border-border-2 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-foreground">{activity.subject}</h3>
                          <span className="text-sm text-foreground/60">
                            {new Date(activity.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/70">{activity.description}</p>
                        <p className="text-xs text-foreground/60 mt-2">
                          Type: {activity.type} • By: {activity.createdBy}
                        </p>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        )}
      </div>
    </div>)
}
