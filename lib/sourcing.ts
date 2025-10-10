/**
 * SOURCING LIBRARY
 *
 * Purpose: Manages RFQ (Request for Quotation) and RFP (Request for Proposal) workflows
 *
 * Features:
 * - RFQ/RFP creation and management
 * - Multi-vendor invitation and response tracking
 * - Bid comparison and evaluation
 * - Award management and PO conversion
 * - Document management for proposals
 *
 * Backend Integration:
 * - POST /api/sourcing/rfq - Create new RFQ
 * - POST /api/sourcing/rfp - Create new RFP
 * - GET /api/sourcing - List all sourcing events
 * - PUT /api/sourcing/:id/invite - Invite vendors
 * - POST /api/sourcing/:id/responses - Submit vendor response
 * - PUT /api/sourcing/:id/award - Award to vendor
 * - POST /api/sourcing/:id/convert-po - Convert to Purchase Order
 */

export type SourcingType = "rfq" | "rfp"
export type SourcingStatus = "draft" | "published" | "in_progress" | "evaluation" | "awarded" | "closed" | "cancelled"
export type ResponseStatus = "invited" | "viewed" | "submitted" | "declined"

export interface SourcingEvent {
  id: string
  type: SourcingType
  title: string
  description: string
  status: SourcingStatus
  category: string

  // Timeline
  publishDate: string
  responseDeadline: string
  evaluationDate?: string
  awardDate?: string

  // Requirements
  requirements: SourcingRequirement[]
  documents: SourcingDocument[]

  // Evaluation criteria
  evaluationCriteria: EvaluationCriterion[]

  // Vendors
  invitedVendors: string[] // vendor IDs
  responses: VendorResponse[]

  // Award
  awardedVendorId?: string
  awardedAmount?: number
  awardReason?: string

  // Metadata
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface SourcingRequirement {
  id: string
  category: string
  description: string
  quantity?: number
  unit?: string
  specifications?: string
  mandatory: boolean
}

export interface SourcingDocument {
  id: string
  name: string
  type: string
  url: string
  uploadedAt: string
}

export interface EvaluationCriterion {
  id: string
  name: string
  description: string
  weight: number // percentage
  type: "price" | "quality" | "delivery" | "experience" | "custom"
}

export interface VendorResponse {
  id: string
  vendorId: string
  vendorName: string
  status: ResponseStatus

  // Response details
  submittedAt?: string
  totalAmount?: number
  deliveryTime?: number // days
  validityPeriod?: number // days

  // Line items
  lineItems: ResponseLineItem[]

  // Documents
  documents: SourcingDocument[]

  // Evaluation
  evaluationScore?: number
  evaluationNotes?: string

  // Technical proposal (for RFP)
  technicalProposal?: string
  commercialProposal?: string
}

export interface ResponseLineItem {
  requirementId: string
  unitPrice: number
  quantity: number
  totalPrice: number
  deliveryTime: number
  notes?: string
}

// Sample data
const sampleSourcingEvents: SourcingEvent[] = [
  {
    id: "rfq-001",
    type: "rfq",
    title: "Office Supplies - Q1 2024",
    description:
      "Request for quotation for office supplies including stationery, printer supplies, and cleaning materials",
    status: "in_progress",
    category: "Office Supplies",
    publishDate: "2024-01-15",
    responseDeadline: "2024-01-30",
    evaluationDate: "2024-02-05",
    requirements: [
      {
        id: "req-1",
        category: "Stationery",
        description: "A4 Paper (80gsm)",
        quantity: 100,
        unit: "reams",
        mandatory: true,
      },
      {
        id: "req-2",
        category: "Stationery",
        description: "Ballpoint Pens (Blue)",
        quantity: 500,
        unit: "pieces",
        mandatory: true,
      },
    ],
    documents: [],
    evaluationCriteria: [
      {
        id: "crit-1",
        name: "Price",
        description: "Total cost competitiveness",
        weight: 60,
        type: "price",
      },
      {
        id: "crit-2",
        name: "Delivery Time",
        description: "Speed of delivery",
        weight: 20,
        type: "delivery",
      },
      {
        id: "crit-3",
        name: "Quality",
        description: "Product quality and certifications",
        weight: 20,
        type: "quality",
      },
    ],
    invitedVendors: ["vendor-1", "vendor-2", "vendor-3"],
    responses: [
      {
        id: "resp-1",
        vendorId: "vendor-1",
        vendorName: "Office Depot Inc",
        status: "submitted",
        submittedAt: "2024-01-25",
        totalAmount: 8500,
        deliveryTime: 7,
        validityPeriod: 30,
        lineItems: [
          {
            requirementId: "req-1",
            unitPrice: 45,
            quantity: 100,
            totalPrice: 4500,
            deliveryTime: 7,
          },
          {
            requirementId: "req-2",
            unitPrice: 8,
            quantity: 500,
            totalPrice: 4000,
            deliveryTime: 7,
          },
        ],
        documents: [],
        evaluationScore: 85,
      },
      {
        id: "resp-2",
        vendorId: "vendor-2",
        vendorName: "Staples Business",
        status: "submitted",
        submittedAt: "2024-01-26",
        totalAmount: 9200,
        deliveryTime: 5,
        validityPeriod: 45,
        lineItems: [
          {
            requirementId: "req-1",
            unitPrice: 48,
            quantity: 100,
            totalPrice: 4800,
            deliveryTime: 5,
          },
          {
            requirementId: "req-2",
            unitPrice: 8.8,
            quantity: 500,
            totalPrice: 4400,
            deliveryTime: 5,
          },
        ],
        documents: [],
        evaluationScore: 82,
      },
    ],
    createdBy: "user-1",
    createdAt: "2024-01-15",
    updatedAt: "2024-01-26",
  },
  {
    id: "rfp-001",
    type: "rfp",
    title: "ERP System Implementation",
    description: "Request for proposal for implementing a comprehensive ERP system for our organization",
    status: "evaluation",
    category: "IT Services",
    publishDate: "2024-01-10",
    responseDeadline: "2024-02-10",
    evaluationDate: "2024-02-20",
    requirements: [
      {
        id: "req-1",
        category: "Software",
        description: "Cloud-based ERP system with modules for Finance, HR, and Operations",
        mandatory: true,
      },
      {
        id: "req-2",
        category: "Services",
        description: "Implementation and training services",
        mandatory: true,
      },
      {
        id: "req-3",
        category: "Support",
        description: "24/7 technical support for 1 year",
        mandatory: false,
      },
    ],
    documents: [],
    evaluationCriteria: [
      {
        id: "crit-1",
        name: "Technical Capability",
        description: "System features and technical architecture",
        weight: 40,
        type: "quality",
      },
      {
        id: "crit-2",
        name: "Implementation Approach",
        description: "Methodology and timeline",
        weight: 25,
        type: "experience",
      },
      {
        id: "crit-3",
        name: "Price",
        description: "Total cost of ownership",
        weight: 25,
        type: "price",
      },
      {
        id: "crit-4",
        name: "Vendor Experience",
        description: "Past projects and references",
        weight: 10,
        type: "experience",
      },
    ],
    invitedVendors: ["vendor-4", "vendor-5"],
    responses: [
      {
        id: "resp-3",
        vendorId: "vendor-4",
        vendorName: "SAP Solutions",
        status: "submitted",
        submittedAt: "2024-02-08",
        totalAmount: 250000,
        deliveryTime: 180,
        validityPeriod: 90,
        lineItems: [],
        documents: [],
        technicalProposal: "Comprehensive SAP S/4HANA implementation with cloud deployment...",
        commercialProposal: "Total project cost: $250,000 including licenses, implementation, and training",
        evaluationScore: 88,
      },
    ],
    createdBy: "user-1",
    createdAt: "2024-01-10",
    updatedAt: "2024-02-08",
  },
]

export function getSourcingEvents(): SourcingEvent[] {
  return sampleSourcingEvents
}

export function getSourcingEventById(id: string): SourcingEvent | undefined {
  return sampleSourcingEvents.find((event) => event.id === id)
}

export function createSourcingEvent(event: Omit<SourcingEvent, "id" | "createdAt" | "updatedAt">): SourcingEvent {
  const newEvent: SourcingEvent = {
    ...event,
    id: `${event.type}-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  sampleSourcingEvents.push(newEvent)
  return newEvent
}

export function updateSourcingEvent(id: string, updates: Partial<SourcingEvent>): SourcingEvent | undefined {
  const index = sampleSourcingEvents.findIndex((event) => event.id === id)
  if (index === -1) return undefined

  sampleSourcingEvents[index] = {
    ...sampleSourcingEvents[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  return sampleSourcingEvents[index]
}

export function inviteVendors(eventId: string, vendorIds: string[]): boolean {
  const event = getSourcingEventById(eventId)
  if (!event) return false

  event.invitedVendors = [...new Set([...event.invitedVendors, ...vendorIds])]
  event.updatedAt = new Date().toISOString()
  return true
}

export function submitResponse(eventId: string, response: Omit<VendorResponse, "id">): VendorResponse | undefined {
  const event = getSourcingEventById(eventId)
  if (!event) return undefined

  const newResponse: VendorResponse = {
    ...response,
    id: `resp-${Date.now()}`,
  }

  event.responses.push(newResponse)
  event.updatedAt = new Date().toISOString()
  return newResponse
}

export function awardToVendor(eventId: string, vendorId: string, amount: number, reason: string): boolean {
  const event = getSourcingEventById(eventId)
  if (!event) return false

  event.awardedVendorId = vendorId
  event.awardedAmount = amount
  event.awardReason = reason
  event.status = "awarded"
  event.awardDate = new Date().toISOString()
  event.updatedAt = new Date().toISOString()
  return true
}

export function getStatusColor(status: SourcingStatus): string {
  const colors: Record<SourcingStatus, string> = {
    draft: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
    published: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    evaluation: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    awarded: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    closed: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  }
  return colors[status]
}

export function getResponseStatusColor(status: ResponseStatus): string {
  const colors: Record<ResponseStatus, string> = {
    invited: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    viewed: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    submitted: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    declined: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  }
  return colors[status]
}
