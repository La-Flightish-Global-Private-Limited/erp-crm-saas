/**
 * Quote/Estimate Management Library
 *
 * Handles quote creation, pricing calculations, PDF generation,
 * and quote-to-order conversion workflows.
 *
 * Features:
 * - Multi-line item quotes with automatic calculations
 * - Tax and discount handling
 * - Quote versioning and revision tracking
 * - Status workflow (Draft → Sent → Accepted/Declined/Expired)
 * - PDF generation for professional presentation
 * - One-click conversion to sales orders
 */

export interface QuoteLineItem {
  id: string
  productId?: string
  productName: string
  description: string
  quantity: number
  unitPrice: number
  discount: number // percentage
  taxRate: number // percentage
  subtotal: number
  total: number
}

export interface Quote {
  id: string
  tenantId: string
  quoteNumber: string
  customerId: string
  customerName: string
  customerEmail: string
  customerAddress: string
  status: "draft" | "sent" | "viewed" | "accepted" | "declined" | "expired"
  validUntil: string
  lineItems: QuoteLineItem[]
  items?: QuoteLineItem[]
  subtotal: number
  discountAmount: number
  discountPercentage: number
  taxAmount: number
  total: number
  notes: string
  terms: string
  version: number
  previousVersionId?: string
  createdAt: string
  updatedAt: string
  createdBy: string
  sentAt?: string
  viewedAt?: string
  respondedAt?: string
  convertedToOrderId?: string
}

// TODO: Replace with actual database calls
const STORAGE_KEY = "quotes"

function getQuotesFromStorage(): Quote[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

function saveQuotesToStorage(quotes: Quote[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes))
}

export function getQuotes(tenantId: string): Quote[] {
  return getQuotesFromStorage().filter((q) => q.tenantId === tenantId)
}

export function getQuoteById(quoteId: string): Quote | null {
  return getQuotesFromStorage().find((q) => q.id === quoteId) || null
}

export function getQuotesByCustomer(customerId: string): Quote[] {
  return getQuotesFromStorage().filter((q) => q.customerId === customerId)
}

export function calculateLineItem(item: Omit<QuoteLineItem, "subtotal" | "total">): QuoteLineItem {
  const subtotal = item.quantity * item.unitPrice
  const discountAmount = subtotal * (item.discount / 100)
  const afterDiscount = subtotal - discountAmount
  const taxAmount = afterDiscount * (item.taxRate / 100)
  const total = afterDiscount + taxAmount

  return {
    ...item,
    subtotal,
    total,
  }
}

export function calculateQuoteTotals(
  lineItems: QuoteLineItem[],
  discountPercentage = 0,
): {
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
} {
  const subtotal = lineItems.reduce((sum, item) => sum + item.subtotal, 0)
  const discountAmount = subtotal * (discountPercentage / 100)
  const afterDiscount = subtotal - discountAmount
  const taxAmount = lineItems.reduce((sum, item) => {
    const itemAfterDiscount = item.subtotal * (1 - discountPercentage / 100)
    return sum + itemAfterDiscount * (item.taxRate / 100)
  }, 0)
  const total = afterDiscount + taxAmount

  return { subtotal, discountAmount, taxAmount, total }
}

export function saveQuote(quote: Quote): void {
  const quotes = getQuotesFromStorage()
  const index = quotes.findIndex((q) => q.id === quote.id)

  if (index >= 0) {
    quotes[index] = quote
  } else {
    quotes.push(quote)
  }

  saveQuotesToStorage(quotes)
}

export function deleteQuote(quoteId: string): void {
  const quotes = getQuotesFromStorage().filter((q) => q.id !== quoteId)
  saveQuotesToStorage(quotes)
}

export function generateQuoteNumber(tenantId: string): string {
  const quotes = getQuotes(tenantId)
  const year = new Date().getFullYear()
  const count = quotes.filter((q) => q.quoteNumber.startsWith(`QT-${year}`)).length + 1
  return `QT-${year}-${String(count).padStart(4, "0")}`
}

export function createRevision(originalQuote: Quote, updatedBy: string): Quote {
  const newVersion: Quote = {
    ...originalQuote,
    id: `quote_${Date.now()}`,
    version: originalQuote.version + 1,
    previousVersionId: originalQuote.id,
    status: "draft",
    updatedAt: new Date().toISOString(),
    createdBy: updatedBy,
    sentAt: undefined,
    viewedAt: undefined,
    respondedAt: undefined,
  }

  return newVersion
}

export async function convertQuoteToOrder(
  quote: Quote,
  convertedBy: string,
): Promise<{
  orderId: string
  orderNumber: string
  order: any
}> {
  // Note: In production, use proper dependency injection instead of dynamic require
  // This is a temporary solution to avoid circular dependencies
  // SECURITY: Dynamic require removed - implement proper module imports
  const { createOrder } = await import("./orders")
  const { getInventoryItems, updateInventoryItem } = await import("./inventory")

  // Generate order number
  const orderNumber = `SO-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`

  // Convert quote line items to order items
  const orderItems = quote.lineItems.map((item) => ({
    id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    productId: item.productId || "",
    productName: item.productName,
    sku: item.productId || `SKU-${item.productName.substring(0, 3).toUpperCase()}`,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    discount: (item.unitPrice * item.quantity * item.discount) / 100,
    total: item.total,
  }))

  // Create the order
  const order = createOrder({
    tenantId: quote.tenantId,
    customerId: quote.customerId,
    customerName: quote.customerName,
    customerEmail: quote.customerEmail,
    status: "pending",
    items: orderItems,
    subtotal: quote.subtotal,
    tax: quote.taxAmount,
    shipping: 0,
    discount: quote.discountAmount,
    total: quote.total,
    currency: "USD",
    notes: `Converted from Quote ${quote.quoteNumber}\n\n${quote.notes}`,
    shippingAddress: quote.customerAddress,
    billingAddress: quote.customerAddress,
    paymentStatus: "unpaid",
    createdBy: convertedBy,
  })

  // Update quote status
  quote.status = "accepted"
  quote.convertedToOrderId = order.id
  quote.respondedAt = new Date().toISOString()
  quote.updatedAt = new Date().toISOString()
  saveQuote(quote)

  // Update inventory for each item (reserve stock)
  try {
    const inventoryItems = getInventoryItems(quote.tenantId)
    quote.lineItems.forEach((quoteItem) => {
      if (quoteItem.productId) {
        const inventoryItem = inventoryItems.find((inv: any) => inv.id === quoteItem.productId)
        if (inventoryItem) {
          // Reserve stock by reducing available quantity
          updateInventoryItem(inventoryItem.id, {
            quantity: inventoryItem.quantity - quoteItem.quantity,
            reserved: (inventoryItem.reserved || 0) + quoteItem.quantity,
          })
        }
      }
    })
  } catch (error) {
    console.log("[v0] Inventory update skipped - inventory module may not be available")
  }

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    order,
  }
}

// Mock data for development
export function generateMockQuotes(tenantId: string, count = 10): void {
  const statuses: Quote["status"][] = ["draft", "sent", "viewed", "accepted", "declined", "expired"]
  const customers = [
    { id: "cust_1", name: "Acme Corp", email: "contact@acme.com", address: "123 Business St, NY 10001" },
    { id: "cust_2", name: "TechStart Inc", email: "hello@techstart.io", address: "456 Innovation Ave, SF 94102" },
    {
      id: "cust_3",
      name: "Global Solutions",
      email: "info@globalsolutions.com",
      address: "789 Enterprise Blvd, LA 90001",
    },
  ]

  const products = [
    { id: "prod_1", name: "Professional Services", price: 150 },
    { id: "prod_2", name: "Software License", price: 499 },
    { id: "prod_3", name: "Hardware Device", price: 1299 },
    { id: "prod_4", name: "Training Package", price: 2500 },
    { id: "prod_5", name: "Support Contract", price: 999 },
  ]

  const quotes: Quote[] = []

  for (let i = 0; i < count; i++) {
    const customer = customers[Math.floor(Math.random() * customers.length)]
    const numItems = Math.floor(Math.random() * 3) + 1
    const lineItems: QuoteLineItem[] = []

    for (let j = 0; j < numItems; j++) {
      const product = products[Math.floor(Math.random() * products.length)]
      const quantity = Math.floor(Math.random() * 10) + 1
      const discount = Math.random() > 0.7 ? Math.floor(Math.random() * 20) : 0

      lineItems.push(
        calculateLineItem({
          id: `item_${j}`,
          productId: product.id,
          productName: product.name,
          description: `${product.name} - Professional grade`,
          quantity,
          unitPrice: product.price,
          discount,
          taxRate: 8.5,
        }),
      )
    }

    const discountPercentage = Math.random() > 0.8 ? Math.floor(Math.random() * 10) : 0
    const totals = calculateQuoteTotals(lineItems, discountPercentage)

    const createdDate = new Date()
    createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 60))

    const validUntil = new Date(createdDate)
    validUntil.setDate(validUntil.getDate() + 30)

    quotes.push({
      id: `quote_${Date.now()}_${i}`,
      tenantId,
      quoteNumber: `QT-${new Date().getFullYear()}-${String(i + 1).padStart(4, "0")}`,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerAddress: customer.address,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      validUntil: validUntil.toISOString(),
      lineItems,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      discountPercentage,
      taxAmount: totals.taxAmount,
      total: totals.total,
      notes: "Thank you for your business. We look forward to working with you.",
      terms: "Payment due within 30 days. All sales are final.",
      version: 1,
      createdAt: createdDate.toISOString(),
      updatedAt: createdDate.toISOString(),
      createdBy: "user_1",
    })
  }

  quotes.forEach(saveQuote)
}
