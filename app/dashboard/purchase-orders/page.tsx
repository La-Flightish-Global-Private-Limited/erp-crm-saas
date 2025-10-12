"use client"

import type React from "react"


/**
 * Purchase Order Management Page
 *
 * Purpose: Complete purchase order lifecycle management interface
 *
 * Features:
 * - PO listing with status filters and search
 * - Create new POs with line items
 * - Approve and send POs to vendors
 * - Record receipts and track fulfillment
 * - View PO details and history
 * - Real-time statistics dashboard
 *
 * Backend Integration:
 * - Fetches POs from purchase-orders library
 * - Integrates with vendor management
 * - Tracks approval workflow
 * - Manages receipt recording
 */

import { useState, useMemo, useEffect } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { DataTable } from "@/components/ui/data-table"
import { showToast } from "@/lib/toast"
import { purchaseOrdersApi, vendorsApi } from "@/lib/api"
import type { PurchaseOrder, POLineItem } from "@/lib/purchase-orders"
import type { Vendor } from "@/lib/vendors"
import { Plus, Search, Filter, FileText, CheckCircle, XCircle, Package } from "lucide-react"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function PurchaseOrdersPage() {
  const tenantId = "tenant-1" // Would come from auth context
  const [pos, setPOs] = useState<PurchaseOrder[]>([])
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  // Filter POs
  const filteredPOs = useMemo(() => {
    return pos.filter((po) => {
      const matchesSearch =
        po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        po.vendorName.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === "all" || po.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [pos, searchTerm, statusFilter])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [posData, vendorsData] = await Promise.all([
        purchaseOrdersApi.getAll(),
        vendorsApi.getAll()
      ])
      setPOs(posData)
      setVendors(vendorsData)
    } catch (error) {
      showToast("Failed to load data", "error")
    }
  }

  // Get statistics
  const stats = useMemo(() => {
    return {
      totalPOs: pos.length,
      totalValue: pos.reduce((sum, po) => sum + po.total, 0),
      pendingApproval: pos.filter(po => po.status === 'submitted').length,
      activePOs: pos.filter(po => ['approved', 'sent', 'partially-received'].includes(po.status)).length,
      pendingValue: pos.filter(po => ['approved', 'sent'].includes(po.status)).reduce((sum, po) => sum + po.total, 0),
      completedPOs: pos.filter(po => ['received', 'closed'].includes(po.status)).length
    }
  }, [pos])

  // Handle create PO
  const handleCreatePO = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const lineItems: POLineItem[] = [
      {
        id: "1",
        description: formData.get("itemDescription") as string,
        quantity: Number(formData.get("quantity")),
        unitPrice: Number(formData.get("unitPrice")),
        taxRate: Number(formData.get("taxRate")),
        total: Number(formData.get("quantity")) * Number(formData.get("unitPrice")),
        receivedQuantity: 0,
      },
    ]

    const qty = Number(formData.get("quantity"))
    const unitPrice = Number(formData.get("unitPrice"))
    const taxRate = Number(formData.get("taxRate"))
    const shippingCost = Number(formData.get("shippingCost"))
    const subtotal = qty * unitPrice
    const taxAmount = subtotal * (taxRate / 100)
    const total = subtotal + taxAmount + shippingCost

    const vendor = vendors.find((v) => v.id === formData.get("vendorId"))
    if (!vendor) return

    try {
      await purchaseOrdersApi.create({
        tenantId,
        vendorId: vendor.id,
        vendorName: vendor.name,
        orderDate: formData.get("orderDate") as string,
        expectedDeliveryDate: formData.get("expectedDeliveryDate") as string,
        status: "draft",
        lineItems,
        subtotal,
        taxAmount,
        shippingCost,
        total,
        currency: "USD",
        shippingAddress: {
          street: formData.get("street") as string,
          city: formData.get("city") as string,
          state: formData.get("state") as string,
          zip: formData.get("zip") as string,
          country: formData.get("country") as string,
        },
        requestedBy: "current-user",
        notes: formData.get("notes") as string,
        createdBy: "current-user",
        updatedBy: "current-user",
      })
      await loadData()
      setShowCreateModal(false)
      showToast("Purchase order created successfully", "success")
    } catch (error) {
      showToast("Failed to create purchase order", "error")
    }
  }

  // Handle approve PO
  const handleApprovePO = async (id: string) => {
    try {
      await purchaseOrdersApi.approve(id, "current-user")
      await loadData()
      showToast("Purchase order approved", "success")
    } catch (error) {
      showToast("Failed to approve purchase order", "error")
    }
  }

  // Handle send PO
  const handleSendPO = async (id: string) => {
    try {
      await purchaseOrdersApi.send(id)
      await loadData()
      showToast("Purchase order sent to vendor", "success")
    } catch (error) {
      showToast("Failed to send purchase order", "error")
    }
  }

  // Handle cancel PO
  const handleCancelPO = async (id: string) => {
    try {
      await purchaseOrdersApi.cancel(id)
      await loadData()
      showToast("Purchase order cancelled", "success")
    } catch (error) {
      showToast("Failed to cancel purchase order", "error")
    }
  }

  // Table columns
  const columns = [
    { key: "poNumber", label: "PO Number", sortable: true },
    { key: "vendorName", label: "Vendor", sortable: true },
    { key: "orderDate", label: "Order Date", sortable: true },
    { key: "total", label: "Total", sortable: true },
    { key: "status", label: "Status", sortable: true },
  ]

  const tableData = filteredPOs.map((po) => ({
    id: po.id,
    poNumber: po.poNumber,
    vendorName: po.vendorName,
    orderDate: new Date(po.orderDate).toLocaleDateString(),
    total: `$${po.total.toLocaleString()}`,
    status: (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          po.status === "approved"
            ? "bg-green-100 text-green-800"
            : po.status === "sent"
              ? "bg-blue-100 text-blue-800"
              : po.status === "received"
                ? "bg-purple-100 text-purple-800"
                : po.status === "cancelled"
                  ? "bg-red-100 text-red-800"
                  : "bg-gray-100 text-gray-800"
        }`}
      >
        {po.status}
      </span>
    ),
    _actions: (
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setSelectedPO(po)
            setShowDetailsModal(true)
          }}
        >
          View
        </Button>
        {po.status === "submitted" && (
          <Button size="sm" onClick={() => handleApprovePO(po.id)}>
            Approve
          </Button>
        )}
        {po.status === "approved" && (
          <Button size="sm" onClick={() => handleSendPO(po.id)}>
            Send
          </Button>
        )}
        {po.status !== "cancelled" && po.status !== "received" && (
          <Button size="sm" variant="outline" onClick={() => handleCancelPO(po.id)}>
            Cancel
          </Button>
        )}
      </div>
    ),
  }))

  return (
    <div><div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Purchase Orders</h1>
            <p className="text-foreground/70 mt-1">Manage purchase orders and vendor procurement</p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Create PO
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground/70">Total POs</p>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">{stats.totalPOs}</p>
            <p className="text-xs text-foreground/60 mt-2">Total Value: ${stats.totalValue.toLocaleString()}</p>
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground/70">Pending Approval</p>
              <CheckCircle className="w-5 h-5 text-yellow-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">{stats.pendingApproval}</p>
            <p className="text-xs text-foreground/60 mt-2">Requires action</p>
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground/70">Active POs</p>
              <Package className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">{stats.activePOs}</p>
            <p className="text-xs text-foreground/60 mt-2">Value: ${stats.pendingValue.toLocaleString()}</p>
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground/70">Completed</p>
              <XCircle className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">{stats.completedPOs}</p>
            <p className="text-xs text-foreground/60 mt-2">Received & closed</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/50" />
            <Input
              placeholder="Search by PO number or vendor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-foreground/70" />
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48">
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
              <option value="sent">Sent</option>
              <option value="partially-received">Partially Received</option>
              <option value="received">Received</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>
        </div>

        {/* PO Table */}
        <DataTable columns={columns} data={tableData} />

        {/* Create PO Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-border-2">
                <h2 className="text-xl font-semibold text-foreground">Create Purchase Order</h2>
              </div>
              <form onSubmit={handleCreatePO} className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="vendorId">Vendor *</Label>
                    <Select id="vendorId" name="vendorId" required>
                      <option value="">Select vendor</option>
                      {vendors.map((vendor) => (
                        <option key={vendor.id} value={vendor.id}>
                          {vendor.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="orderDate">Order Date *</Label>
                    <Input id="orderDate" name="orderDate" type="date" required />
                  </div>
                  <div>
                    <Label htmlFor="expectedDeliveryDate">Expected Delivery *</Label>
                    <Input id="expectedDeliveryDate" name="expectedDeliveryDate" type="date" required />
                  </div>
                </div>

                <div className="border-t border-border-2 pt-4">
                  <h3 className="font-semibold text-foreground mb-4">Line Items</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label htmlFor="itemDescription">Description *</Label>
                      <Input id="itemDescription" name="itemDescription" required />
                    </div>
                    <div>
                      <Label htmlFor="quantity">Quantity *</Label>
                      <Input id="quantity" name="quantity" type="number" min="1" required />
                    </div>
                    <div>
                      <Label htmlFor="unitPrice">Unit Price *</Label>
                      <Input id="unitPrice" name="unitPrice" type="number" step="0.01" min="0" required />
                    </div>
                    <div>
                      <Label htmlFor="taxRate">Tax Rate (%)</Label>
                      <Input id="taxRate" name="taxRate" type="number" step="0.01" min="0" defaultValue="0" />
                    </div>
                    <div>
                      <Label htmlFor="shippingCost">Shipping Cost</Label>
                      <Input id="shippingCost" name="shippingCost" type="number" step="0.01" min="0" defaultValue="0" />
                    </div>
                  </div>
                </div>

                <div className="border-t border-border-2 pt-4">
                  <h3 className="font-semibold text-foreground mb-4">Shipping Address</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label htmlFor="street">Street *</Label>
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
                      <Label htmlFor="zip">ZIP *</Label>
                      <Input id="zip" name="zip" required />
                    </div>
                    <div>
                      <Label htmlFor="country">Country *</Label>
                      <Input id="country" name="country" defaultValue="USA" required />
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <textarea
                    id="notes"
                    name="notes"
                    className="w-full px-3 py-2 border border-2-input rounded-md bg-background text-foreground"
                    rows={3}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border-2">
                  <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Create PO</Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Details Modal */}
        {showDetailsModal && selectedPO && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-border-2 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">{selectedPO.poNumber}</h2>
                  <p className="text-sm text-foreground/70">{selectedPO.vendorName}</p>
                </div>
                <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
                  Close
                </Button>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-foreground/70 mb-2">Order Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-foreground/60">Status:</span>
                        <span className="font-medium text-foreground">{selectedPO.status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-foreground/60">Order Date:</span>
                        <span className="font-medium text-foreground">
                          {new Date(selectedPO.orderDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-foreground/60">Expected Delivery:</span>
                        <span className="font-medium text-foreground">
                          {new Date(selectedPO.expectedDeliveryDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground/70 mb-2">Financial Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-foreground/60">Subtotal:</span>
                        <span className="font-medium text-foreground">${selectedPO.subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-foreground/60">Tax:</span>
                        <span className="font-medium text-foreground">${selectedPO.taxAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-foreground/60">Shipping:</span>
                        <span className="font-medium text-foreground">${selectedPO.shippingCost.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-border-2">
                        <span className="font-semibold text-foreground">Total:</span>
                        <span className="font-bold text-foreground">${selectedPO.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-foreground/70 mb-3">Line Items</h3>
                  <div className="border border-border-2 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-muted">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-foreground">Description</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-foreground">Qty</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-foreground">Unit Price</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-foreground">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedPO.lineItems.map((item) => (
                          <tr key={item.id} className="border-t border-border-2">
                            <td className="px-4 py-2 text-sm text-foreground">{item.description}</td>
                            <td className="px-4 py-2 text-sm text-right text-foreground">{item.quantity}</td>
                            <td className="px-4 py-2 text-sm text-right text-foreground">
                              ${item.unitPrice.toLocaleString()}
                            </td>
                            <td className="px-4 py-2 text-sm text-right font-medium text-foreground">
                              ${item.total.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>)
}
