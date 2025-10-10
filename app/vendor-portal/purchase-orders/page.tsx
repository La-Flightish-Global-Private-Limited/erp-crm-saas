"use client"

/**
 * VENDOR PORTAL - PURCHASE ORDERS PAGE
 *
 * Purpose: Allows vendors to view their purchase orders from the buyer
 *
 * Features:
 * - View all POs assigned to the vendor
 * - Filter by status (pending, confirmed, shipped, received)
 * - View PO details including line items
 * - Update shipment status
 * - Download PO documents
 *
 * Backend Integration:
 * - GET /api/vendor-portal/purchase-orders - Fetch vendor's POs
 * - PUT /api/vendor-portal/purchase-orders/:id/ship - Update shipment status
 * - GET /api/vendor-portal/purchase-orders/:id/download - Download PO PDF
 */

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DataTable } from "@/components/ui/data-table"
import { showToast } from "@/lib/toast"
import { getVendorPurchaseOrders, type VendorPurchaseOrder } from "@/lib/vendor-portal"
import { Package, Truck, CheckCircle, Clock, FileText } from "lucide-react"

export default function VendorPurchaseOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<VendorPurchaseOrder[]>([])
  const [selectedOrder, setSelectedOrder] = useState<VendorPurchaseOrder | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [showShipModal, setShowShipModal] = useState(false)
  const [shipmentData, setShipmentData] = useState({
    trackingNumber: "",
    carrier: "",
    estimatedDelivery: "",
    notes: "",
  })

  useEffect(() => {
    const vendorId = localStorage.getItem("vendorId")
    if (!vendorId) {
      router.push("/vendor-portal/login")
      return
    }

    // Fetch vendor's purchase orders
    const vendorOrders = getVendorPurchaseOrders(vendorId)
    setOrders(vendorOrders)
  }, [router])

  const filteredOrders = orders.filter((order) => {
    if (filterStatus === "all") return true
    return order.status === filterStatus
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />
      case "confirmed":
        return <Package className="w-4 h-4" />
      case "shipped":
        return <Truck className="w-4 h-4" />
      case "received":
        return <CheckCircle className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "confirmed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      case "shipped":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400"
      case "received":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  const handleShipOrder = async () => {
    if (!selectedOrder) return

    // Validate form
    if (!shipmentData.trackingNumber || !shipmentData.carrier) {
      showToast("Please fill in tracking number and carrier", "error")
      return
    }

    try {
      const response = await fetch(`/api/vendor-portal/purchase-orders/${selectedOrder.id}/ship`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shipmentData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to update shipment status")
      }

      showToast("Shipment status updated successfully", "success")

      // Update local state
      const updatedOrders = orders.map((order) =>
        order.id === selectedOrder.id ? { ...order, status: "shipped" as const } : order,
      )
      setOrders(updatedOrders)

      // Reset form and close modal
      setShowShipModal(false)
      setSelectedOrder(null)
      setShipmentData({
        trackingNumber: "",
        carrier: "",
        estimatedDelivery: "",
        notes: "",
      })
    } catch (error) {
      console.error("Error updating shipment:", error)
      showToast(error instanceof Error ? error.message : "Failed to update shipment status", "error")
    }
  }

  const columns = [
    {
      key: "poNumber",
      label: "PO Number",
      render: (order: VendorPurchaseOrder) => <span className="font-medium text-foreground">{order.poNumber}</span>,
    },
    {
      key: "orderDate",
      label: "Order Date",
      render: (order: VendorPurchaseOrder) => (
        <span className="text-foreground/70">{new Date(order.orderDate).toLocaleDateString()}</span>
      ),
    },
    {
      key: "deliveryDate",
      label: "Expected Delivery",
      render: (order: VendorPurchaseOrder) => (
        <span className="text-foreground/70">{new Date(order.deliveryDate).toLocaleDateString()}</span>
      ),
    },
    {
      key: "totalAmount",
      label: "Total Amount",
      render: (order: VendorPurchaseOrder) => (
        <span className="font-semibold text-foreground">${order.totalAmount.toLocaleString()}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (order: VendorPurchaseOrder) => (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
            order.status,
          )}`}
        >
          {getStatusIcon(order.status)}
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (order: VendorPurchaseOrder) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
            View Details
          </Button>
          {order.status === "confirmed" && (
            <Button
              size="sm"
              onClick={() => {
                setSelectedOrder(order)
                setShowShipModal(true)
              }}
            >
              Mark as Shipped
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
            <h1 className="text-3xl font-bold text-foreground">Purchase Orders</h1>
            <p className="text-foreground/70 mt-1">View and manage your purchase orders</p>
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
                  {orders.filter((o) => o.status === "pending").length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Confirmed</p>
                <p className="text-2xl font-bold text-foreground">
                  {orders.filter((o) => o.status === "confirmed").length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Truck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-foreground/70">Shipped</p>
                <p className="text-2xl font-bold text-foreground">
                  {orders.filter((o) => o.status === "shipped").length}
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
                <p className="text-sm text-foreground/70">Received</p>
                <p className="text-2xl font-bold text-foreground">
                  {orders.filter((o) => o.status === "received").length}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex gap-2">
            <Button
              variant={filterStatus === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("all")}
            >
              All Orders
            </Button>
            <Button
              variant={filterStatus === "pending" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("pending")}
            >
              Pending
            </Button>
            <Button
              variant={filterStatus === "confirmed" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("confirmed")}
            >
              Confirmed
            </Button>
            <Button
              variant={filterStatus === "shipped" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("shipped")}
            >
              Shipped
            </Button>
            <Button
              variant={filterStatus === "received" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("received")}
            >
              Received
            </Button>
          </div>
        </Card>

        {/* Orders Table */}
        <Card className="p-6">
          <DataTable columns={columns} data={filteredOrders} />
        </Card>

        {/* Shipment Modal for tracking information */}
        {showShipModal && selectedOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md p-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">Update Shipment Status</h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="trackingNumber">
                    Tracking Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="trackingNumber"
                    value={shipmentData.trackingNumber}
                    onChange={(e) => setShipmentData({ ...shipmentData, trackingNumber: e.target.value })}
                    placeholder="Enter tracking number"
                  />
                </div>

                <div>
                  <Label htmlFor="carrier">
                    Carrier <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="carrier"
                    value={shipmentData.carrier}
                    onChange={(e) => setShipmentData({ ...shipmentData, carrier: e.target.value })}
                    placeholder="e.g., FedEx, UPS, USPS"
                  />
                </div>

                <div>
                  <Label htmlFor="estimatedDelivery">Estimated Delivery Date</Label>
                  <Input
                    id="estimatedDelivery"
                    type="date"
                    value={shipmentData.estimatedDelivery}
                    onChange={(e) => setShipmentData({ ...shipmentData, estimatedDelivery: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Input
                    id="notes"
                    value={shipmentData.notes}
                    onChange={(e) => setShipmentData({ ...shipmentData, notes: e.target.value })}
                    placeholder="Additional shipping notes"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button className="flex-1" onClick={handleShipOrder}>
                    Update Status
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowShipModal(false)
                      setSelectedOrder(null)
                      setShipmentData({
                        trackingNumber: "",
                        carrier: "",
                        estimatedDelivery: "",
                        notes: "",
                      })
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Order Details Modal */}
        {selectedOrder && !showShipModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">PO Details - {selectedOrder.poNumber}</h2>
                <Button variant="outline" onClick={() => setSelectedOrder(null)}>
                  Close
                </Button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-foreground/70">Order Date</p>
                    <p className="font-medium text-foreground">
                      {new Date(selectedOrder.orderDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-foreground/70">Expected Delivery</p>
                    <p className="font-medium text-foreground">
                      {new Date(selectedOrder.deliveryDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-foreground/70">Status</p>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        selectedOrder.status,
                      )}`}
                    >
                      {getStatusIcon(selectedOrder.status)}
                      {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-foreground/70">Total Amount</p>
                    <p className="text-xl font-bold text-foreground">${selectedOrder.totalAmount.toLocaleString()}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-foreground mb-3">Line Items</h3>
                  <div className="border border-border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-muted">
                        <tr>
                          <th className="text-left p-3 text-sm font-medium text-foreground">Item</th>
                          <th className="text-right p-3 text-sm font-medium text-foreground">Quantity</th>
                          <th className="text-right p-3 text-sm font-medium text-foreground">Unit Price</th>
                          <th className="text-right p-3 text-sm font-medium text-foreground">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.items.map((item, index) => (
                          <tr key={index} className="border-t border-border">
                            <td className="p-3 text-foreground">{item.description}</td>
                            <td className="p-3 text-right text-foreground">{item.quantity}</td>
                            <td className="p-3 text-right text-foreground">${item.unitPrice.toFixed(2)}</td>
                            <td className="p-3 text-right font-medium text-foreground">
                              ${(item.quantity * item.unitPrice).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {selectedOrder.notes && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Notes</h3>
                    <p className="text-foreground/70 bg-muted p-3 rounded-lg">{selectedOrder.notes}</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
