// Configuration system for customizable fields, labels, and modules

export interface FieldConfig {
  id: string
  label: string
  type: "text" | "number" | "email" | "date" | "select" | "textarea" | "url" | "tel"
  required: boolean
  options?: string[]
  visible: boolean
  editable?: boolean
  placeholder?: string
}

export interface ModuleConfig {
  id: string
  name: string
  icon: string
  enabled: boolean
  fields: FieldConfig[]
}

export interface CurrencyConfig {
  code: string
  name: string
  symbol: string
  exchangeRate: number // Rate relative to base currency
  isBase: boolean
}

export interface TaxConfig {
  id: string
  name: string
  rate: number
  type: "percentage" | "fixed"
  isDefault: boolean
  applicableRegions?: string[]
}

export interface CompanyInfo {
  name: string
  legalName: string
  logo?: string
  address: {
    street: string
    city: string
    state: string
    zip: string
    country: string
  }
  contact: {
    phone: string
    email: string
    website: string
  }
  taxInfo: {
    gstNumber?: string
    vatNumber?: string
    einNumber?: string
    panNumber?: string
  }
  fiscalYear: {
    startMonth: number // 1-12
    startDay: number // 1-31
  }
}

export interface PaymentTerm {
  id: string
  name: string
  days: number
  isDefault: boolean
}

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  body: string
  variables: string[] // Available variables like {customerName}, {invoiceNumber}
}

export interface NumberSequence {
  id: string
  module: string // 'quote', 'invoice', 'order', 'po'
  prefix: string
  nextNumber: number
  format: string // e.g., "INV-{YYYY}-{####}"
}

export interface UnitOfMeasure {
  id: string
  name: string
  abbreviation: string
  category: "weight" | "length" | "volume" | "quantity" | "time"
}

export interface AppConfig {
  company: CompanyInfo
  companyName: string // Kept for backward compatibility
  baseCurrency: string
  currencies: CurrencyConfig[]
  taxes: TaxConfig[]
  modules: ModuleConfig[]
  paymentTerms: PaymentTerm[]
  emailTemplates: EmailTemplate[]
  numberSequences: NumberSequence[]
  unitsOfMeasure: UnitOfMeasure[]
}

// Default configuration
export const defaultConfig: AppConfig = {
  company: {
    name: "My Company",
    legalName: "My Company LLC",
    address: {
      street: "",
      city: "",
      state: "",
      zip: "",
      country: "United States",
    },
    contact: {
      phone: "",
      email: "",
      website: "",
    },
    taxInfo: {
      gstNumber: "",
      vatNumber: "",
      einNumber: "",
      panNumber: "",
    },
    fiscalYear: {
      startMonth: 1, // January
      startDay: 1,
    },
  },
  companyName: "My Company",
  baseCurrency: "USD",
  currencies: [
    { code: "USD", name: "US Dollar", symbol: "$", exchangeRate: 1, isBase: true },
    { code: "EUR", name: "Euro", symbol: "€", exchangeRate: 0.85, isBase: false },
    { code: "GBP", name: "British Pound", symbol: "£", exchangeRate: 0.73, isBase: false },
    { code: "INR", name: "Indian Rupee", symbol: "₹", exchangeRate: 83.12, isBase: false },
  ],
  taxes: [
    { id: "vat", name: "VAT", rate: 20, type: "percentage", isDefault: true },
    { id: "gst", name: "GST", rate: 18, type: "percentage", isDefault: false },
    { id: "sales-tax", name: "Sales Tax", rate: 8.5, type: "percentage", isDefault: false },
  ],
  paymentTerms: [
    { id: "due-on-receipt", name: "Due on Receipt", days: 0, isDefault: true },
    { id: "net-15", name: "Net 15", days: 15, isDefault: false },
    { id: "net-30", name: "Net 30", days: 30, isDefault: false },
    { id: "net-60", name: "Net 60", days: 60, isDefault: false },
  ],
  emailTemplates: [
    {
      id: "quote-email",
      name: "Quote Email",
      subject: "Quote #{quoteNumber} from {companyName}",
      body: "Dear {customerName},\n\nPlease find attached quote #{quoteNumber} for your review.\n\nThank you for your business!\n\n{companyName}",
      variables: ["quoteNumber", "customerName", "companyName", "quoteTotal"],
    },
    {
      id: "invoice-email",
      name: "Invoice Email",
      subject: "Invoice #{invoiceNumber} from {companyName}",
      body: "Dear {customerName},\n\nPlease find attached invoice #{invoiceNumber}.\n\nAmount Due: {invoiceTotal}\nDue Date: {dueDate}\n\nThank you!\n\n{companyName}",
      variables: ["invoiceNumber", "customerName", "companyName", "invoiceTotal", "dueDate"],
    },
    {
      id: "payment-reminder",
      name: "Payment Reminder",
      subject: "Payment Reminder - Invoice #{invoiceNumber}",
      body: "Dear {customerName},\n\nThis is a friendly reminder that invoice #{invoiceNumber} for {invoiceTotal} is due on {dueDate}.\n\nPlease let us know if you have any questions.\n\n{companyName}",
      variables: ["invoiceNumber", "customerName", "companyName", "invoiceTotal", "dueDate"],
    },
  ],
  numberSequences: [
    { id: "quote-seq", module: "quote", prefix: "QT", nextNumber: 1001, format: "{prefix}-{YYYY}-{####}" },
    { id: "invoice-seq", module: "invoice", prefix: "INV", nextNumber: 1001, format: "{prefix}-{YYYY}-{####}" },
    { id: "order-seq", module: "order", prefix: "SO", nextNumber: 1001, format: "{prefix}-{YYYY}-{####}" },
    { id: "po-seq", module: "po", prefix: "PO", nextNumber: 1001, format: "{prefix}-{YYYY}-{####}" },
  ],
  unitsOfMeasure: [
    { id: "pcs", name: "Pieces", abbreviation: "pcs", category: "quantity" },
    { id: "kg", name: "Kilograms", abbreviation: "kg", category: "weight" },
    { id: "lbs", name: "Pounds", abbreviation: "lbs", category: "weight" },
    { id: "m", name: "Meters", abbreviation: "m", category: "length" },
    { id: "ft", name: "Feet", abbreviation: "ft", category: "length" },
    { id: "l", name: "Liters", abbreviation: "L", category: "volume" },
    { id: "gal", name: "Gallons", abbreviation: "gal", category: "volume" },
    { id: "hrs", name: "Hours", abbreviation: "hrs", category: "time" },
  ],
  modules: [
    {
      id: "contacts",
      name: "Contacts",
      icon: "users",
      enabled: true,
      fields: [
        { id: "firstName", label: "First Name", type: "text", required: true, visible: true },
        { id: "lastName", label: "Last Name", type: "text", required: true, visible: true },
        { id: "email", label: "Email", type: "email", required: true, visible: true },
        { id: "phone", label: "Phone", type: "text", required: false, visible: true },
        { id: "company", label: "Company", type: "text", required: false, visible: true },
        { id: "position", label: "Position", type: "text", required: false, visible: true },
        { id: "address", label: "Address", type: "text", required: false, visible: true },
        { id: "city", label: "City", type: "text", required: false, visible: true },
        { id: "country", label: "Country", type: "text", required: false, visible: true },
        { id: "notes", label: "Notes", type: "textarea", required: false, visible: true },
      ],
    },
    {
      id: "leads",
      name: "Leads",
      icon: "target",
      enabled: true,
      fields: [
        { id: "name", label: "Lead Name", type: "text", required: true, visible: true },
        { id: "email", label: "Email", type: "email", required: true, visible: true },
        { id: "phone", label: "Phone", type: "text", required: false, visible: true },
        {
          id: "source",
          label: "Source",
          type: "select",
          required: false,
          visible: true,
          options: ["Website", "Referral", "Social Media", "Email Campaign"],
        },
        {
          id: "status",
          label: "Status",
          type: "select",
          required: true,
          visible: true,
          options: ["New", "Contacted", "Qualified", "Converted", "Lost"],
        },
      ],
    },
  ],
}

// Get configuration from localStorage or use default
export function getConfig(): AppConfig {
  if (typeof window === "undefined") return defaultConfig

  const stored = localStorage.getItem("app_config")
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return defaultConfig
    }
  }
  return defaultConfig
}

// Save configuration to localStorage
export function saveConfig(config: AppConfig): void {
  if (typeof window === "undefined") return
  localStorage.setItem("app_config", JSON.stringify(config))
}

// Currency conversion helper
export function convertCurrency(amount: number, fromCurrency: string, toCurrency: string, config: AppConfig): number {
  const from = config.currencies.find((c) => c.code === fromCurrency)
  const to = config.currencies.find((c) => c.code === toCurrency)

  if (!from || !to) return amount

  // Convert to base currency first, then to target currency
  const inBaseCurrency = amount / from.exchangeRate
  return inBaseCurrency * to.exchangeRate
}

// Format currency with symbol
export function formatCurrency(amount: number, currencyCode: string, config: AppConfig): string {
  const currency = config.currencies.find((c) => c.code === currencyCode)
  if (!currency) return `${amount.toFixed(2)}`

  return `${currency.symbol}${amount.toFixed(2)}`
}

// Helper function to generate next document number
export function generateDocumentNumber(module: string, config: AppConfig): string {
  const sequence = config.numberSequences.find((s) => s.module === module)
  if (!sequence) return `${module.toUpperCase()}-${Date.now()}`

  const year = new Date().getFullYear()
  const number = sequence.nextNumber.toString().padStart(4, "0")

  const formatted = sequence.format
    .replace("{prefix}", sequence.prefix)
    .replace("{YYYY}", year.toString())
    .replace("{####}", number)

  return formatted
}

// Helper function to increment sequence
export function incrementSequence(module: string, config: AppConfig): AppConfig {
  const updated = { ...config }
  const sequenceIndex = updated.numberSequences.findIndex((s) => s.module === module)
  if (sequenceIndex !== -1) {
    updated.numberSequences[sequenceIndex].nextNumber += 1
    saveConfig(updated)
  }
  return updated
}
