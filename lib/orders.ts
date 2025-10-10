import type { Currency } from "./currency"

export interface OrderItem {
  id: string
  productId: string
  productName: string
  sku: string
  quantity: number
  unitPrice: number
  discount: number
  total: number
}

export interface Order {
  id: string
  tenantId: string
  orderNumber: string
  customerId: string
  customerName: string
  customerEmail: string
  status: "draft" | "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"
  items: OrderItem[]
  subtotal: number
  tax: number
  shipping: number
  discount: number
  total: number
  currency: Currency // Added currency field
  notes?: string
  shippingAddress?: string
  billingAddress?: string
  paymentMethod?: string
  paymentStatus: "unpaid" | "partial" | "paid" | "refunded"
  sourceQuoteId?: string
  sourceQuoteNumber?: string
  invoiceId?: string
  invoiceNumber?: string
  createdBy: string
  createdAt: string
  updatedAt: string
  fulfilledAt?: string
  shippedAt?: string
  deliveredAt?: string
  trackingNumber?: string
}

const STORAGE_KEY = "erp_orders"

export function getOrders(tenantId: string): Order[] {
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
  return orders.filter((o: Order) => o.tenantId === tenantId)
}

export function getOrder(id: string): Order | null {
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
  return orders.find((o: Order) => o.id === id) || null
}

export function createOrder(order: Omit<Order, "id" | "orderNumber" | "createdAt" | "updatedAt">): Order {
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
  const year = new Date().getFullYear()
  const count = orders.filter((o: Order) => o.orderNumber.startsWith(`SO-${year}`)).length + 1
  const orderNumber = `SO-${year}-${String(count).padStart(4, "0")}`

  const newOrder: Order = {
    ...order,
    id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    orderNumber,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  orders.push(newOrder)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  return newOrder
}

export function updateOrder(id: string, updates: Partial<Order>): Order | null {
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
  const index = orders.findIndex((o: Order) => o.id === id)
  if (index === -1) return null

  orders[index] = {
    ...orders[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  return orders[index]
}

export function deleteOrder(id: string): boolean {
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
  const filtered = orders.filter((o: Order) => o.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
  return filtered.length < orders.length
}

export function calculateOrderTotals(items: OrderItem[], tax: number, shipping: number, discount: number) {
  const subtotal = items.reduce((sum, item) => sum + item.total, 0)
  const taxAmount = (subtotal * tax) / 100
  const total = subtotal + taxAmount + shipping - discount
  return {
    subtotal,
    tax: taxAmount,
    total,
  }
}

export function getOrdersByStatus(tenantId: string, status: Order["status"]): Order[] {
  return getOrders(tenantId).filter((o) => o.status === status)
}

export function getOrdersByQuote(quoteId: string): Order[] {
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
  return orders.filter((o: Order) => o.sourceQuoteId === quoteId)
}

export function getOrderStats(tenantId: string) {
  const orders = getOrders(tenantId)

  // Group revenue by currency
  const revenueByCurrency: Record<string, number> = {}
  orders
    .filter((o) => o.status !== "cancelled")
    .forEach((o) => {
      const currency = o.currency || "USD"
      revenueByCurrency[currency] = (revenueByCurrency[currency] || 0) + o.total
    })

  return {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    processing: orders.filter((o) => o.status === "processing").length,
    shipped: orders.filter((o) => o.status === "shipped").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
    totalRevenue: orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0),
    revenueByCurrency, // Added revenue breakdown by currency
  }
}

export function confirmOrder(orderId: string): Order | null {
  return updateOrder(orderId, {
    status: "confirmed",
  })
}

export function startProcessing(orderId: string): Order | null {
  return updateOrder(orderId, {
    status: "processing",
  })
}

export function shipOrder(orderId: string, trackingNumber?: string): Order | null {
  return updateOrder(orderId, {
    status: "shipped",
    shippedAt: new Date().toISOString(),
    trackingNumber,
  })
}

export function deliverOrder(orderId: string): Order | null {
  return updateOrder(orderId, {
    status: "delivered",
    deliveredAt: new Date().toISOString(),
  })
}

export function cancelOrder(orderId: string): Order | null {
  // TODO: Restore inventory when order is cancelled
  return updateOrder(orderId, {
    status: "cancelled",
  })
}

/**
 * Generate invoice for order
 *
 * Developer Notes:
 * - Creates invoice from confirmed order
 * - Links invoice to order
 * - Returns invoice details
 */
export async function generateInvoiceForOrder(
  orderId: string,
  createdBy: string,
  paymentTermsDays = 30,
): Promise<{
  invoiceId: string
  invoiceNumber: string
  invoice: any
}> {
  // SECURITY: Use static import instead of dynamic require
  const { generateInvoiceFromOrder } = await import("./finance")

  const invoice = generateInvoiceFromOrder(orderId, createdBy, paymentTermsDays)

  // Update order with invoice reference
  updateOrder(orderId, {
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
  })

  return {
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    invoice,
  }
}

// Initialize with sample data
export function initializeOrderData(tenantId: string) {
  const orders = getOrders(tenantId)
  if (orders.length === 0) {
    const sampleOrders = [
      {
        tenantId,
        customerId: "1",
        customerName: "John Doe",
        customerEmail: "john@example.com",
        status: "delivered" as const,
        items: [
          {
            id: "1",
            productId: "1",
            productName: "Laptop Computer",
            sku: "PROD-001",
            quantity: 2,
            unitPrice: 1200,
            discount: 0,
            total: 2400,
          },
        ],
        subtotal: 2400,
        tax: 192,
        shipping: 50,
        discount: 0,
        total: 2642,
        currency: "USD" as Currency, // Added currency to sample data
        paymentStatus: "paid" as const,
        paymentMethod: "Credit Card",
        createdBy: "Admin",
      },
      {
        tenantId,
        customerId: "2",
        customerName: "Jane Smith",
        customerEmail: "jane@example.com",
        status: "processing" as const,
        items: [
          {
            id: "2",
            productId: "2",
            productName: "Office Chair",
            sku: "PROD-002",
            quantity: 5,
            unitPrice: 350,
            discount: 0,
            total: 1750,
          },
        ],
        subtotal: 1750,
        tax: 140,
        shipping: 75,
        discount: 0,
        total: 1965,
        currency: "EUR" as Currency, // Added different currency to sample data
        paymentStatus: "paid" as const,
        paymentMethod: "Bank Transfer",
        createdBy: "Admin",
      },
    ]

    sampleOrders.forEach((order) => createOrder(order))
  }
}
