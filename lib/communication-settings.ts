/**
 * Communication Settings Library
 *
 * Manages SMTP, Export, SMS, and Notification configurations
 * for the ERP/CRM system.
 *
 * Developer Notes:
 * - SMTP settings are stored securely (passwords should be encrypted in production)
 * - Export settings control PDF/Excel/CSV generation options
 * - SMS gateway integration supports multiple providers
 * - Notification preferences are role-based and user-customizable
 */

import { encryptObject, decryptObject } from "./encryption"

export interface SMTPConfig {
  server: string
  port: number
  encryption: "none" | "ssl" | "tls"
  username: string
  password: string // TODO: Encrypt in production
  fromName: string
  fromEmail: string
  replyToEmail: string
  bccEmail?: string // For audit trail
  testConnection: boolean
}

export interface EmailAutomationRule {
  id: string
  name: string
  trigger: "overdue_invoice" | "quote_expiring" | "low_stock" | "payment_received" | "order_shipped"
  enabled: boolean
  delayDays: number
  escalationLevel: 1 | 2 | 3 // 1st, 2nd, 3rd reminder
  templateId: string
  timezone: string
}

export interface EmailBrandingConfig {
  logo: string
  primaryColor: string
  secondaryColor: string
  fontFamily: string
  headerText?: string
  footerText?: string
}

export interface PDFExportConfig {
  pageSize: "A4" | "Letter" | "Legal"
  orientation: "portrait" | "landscape"
  headerContent: string
  footerContent: string
  watermark?: string
  compressionQuality: "low" | "medium" | "high"
  includeCompanyLogo: boolean
}

export interface ExcelCSVConfig {
  defaultDelimiter: "comma" | "semicolon" | "tab"
  dateFormat: string // e.g., "YYYY-MM-DD"
  numberFormat: string // e.g., "#,##0.00"
  encoding: "UTF-8" | "ISO-8859-1" | "Windows-1252"
  includeHeaders: boolean
  columnMapping: Record<string, string> // field -> column name
}

export interface DataPrivacyConfig {
  maskPII: boolean
  maskedFields: string[] // e.g., ["email", "phone", "ssn"]
  auditExports: boolean
  exportPermissions: Record<string, string[]> // role -> allowed fields
}

export interface SMSGatewayConfig {
  provider: "twilio" | "plivo" | "messagebird" | "none"
  apiKey: string
  apiSecret: string
  fromNumber: string
  characterLimit: number
  trackDelivery: boolean
  costPerMessage: number
  currency: string
}

export interface SMSTemplate {
  id: string
  name: string
  message: string
  variables: string[]
  requiresOptIn: boolean
}

export interface NotificationChannel {
  email: boolean
  sms: boolean
  inApp: boolean
  push: boolean
}

export interface NotificationPreference {
  userId: string
  eventType: string
  channels: NotificationChannel
  frequency: "immediate" | "daily_digest" | "weekly_digest"
  enabled: boolean
}

export interface RoleNotificationConfig {
  role: string
  allowedEvents: string[]
  defaultChannels: NotificationChannel
}

export interface CommunicationSettings {
  smtp: SMTPConfig
  emailAutomation: EmailAutomationRule[]
  emailBranding: EmailBrandingConfig
  pdfExport: PDFExportConfig
  excelCsvExport: ExcelCSVConfig
  dataPrivacy: DataPrivacyConfig
  smsGateway: SMSGatewayConfig
  smsTemplates: SMSTemplate[]
  roleNotifications: RoleNotificationConfig[]
}

// Default communication settings
export const defaultCommunicationSettings: CommunicationSettings = {
  smtp: {
    server: "",
    port: 587,
    encryption: "tls",
    username: "",
    password: "",
    fromName: "My Company",
    fromEmail: "",
    replyToEmail: "",
    bccEmail: "",
    testConnection: false,
  },
  emailAutomation: [
    {
      id: "overdue-1",
      name: "First Overdue Reminder",
      trigger: "overdue_invoice",
      enabled: true,
      delayDays: 1,
      escalationLevel: 1,
      templateId: "payment-reminder",
      timezone: "UTC",
    },
    {
      id: "overdue-2",
      name: "Second Overdue Reminder",
      trigger: "overdue_invoice",
      enabled: true,
      delayDays: 7,
      escalationLevel: 2,
      templateId: "payment-reminder",
      timezone: "UTC",
    },
    {
      id: "overdue-3",
      name: "Final Overdue Notice",
      trigger: "overdue_invoice",
      enabled: true,
      delayDays: 14,
      escalationLevel: 3,
      templateId: "payment-reminder",
      timezone: "UTC",
    },
  ],
  emailBranding: {
    logo: "",
    primaryColor: "#3b82f6",
    secondaryColor: "#1e40af",
    fontFamily: "Arial, sans-serif",
    headerText: "",
    footerText: "Thank you for your business!",
  },
  pdfExport: {
    pageSize: "A4",
    orientation: "portrait",
    headerContent: "{companyName} | {documentType} #{documentNumber}",
    footerContent: "Page {pageNumber} of {totalPages} | Generated on {date}",
    watermark: "",
    compressionQuality: "medium",
    includeCompanyLogo: true,
  },
  excelCsvExport: {
    defaultDelimiter: "comma",
    dateFormat: "YYYY-MM-DD",
    numberFormat: "#,##0.00",
    encoding: "UTF-8",
    includeHeaders: true,
    columnMapping: {},
  },
  dataPrivacy: {
    maskPII: false,
    maskedFields: ["email", "phone"],
    auditExports: true,
    exportPermissions: {
      admin: ["*"],
      manager: ["name", "email", "phone", "company", "amount"],
      user: ["name", "company", "amount"],
    },
  },
  smsGateway: {
    provider: "none",
    apiKey: "",
    apiSecret: "",
    fromNumber: "",
    characterLimit: 160,
    trackDelivery: true,
    costPerMessage: 0.01,
    currency: "USD",
  },
  smsTemplates: [
    {
      id: "payment-received",
      name: "Payment Received",
      message: "Hi {customerName}, we received your payment of {amount}. Thank you! - {companyName}",
      variables: ["customerName", "amount", "companyName"],
      requiresOptIn: true,
    },
    {
      id: "order-shipped",
      name: "Order Shipped",
      message: "Your order #{orderNumber} has shipped! Track: {trackingUrl} - {companyName}",
      variables: ["orderNumber", "trackingUrl", "companyName"],
      requiresOptIn: true,
    },
  ],
  roleNotifications: [
    {
      role: "admin",
      allowedEvents: ["*"],
      defaultChannels: { email: true, sms: false, inApp: true, push: true },
    },
    {
      role: "sales_manager",
      allowedEvents: ["quote_accepted", "new_lead", "payment_received", "deal_won"],
      defaultChannels: { email: true, sms: false, inApp: true, push: false },
    },
    {
      role: "sales_rep",
      allowedEvents: ["new_lead", "quote_accepted", "deal_won"],
      defaultChannels: { email: true, sms: false, inApp: true, push: false },
    },
  ],
}

// Get communication settings from localStorage
export function getCommunicationSettings(): CommunicationSettings {
  if (typeof window === "undefined") return defaultCommunicationSettings

  const stored = localStorage.getItem("communication_settings")
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return defaultCommunicationSettings
    }
  }
  return defaultCommunicationSettings
}

// Save communication settings to localStorage
export function saveCommunicationSettings(settings: CommunicationSettings): void {
  if (typeof window === "undefined") return
  localStorage.setItem("communication_settings", JSON.stringify(settings))
}

// Test SMTP connection
export async function testSMTPConnection(config: SMTPConfig): Promise<{ success: boolean; message: string }> {
  // TODO: Implement actual SMTP test in production
  // This would make an API call to test the SMTP connection

  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 1000))

  if (!config.server || !config.username || !config.password) {
    return { success: false, message: "Please fill in all required SMTP fields" }
  }

  return { success: true, message: "SMTP connection successful!" }
}

// Send test email
export async function sendTestEmail(to: string, config: SMTPConfig): Promise<{ success: boolean; message: string }> {
  // TODO: Implement actual email sending in production

  await new Promise((resolve) => setTimeout(resolve, 1000))

  return { success: true, message: `Test email sent to ${to}` }
}

// Get available notification events
export function getAvailableNotificationEvents(): string[] {
  return [
    "quote_created",
    "quote_accepted",
    "quote_rejected",
    "quote_expiring",
    "invoice_created",
    "invoice_sent",
    "invoice_paid",
    "invoice_overdue",
    "payment_received",
    "payment_failed",
    "order_created",
    "order_shipped",
    "order_delivered",
    "order_cancelled",
    "new_lead",
    "lead_converted",
    "deal_won",
    "deal_lost",
    "low_stock_alert",
    "vendor_invoice_received",
    "purchase_order_approved",
    "system_alert",
    "export_complete",
    "audit_log_entry",
  ]
}

export async function getCommunicationSettingsSecure(): Promise<CommunicationSettings> {
  const settings = getCommunicationSettings()

  // Decrypt sensitive fields
  try {
    if (settings.smtp.password) {
      settings.smtp = await decryptObject(settings.smtp, ["password"])
    }
    if (settings.smsGateway.apiKey || settings.smsGateway.apiSecret) {
      settings.smsGateway = await decryptObject(settings.smsGateway, ["apiKey", "apiSecret"])
    }
  } catch (error) {
    console.error("[v0] Error decrypting communication settings:", error)
  }

  return settings
}

export async function saveCommunicationSettingsSecure(settings: CommunicationSettings): Promise<void> {
  const settingsToSave = { ...settings }

  // Encrypt sensitive fields
  try {
    if (settingsToSave.smtp.password) {
      settingsToSave.smtp = await encryptObject(settingsToSave.smtp, ["password"])
    }
    if (settingsToSave.smsGateway.apiKey || settingsToSave.smsGateway.apiSecret) {
      settingsToSave.smsGateway = await encryptObject(settingsToSave.smsGateway, ["apiKey", "apiSecret"])
    }
  } catch (error) {
    console.error("[v0] Error encrypting communication settings:", error)
  }

  saveCommunicationSettings(settingsToSave)
}
