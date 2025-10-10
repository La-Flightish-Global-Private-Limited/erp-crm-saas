/**
 * Purchase Order Management System
 *
 * Purpose: Manages the complete purchase order lifecycle from creation to fulfillment
 *
 * Features:
 * - PO creation, approval workflow, and tracking
 * - Line item management with pricing and quantities
 * - Status workflow (draft → submitted → approved → sent → received → closed)
 * - Integration with vendor management system
 * - Receipt tracking and partial fulfillment support
 *
 * Backend Integration Points:
 * - POST /api/purchase-orders - Create new PO
 * - GET /api/purchase-orders - List POs with filters
 * - PUT /api/purchase-orders/:id - Update PO
 * - POST /api/purchase-orders/:id/approve - Approve PO
 * - POST /api/purchase-orders/:id/receive - Record receipt
 * - GET /api/purchase-orders/:id/history - Get PO audit trail
 */

export interface POLineItem {
  id: string
  productId?: string
  description: string
  quantity: number
  unitPrice: number
  taxRate: number
  total: number
  receivedQuantity: number
  notes?: string
}

export interface POReceipt {
  id: string
  poId: string
  receiptNumber: string
  receivedDate: string
  receivedBy: string
  lineItems: {
    lineItemId: string
    quantityReceived: number
    notes?: string
  }[]
  notes?: string
  createdAt: string
}

export interface PurchaseOrder {
  id: string
  tenantId: string
  poNumber: string
  vendorId: string
  vendorName: string

  // Dates
  orderDate: string
  expectedDeliveryDate: string
  actualDeliveryDate?: string

  // Status workflow
  status: "draft" | "submitted" | "approved" | "sent" | "partially-received" | "received" | "closed" | "cancelled"

  // Line items
  lineItems: POLineItem[]

  // Financial
  subtotal: number
  taxAmount: number
  shippingCost: number
  total: number
  currency: string

  // Shipping
  shippingAddress: {
    street: string
    city: string
    state: string
    zip: string
    country: string
  }

  // Approval
  requestedBy: string
  approvedBy?: string
  approvedAt?: string

  // Notes
  notes?: string
  internalNotes?: string

  // Receipts
  receipts: POReceipt[]

  // Metadata
  createdAt: string
  createdBy: string
  updatedAt: string
  updatedBy: string
}

// Mock data storage
const purchaseOrders: PurchaseOrder[] = []
let poCounter = 1000

/**
 * Get all purchase orders for a tenant with optional filters
 */
export function getPurchaseOrders(
  tenantId: string,
  filters?: {
    vendorId?: string
    status?: PurchaseOrder["status"]
    startDate?: string
    endDate?: string
  },
): PurchaseOrder[] {
  let filtered = purchaseOrders.filter((po) => po.tenantId === tenantId)

  if (filters?.vendorId) {
    filtered = filtered.filter((po) => po.vendorId === filters.vendorId)
  }

  if (filters?.status) {
    filtered = filtered.filter((po) => po.status === filters.status)
  }

  if (filters?.startDate) {
    filtered = filtered.filter((po) => po.orderDate >= filters.startDate!)
  }

  if (filters?.endDate) {
    filtered = filtered.filter((po) => po.orderDate <= filters.endDate!)
  }

  return filtered.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
}

/**
 * Get a single purchase order by ID
 */
export function getPurchaseOrder(id: string): PurchaseOrder | undefined {
  return purchaseOrders.find((po) => po.id === id)
}

/**
 * Create a new purchase order
 */
export function createPurchaseOrder(
  po: Omit<PurchaseOrder, "id" | "poNumber" | "receipts" | "createdAt" | "updatedAt">,
): PurchaseOrder {
  const newPO: PurchaseOrder = {
    ...po,
    id: `po-${Date.now()}`,
    poNumber: `PO-${poCounter++}`,
    receipts: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  purchaseOrders.push(newPO)
  return newPO
}

/**
 * Update an existing purchase order
 */
export function updatePurchaseOrder(id: string, updates: Partial<PurchaseOrder>): PurchaseOrder | undefined {
  const index = purchaseOrders.findIndex((po) => po.id === id)
  if (index === -1) return undefined

  purchaseOrders[index] = {
    ...purchaseOrders[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }

  return purchaseOrders[index]
}

/**
 * Approve a purchase order
 */
export function approvePurchaseOrder(id: string, approvedBy: string): PurchaseOrder | undefined {
  const po = getPurchaseOrder(id)
  if (!po || po.status !== "submitted") return undefined

  return updatePurchaseOrder(id, {
    status: "approved",
    approvedBy,
    approvedAt: new Date().toISOString(),
  })
}

/**
 * Send a purchase order to vendor
 */
export function sendPurchaseOrder(id: string): PurchaseOrder | undefined {
  const po = getPurchaseOrder(id)
  if (!po || po.status !== "approved") return undefined

  return updatePurchaseOrder(id, {
    status: "sent",
  })
}

/**
 * Record receipt of items
 */
export function receivePurchaseOrder(
  id: string,
  receipt: Omit<POReceipt, "id" | "poId" | "receiptNumber" | "createdAt">,
): PurchaseOrder | undefined {
  const po = getPurchaseOrder(id)
  if (!po || (po.status !== "sent" && po.status !== "partially-received")) return undefined

  const newReceipt: POReceipt = {
    ...receipt,
    id: `receipt-${Date.now()}`,
    poId: id,
    receiptNumber: `RCP-${Date.now()}`,
    createdAt: new Date().toISOString(),
  }

  // Update received quantities
  const updatedLineItems = po.lineItems.map((item) => {
    const receiptItem = receipt.lineItems.find((ri) => ri.lineItemId === item.id)
    if (receiptItem) {
      return {
        ...item,
        receivedQuantity: item.receivedQuantity + receiptItem.quantityReceived,
      }
    }
    return item
  })

  // Determine new status
  const allReceived = updatedLineItems.every((item) => item.receivedQuantity >= item.quantity)
  const someReceived = updatedLineItems.some((item) => item.receivedQuantity > 0)

  let newStatus: PurchaseOrder["status"] = po.status
  if (allReceived) {
    newStatus = "received"
  } else if (someReceived) {
    newStatus = "partially-received"
  }

  return updatePurchaseOrder(id, {
    lineItems: updatedLineItems,
    receipts: [...po.receipts, newReceipt],
    status: newStatus,
    actualDeliveryDate: allReceived ? new Date().toISOString() : po.actualDeliveryDate,
  })
}

/**
 * Cancel a purchase order
 */
export function cancelPurchaseOrder(id: string): PurchaseOrder | undefined {
  const po = getPurchaseOrder(id)
  if (!po || po.status === "received" || po.status === "closed") return undefined

  return updatePurchaseOrder(id, {
    status: "cancelled",
  })
}

/**
 * Close a purchase order (mark as complete)
 */
export function closePurchaseOrder(id: string): PurchaseOrder | undefined {
  const po = getPurchaseOrder(id)
  if (!po || po.status !== "received") return undefined

  return updatePurchaseOrder(id, {
    status: "closed",
  })
}

/**
 * Get purchase order statistics
 */
export function getPOStatistics(tenantId: string) {
  const pos = getPurchaseOrders(tenantId)

  const totalPOs = pos.length
  const draftPOs = pos.filter((po) => po.status === "draft").length
  const pendingApproval = pos.filter((po) => po.status === "submitted").length
  const activePOs = pos.filter((po) => ["approved", "sent", "partially-received"].includes(po.status)).length
  const completedPOs = pos.filter((po) => po.status === "received" || po.status === "closed").length

  const totalValue = pos.filter((po) => po.status !== "cancelled").reduce((sum, po) => sum + po.total, 0)

  const pendingValue = pos
    .filter((po) => ["approved", "sent", "partially-received"].includes(po.status))
    .reduce((sum, po) => sum + po.total, 0)

  return {
    totalPOs,
    draftPOs,
    pendingApproval,
    activePOs,
    completedPOs,
    totalValue,
    pendingValue,
  }
}

/**
 * Get purchase orders by vendor
 */
export function getPOsByVendor(tenantId: string, vendorId: string): PurchaseOrder[] {
  return getPurchaseOrders(tenantId, { vendorId })
}

/**
 * Calculate PO totals from line items
 */
export function calculatePOTotals(lineItems: POLineItem[], shippingCost = 0) {
  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0)
  const taxAmount = lineItems.reduce((sum, item) => sum + (item.total * item.taxRate) / 100, 0)
  const total = subtotal + taxAmount + shippingCost

  return {
    subtotal,
    taxAmount,
    total,
  }
}
