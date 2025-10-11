"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"
import { showToast } from "@/lib/toast"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


interface TransferItem {
  productId: string
  productName: string
  sku: string
  quantity: number
  unitCost: number
}

interface Transfer {
  id: string
  transferNumber: string
  fromLocationId: string
  fromLocationName: string
  toLocationId: string
  toLocationName: string
  items: TransferItem[]
  status: "pending" | "in_transit" | "completed" | "cancelled"
  requestedBy: string
  requestedDate: string
  shippedDate?: string
  receivedDate?: string
  notes?: string
  totalValue: number
}

interface Location {
  id: string
  name: string
  code: string
}

export default function InventoryTransfersPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingTransfer, setEditingTransfer] = useState<Transfer | null>(null)
  const [formData, setFormData] = useState({
    fromLocationId: "",
    toLocationId: "",
    notes: "",
    items: [] as TransferItem[]
  })
  const [newItem, setNewItem] = useState({
    productName: "",
    sku: "",
    quantity: 1,
    unitCost: 0
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadTransfers()
    loadLocations()
  }, [router])

  const loadTransfers = () => {
    const stored = localStorage.getItem("inventory_transfers")
    if (stored) {
      try {
        setTransfers(JSON.parse(stored))
      } catch {
        setTransfers(getDefaultTransfers())
      }
    } else {
      setTransfers(getDefaultTransfers())
    }
  }

  const loadLocations = () => {
    const stored = localStorage.getItem("inventory_locations")
    if (stored) {
      try {
        const locationData = JSON.parse(stored)
        setLocations(locationData.map((loc: any) => ({
          id: loc.id,
          name: loc.name,
          code: loc.code
        })))
      } catch {
        setLocations(getDefaultLocations())
      }
    } else {
      setLocations(getDefaultLocations())
    }
  }

  const getDefaultLocations = (): Location[] => [
    { id: "loc1", name: "Main Warehouse", code: "WH001" },
    { id: "loc2", name: "West Coast Distribution", code: "DC001" }
  ]

  const getDefaultTransfers = (): Transfer[] => [
    {
      id: "tr1",
      transferNumber: "TR-2024-001",
      fromLocationId: "loc1",
      fromLocationName: "Main Warehouse",
      toLocationId: "loc2",
      toLocationName: "West Coast Distribution",
      items: [
        {
          productId: "prod1",
          productName: "Laptop Computer",
          sku: "LAP-001",
          quantity: 10,
          unitCost: 800
        }
      ],
      status: "completed",
      requestedBy: "John Smith",
      requestedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      shippedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      receivedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      totalValue: 8000
    },
    {
      id: "tr2",
      transferNumber: "TR-2024-002",
      fromLocationId: "loc2",
      fromLocationName: "West Coast Distribution",
      toLocationId: "loc1",
      toLocationName: "Main Warehouse",
      items: [
        {
          productId: "prod2",
          productName: "Office Chair",
          sku: "CHR-001",
          quantity: 25,
          unitCost: 150
        }
      ],
      status: "in_transit",
      requestedBy: "Sarah Johnson",
      requestedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      shippedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      totalValue: 3750
    }
  ]

  const saveTransfers = (newTransfers: Transfer[]) => {
    localStorage.setItem("inventory_transfers", JSON.stringify(newTransfers))
    setTransfers(newTransfers)
  }

  const handleAdd = () => {
    setEditingTransfer(null)
    setFormData({
      fromLocationId: "",
      toLocationId: "",
      notes: "",
      items: []
    })
    setModalVisible(true)
  }

  const handleEdit = (transfer: Transfer) => {
    setEditingTransfer(transfer)
    setFormData({
      fromLocationId: transfer.fromLocationId,
      toLocationId: transfer.toLocationId,
      notes: transfer.notes || "",
      items: [...transfer.items]
    })
    setModalVisible(true)
  }

  const handleDelete = (transferId: string) => {
    if (!confirm("Are you sure you want to delete this transfer?")) return
    const updated = transfers.filter(t => t.id !== transferId)
    saveTransfers(updated)
    showToast("Transfer deleted successfully", "success")
  }

  const handleStatusUpdate = (transferId: string, newStatus: Transfer["status"]) => {
    const updated = transfers.map(t => {
      if (t.id === transferId) {
        const updatedTransfer = { ...t, status: newStatus }
        if (newStatus === "in_transit" && !t.shippedDate) {
          updatedTransfer.shippedDate = new Date().toISOString()
        }
        if (newStatus === "completed" && !t.receivedDate) {
          updatedTransfer.receivedDate = new Date().toISOString()
        }
        return updatedTransfer
      }
      return t
    })
    saveTransfers(updated)
    showToast(`Transfer status updated to ${newStatus}`, "success")
  }

  const addItem = () => {
    if (!newItem.productName || !newItem.sku) return
    
    const item: TransferItem = {
      productId: `prod_${Date.now()}`,
      productName: newItem.productName,
      sku: newItem.sku,
      quantity: newItem.quantity,
      unitCost: newItem.unitCost
    }
    
    setFormData({
      ...formData,
      items: [...formData.items, item]
    })
    
    setNewItem({
      productName: "",
      sku: "",
      quantity: 1,
      unitCost: 0
    })
  }

  const removeItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.fromLocationId || !formData.toLocationId) {
      showToast("Please select both from and to locations", "error")
      return
    }

    if (formData.items.length === 0) {
      showToast("Please add at least one item", "error")
      return
    }

    const fromLocation = locations.find(l => l.id === formData.fromLocationId)
    const toLocation = locations.find(l => l.id === formData.toLocationId)
    
    const totalValue = formData.items.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0)

    const transferData: Transfer = {
      id: editingTransfer?.id || `tr_${Date.now()}`,
      transferNumber: editingTransfer?.transferNumber || `TR-${new Date().getFullYear()}-${String(transfers.length + 1).padStart(3, '0')}`,
      fromLocationId: formData.fromLocationId,
      fromLocationName: fromLocation?.name || "",
      toLocationId: formData.toLocationId,
      toLocationName: toLocation?.name || "",
      items: formData.items,
      status: editingTransfer?.status || "pending",
      requestedBy: currentUser?.name || "Unknown",
      requestedDate: editingTransfer?.requestedDate || new Date().toISOString(),
      shippedDate: editingTransfer?.shippedDate,
      receivedDate: editingTransfer?.receivedDate,
      notes: formData.notes,
      totalValue
    }

    if (editingTransfer) {
      const updated = transfers.map(t => t.id === editingTransfer.id ? transferData : t)
      saveTransfers(updated)
      showToast("Transfer updated successfully", "success")
    } else {
      saveTransfers([...transfers, transferData])
      showToast("Transfer created successfully", "success")
    }

    setModalVisible(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800"
      case "in_transit": return "bg-blue-100 text-blue-800"
      case "completed": return "bg-green-100 text-green-800"
      case "cancelled": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  if (!currentUser) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Inventory Transfers</h1>
          <p className="text-muted-foreground mt-1">Manage stock transfers between locations</p>
        </div>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
        >
          New Transfer
        </button>
      </div>

      <div className="grid gap-6">
        {transfers.map(transfer => (
          <div key={transfer.id} className="bg-card border border-border-2 rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{transfer.transferNumber}</h3>
                <p className="text-sm text-muted-foreground">
                  {transfer.fromLocationName} → {transfer.toLocationName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(transfer.status)}`}>
                  {transfer.status.toUpperCase().replace("_", " ")}
                </span>
                <div className="flex gap-1">
                  {transfer.status === "pending" && (
                    <button
                      onClick={() => handleStatusUpdate(transfer.id, "in_transit")}
                      className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
                    >
                      Ship
                    </button>
                  )}
                  {transfer.status === "in_transit" && (
                    <button
                      onClick={() => handleStatusUpdate(transfer.id, "completed")}
                      className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded hover:bg-green-200"
                    >
                      Receive
                    </button>
                  )}
                  {(transfer.status === "pending" || transfer.status === "in_transit") && (
                    <button
                      onClick={() => handleStatusUpdate(transfer.id, "cancelled")}
                      className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Requested By</p>
                <p className="text-sm font-medium text-foreground">{transfer.requestedBy}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Requested Date</p>
                <p className="text-sm text-foreground">{new Date(transfer.requestedDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-sm font-medium text-foreground">${transfer.totalValue.toLocaleString()}</p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-foreground mb-2">Items ({transfer.items.length})</p>
              <div className="space-y-2">
                {transfer.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-foreground">Qty: {item.quantity}</p>
                      <p className="text-xs text-muted-foreground">${item.unitCost} each</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {transfer.notes && (
              <div className="mb-4">
                <p className="text-sm font-medium text-foreground mb-1">Notes</p>
                <p className="text-sm text-muted-foreground">{transfer.notes}</p>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(transfer)}
                className="px-3 py-2 text-sm border border-border-2 rounded hover:bg-muted text-foreground"
                disabled={transfer.status === "completed" || transfer.status === "cancelled"}
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(transfer.id)}
                className="px-3 py-2 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {editingTransfer ? "Edit Transfer" : "New Transfer"}
              </h3>
              <button onClick={() => setModalVisible(false)} className="text-muted-foreground hover:text-foreground">
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">From Location</label>
                  <select
                    value={formData.fromLocationId}
                    onChange={(e) => setFormData({ ...formData, fromLocationId: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  >
                    <option value="">Select location</option>
                    {locations.map(location => (
                      <option key={location.id} value={location.id}>
                        {location.name} ({location.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">To Location</label>
                  <select
                    value={formData.toLocationId}
                    onChange={(e) => setFormData({ ...formData, toLocationId: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  >
                    <option value="">Select location</option>
                    {locations.filter(l => l.id !== formData.fromLocationId).map(location => (
                      <option key={location.id} value={location.id}>
                        {location.name} ({location.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Items</label>
                <div className="border border-border-2 rounded-lg p-4 space-y-4">
                  <div className="grid grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Product Name"
                      value={newItem.productName}
                      onChange={(e) => setNewItem({ ...newItem, productName: e.target.value })}
                      className="px-3 py-2 border border-2-input rounded bg-background text-foreground"
                    />
                    <input
                      type="text"
                      placeholder="SKU"
                      value={newItem.sku}
                      onChange={(e) => setNewItem({ ...newItem, sku: e.target.value })}
                      className="px-3 py-2 border border-2-input rounded bg-background text-foreground"
                    />
                    <input
                      type="number"
                      placeholder="Quantity"
                      value={newItem.quantity}
                      onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                      className="px-3 py-2 border border-2-input rounded bg-background text-foreground"
                      min="1"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Unit Cost"
                        value={newItem.unitCost}
                        onChange={(e) => setNewItem({ ...newItem, unitCost: Number(e.target.value) })}
                        className="flex-1 px-3 py-2 border border-2-input rounded bg-background text-foreground"
                        min="0"
                        step="0.01"
                      />
                      <button
                        type="button"
                        onClick={addItem}
                        className="px-3 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-all duration-200"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {formData.items.length > 0 && (
                    <div className="space-y-2">
                      {formData.items.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                          <div>
                            <p className="text-sm font-medium text-foreground">{item.productName}</p>
                            <p className="text-xs text-muted-foreground">SKU: {item.sku} | Qty: {item.quantity} | ${item.unitCost} each</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="px-4 py-2 border border-border-2 rounded-lg hover:bg-muted text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingTransfer ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}