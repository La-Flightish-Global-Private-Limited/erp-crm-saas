import { encryptObject, decryptObject } from "./encryption"
import { sanitizeLog } from "./sanitize"

export enum IntegrationType {
  CRM = "crm",
  ERP_FINANCE = "erp_finance",
  PAYMENT = "payment",
  MARKETING = "marketing",
  SSO = "sso",
  COMMUNICATION = "communication",
  EMAIL = "email",
  SMS = "sms",
  SHIPPING = "shipping",
  CLOUD_STORAGE = "cloud_storage",
  ANALYTICS = "analytics",
  DOCUMENT_MANAGEMENT = "document_management",
}

export enum IntegrationStatus {
  CONNECTED = "connected",
  DISCONNECTED = "disconnected",
  PENDING = "pending",
  ERROR = "error",
}

export interface Integration {
  id: string
  name: string
  type: IntegrationType
  description: string
  status: IntegrationStatus
  provider: string
  logo?: string
  config?: Record<string, any>
  connectedAt?: string
  lastSyncAt?: string
  features?: string[]
  configFields?: IntegrationConfigField[]
  usageStats?: IntegrationUsageStats
}

export interface IntegrationConfigField {
  name: string
  label: string
  type: "text" | "password" | "url" | "select" | "number"
  required: boolean
  placeholder?: string
  options?: { label: string; value: string }[]
  helpText?: string
}

export interface IntegrationUsageStats {
  totalCalls: number
  successfulCalls: number
  failedCalls: number
  lastCallAt?: string
  averageResponseTime?: number
}

const STORAGE_KEY = "integrations"

export function getIntegrations(): Integration[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : getDefaultIntegrations()
}

export async function getIntegrationsSecure(): Promise<Integration[]> {
  const integrations = getIntegrations()

  // Decrypt sensitive config fields for each integration
  for (const integration of integrations) {
    if (integration.config && integration.configFields) {
      const sensitiveFields = integration.configFields
        .filter((field) => field.type === "password")
        .map((field) => field.name)

      if (sensitiveFields.length > 0) {
        try {
          integration.config = await decryptObject(integration.config, sensitiveFields)
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error'
          console.error(`[v0] Error decrypting integration ${integration.id}:`, sanitizeLog(errorMsg))
        }
      }
    }
  }

  return integrations
}

export function saveIntegration(integration: Integration): void {
  const integrations = getIntegrations()
  const index = integrations.findIndex((i) => i.id === integration.id)

  if (index >= 0) {
    integrations[index] = integration
  } else {
    integrations.push(integration)
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(integrations))
}

export async function saveIntegrationSecure(integration: Integration): Promise<void> {
  const integrationToSave = { ...integration }

  // Encrypt sensitive config fields
  if (integrationToSave.config && integrationToSave.configFields) {
    const sensitiveFields = integrationToSave.configFields
      .filter((field) => field.type === "password")
      .map((field) => field.name)

    if (sensitiveFields.length > 0) {
      try {
        integrationToSave.config = await encryptObject(integrationToSave.config, sensitiveFields)
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error'
        console.error(`[v0] Error encrypting integration ${integration.id}:`, sanitizeLog(errorMsg))
      }
    }
  }

  saveIntegration(integrationToSave)
}

export function deleteIntegration(integrationId: string): void {
  const integrations = getIntegrations()
  const filtered = integrations.filter((i) => i.id !== integrationId)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
}

export function getIntegrationsByType(type: IntegrationType): Integration[] {
  return getIntegrations().filter((i) => i.type === type)
}

function getDefaultIntegrations(): Integration[] {
  return [
    // CRM Integrations
    {
      id: "salesforce",
      name: "Salesforce",
      type: IntegrationType.CRM,
      description: "Sync customer data, leads, and opportunities with Salesforce CRM",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Salesforce",
      logo: "🔵",
    },
    {
      id: "hubspot-crm",
      name: "HubSpot CRM",
      type: IntegrationType.CRM,
      description: "Connect with HubSpot to sync contacts, deals, and activities",
      status: IntegrationStatus.DISCONNECTED,
      provider: "HubSpot",
      logo: "🟠",
    },
    {
      id: "dynamics365",
      name: "Microsoft Dynamics 365",
      type: IntegrationType.CRM,
      description: "Integrate with Microsoft Dynamics 365 for customer relationship management",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Microsoft",
      logo: "🔷",
    },
    {
      id: "zoho-crm",
      name: "Zoho CRM",
      type: IntegrationType.CRM,
      description: "Sync customer data and sales pipeline with Zoho CRM",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Zoho",
      logo: "🟡",
    },

    // ERP & Finance Integrations
    {
      id: "sap",
      name: "SAP",
      type: IntegrationType.ERP_FINANCE,
      description: "Connect with SAP for enterprise resource planning and financial management",
      status: IntegrationStatus.DISCONNECTED,
      provider: "SAP",
      logo: "🔵",
    },
    {
      id: "netsuite",
      name: "Oracle NetSuite",
      type: IntegrationType.ERP_FINANCE,
      description: "Integrate with NetSuite for ERP, CRM, and e-commerce",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Oracle",
      logo: "🔴",
    },
    {
      id: "quickbooks",
      name: "QuickBooks",
      type: IntegrationType.ERP_FINANCE,
      description: "Sync invoices, payments, and financial data with QuickBooks",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Intuit",
      logo: "🟢",
    },
    {
      id: "xero",
      name: "Xero",
      type: IntegrationType.ERP_FINANCE,
      description: "Connect with Xero for accounting and financial management",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Xero",
      logo: "🔵",
    },
    {
      id: "sage-intacct",
      name: "Sage Intacct",
      type: IntegrationType.ERP_FINANCE,
      description: "Integrate with Sage Intacct for cloud financial management",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Sage",
      logo: "🟢",
    },

    // Payment Gateways
    {
      id: "stripe",
      name: "Stripe",
      type: IntegrationType.PAYMENT,
      description: "Accept payments and manage subscriptions with Stripe",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Stripe",
      logo: "🟣",
    },
    {
      id: "paypal",
      name: "PayPal",
      type: IntegrationType.PAYMENT,
      description: "Process payments through PayPal",
      status: IntegrationStatus.DISCONNECTED,
      provider: "PayPal",
      logo: "🔵",
    },
    {
      id: "adyen",
      name: "Adyen",
      type: IntegrationType.PAYMENT,
      description: "Global payment processing with Adyen",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Adyen",
      logo: "🟢",
    },
    {
      id: "square",
      name: "Square",
      type: IntegrationType.PAYMENT,
      description: "Accept payments with Square",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Square",
      logo: "⬛",
    },

    // Marketing Automation
    {
      id: "hubspot-marketing",
      name: "HubSpot Marketing Hub",
      type: IntegrationType.MARKETING,
      description: "Automate marketing campaigns and lead nurturing with HubSpot",
      status: IntegrationStatus.DISCONNECTED,
      provider: "HubSpot",
      logo: "🟠",
    },
    {
      id: "marketo",
      name: "Marketo",
      type: IntegrationType.MARKETING,
      description: "Marketing automation and lead management with Marketo",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Adobe",
      logo: "🟣",
    },
    {
      id: "mailchimp",
      name: "Mailchimp",
      type: IntegrationType.MARKETING,
      description: "Email marketing and automation with Mailchimp",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Mailchimp",
      logo: "🟡",
    },
    {
      id: "braze",
      name: "Braze",
      type: IntegrationType.MARKETING,
      description: "Customer engagement platform for personalized messaging",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Braze",
      logo: "🔴",
    },

    // Email/Communication Integrations
    {
      id: "sendgrid",
      name: "SendGrid",
      type: IntegrationType.EMAIL,
      description: "Transactional and marketing email delivery service",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Twilio SendGrid",
      logo: "📧",
      features: ["Transactional Email", "Marketing Campaigns", "Email Analytics"],
      configFields: [
        {
          name: "apiKey",
          label: "API Key",
          type: "password",
          required: true,
          placeholder: "SG.xxxxxxxxxxxxx",
          helpText: "Get your API key from SendGrid dashboard",
        },
        {
          name: "fromEmail",
          label: "Default From Email",
          type: "text",
          required: true,
          placeholder: "noreply@yourdomain.com",
        },
        {
          name: "fromName",
          label: "Default From Name",
          type: "text",
          required: false,
          placeholder: "Your Company",
        },
      ],
    },
    {
      id: "mailgun",
      name: "Mailgun",
      type: IntegrationType.EMAIL,
      description: "Email automation and delivery service for developers",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Mailgun",
      logo: "📮",
      features: ["Email API", "Email Validation", "Webhooks"],
      configFields: [
        {
          name: "apiKey",
          label: "API Key",
          type: "password",
          required: true,
        },
        {
          name: "domain",
          label: "Domain",
          type: "text",
          required: true,
          placeholder: "mg.yourdomain.com",
        },
        {
          name: "region",
          label: "Region",
          type: "select",
          required: true,
          options: [
            { label: "US", value: "us" },
            { label: "EU", value: "eu" },
          ],
        },
      ],
    },
    {
      id: "postmark",
      name: "Postmark",
      type: IntegrationType.EMAIL,
      description: "Fast and reliable transactional email service",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Postmark",
      logo: "✉️",
      features: ["Transactional Email", "Email Templates", "Bounce Handling"],
      configFields: [
        {
          name: "serverToken",
          label: "Server Token",
          type: "password",
          required: true,
        },
        {
          name: "accountToken",
          label: "Account Token",
          type: "password",
          required: false,
          helpText: "Optional: For account-level operations",
        },
      ],
    },
    {
      id: "aws-ses",
      name: "Amazon SES",
      type: IntegrationType.EMAIL,
      description: "Scalable email sending service from AWS",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Amazon Web Services",
      logo: "📨",
      features: ["High Volume Email", "Cost Effective", "AWS Integration"],
      configFields: [
        {
          name: "accessKeyId",
          label: "AWS Access Key ID",
          type: "password",
          required: true,
        },
        {
          name: "secretAccessKey",
          label: "AWS Secret Access Key",
          type: "password",
          required: true,
        },
        {
          name: "region",
          label: "AWS Region",
          type: "select",
          required: true,
          options: [
            { label: "US East (N. Virginia)", value: "us-east-1" },
            { label: "US West (Oregon)", value: "us-west-2" },
            { label: "EU (Ireland)", value: "eu-west-1" },
          ],
        },
      ],
    },

    // SMS Integrations
    {
      id: "twilio",
      name: "Twilio",
      type: IntegrationType.SMS,
      description: "SMS, voice, and messaging platform",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Twilio",
      logo: "📱",
      features: ["SMS", "Voice", "WhatsApp", "Verify"],
      configFields: [
        {
          name: "accountSid",
          label: "Account SID",
          type: "text",
          required: true,
        },
        {
          name: "authToken",
          label: "Auth Token",
          type: "password",
          required: true,
        },
        {
          name: "phoneNumber",
          label: "Twilio Phone Number",
          type: "text",
          required: true,
          placeholder: "+1234567890",
        },
      ],
    },
    {
      id: "plivo",
      name: "Plivo",
      type: IntegrationType.SMS,
      description: "Cloud communications platform for SMS and voice",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Plivo",
      logo: "💬",
      features: ["SMS API", "Voice API", "Global Coverage"],
      configFields: [
        {
          name: "authId",
          label: "Auth ID",
          type: "text",
          required: true,
        },
        {
          name: "authToken",
          label: "Auth Token",
          type: "password",
          required: true,
        },
      ],
    },
    {
      id: "messagebird",
      name: "MessageBird",
      type: IntegrationType.SMS,
      description: "Omnichannel communication platform",
      status: IntegrationStatus.DISCONNECTED,
      provider: "MessageBird",
      logo: "🐦",
      features: ["SMS", "Voice", "WhatsApp", "Email"],
      configFields: [
        {
          name: "accessKey",
          label: "Access Key",
          type: "password",
          required: true,
        },
      ],
    },

    // Shipping Integrations
    {
      id: "fedex",
      name: "FedEx",
      type: IntegrationType.SHIPPING,
      description: "FedEx shipping and tracking integration",
      status: IntegrationStatus.DISCONNECTED,
      provider: "FedEx",
      logo: "📦",
      features: ["Rate Quotes", "Label Generation", "Tracking"],
      configFields: [
        {
          name: "accountNumber",
          label: "Account Number",
          type: "text",
          required: true,
        },
        {
          name: "meterNumber",
          label: "Meter Number",
          type: "text",
          required: true,
        },
        {
          name: "apiKey",
          label: "API Key",
          type: "password",
          required: true,
        },
        {
          name: "apiSecret",
          label: "API Secret",
          type: "password",
          required: true,
        },
      ],
    },
    {
      id: "ups",
      name: "UPS",
      type: IntegrationType.SHIPPING,
      description: "UPS shipping and logistics integration",
      status: IntegrationStatus.DISCONNECTED,
      provider: "UPS",
      logo: "🚚",
      features: ["Shipping Rates", "Label Printing", "Package Tracking"],
      configFields: [
        {
          name: "username",
          label: "Username",
          type: "text",
          required: true,
        },
        {
          name: "password",
          label: "Password",
          type: "password",
          required: true,
        },
        {
          name: "accessKey",
          label: "Access Key",
          type: "password",
          required: true,
        },
      ],
    },
    {
      id: "shipstation",
      name: "ShipStation",
      type: IntegrationType.SHIPPING,
      description: "Multi-carrier shipping software",
      status: IntegrationStatus.DISCONNECTED,
      provider: "ShipStation",
      logo: "⚓",
      features: ["Multi-Carrier", "Automation", "Branded Tracking"],
      configFields: [
        {
          name: "apiKey",
          label: "API Key",
          type: "password",
          required: true,
        },
        {
          name: "apiSecret",
          label: "API Secret",
          type: "password",
          required: true,
        },
      ],
    },

    // Cloud Storage Integrations
    {
      id: "aws-s3",
      name: "Amazon S3",
      type: IntegrationType.CLOUD_STORAGE,
      description: "Scalable object storage from AWS",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Amazon Web Services",
      logo: "☁️",
      features: ["Object Storage", "Backup", "CDN Integration"],
      configFields: [
        {
          name: "accessKeyId",
          label: "AWS Access Key ID",
          type: "password",
          required: true,
        },
        {
          name: "secretAccessKey",
          label: "AWS Secret Access Key",
          type: "password",
          required: true,
        },
        {
          name: "bucketName",
          label: "Bucket Name",
          type: "text",
          required: true,
        },
        {
          name: "region",
          label: "Region",
          type: "text",
          required: true,
          placeholder: "us-east-1",
        },
      ],
    },
    {
      id: "google-drive",
      name: "Google Drive",
      type: IntegrationType.CLOUD_STORAGE,
      description: "Cloud storage and file sharing from Google",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Google",
      logo: "📁",
      features: ["File Storage", "Collaboration", "Google Workspace Integration"],
      configFields: [
        {
          name: "clientId",
          label: "Client ID",
          type: "text",
          required: true,
        },
        {
          name: "clientSecret",
          label: "Client Secret",
          type: "password",
          required: true,
        },
        {
          name: "refreshToken",
          label: "Refresh Token",
          type: "password",
          required: true,
        },
      ],
    },
    {
      id: "onedrive",
      name: "OneDrive",
      type: IntegrationType.CLOUD_STORAGE,
      description: "Microsoft cloud storage service",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Microsoft",
      logo: "💾",
      features: ["File Storage", "Office 365 Integration", "Sharing"],
      configFields: [
        {
          name: "clientId",
          label: "Application (client) ID",
          type: "text",
          required: true,
        },
        {
          name: "clientSecret",
          label: "Client Secret",
          type: "password",
          required: true,
        },
        {
          name: "tenantId",
          label: "Directory (tenant) ID",
          type: "text",
          required: true,
        },
      ],
    },

    // Analytics Integrations
    {
      id: "google-analytics",
      name: "Google Analytics",
      type: IntegrationType.ANALYTICS,
      description: "Web analytics and reporting platform",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Google",
      logo: "📊",
      features: ["User Analytics", "Event Tracking", "Custom Reports"],
      configFields: [
        {
          name: "measurementId",
          label: "Measurement ID",
          type: "text",
          required: true,
          placeholder: "G-XXXXXXXXXX",
        },
        {
          name: "apiSecret",
          label: "API Secret",
          type: "password",
          required: true,
        },
      ],
    },
    {
      id: "mixpanel",
      name: "Mixpanel",
      type: IntegrationType.ANALYTICS,
      description: "Product analytics for user behavior tracking",
      status: IntegrationStatus.DISCONNECTED,
      provider: "Mixpanel",
      logo: "📈",
      features: ["Event Tracking", "Funnel Analysis", "Cohort Analysis"],
      configFields: [
        {
          name: "projectToken",
          label: "Project Token",
          type: "password",
          required: true,
        },
        {
          name: "apiSecret",
          label: "API Secret",
          type: "password",
          required: true,
        },
      ],
    },

    // Document Management Integrations
    {
      id: "docusign",
      name: "DocuSign",
      type: IntegrationType.DOCUMENT_MANAGEMENT,
      description: "Electronic signature and document management",
      status: IntegrationStatus.DISCONNECTED,
      provider: "DocuSign",
      logo: "✍️",
      features: ["E-Signature", "Document Workflow", "Compliance"],
      configFields: [
        {
          name: "integrationKey",
          label: "Integration Key",
          type: "password",
          required: true,
        },
        {
          name: "userId",
          label: "User ID",
          type: "text",
          required: true,
        },
        {
          name: "accountId",
          label: "Account ID",
          type: "text",
          required: true,
        },
      ],
    },
    {
      id: "pandadoc",
      name: "PandaDoc",
      type: IntegrationType.DOCUMENT_MANAGEMENT,
      description: "Document automation and e-signature platform",
      status: IntegrationStatus.DISCONNECTED,
      provider: "PandaDoc",
      logo: "🐼",
      features: ["Document Templates", "E-Signature", "Payment Collection"],
      configFields: [
        {
          name: "apiKey",
          label: "API Key",
          type: "password",
          required: true,
        },
      ],
    },
  ]
}

export function testIntegrationConnection(integration: Integration): Promise<boolean> {
  // TODO: Implement actual connection testing based on integration type
  // This would make API calls to verify credentials
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(Math.random() > 0.2) // 80% success rate for demo
    }, 1500)
  })
}

export function getIntegrationUsageStats(integrationId: string): IntegrationUsageStats {
  // TODO: Implement actual usage stats retrieval from database
  return {
    totalCalls: Math.floor(Math.random() * 10000),
    successfulCalls: Math.floor(Math.random() * 9500),
    failedCalls: Math.floor(Math.random() * 500),
    lastCallAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
    averageResponseTime: Math.floor(Math.random() * 500) + 100,
  }
}

export function syncIntegration(integrationId: string): Promise<void> {
  // TODO: Implement actual sync logic based on integration type
  return new Promise((resolve) => {
    setTimeout(() => {
      const integrations = getIntegrations()
      const integration = integrations.find((i) => i.id === integrationId)
      if (integration) {
        integration.lastSyncAt = new Date().toISOString()
        saveIntegration(integration)
      }
      resolve()
    }, 2000)
  })
}
