"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"


import { getCurrentUser } from "@/lib/auth"
import { getContacts } from "@/lib/crm"
import { getProducts } from "@/lib/inventory"
import {
  getOrders,
  createOrder,
  updateOrder,
  deleteOrder,
  getOrderStats,
  calculateOrderTotals,
  initializeOrderData,
  type Order,
  type OrderItem,
} from "@/lib/orders"
import { getCurrencyConfig, formatCurrency as formatCurrencyUtil } from "@/lib/currency"
import { DataTable } from "@/components/ui/data-table"
import { showToast } from "@/lib/toast"
import { sanitizeInput } from "@/lib/sanitize"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function OrdersPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [contacts, setContacts] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [searchText, setSearchText] = useState("")
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null)
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [formData, setFormData] = useState<any>({})
  const [selectedOrders, setSelectedOrders] = useState<string[]>([])

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/auth/login")
      return
    }
    setUser(currentUser)
    initializeOrderData(currentUser.tenantId)
    loadData(currentUser.tenantId)
  }, [router])

  const loadData = async (tenantId: string) => {
    try {
      const ordersData = await getOrders(tenantId)
      setOrders(ordersData)
      setContacts(getContacts(tenantId))
      setProducts(getProducts(tenantId))
    } catch (error) {
      console.error('Failed to load orders:', error)
      if (error instanceof Error && (error.message.includes('Failed to fetch') || error.message.includes('Network error'))) {
        showToast('Backend not available - using demo data', 'warning')
      }
    }
  }

  const handleAddOrder = () => {
    setEditingOrder(null)
    setOrderItems([])
    setFormData({
      status: "draft",
      paymentStatus: "unpaid",
      tax: 8,
      shipping: 0,
      discount: 0,
      currency: "USD", // Added default currency
    })
    setIsOrderModalOpen(true)
  }

  const handleEditOrder = (order: Order) => {
    setEditingOrder(order)
    setOrderItems(order.items)
    setFormData({
      customerId: order.customerId,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      tax: (order.tax / order.subtotal) * 100,
      shipping: order.shipping,
      discount: order.discount,
      notes: order.notes,
      shippingAddress: order.shippingAddress,
      billingAddress: order.billingAddress,
      currency: order.currency || "USD", // Added currency to edit form
    })
    setIsOrderModalOpen(true)
  }

  const handleViewOrder = (order: Order) => {
    setViewingOrder(order)
    setIsViewModalOpen(true)
  }

  const handleDeleteOrder = async (id: string) => {
    try {
      await deleteOrder(id)
      loadData(user.tenantId)
      showToast("Order deleted successfully", "success")
    } catch (error) {
      console.error('Failed to delete order:', error)
      showToast("Failed to delete order", "error")
    }
  }

  const handleBulkDelete = async () => {
    if (selectedOrders.length === 0) return
    if (confirm(`Delete ${selectedOrders.length} selected orders?`)) {
      try {
        await Promise.all(selectedOrders.map(id => deleteOrder(id)))
        setSelectedOrders([])
        loadData(user.tenantId)
        showToast(`${selectedOrders.length} orders deleted`, "success")
      } catch (error) {
        console.error('Failed to delete orders:', error)
        showToast("Failed to delete some orders", "error")
      }
    }
  }

  const handleExport = (ordersToExport: Order[]) => {
    const csv = [
      ["Order #", "Customer", "Items", "Total", "Status", "Payment", "Date"].join(","),
      ...ordersToExport.map((order) =>
        [
          order.orderNumber,
          order.customerName,
          order.items.length,
          order.total.toFixed(2),
          order.status,
          order.paymentStatus,
          new Date(order.createdAt).toLocaleDateString(),
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `orders-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    showToast("Orders exported successfully", "success")
  }

  const handleAddItem = () => {
    const productId = formData.productId
    const quantity = formData.quantity || 1

    if (!productId) {
      showToast("Please select a product", "error")
      return
    }

    const product = products.find((p) => p.id === productId)
    if (!product) return

    const existingItem = orderItems.find((item) => item.productId === productId)
    if (existingItem) {
      showToast("Product already added to order", "error")
      return
    }

    const total = product.unitPrice * quantity
    const newItem: OrderItem = {
      id: Date.now().toString(),
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity,
      unitPrice: product.unitPrice,
      discount: 0,
      total,
    }

    setOrderItems([...orderItems, newItem])
    setFormData({ ...formData, productId: undefined, quantity: 1 })
  }

  const handleRemoveItem = (itemId: string) => {
    setOrderItems(orderItems.filter((item) => item.id !== itemId))
  }

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (orderItems.length === 0) {
      showToast("Please add at least one item to the order", "error")
      return
    }

    const customer = contacts.find((c) => c.id === formData.customerId)
    if (!customer) {
      showToast("Please select a customer", "error")
      return
    }

    const totals = calculateOrderTotals(orderItems, formData.tax || 0, formData.shipping || 0, formData.discount || 0)

    const orderData = {
      tenantId: user.tenantId,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      status: formData.status,
      items: orderItems,
      subtotal: totals.subtotal,
      tax: totals.tax,
      shipping: formData.shipping || 0,
      discount: formData.discount || 0,
      total: totals.total,
      currency: formData.currency || "USD",
      notes: formData.notes,
      shippingAddress: formData.shippingAddress,
      billingAddress: formData.billingAddress,
      paymentMethod: formData.paymentMethod,
      paymentStatus: formData.paymentStatus,
      createdBy: user.name,
    }

    try {
      if (editingOrder) {
        await updateOrder(editingOrder.id, orderData)
        showToast("Order updated successfully", "success")
      } else {
        await createOrder(orderData)
        showToast("Order created successfully", "success")
      }
      setIsOrderModalOpen(false)
      loadData(user.tenantId)
    } catch (error) {
      console.error('Failed to save order:', error)
      showToast("Failed to save order", "error")
    }
  }

  const [stats, setStats] = useState<any>({ total: 0, processing: 0, delivered: 0, revenueByCurrency: {} })

  useEffect(() => {
    if (user) {
      getOrderStats(user.tenantId).then(setStats)
    }
  }, [user, orders])

  if (!user) return null
  const currencyConfig = getCurrencyConfig(user.tenantId)
  const currencies = currencyConfig.currencies.filter(c => c.active)
  
  const formatCurrency = (amount: number, currency: string) => {
    return formatCurrencyUtil(amount, currency, currencyConfig)
  }

  const getStatusColor = (status: Order["status"]) => {
    const colors = {
      draft: "bg-muted text-muted-foreground",
      pending: "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200",
      confirmed: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
      processing: "bg-cyan-100 dark:bg-cyan-900 text-cyan-800 dark:text-cyan-200",
      shipped: "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
      delivered: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200",
      cancelled: "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200",
    }
    return colors[status]
  }

  const getPaymentStatusColor = (status: Order["paymentStatus"]) => {
    const colors = {
      unpaid: "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200",
      partial: "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200",
      paid: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200",
      refunded: "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
    }
    return colors[status]
  }

  const currentTotals = calculateOrderTotals(
    orderItems,
    formData.tax || 0,
    formData.shipping || 0,
    formData.discount || 0,
  )

  const columns = [
    {
      key: "orderNumber",
      label: "Order #",
      sortable: true,
    },
    {
      key: "customerName",
      label: "Customer",
      sortable: true,
      render: (order: Order) => sanitizeInput(order.customerName),
    },
    {
      key: "items",
      label: "Items",
      render: (order: Order) => order.items.length,
    },
    {
      key: "total",
      label: "Total",
      sortable: true,
      render: (order: Order) => formatCurrency(order.total || order.totalAmount || 0, order.currency || "USD"),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (order: Order) => (
        <span className={`px-2 py-1 rounded text-xs ${getStatusColor(order.status)}`}>
          {order.status.toUpperCase()}
        </span>
      ),
    },
    {
      key: "paymentStatus",
      label: "Payment",
      sortable: true,
      render: (order: Order) => (
        <span className={`px-2 py-1 rounded text-xs ${getPaymentStatusColor(order.paymentStatus)}`}>
          {order.paymentStatus.toUpperCase()}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      render: (order: Order) => new Date(order.createdAt).toLocaleDateString(),
    },
  ]

  const rowActions = [
    {
      label: "View",
      onClick: (order: Order) => handleViewOrder(order),
    },
    {
      label: "Edit",
      onClick: (order: Order) => handleEditOrder(order),
    },
    {
      label: "Delete",
      onClick: (order: Order) => handleDeleteOrder(order.id),
      className: "text-red-600 dark:text-red-400",
    },
  ]

  return (
    <div><div className="space-y-6">
        {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
          <div className="bg-orange-100 dark:bg-orange-900 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
            <div className="flex items-center">
              <div className="text-orange-800 dark:text-orange-200">
                <strong>Demo Mode:</strong> Backend not connected. Using sample data. 
                <a href="#" onClick={() => window.open('start-backend.bat')} className="underline ml-2">
                  Start Backend Server
                </a>
              </div>
            </div>
          </div>
        )}
        <h1 className="text-2xl font-semibold text-foreground">Order Management</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm font-medium text-foreground/70">Total Orders</div>
            <div className="text-3xl font-bold text-foreground mt-2">{stats.total}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm font-medium text-foreground/70">Processing</div>
            <div className="text-3xl font-bold text-foreground mt-2">{stats.processing}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm font-medium text-foreground/70">Delivered</div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">{stats.delivered}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm font-medium text-foreground/70">Total Revenue</div>
            <div className="space-y-1 mt-2">
              {Object.entries(stats.revenueByCurrency || {}).map(([currency, amount]) => (
                <div key={currency} className="text-xl font-bold text-foreground">
                  {formatCurrency((amount as number) || 0, currency)}
                </div>
              ))}
              {Object.keys(stats.revenueByCurrency || {}).length === 0 && (
                <div className="text-3xl font-bold text-foreground">$0.00</div>
              )}
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <DataTable
          data={orders}
          columns={columns}
          searchKeys={["orderNumber", "customerName", "customerEmail"]}
          filterOptions={[
            {
              key: "status",
              label: "Status",
              options: [
                { label: "Draft", value: "draft" },
                { label: "Pending", value: "pending" },
                { label: "Confirmed", value: "confirmed" },
                { label: "Processing", value: "processing" },
                { label: "Shipped", value: "shipped" },
                { label: "Delivered", value: "delivered" },
                { label: "Cancelled", value: "cancelled" },
              ],
            },
            {
              key: "paymentStatus",
              label: "Payment Status",
              options: [
                { label: "Unpaid", value: "unpaid" },
                { label: "Partial", value: "partial" },
                { label: "Paid", value: "paid" },
                { label: "Refunded", value: "refunded" },
              ],
            },
            {
              key: "currency",
              label: "Currency",
              options: currencies.map((c) => ({ label: `${c.code} (${c.symbol})`, value: c.code })),
            },
          ]}
          onAdd={handleAddOrder}
          addButtonLabel="Create Order"
          rowActions={rowActions}
          onExport={handleExport}
          onBulkDelete={handleBulkDelete}
          selectedRows={selectedOrders}
          onSelectionChange={setSelectedOrders}
        />
      </div>

      {/* Order Modal */}
      {isOrderModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">{editingOrder ? "Edit Order" : "Create Order"}</h2>
            </div>
            <form onSubmit={handleOrderSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Customer *</label>
                  <select
                    required
                    value={formData.customerId || ""}
                    onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select customer</option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Status *</label>
                  <select
                    required
                    value={formData.status || "draft"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="draft">Draft</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Currency *</label>
                  <select
                    required
                    value={formData.currency || "USD"}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    {currencies.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name} ({c.symbol})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Payment Status *</label>
                  <select
                    required
                    value={formData.paymentStatus || "unpaid"}
                    onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="partial">Partial</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>

              {/* Order Items Section */}
              <div className="border-2-t pt-4">
                <h3 className="text-base font-semibold mb-4 text-foreground">Order Items</h3>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <select
                    value={formData.productId || ""}
                    onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                    className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select product</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} - ${p.unitPrice}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity || 1}
                    onChange={(e) => setFormData({ ...formData, quantity: Number.parseInt(e.target.value) })}
                    placeholder="Quantity"
                    className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted transition-all duration-200"
                  >
                    Add Item
                  </button>
                </div>

                {/* Items Table */}
                {orderItems.length > 0 && (
                  <table className="w-full mb-4">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Product</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Quantity</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Price</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Total</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-2">
                      {orderItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2 text-sm text-foreground">{item.productName}</td>
                          <td className="px-4 py-2 text-sm text-foreground">{item.quantity}</td>
                          <td className="px-4 py-2 text-sm text-foreground">
                            {formatCurrency(item.unitPrice, formData.currency || "USD")}
                          </td>
                          <td className="px-4 py-2 text-sm text-foreground">
                            {formatCurrency(item.total, formData.currency || "USD")}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-red-600 dark:text-red-400 hover:underline"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <div className="bg-muted p-4 rounded space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">Subtotal:</span>
                    <span className="font-semibold text-foreground">
                      {formatCurrency(currentTotals.subtotal, formData.currency || "USD")}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">Tax:</span>
                    <span className="font-semibold text-foreground">
                      {formatCurrency(currentTotals.tax, formData.currency || "USD")}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-2-t pt-2">
                    <span className="text-foreground">Total:</span>
                    <span className="text-foreground">
                      {formatCurrency(currentTotals.total, formData.currency || "USD")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsOrderModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingOrder ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Order Modal */}
      {isViewModalOpen && viewingOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">Order Details</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-foreground/70">Order Number</div>
                  <div className="text-base font-medium text-foreground">{viewingOrder.orderNumber}</div>
                </div>
                <div>
                  <div className="text-sm text-foreground/70">Customer</div>
                  <div className="text-base font-medium text-foreground">{viewingOrder.customerName}</div>
                </div>
                <div>
                  <div className="text-sm text-foreground/70">Status</div>
                  <span className={`inline-block px-2 py-1 rounded text-xs ${getStatusColor(viewingOrder.status)}`}>
                    {viewingOrder.status.toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="text-sm text-foreground/70">Payment Status</div>
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs ${getPaymentStatusColor(viewingOrder.paymentStatus)}`}
                  >
                    {viewingOrder.paymentStatus.toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="text-sm text-foreground/70">Currency</div>
                  <div className="text-base font-medium text-foreground">{viewingOrder.currency || "USD"}</div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold mb-3 text-foreground">Order Items</h3>
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Product</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Quantity</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Price</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-2">
                    {viewingOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-2 text-sm text-foreground">{item.productName}</td>
                        <td className="px-4 py-2 text-sm text-foreground">{item.quantity}</td>
                        <td className="px-4 py-2 text-sm text-foreground">
                          {formatCurrency(item.unitPrice, viewingOrder.currency || "USD")}
                        </td>
                        <td className="px-4 py-2 text-sm text-foreground">
                          {formatCurrency(item.total, viewingOrder.currency || "USD")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-muted p-4 rounded space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground/70">Subtotal:</span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(viewingOrder.subtotal, viewingOrder.currency || "USD")}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-foreground/70">Tax:</span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(viewingOrder.tax, viewingOrder.currency || "USD")}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold border-2-t pt-2">
                  <span className="text-foreground">Total:</span>
                  <span className="text-foreground">
                    {formatCurrency(viewingOrder.total, viewingOrder.currency || "USD")}
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>)
}
