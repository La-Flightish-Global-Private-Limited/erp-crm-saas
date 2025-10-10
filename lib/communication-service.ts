/**
 * Unified Communication Service
 * Email, SMS, WhatsApp, and Social Media integrations
 */

interface EmailConfig {
  host: string
  port: number
  secure: boolean
  username: string
  password: string
}

interface SMSConfig {
  provider: "twilio" | "aws-sns" | "custom"
  apiKey: string
  apiSecret: string
  fromNumber: string
}

interface WhatsAppConfig {
  businessId: string
  accessToken: string
  phoneNumberId: string
}

interface CommunicationTemplate {
  id: string
  name: string
  type: "email" | "sms" | "whatsapp"
  subject?: string
  content: string
  variables: string[]
}

const TEMPLATES_KEY = "erp_communication_templates"
const CONFIG_KEY = "erp_communication_config"

export async function sendEmail(
  to: string | string[],
  subject: string,
  content: string,
  templateId?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // In production, integrate with actual SMTP service
  console.log("Sending email:", { to, subject, content, templateId })
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  return {
    success: true,
    messageId: `email_${Date.now()}`
  }
}

export async function sendSMS(
  to: string,
  message: string,
  templateId?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // In production, integrate with SMS gateway
  console.log("Sending SMS:", { to, message, templateId })
  
  await new Promise(resolve => setTimeout(resolve, 500))
  
  return {
    success: true,
    messageId: `sms_${Date.now()}`
  }
}

export async function sendWhatsApp(
  to: string,
  message: string,
  templateId?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // In production, integrate with WhatsApp Business API
  console.log("Sending WhatsApp:", { to, message, templateId })
  
  await new Promise(resolve => setTimeout(resolve, 800))
  
  return {
    success: true,
    messageId: `whatsapp_${Date.now()}`
  }
}

export function getTemplates(type?: "email" | "sms" | "whatsapp"): CommunicationTemplate[] {
  if (typeof window === "undefined") return []
  
  const data = localStorage.getItem(TEMPLATES_KEY)
  const templates = data ? JSON.parse(data) : getDefaultTemplates()
  
  return type ? templates.filter((t: CommunicationTemplate) => t.type === type) : templates
}

export function saveTemplate(template: CommunicationTemplate): void {
  if (typeof window === "undefined") return
  
  const templates = getTemplates()
  const index = templates.findIndex(t => t.id === template.id)
  
  if (index !== -1) {
    templates[index] = template
  } else {
    templates.push(template)
  }
  
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates))
}

export function renderTemplate(
  templateId: string,
  variables: Record<string, string>
): { subject?: string; content: string } | null {
  const template = getTemplates().find(t => t.id === templateId)
  if (!template) return null
  
  let content = template.content
  let subject = template.subject
  
  // Replace variables
  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{{${key}}}`
    content = content.replace(new RegExp(placeholder, 'g'), value)
    if (subject) {
      subject = subject.replace(new RegExp(placeholder, 'g'), value)
    }
  })
  
  return { subject, content }
}

export async function sendBulkCommunication(
  recipients: Array<{ to: string; variables?: Record<string, string> }>,
  templateId: string,
  type: "email" | "sms" | "whatsapp"
): Promise<{ sent: number; failed: number; results: Array<{ to: string; success: boolean; error?: string }> }> {
  const results = []
  let sent = 0
  let failed = 0
  
  for (const recipient of recipients) {
    try {
      const rendered = renderTemplate(templateId, recipient.variables || {})
      if (!rendered) throw new Error("Template not found")
      
      let result
      switch (type) {
        case "email":
          result = await sendEmail(recipient.to, rendered.subject || "", rendered.content, templateId)
          break
        case "sms":
          result = await sendSMS(recipient.to, rendered.content, templateId)
          break
        case "whatsapp":
          result = await sendWhatsApp(recipient.to, rendered.content, templateId)
          break
      }
      
      if (result.success) {
        sent++
      } else {
        failed++
      }
      
      results.push({
        to: recipient.to,
        success: result.success,
        error: result.error
      })
    } catch (error) {
      failed++
      results.push({
        to: recipient.to,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      })
    }
  }
  
  return { sent, failed, results }
}

function getDefaultTemplates(): CommunicationTemplate[] {
  return [
    {
      id: "welcome_email",
      name: "Welcome Email",
      type: "email",
      subject: "Welcome to {{companyName}}!",
      content: "Hi {{customerName}},\n\nWelcome to our platform! We're excited to have you on board.",
      variables: ["companyName", "customerName"]
    },
    {
      id: "order_confirmation",
      name: "Order Confirmation",
      type: "email",
      subject: "Order Confirmation #{{orderNumber}}",
      content: "Your order #{{orderNumber}} has been confirmed. Total: ${{total}}",
      variables: ["orderNumber", "total"]
    },
    {
      id: "payment_reminder",
      name: "Payment Reminder",
      type: "sms",
      content: "Reminder: Invoice #{{invoiceNumber}} is due. Amount: ${{amount}}",
      variables: ["invoiceNumber", "amount"]
    }
  ]
}