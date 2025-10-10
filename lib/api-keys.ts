/**
 * API Key Management Library
 *
 * Developer Notes:
 * - Manages API keys for external access to the platform
 * - Supports key generation, revocation, and permission scoping
 * - Keys are stored with creation date and last used tracking
 * - In production, keys should be hashed and stored securely in database
 */

export interface APIKey {
  id: string
  name: string
  key: string
  permissions: string[]
  createdAt: string
  lastUsedAt?: string
  expiresAt?: string
  status: "active" | "revoked"
  createdBy: string
}

export interface Webhook {
  id: string
  name: string
  url: string
  events: string[]
  secret: string
  status: "active" | "inactive"
  createdAt: string
  lastTriggeredAt?: string
  failureCount: number
}

const API_KEYS_STORAGE_KEY = "api_keys"
const WEBHOOKS_STORAGE_KEY = "webhooks"

// API Key Management
export function getAPIKeys(): APIKey[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(API_KEYS_STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

export function createAPIKey(data: Omit<APIKey, "id" | "key" | "createdAt" | "status">): APIKey {
  const apiKey: APIKey = {
    ...data,
    id: `key_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    key: generateAPIKey(),
    createdAt: new Date().toISOString(),
    status: "active",
  }

  const keys = getAPIKeys()
  keys.push(apiKey)
  localStorage.setItem(API_KEYS_STORAGE_KEY, JSON.stringify(keys))

  return apiKey
}

export function revokeAPIKey(keyId: string): void {
  const keys = getAPIKeys()
  const updated = keys.map((k) => (k.id === keyId ? { ...k, status: "revoked" as const } : k))
  localStorage.setItem(API_KEYS_STORAGE_KEY, JSON.stringify(updated))
}

export function deleteAPIKey(keyId: string): void {
  const keys = getAPIKeys()
  const filtered = keys.filter((k) => k.id !== keyId)
  localStorage.setItem(API_KEYS_STORAGE_KEY, JSON.stringify(filtered))
}

function generateAPIKey(): string {
  const prefix = "sk_live_"
  const randomPart = Array.from({ length: 32 }, () =>
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(Math.random() * 62)),
  ).join("")
  return prefix + randomPart
}

// Webhook Management
export function getWebhooks(): Webhook[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(WEBHOOKS_STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

export function createWebhook(data: Omit<Webhook, "id" | "secret" | "createdAt" | "failureCount">): Webhook {
  const webhook: Webhook = {
    ...data,
    id: `wh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    secret: generateWebhookSecret(),
    createdAt: new Date().toISOString(),
    failureCount: 0,
  }

  const webhooks = getWebhooks()
  webhooks.push(webhook)
  localStorage.setItem(WEBHOOKS_STORAGE_KEY, JSON.stringify(webhooks))

  return webhook
}

export function updateWebhook(webhookId: string, updates: Partial<Webhook>): void {
  const webhooks = getWebhooks()
  const updated = webhooks.map((w) => (w.id === webhookId ? { ...w, ...updates } : w))
  localStorage.setItem(WEBHOOKS_STORAGE_KEY, JSON.stringify(updated))
}

export function deleteWebhook(webhookId: string): void {
  const webhooks = getWebhooks()
  const filtered = webhooks.filter((w) => w.id !== webhookId)
  localStorage.setItem(WEBHOOKS_STORAGE_KEY, JSON.stringify(filtered))
}

function generateWebhookSecret(): string {
  return `whsec_${Array.from({ length: 32 }, () =>
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(Math.random() * 62)),
  ).join("")}`
}

// Available webhook events
export const WEBHOOK_EVENTS = [
  { value: "lead.created", label: "Lead Created" },
  { value: "lead.updated", label: "Lead Updated" },
  { value: "lead.converted", label: "Lead Converted" },
  { value: "contact.created", label: "Contact Created" },
  { value: "contact.updated", label: "Contact Updated" },
  { value: "deal.created", label: "Deal Created" },
  { value: "deal.updated", label: "Deal Updated" },
  { value: "deal.won", label: "Deal Won" },
  { value: "deal.lost", label: "Deal Lost" },
  { value: "quote.created", label: "Quote Created" },
  { value: "quote.accepted", label: "Quote Accepted" },
  { value: "order.created", label: "Order Created" },
  { value: "order.fulfilled", label: "Order Fulfilled" },
  { value: "invoice.created", label: "Invoice Created" },
  { value: "invoice.paid", label: "Invoice Paid" },
  { value: "payment.received", label: "Payment Received" },
  { value: "vendor.created", label: "Vendor Created" },
  { value: "vendor.updated", label: "Vendor Updated" },
]

// Available API permissions
export const API_PERMISSIONS = [
  { value: "leads:read", label: "Read Leads" },
  { value: "leads:write", label: "Write Leads" },
  { value: "contacts:read", label: "Read Contacts" },
  { value: "contacts:write", label: "Write Contacts" },
  { value: "deals:read", label: "Read Deals" },
  { value: "deals:write", label: "Write Deals" },
  { value: "quotes:read", label: "Read Quotes" },
  { value: "quotes:write", label: "Write Quotes" },
  { value: "orders:read", label: "Read Orders" },
  { value: "orders:write", label: "Write Orders" },
  { value: "invoices:read", label: "Read Invoices" },
  { value: "invoices:write", label: "Write Invoices" },
  { value: "payments:read", label: "Read Payments" },
  { value: "payments:write", label: "Write Payments" },
  { value: "vendors:read", label: "Read Vendors" },
  { value: "vendors:write", label: "Write Vendors" },
  { value: "inventory:read", label: "Read Inventory" },
  { value: "inventory:write", label: "Write Inventory" },
]
