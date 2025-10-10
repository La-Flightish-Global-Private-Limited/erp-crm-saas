/**
 * VENDOR PORTAL LIBRARY
 *
 * Purpose: Manages vendor self-service portal functionality
 *
 * Features:
 * - Vendor authentication and session management
 * - Purchase order viewing and tracking
 * - Invoice submission and status tracking
 * - Profile management
 * - RFQ/RFP response submission
 * - Document management
 *
 * Backend Integration:
 * - POST /api/vendor-portal/auth/login - Vendor login
 * - GET /api/vendor-portal/dashboard - Dashboard data
 * - GET /api/vendor-portal/purchase-orders - Vendor's POs
 * - POST /api/vendor-portal/invoices - Submit invoice
 * - GET /api/vendor-portal/rfq-rfp - Assigned RFQs/RFPs
 * - PUT /api/vendor-portal/profile - Update profile
 */

export interface VendorPortalSession {
  vendorId: string
  vendorName: string
  email: string
  isAuthenticated: boolean
}

export interface VendorDashboardData {
  activePOs: number
  pendingInvoices: number
  openRFQs: number
  totalSpend: number
  recentActivity: VendorActivity[]
}

export interface VendorActivity {
  id: string
  type: "po_received" | "invoice_paid" | "rfq_invited" | "profile_updated"
  description: string
  date: string
}

export interface VendorInvoice {
  id: string
  invoiceNumber: string
  poNumber: string
  amount: number
  status: "draft" | "submitted" | "approved" | "paid" | "rejected"
  submittedDate?: string
  dueDate: string
  items: InvoiceItem[]
  documents: { name: string; url: string }[]
}

export interface InvoiceItem {
  description: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

// Sample vendor session (in real app, this would be managed by auth system)
let currentVendorSession: VendorPortalSession | null = null

export function vendorLogin(email: string, password: string): VendorPortalSession | null {
  // In real app, this would validate against backend
  // For demo, accept any email/password
  if (email && password) {
    currentVendorSession = {
      vendorId: "vendor-1",
      vendorName: "Acme Supplies Inc",
      email: email,
      isAuthenticated: true,
    }
    return currentVendorSession
  }
  return null
}

export function vendorLogout(): void {
  currentVendorSession = null
}

export function getCurrentVendorSession(): VendorPortalSession | null {
  return currentVendorSession
}

export function getVendorDashboard(vendorId: string): VendorDashboardData {
  return {
    activePOs: 5,
    pendingInvoices: 3,
    openRFQs: 2,
    totalSpend: 125000,
    recentActivity: [
      {
        id: "1",
        type: "po_received",
        description: "New Purchase Order #PO-2024-001 received",
        date: "2024-01-15",
      },
      {
        id: "2",
        type: "invoice_paid",
        description: "Invoice #INV-2024-005 has been paid",
        date: "2024-01-14",
      },
      {
        id: "3",
        type: "rfq_invited",
        description: "Invited to RFQ: Office Supplies Q1 2024",
        date: "2024-01-13",
      },
    ],
  }
}

export function getVendorInvoices(vendorId: string): VendorInvoice[] {
  return [
    {
      id: "inv-1",
      invoiceNumber: "INV-2024-001",
      poNumber: "PO-2024-001",
      amount: 15000,
      status: "submitted",
      submittedDate: "2024-01-10",
      dueDate: "2024-02-10",
      items: [
        { description: "Office Chairs", quantity: 50, unitPrice: 200, totalPrice: 10000 },
        { description: "Desks", quantity: 25, unitPrice: 200, totalPrice: 5000 },
      ],
      documents: [],
    },
    {
      id: "inv-2",
      invoiceNumber: "INV-2024-002",
      poNumber: "PO-2024-002",
      amount: 8500,
      status: "approved",
      submittedDate: "2024-01-12",
      dueDate: "2024-02-12",
      items: [{ description: "Printer Supplies", quantity: 100, unitPrice: 85, totalPrice: 8500 }],
      documents: [],
    },
  ]
}

export function submitVendorInvoice(invoice: Omit<VendorInvoice, "id" | "status">): VendorInvoice {
  const newInvoice: VendorInvoice = {
    ...invoice,
    id: `inv-${Date.now()}`,
    status: "submitted",
    submittedDate: new Date().toISOString().split("T")[0],
  }
  return newInvoice
}

export function getInvoiceStatusColor(status: VendorInvoice["status"]): string {
  const colors = {
    draft: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
    submitted: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    paid: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  }
  return colors[status]
}

export interface VendorPurchaseOrder {
  id: string
  poNumber: string
  orderDate: string
  deliveryDate: string
  status: "pending" | "confirmed" | "shipped" | "received"
  totalAmount: number
  items: POLineItem[]
  notes?: string
}

export interface POLineItem {
  description: string
  quantity: number
  unitPrice: number
}

export function getVendorPurchaseOrders(vendorId: string): VendorPurchaseOrder[] {
  return [
    {
      id: "po-1",
      poNumber: "PO-2024-001",
      orderDate: "2024-01-10",
      deliveryDate: "2024-02-10",
      status: "confirmed",
      totalAmount: 15000,
      items: [
        { description: "Office Chairs", quantity: 50, unitPrice: 200 },
        { description: "Desks", quantity: 25, unitPrice: 200 },
      ],
      notes: "Please deliver to warehouse B",
    },
    {
      id: "po-2",
      poNumber: "PO-2024-002",
      orderDate: "2024-01-12",
      deliveryDate: "2024-02-15",
      status: "shipped",
      totalAmount: 8500,
      items: [{ description: "Printer Supplies", quantity: 100, unitPrice: 85 }],
    },
    {
      id: "po-3",
      poNumber: "PO-2024-003",
      orderDate: "2024-01-15",
      deliveryDate: "2024-02-20",
      status: "pending",
      totalAmount: 12000,
      items: [
        { description: "Laptops", quantity: 10, unitPrice: 1000 },
        { description: "Monitors", quantity: 10, unitPrice: 200 },
      ],
    },
  ]
}

export interface VendorSourcingEvent {
  id: string
  eventNumber: string
  type: "rfq" | "rfp"
  title: string
  description: string
  deadline: string
  responseStatus: "pending" | "submitted" | "awarded" | "rejected"
  requirements?: string[]
}

export function getVendorSourcingEvents(vendorId: string): VendorSourcingEvent[] {
  return [
    {
      id: "rfq-1",
      eventNumber: "RFQ-2024-001",
      type: "rfq",
      title: "Office Supplies Q1 2024",
      description: "Request for quotation for office supplies including paper, pens, and folders",
      deadline: "2024-02-01",
      responseStatus: "pending",
      requirements: [
        "Provide unit pricing for all items",
        "Include delivery timeline",
        "Specify minimum order quantities",
      ],
    },
    {
      id: "rfp-1",
      eventNumber: "RFP-2024-001",
      type: "rfp",
      title: "IT Equipment Procurement",
      description: "Request for proposal for comprehensive IT equipment supply",
      deadline: "2024-02-15",
      responseStatus: "submitted",
      requirements: ["Detailed technical specifications", "Warranty and support terms", "Implementation timeline"],
    },
    {
      id: "rfq-2",
      eventNumber: "RFQ-2024-002",
      type: "rfq",
      title: "Cleaning Supplies Annual Contract",
      description: "Annual contract for cleaning and janitorial supplies",
      deadline: "2024-01-20",
      responseStatus: "awarded",
      requirements: ["Volume pricing", "Monthly delivery schedule", "Quality certifications"],
    },
  ]
}

export interface VendorProfile {
  id: string
  companyName: string
  contactPerson: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zipCode: string
  country: string
  taxId: string
  bankName?: string
  accountNumber?: string
  routingNumber?: string
  documents: VendorDocument[]
}

export interface VendorDocument {
  id: string
  name: string
  type: string
  expiryDate: string
  url: string
}

export function getVendorProfile(vendorId: string): VendorProfile | null {
  return {
    id: vendorId,
    companyName: "Acme Supplies Inc",
    contactPerson: "John Smith",
    email: "john@acmesupplies.com",
    phone: "+1 (555) 123-4567",
    address: "123 Business Park Drive",
    city: "San Francisco",
    state: "CA",
    zipCode: "94105",
    country: "United States",
    taxId: "12-3456789",
    bankName: "First National Bank",
    accountNumber: "****1234",
    routingNumber: "123456789",
    documents: [
      {
        id: "doc-1",
        name: "Business License",
        type: "license",
        expiryDate: "2025-12-31",
        url: "#",
      },
      {
        id: "doc-2",
        name: "Insurance Certificate",
        type: "insurance",
        expiryDate: "2024-12-31",
        url: "#",
      },
      {
        id: "doc-3",
        name: "W-9 Form",
        type: "tax",
        expiryDate: "2024-12-31",
        url: "#",
      },
    ],
  }
}
