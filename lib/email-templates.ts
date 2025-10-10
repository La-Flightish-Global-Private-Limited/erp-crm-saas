/**
 * Email Template Library
 *
 * Comprehensive email template system with:
 * - Template management (CRUD operations)
 * - Variable substitution
 * - Template categories
 * - Preview functionality
 *
 * Developer Notes:
 * - Templates support dynamic variables in {variableName} format
 * - Variables are automatically replaced when sending emails
 * - Production should integrate with email service (SendGrid, AWS SES, etc.)
 * - Templates are stored in app config for easy management
 */

import { getConfig, saveConfig, type EmailTemplate } from "./config"
import { sanitizeHtml } from "./sanitize"

export interface EmailTemplateCategory {
  id: string
  name: string
  description: string
}

export const templateCategories: EmailTemplateCategory[] = [
  { id: "quotes", name: "Quotes", description: "Quote-related communications" },
  { id: "invoices", name: "Invoices", description: "Invoice and payment communications" },
  { id: "orders", name: "Orders", description: "Order confirmations and updates" },
  { id: "payments", name: "Payments", description: "Payment receipts and reminders" },
  { id: "shipping", name: "Shipping", description: "Shipping and delivery notifications" },
  { id: "customers", name: "Customers", description: "Customer communications" },
  { id: "vendors", name: "Vendors", description: "Vendor communications" },
  { id: "general", name: "General", description: "General business communications" },
]

export const availableVariables = {
  // Customer variables
  customerName: "Customer's full name",
  customerEmail: "Customer's email address",
  customerCompany: "Customer's company name",

  // Document variables
  quoteNumber: "Quote number",
  quoteTotal: "Quote total amount",
  quoteDate: "Quote date",
  invoiceNumber: "Invoice number",
  invoiceTotal: "Invoice total amount",
  invoiceDate: "Invoice date",
  dueDate: "Payment due date",
  orderNumber: "Order number",
  orderTotal: "Order total amount",
  orderDate: "Order date",

  // Company variables
  companyName: "Your company name",
  companyEmail: "Your company email",
  companyPhone: "Your company phone",
  companyWebsite: "Your company website",

  // Payment variables
  paymentAmount: "Payment amount",
  paymentDate: "Payment date",
  paymentMethod: "Payment method",
  remainingBalance: "Remaining balance",

  // Shipping variables
  trackingNumber: "Shipping tracking number",
  carrier: "Shipping carrier",
  estimatedDelivery: "Estimated delivery date",

  // General variables
  currentDate: "Current date",
  currentYear: "Current year",
}

// Default email templates
export const defaultEmailTemplates: EmailTemplate[] = [
  {
    id: "quote-sent",
    name: "Quote Sent",
    subject: "Quote #{quoteNumber} from {companyName}",
    body: `Dear {customerName},

Thank you for your interest in our products/services. Please find attached quote #{quoteNumber} for your review.

Quote Details:
- Quote Number: {quoteNumber}
- Date: {quoteDate}
- Total Amount: {quoteTotal}

This quote is valid for 30 days from the date of issue. If you have any questions or would like to proceed, please don't hesitate to contact us.

We look forward to working with you!

Best regards,
{companyName}
{companyEmail}
{companyPhone}`,
    variables: [
      "quoteNumber",
      "customerName",
      "companyName",
      "quoteTotal",
      "quoteDate",
      "companyEmail",
      "companyPhone",
    ],
  },
  {
    id: "invoice-sent",
    name: "Invoice Sent",
    subject: "Invoice #{invoiceNumber} from {companyName}",
    body: `Dear {customerName},

Thank you for your business! Please find attached invoice #{invoiceNumber}.

Invoice Details:
- Invoice Number: {invoiceNumber}
- Date: {invoiceDate}
- Amount Due: {invoiceTotal}
- Due Date: {dueDate}

Payment can be made via bank transfer, credit card, or check. Please include the invoice number as reference.

If you have any questions regarding this invoice, please contact us at {companyEmail}.

Thank you!

{companyName}`,
    variables: [
      "invoiceNumber",
      "customerName",
      "companyName",
      "invoiceTotal",
      "invoiceDate",
      "dueDate",
      "companyEmail",
    ],
  },
  {
    id: "payment-reminder",
    name: "Payment Reminder",
    subject: "Payment Reminder - Invoice #{invoiceNumber}",
    body: `Dear {customerName},

This is a friendly reminder that invoice #{invoiceNumber} for {invoiceTotal} is due on {dueDate}.

If you have already made this payment, please disregard this message. Otherwise, please arrange payment at your earliest convenience.

If you have any questions or concerns, please don't hesitate to contact us.

Thank you for your prompt attention to this matter.

Best regards,
{companyName}
{companyEmail}`,
    variables: ["invoiceNumber", "customerName", "companyName", "invoiceTotal", "dueDate", "companyEmail"],
  },
  {
    id: "payment-received",
    name: "Payment Received",
    subject: "Payment Received - Thank You!",
    body: `Dear {customerName},

Thank you! We have received your payment of {paymentAmount} for invoice #{invoiceNumber}.

Payment Details:
- Amount: {paymentAmount}
- Date: {paymentDate}
- Method: {paymentMethod}
- Remaining Balance: {remainingBalance}

A receipt has been attached to this email for your records.

We appreciate your business and look forward to serving you again!

Best regards,
{companyName}`,
    variables: [
      "customerName",
      "paymentAmount",
      "invoiceNumber",
      "paymentDate",
      "paymentMethod",
      "remainingBalance",
      "companyName",
    ],
  },
  {
    id: "order-confirmation",
    name: "Order Confirmation",
    subject: "Order Confirmation - #{orderNumber}",
    body: `Dear {customerName},

Thank you for your order! We're pleased to confirm that we have received your order #{orderNumber}.

Order Details:
- Order Number: {orderNumber}
- Date: {orderDate}
- Total: {orderTotal}

We will begin processing your order immediately and will send you a shipping notification once your order has been dispatched.

If you have any questions about your order, please contact us at {companyEmail}.

Thank you for choosing {companyName}!

Best regards,
{companyName}`,
    variables: ["customerName", "orderNumber", "orderDate", "orderTotal", "companyName", "companyEmail"],
  },
  {
    id: "shipping-notification",
    name: "Shipping Notification",
    subject: "Your Order Has Shipped - #{orderNumber}",
    body: `Dear {customerName},

Great news! Your order #{orderNumber} has been shipped and is on its way to you.

Shipping Details:
- Tracking Number: {trackingNumber}
- Carrier: {carrier}
- Estimated Delivery: {estimatedDelivery}

You can track your shipment using the tracking number provided above.

If you have any questions, please contact us at {companyEmail}.

Thank you for your business!

{companyName}`,
    variables: [
      "customerName",
      "orderNumber",
      "trackingNumber",
      "carrier",
      "estimatedDelivery",
      "companyName",
      "companyEmail",
    ],
  },
  {
    id: "quote-accepted",
    name: "Quote Accepted - Thank You",
    subject: "Thank You for Accepting Quote #{quoteNumber}",
    body: `Dear {customerName},

Thank you for accepting quote #{quoteNumber}! We're excited to work with you.

We will begin processing your order and will send you an order confirmation shortly.

If you have any questions, please don't hesitate to contact us at {companyEmail}.

Best regards,
{companyName}`,
    variables: ["customerName", "quoteNumber", "companyName", "companyEmail"],
  },
  {
    id: "overdue-invoice",
    name: "Overdue Invoice Notice",
    subject: "Overdue Invoice - #{invoiceNumber} - Action Required",
    body: `Dear {customerName},

We notice that invoice #{invoiceNumber} for {invoiceTotal}, which was due on {dueDate}, remains unpaid.

We understand that oversights happen. If you have already sent payment, please disregard this notice. Otherwise, we kindly request that you arrange payment as soon as possible.

If you are experiencing any difficulties with payment or have questions about this invoice, please contact us immediately at {companyEmail} so we can work together to resolve this matter.

Thank you for your immediate attention to this matter.

{companyName}`,
    variables: ["customerName", "invoiceNumber", "invoiceTotal", "dueDate", "companyName", "companyEmail"],
  },
]

// Get all email templates
export function getEmailTemplates(): EmailTemplate[] {
  const config = getConfig()
  return config.emailTemplates || defaultEmailTemplates
}

// Get template by ID
export function getEmailTemplate(id: string): EmailTemplate | undefined {
  const templates = getEmailTemplates()
  return templates.find((t) => t.id === id)
}

// Create new template
export function createEmailTemplate(template: Omit<EmailTemplate, "id">): EmailTemplate {
  const config = getConfig()
  const newTemplate: EmailTemplate = {
    ...template,
    id: `template_${Date.now()}`,
  }

  config.emailTemplates = [...(config.emailTemplates || []), newTemplate]
  saveConfig(config)

  return newTemplate
}

// Update template
export function updateEmailTemplate(id: string, updates: Partial<EmailTemplate>): EmailTemplate | null {
  const config = getConfig()
  const index = config.emailTemplates.findIndex((t) => t.id === id)

  if (index === -1) return null

  config.emailTemplates[index] = {
    ...config.emailTemplates[index],
    ...updates,
  }

  saveConfig(config)
  return config.emailTemplates[index]
}

// Delete template
export function deleteEmailTemplate(id: string): boolean {
  const config = getConfig()
  const filtered = config.emailTemplates.filter((t) => t.id !== id)

  if (filtered.length === config.emailTemplates.length) return false

  config.emailTemplates = filtered
  saveConfig(config)
  return true
}

// Replace variables in template
export function replaceTemplateVariables(template: string, variables: Record<string, string>): string {
  let result = template

  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`\\{${key}\\}`, "g")
    // Sanitize variable values to prevent XSS
    const sanitizedValue = sanitizeHtml(value || "")
    result = result.replace(regex, sanitizedValue)
  })

  return result
}

// Preview template with sample data
export function previewTemplate(template: EmailTemplate): { subject: string; body: string } {
  const sampleData: Record<string, string> = {
    customerName: "John Doe",
    customerEmail: "john@example.com",
    customerCompany: "ACME Corp",
    quoteNumber: "QT-2024-1001",
    quoteTotal: "$5,000.00",
    quoteDate: new Date().toLocaleDateString(),
    invoiceNumber: "INV-2024-1001",
    invoiceTotal: "$5,000.00",
    invoiceDate: new Date().toLocaleDateString(),
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    orderNumber: "SO-2024-1001",
    orderTotal: "$5,000.00",
    orderDate: new Date().toLocaleDateString(),
    companyName: "My Company",
    companyEmail: "info@mycompany.com",
    companyPhone: "(555) 123-4567",
    companyWebsite: "www.mycompany.com",
    paymentAmount: "$5,000.00",
    paymentDate: new Date().toLocaleDateString(),
    paymentMethod: "Credit Card",
    remainingBalance: "$0.00",
    trackingNumber: "1Z999AA10123456784",
    carrier: "UPS",
    estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    currentDate: new Date().toLocaleDateString(),
    currentYear: new Date().getFullYear().toString(),
  }

  return {
    subject: replaceTemplateVariables(template.subject, sampleData),
    body: replaceTemplateVariables(template.body, sampleData),
  }
}

// Initialize default templates if none exist
export function initializeDefaultTemplates(): void {
  const config = getConfig()

  if (!config.emailTemplates || config.emailTemplates.length === 0) {
    config.emailTemplates = defaultEmailTemplates
    saveConfig(config)
  }
}
