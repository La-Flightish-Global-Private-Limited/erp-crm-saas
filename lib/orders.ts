import type { Currency } from "./currency"
import { ordersApi } from "./api"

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

export async function getOrders(tenantId: string): Promise<Order[]> {
  const orders = await ordersApi.getAll()
  // Ensure all orders have required fields with defaults
  return (orders as any[]).map((order: any) => ({
    ...order,
    total: order.total || order.totalAmount || 0,
    currency: order.currency || 'USD',
    items: order.items || [],
    status: order.status || 'draft',
    paymentStatus: order.paymentStatus || 'unpaid'
  }))
}

export async function getOrder(id: string): Promise<Order | null> {
  try {
    const order = await ordersApi.getById(Number(id))
    return order as any
  } catch {
    return null
  }
}

export async function createOrder(order: Omit<Order, "id" | "orderNumber" | "createdAt" | "updatedAt">): Promise<Order> {
  const newOrder = await ordersApi.create(order as any)
  return newOrder as any
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order | null> {
  try {
    const updated = await ordersApi.update(Number(id), updates as any)
    return updated as any
  } catch {
    return null
  }
}

export async function deleteOrder(id: string): Promise<boolean> {
  try {
    await ordersApi.delete(Number(id))
    return true
  } catch {
    return false
  }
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

export async function getOrdersByStatus(tenantId: string, status: Order["status"]): Promise<Order[]> {
  const orders = await getOrders(tenantId)
  return orders.filter((o) => o.status === status)
}

export async function getOrdersByQuote(quoteId: string): Promise<Order[]> {
  const orders = await ordersApi.getAll()
  return (orders as any).filter((o: Order) => o.sourceQuoteId === quoteId)
}

export async function getOrderStats(tenantId: string) {
  const orders = await getOrders(tenantId)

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

export async function confirmOrder(orderId: string): Promise<Order | null> {
  return updateOrder(orderId, {
    status: "confirmed",
  })
}

export async function startProcessing(orderId: string): Promise<Order | null> {
  return updateOrder(orderId, {
    status: "processing",
  })
}

export async function shipOrder(orderId: string, trackingNumber?: string): Promise<Order | null> {
  return updateOrder(orderId, {
    status: "shipped",
    shippedAt: new Date().toISOString(),
    trackingNumber,
  })
}

export async function deliverOrder(orderId: string): Promise<Order | null> {
  return updateOrder(orderId, {
    status: "delivered",
    deliveredAt: new Date().toISOString(),
  })
}

export async function cancelOrder(orderId: string): Promise<Order | null> {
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
export async function initializeOrderData(tenantId: string) {
  const orders = await getOrders(tenantId)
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

    for (const order of sampleOrders) {
      await createOrder(order)
    }
  }
}
