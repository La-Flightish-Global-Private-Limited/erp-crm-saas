export interface APIKey {
  id: string
  name: string
  key: string
  secret: string
  permissions: string[]
  createdAt: string
  lastUsed?: string
  status: "active" | "revoked"
  tenantId: string
}

export interface Webhook {
  id: string
  name: string
  url: string
  events: WebhookEvent[]
  status: "active" | "paused"
  secret: string
  createdAt: string
  lastTriggered?: string
  tenantId: string
}

export type WebhookEvent =
  | "contact.created"
  | "contact.updated"
  | "contact.deleted"
  | "lead.created"
  | "lead.updated"
  | "lead.status_changed"
  | "deal.created"
  | "deal.updated"
  | "deal.won"
  | "deal.lost"
  | "order.created"
  | "order.updated"
  | "order.shipped"
  | "invoice.created"
  | "invoice.paid"
  | "user.created"

export interface WebhookLog {
  id: string
  webhookId: string
  event: WebhookEvent
  payload: any
  response: {
    status: number
    body: string
  }
  timestamp: string
  success: boolean
}

// API Key Management
export function generateAPIKey(): string {
  return "sk_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export function generateAPISecret(): string {
  return "sec_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export function getAPIKeys(tenantId: string): APIKey[] {
  const keys = localStorage.getItem(`api_keys_${tenantId}`)
  return keys ? JSON.parse(keys) : []
}

export function createAPIKey(tenantId: string, name: string, permissions: string[]): APIKey {
  const keys = getAPIKeys(tenantId)
  const newKey: APIKey = {
    id: Date.now().toString(),
    name,
    key: generateAPIKey(),
    secret: generateAPISecret(),
    permissions,
    createdAt: new Date().toISOString(),
    status: "active",
    tenantId,
  }
  keys.push(newKey)
  localStorage.setItem(`api_keys_${tenantId}`, JSON.stringify(keys))
  return newKey
}

export function revokeAPIKey(tenantId: string, keyId: string): void {
  const keys = getAPIKeys(tenantId)
  const updatedKeys = keys.map((k) => (k.id === keyId ? { ...k, status: "revoked" as const } : k))
  localStorage.setItem(`api_keys_${tenantId}`, JSON.stringify(updatedKeys))
}

// Webhook Management
export function getWebhooks(tenantId: string): Webhook[] {
  const webhooks = localStorage.getItem(`webhooks_${tenantId}`)
  return webhooks ? JSON.parse(webhooks) : []
}

export function createWebhook(
  tenantId: string,
  webhook: Omit<Webhook, "id" | "createdAt" | "secret" | "tenantId">,
): Webhook {
  const webhooks = getWebhooks(tenantId)
  const newWebhook: Webhook = {
    ...webhook,
    id: Date.now().toString(),
    secret: "whsec_" + Math.random().toString(36).substring(2, 15),
    createdAt: new Date().toISOString(),
    tenantId,
  }
  webhooks.push(newWebhook)
  localStorage.setItem(`webhooks_${tenantId}`, JSON.stringify(webhooks))
  return newWebhook
}

export function updateWebhook(tenantId: string, webhookId: string, updates: Partial<Webhook>): void {
  const webhooks = getWebhooks(tenantId)
  const updatedWebhooks = webhooks.map((w) => (w.id === webhookId ? { ...w, ...updates } : w))
  localStorage.setItem(`webhooks_${tenantId}`, JSON.stringify(updatedWebhooks))
}

export function deleteWebhook(tenantId: string, webhookId: string): void {
  const webhooks = getWebhooks(tenantId)
  const filtered = webhooks.filter((w) => w.id !== webhookId)
  localStorage.setItem(`webhooks_${tenantId}`, JSON.stringify(filtered))
}

// Webhook Trigger (simulated)
export async function triggerWebhook(tenantId: string, event: WebhookEvent, payload: any): Promise<void> {
  const webhooks = getWebhooks(tenantId).filter((w) => w.status === "active" && w.events.includes(event))

  for (const webhook of webhooks) {
    try {
      // Validate and sanitize payload before processing
      // In production, use schema validation (e.g., Zod) to validate webhook payload structure
      const sanitizedPayload = JSON.parse(JSON.stringify(payload))
      
      // Validate webhook URL format
      try {
        const url = new URL(webhook.url)
        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('Invalid webhook URL protocol')
        }
      } catch (error) {
        throw new Error('Invalid webhook URL format')
      }
      
      // In a real implementation, this would make an actual HTTP request
      // Note: Use proper logging service with sanitization in production
      
      // Log the webhook trigger
      const log: WebhookLog = {
        id: Date.now().toString(),
        webhookId: webhook.id,
        event,
        payload: sanitizedPayload,
        response: { status: 200, body: "OK" },
        timestamp: new Date().toISOString(),
        success: true,
      }

      // Update last triggered time
      updateWebhook(tenantId, webhook.id, { lastTriggered: new Date().toISOString() })
    } catch (error) {
      // Log errors to proper logging service in production
    }
  }
}
