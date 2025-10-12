export interface VendorDocument {
  id: string
  vendorId: string
  type: "w9" | "insurance" | "license" | "msa" | "certification" | "other"
  name: string
  fileUrl: string
  expiryDate?: string
  uploadedAt: string
  uploadedBy: string
}

export interface VendorContact {
  id: string
  name: string
  role: string
  email: string
  phone: string
  isPrimary: boolean
}

export interface VendorContract {
  id: string
  vendorId: string
  name: string
  startDate: string
  endDate: string
  renewalDate?: string
  value: number
  currency: string
  terms: string
  sla?: string
  status: "active" | "expired" | "pending"
}

export interface VendorPerformance {
  vendorId: string
  qualityScore: number // 1-5
  deliveryScore: number // 1-5
  serviceScore: number // 1-5
  overallScore: number // 1-5
  onTimeDeliveryRate: number // percentage
  defectRate: number // percentage
  responseTime: number // hours
  lastReviewDate: string
}

export interface VendorActivity {
  id: string
  vendorId: string
  type: "email" | "call" | "meeting" | "issue" | "note"
  subject: string
  description: string
  createdAt: string
  createdBy: string
}

export interface Vendor {
  id: string
  name: string
  legalName: string
  dba?: string
  status: "prospective" | "in-review" | "approved" | "active" | "on-hold" | "blocked" | "inactive"

  // Contact Information
  website?: string
  primaryContact: VendorContact
  additionalContacts: VendorContact[]

  // Addresses
  physicalAddress: {
    street: string
    city: string
    state: string
    zip: string
    country: string
  }
  billingAddress: {
    street: string
    city: string
    state: string
    zip: string
    country: string
  }

  // Tax & Legal
  taxId: string
  businessRegistrationNumber?: string
  dunsNumber?: string

  // Financial
  paymentTerms: string
  paymentMethod: "ach" | "wire" | "check" | "credit-card"
  currency: string
  bankAccountToken?: string // Tokenized for security

  // Categorization
  category: string
  tags: string[]

  // Certifications
  certifications: string[] // e.g., 'minority-owned', 'woman-owned', 'veteran-owned'

  // Performance
  performance?: VendorPerformance

  // Metadata
  createdAt: string
  createdBy: string
  updatedAt: string
  updatedBy: string
}

// Mock data
const vendors: Vendor[] = [
  {
    id: "1",
    name: "Acme Supplies Inc.",
    legalName: "Acme Supplies Incorporated",
    dba: "Acme Supplies",
    status: "active",
    website: "https://acmesupplies.com",
    primaryContact: {
      id: "1",
      name: "John Smith",
      role: "Account Manager",
      email: "john@acmesupplies.com",
      phone: "+1-555-0100",
      isPrimary: true,
    },
    additionalContacts: [],
    physicalAddress: {
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      country: "USA",
    },
    billingAddress: {
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      country: "USA",
    },
    taxId: "12-3456789",
    businessRegistrationNumber: "NY-123456",
    paymentTerms: "Net 30",
    paymentMethod: "ach",
    currency: "USD",
    category: "Office Supplies",
    tags: ["supplies", "office"],
    certifications: ["minority-owned"],
    performance: {
      vendorId: "1",
      qualityScore: 4.5,
      deliveryScore: 4.8,
      serviceScore: 4.6,
      overallScore: 4.6,
      onTimeDeliveryRate: 96,
      defectRate: 2,
      responseTime: 4,
      lastReviewDate: new Date().toISOString(),
    },
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
    createdBy: "admin",
    updatedAt: new Date().toISOString(),
    updatedBy: "admin",
  },
]

const vendorDocuments: VendorDocument[] = [
  {
    id: "1",
    vendorId: "1",
    type: "w9",
    name: "W-9 Form 2024",
    fileUrl: "/documents/w9-acme.pdf",
    uploadedAt: new Date().toISOString(),
    uploadedBy: "admin",
  },
  {
    id: "2",
    vendorId: "1",
    type: "insurance",
    name: "Certificate of Insurance",
    fileUrl: "/documents/coi-acme.pdf",
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    uploadedAt: new Date().toISOString(),
    uploadedBy: "admin",
  },
]

const vendorContracts: VendorContract[] = [
  {
    id: "1",
    vendorId: "1",
    name: "Master Service Agreement 2024",
    startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + 275 * 24 * 60 * 60 * 1000).toISOString(),
    renewalDate: new Date(Date.now() + 245 * 24 * 60 * 60 * 1000).toISOString(),
    value: 50000,
    currency: "USD",
    terms: "Annual contract with quarterly reviews",
    sla: "99.5% uptime, 24-hour response time",
    status: "active",
  },
]

const vendorActivities: VendorActivity[] = [
  {
    id: "1",
    vendorId: "1",
    type: "meeting",
    subject: "Quarterly Business Review",
    description: "Discussed performance metrics and upcoming projects",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdBy: "admin",
  },
]

import { vendorsApi } from './api'

// CRUD operations
export async function getVendors(): Promise<Vendor[]> {
  try {
    const data = await vendorsApi.getAll()
    return data as any
  } catch {
    return vendors
  }
}

export async function getVendor(id: string): Promise<Vendor | undefined> {
  try {
    const data = await vendorsApi.getById(Number(id))
    return data as any
  } catch {
    return vendors.find((v) => v.id === id)
  }
}

export async function createVendor(vendor: Omit<Vendor, "id" | "createdAt" | "updatedAt">): Promise<Vendor> {
  try {
    const data = await vendorsApi.create(vendor as any)
    return data as any
  } catch {
    const newVendor: Vendor = {
      ...vendor,
      id: String(vendors.length + 1),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    vendors.push(newVendor)
    return newVendor
  }
}

export async function updateVendor(id: string, updates: Partial<Vendor>): Promise<Vendor | undefined> {
  try {
    const data = await vendorsApi.update(Number(id), updates as any)
    return data as any
  } catch {
    const index = vendors.findIndex((v) => v.id === id)
    if (index === -1) return undefined
    vendors[index] = {
      ...vendors[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    return vendors[index]
  }
}

export async function deleteVendor(id: string): Promise<boolean> {
  try {
    await vendorsApi.delete(Number(id))
    return true
  } catch {
    const index = vendors.findIndex((v) => v.id === id)
    if (index === -1) return false
    vendors.splice(index, 1)
    return true
  }
}

// Document operations
export function getVendorDocuments(vendorId: string): VendorDocument[] {
  return vendorDocuments.filter((d) => d.vendorId === vendorId)
}

export function addVendorDocument(doc: Omit<VendorDocument, "id">): VendorDocument {
  const newDoc: VendorDocument = {
    ...doc,
    id: String(vendorDocuments.length + 1),
  }
  vendorDocuments.push(newDoc)
  return newDoc
}

export function deleteVendorDocument(id: string): boolean {
  const index = vendorDocuments.findIndex((d) => d.id === id)
  if (index === -1) return false
  vendorDocuments.splice(index, 1)
  return true
}

// Contract operations
export function getVendorContracts(vendorId: string): VendorContract[] {
  return vendorContracts.filter((c) => c.vendorId === vendorId)
}

export function addVendorContract(contract: Omit<VendorContract, "id">): VendorContract {
  const newContract: VendorContract = {
    ...contract,
    id: String(vendorContracts.length + 1),
  }
  vendorContracts.push(newContract)
  return newContract
}

export function updateVendorContract(id: string, updates: Partial<VendorContract>): VendorContract | undefined {
  const index = vendorContracts.findIndex((c) => c.id === id)
  if (index === -1) return undefined
  vendorContracts[index] = { ...vendorContracts[index], ...updates }
  return vendorContracts[index]
}

// Activity operations
export function getVendorActivities(vendorId: string): VendorActivity[] {
  return vendorActivities.filter((a) => a.vendorId === vendorId)
}

export function addVendorActivity(activity: Omit<VendorActivity, "id">): VendorActivity {
  const newActivity: VendorActivity = {
    ...activity,
    id: String(vendorActivities.length + 1),
  }
  vendorActivities.push(newActivity)
  return newActivity
}

// Performance operations
export function updateVendorPerformance(vendorId: string, performance: VendorPerformance): void {
  const vendor = vendors.find((v) => v.id === vendorId)
  if (vendor) {
    vendor.performance = performance
    vendor.updatedAt = new Date().toISOString()
  }
}

// Helper functions
export function getVendorsByStatus(status: Vendor["status"]): Vendor[] {
  return vendors.filter((v) => v.status === status)
}

export function getExpiringDocuments(daysAhead = 30): VendorDocument[] {
  const futureDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000)
  return vendorDocuments.filter((d) => {
    if (!d.expiryDate) return false
    return new Date(d.expiryDate) <= futureDate
  })
}

export function getExpiringContracts(daysAhead = 30): VendorContract[] {
  const futureDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000)
  return vendorContracts.filter((c) => {
    return new Date(c.endDate) <= futureDate && c.status === "active"
  })
}
