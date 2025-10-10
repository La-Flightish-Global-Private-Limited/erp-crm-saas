export type SocialChannel = "instagram" | "facebook" | "whatsapp" | "email" | "sms"

export interface SocialIntegrationConfig {
  id: string
  channel: SocialChannel
  name: string
  enabled: boolean
  credentials: {
    apiKey?: string
    apiSecret?: string
    accessToken?: string
    phoneNumberId?: string
    businessAccountId?: string
    appId?: string
    appSecret?: string
    smtpHost?: string
    smtpPort?: number
    smtpUser?: string
    smtpPassword?: string
    imapHost?: string
    imapPort?: number
  }
  webhookUrl?: string
  lastSync?: string
  status: "active" | "inactive" | "error"
  errorMessage?: string
  tenantId: string
}

const STORAGE_KEY = "erp_social_integrations"

export function getSocialIntegrations(tenantId: string): SocialIntegrationConfig[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return []
  const all = JSON.parse(data) as SocialIntegrationConfig[]
  return all.filter((i) => i.tenantId === tenantId)
}

export function saveSocialIntegration(config: SocialIntegrationConfig): void {
  if (typeof window === "undefined") return
  const integrations = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as SocialIntegrationConfig[]
  const index = integrations.findIndex((i) => i.id === config.id)
  if (index !== -1) {
    integrations[index] = config
  } else {
    integrations.push(config)
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(integrations))
}

export function deleteSocialIntegration(id: string): void {
  if (typeof window === "undefined") return
  const integrations = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as SocialIntegrationConfig[]
  const filtered = integrations.filter((i) => i.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
}

export function testSocialIntegration(config: SocialIntegrationConfig): Promise<{ success: boolean; message: string }> {
  // Simulate API test
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: `Successfully connected to ${config.name}`,
      })
    }, 1000)
  })
}

export function syncMessages(config: SocialIntegrationConfig): Promise<{ success: boolean; count: number }> {
  // Simulate message sync
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        count: Math.floor(Math.random() * 20),
      })
    }, 2000)
  })
}

export function getChannelInstructions(channel: SocialChannel): string[] {
  const instructions: Record<SocialChannel, string[]> = {
    instagram: [
      "Go to Facebook Developer Portal and create a new app",
      "Add Instagram Graph API product to your app",
      "Generate an access token with instagram_basic and instagram_manage_messages permissions",
      "Get your Instagram Business Account ID",
      "Configure webhook URL to receive incoming messages",
      "Subscribe to messages webhook event",
    ],
    facebook: [
      "Create a Facebook App in the Developer Portal",
      "Add Messenger product to your app",
      "Generate a Page Access Token for your Facebook Page",
      "Get your Page ID from Facebook Page settings",
      "Set up webhook URL to receive messages",
      "Subscribe to messages and messaging_postbacks events",
    ],
    whatsapp: [
      "Sign up for WhatsApp Business API",
      "Get your Phone Number ID from WhatsApp Manager",
      "Generate a permanent access token",
      "Get your Business Account ID",
      "Configure webhook URL for incoming messages",
      "Verify webhook with the provided token",
    ],
    email: [
      "Get SMTP server details from your email provider",
      "Enable IMAP access in your email account settings",
      "Generate an app-specific password if using 2FA",
      "Configure SMTP settings (host, port, username, password)",
      "Configure IMAP settings for receiving emails",
      "Test connection to ensure proper configuration",
    ],
    sms: [
      "Sign up for an SMS gateway service (Twilio, Vonage, etc.)",
      "Get your Account SID and Auth Token",
      "Purchase a phone number for sending/receiving SMS",
      "Configure webhook URL for incoming messages",
      "Set up message routing rules",
      "Test with a sample message",
    ],
  }
  return instructions[channel]
}
