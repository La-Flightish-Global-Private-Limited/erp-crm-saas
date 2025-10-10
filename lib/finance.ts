export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense"

export interface Account {
  id: string
  tenantId: string
  code: string
  name: string
  type: AccountType
  parentId?: string
  balance: number
  currency: string
  status: "active" | "inactive"
  createdAt: string
}

export interface TaxRate {
  id: string
  tenantId: string
  name: string
  rate: number
  description?: string
  isDefault: boolean
  status: "active" | "inactive"
  createdAt: string
}

export interface Transaction {
  id: string
  tenantId: string
  date: string
  reference: string
  description: string
  entries: TransactionEntry[]
  status: "draft" | "posted" | "void"
  createdBy: string
  createdAt: string
}

export interface TransactionEntry {
  id: string
  accountId: string
  accountName: string
  debit: number
  credit: number
  description?: string
}

export interface Invoice {
  id: string
  tenantId: string
  invoiceNumber: string
  customerId: string
  customerName: string
  customerEmail?: string
  date: string
  dueDate: string
  items: InvoiceItem[]
  subtotal: number
  tax: number
  total: number
  amountPaid: number
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled"
  notes?: string
  sourceOrderId?: string
  sourceOrderNumber?: string
  paymentTerms?: string
  createdBy: string
  createdAt: string
  sentAt?: string
  paidAt?: string
}

export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Expense {
  id: string
  tenantId: string
  date: string
  category: string
  vendor: string
  amount: number
  paymentMethod: string
  reference?: string
  description: string
  status: "pending" | "approved" | "paid" | "rejected"
  createdBy: string
  createdAt: string
}

const STORAGE_KEYS = {
  ACCOUNTS: "finance_accounts",
  TRANSACTIONS: "finance_transactions",
  INVOICES: "finance_invoices",
  EXPENSES: "finance_expenses",
  TAX_RATES: "finance_tax_rates", // Added tax rates storage key
}

// Accounts
export function getAccounts(tenantId: string): Account[] {
  const accounts = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACCOUNTS) || "[]")
  return accounts.filter((a: Account) => a.tenantId === tenantId)
}

export function createAccount(account: Omit<Account, "id" | "createdAt">): Account {
  const accounts = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACCOUNTS) || "[]")
  const newAccount: Account = {
    ...account,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  accounts.push(newAccount)
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts))
  return newAccount
}

export function updateAccount(id: string, updates: Partial<Account>): Account | null {
  const accounts = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACCOUNTS) || "[]")
  const index = accounts.findIndex((a: Account) => a.id === id)
  if (index === -1) return null

  accounts[index] = { ...accounts[index], ...updates }
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts))
  return accounts[index]
}

// Transactions
export function getTransactions(tenantId: string): Transaction[] {
  const transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || "[]")
  return transactions.filter((t: Transaction) => t.tenantId === tenantId)
}

export function createTransaction(transaction: Omit<Transaction, "id" | "createdAt">): Transaction {
  const transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || "[]")
  const newTransaction: Transaction = {
    ...transaction,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  transactions.push(newTransaction)
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions))

  // Update account balances if posted
  if (transaction.status === "posted") {
    transaction.entries.forEach((entry) => {
      const account = getAccounts(transaction.tenantId).find((a) => a.id === entry.accountId)
      if (account) {
        const balanceChange = entry.debit - entry.credit
        updateAccount(account.id, { balance: account.balance + balanceChange })
      }
    })
  }

  return newTransaction
}

// Invoices
export function getInvoices(tenantId: string): Invoice[] {
  const invoices = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVOICES) || "[]")
  return invoices.filter((i: Invoice) => i.tenantId === tenantId)
}

export function getInvoiceById(id: string): Invoice | null {
  const invoices = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVOICES) || "[]")
  return invoices.find((i: Invoice) => i.id === id) || null
}

export function getInvoicesByCustomer(customerId: string): Invoice[] {
  const invoices = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVOICES) || "[]")
  return invoices.filter((i: Invoice) => i.customerId === customerId)
}

export function getInvoicesByOrder(orderId: string): Invoice[] {
  const invoices = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVOICES) || "[]")
  return invoices.filter((i: Invoice) => i.sourceOrderId === orderId)
}

export function createInvoice(invoice: Omit<Invoice, "id" | "invoiceNumber" | "createdAt">): Invoice {
  const invoices = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVOICES) || "[]")
  const year = new Date().getFullYear()
  const count = invoices.filter((i: Invoice) => i.invoiceNumber.startsWith(`INV-${year}`)).length + 1
  const invoiceNumber = `INV-${year}-${String(count).padStart(4, "0")}`

  const newInvoice: Invoice = {
    ...invoice,
    id: `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    invoiceNumber,
    createdAt: new Date().toISOString(),
  }
  invoices.push(newInvoice)
  localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices))
  return newInvoice
}

export function updateInvoice(id: string, updates: Partial<Invoice>): Invoice | null {
  const invoices = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVOICES) || "[]")
  const index = invoices.findIndex((i: Invoice) => i.id === id)
  if (index === -1) return null

  invoices[index] = { ...invoices[index], ...updates }
  localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices))
  return invoices[index]
}

export function deleteInvoice(id: string): boolean {
  const invoices = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVOICES) || "[]")
  const filtered = invoices.filter((i: Invoice) => i.id !== id)
  localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(filtered))
  return filtered.length < invoices.length
}

/**
 * Generate invoice from order
 *
 * Developer Notes:
 * - Automatically creates an invoice from a confirmed order
 * - Maps order items to invoice line items
 * - Sets payment terms and due date
 * - Links invoice back to source order
 * - Updates order with invoice reference
 */
export function generateInvoiceFromOrder(orderId: string, createdBy: string, paymentTermsDays = 30): Invoice {
  // Import orders module dynamically to avoid circular dependencies
  // Note: In production, use proper dependency injection
  const { getOrder, updateOrder } = require("./orders")

  const order = getOrder(orderId)
  if (!order) {
    throw new Error(`Order ${orderId} not found`)
  }

  // Check if invoice already exists for this order
  const existingInvoices = getInvoicesByOrder(orderId)
  if (existingInvoices.length > 0) {
    throw new Error(`Invoice already exists for order ${order.orderNumber}`)
  }

  // Convert order items to invoice items
  const invoiceItems: InvoiceItem[] = order.items.map((item) => ({
    id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    description: item.productName,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    total: item.total,
  }))

  // Calculate due date
  const invoiceDate = new Date()
  const dueDate = new Date(invoiceDate)
  dueDate.setDate(dueDate.getDate() + paymentTermsDays)

  // Create the invoice
  const invoice = createInvoice({
    tenantId: order.tenantId,
    customerId: order.customerId,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    date: invoiceDate.toISOString().split("T")[0],
    dueDate: dueDate.toISOString().split("T")[0],
    items: invoiceItems,
    subtotal: order.subtotal,
    tax: order.tax,
    total: order.total,
    amountPaid: 0,
    status: "draft",
    notes: `Generated from Order ${order.orderNumber}\n\n${order.notes || ""}`,
    sourceOrderId: order.id,
    sourceOrderNumber: order.orderNumber,
    paymentTerms: `Net ${paymentTermsDays} days`,
    createdBy,
  })

  // Update order with invoice reference
  updateOrder(orderId, {
    paymentStatus: "unpaid",
  })

  return invoice
}

/**
 * Send invoice to customer
 *
 * Developer Notes:
 * - Marks invoice as sent
 * - Records sent timestamp
 * - In production, would trigger email notification
 */
export function sendInvoice(invoiceId: string): Invoice | null {
  return updateInvoice(invoiceId, {
    status: "sent",
    sentAt: new Date().toISOString(),
  })
}

/**
 * Record payment for invoice
 *
 * Developer Notes:
 * - Updates amount paid
 * - Changes status to paid when fully paid
 * - Updates related order payment status
 */
export function recordInvoicePayment(invoiceId: string, amount: number): Invoice | null {
  const invoice = getInvoiceById(invoiceId)
  if (!invoice) return null

  const newAmountPaid = invoice.amountPaid + amount
  const isPaid = newAmountPaid >= invoice.total

  const updates: Partial<Invoice> = {
    amountPaid: newAmountPaid,
    status: isPaid ? "paid" : invoice.status,
  }

  if (isPaid) {
    updates.paidAt = new Date().toISOString()

    // Update related order if exists
    if (invoice.sourceOrderId) {
      try {
        const { updateOrder } = require("./orders")
        updateOrder(invoice.sourceOrderId, {
          paymentStatus: "paid",
        })
      } catch (error) {
        console.log("[v0] Could not update order payment status")
      }
    }
  }

  return updateInvoice(invoiceId, updates)
}

/**
 * Mark overdue invoices
 *
 * Developer Notes:
 * - Should be run periodically (daily cron job)
 * - Checks all sent invoices past due date
 * - Updates status to overdue
 */
export function markOverdueInvoices(tenantId: string): number {
  const invoices = getInvoices(tenantId)
  const today = new Date().toISOString().split("T")[0]
  let count = 0

  invoices.forEach((invoice) => {
    if (invoice.status === "sent" && invoice.dueDate < today) {
      updateInvoice(invoice.id, { status: "overdue" })
      count++
    }
  })

  return count
}

// Expenses
export function getExpenses(tenantId: string): Expense[] {
  const expenses = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || "[]")
  return expenses.filter((e: Expense) => e.tenantId === tenantId)
}

export function createExpense(expense: Omit<Expense, "id" | "createdAt">): Expense {
  const expenses = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || "[]")
  const newExpense: Expense = {
    ...expense,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  expenses.push(newExpense)
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses))
  return newExpense
}

export function updateExpense(id: string, updates: Partial<Expense>): Expense | null {
  const expenses = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || "[]")
  const index = expenses.findIndex((e: Expense) => e.id === id)
  if (index === -1) return null

  expenses[index] = { ...expenses[index], ...updates }
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses))
  return expenses[index]
}

// Tax Rates
export function getTaxRates(tenantId: string): TaxRate[] {
  const taxRates = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAX_RATES) || "[]")
  return taxRates.filter((t: TaxRate) => t.tenantId === tenantId)
}

export function createTaxRate(taxRate: Omit<TaxRate, "id" | "createdAt">): TaxRate {
  const taxRates = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAX_RATES) || "[]")

  // If this is set as default, unset other defaults for this tenant
  if (taxRate.isDefault) {
    taxRates.forEach((t: TaxRate) => {
      if (t.tenantId === taxRate.tenantId && t.isDefault) {
        t.isDefault = false
      }
    })
  }

  const newTaxRate: TaxRate = {
    ...taxRate,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  taxRates.push(newTaxRate)
  localStorage.setItem(STORAGE_KEYS.TAX_RATES, JSON.stringify(taxRates))
  return newTaxRate
}

export function updateTaxRate(id: string, updates: Partial<TaxRate>): TaxRate | null {
  const taxRates = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAX_RATES) || "[]")
  const index = taxRates.findIndex((t: TaxRate) => t.id === id)
  if (index === -1) return null

  // If setting as default, unset other defaults for this tenant
  if (updates.isDefault) {
    const tenantId = taxRates[index].tenantId
    taxRates.forEach((t: TaxRate, i: number) => {
      if (i !== index && t.tenantId === tenantId && t.isDefault) {
        t.isDefault = false
      }
    })
  }

  taxRates[index] = { ...taxRates[index], ...updates }
  localStorage.setItem(STORAGE_KEYS.TAX_RATES, JSON.stringify(taxRates))
  return taxRates[index]
}

export function deleteTaxRate(id: string): boolean {
  const taxRates = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAX_RATES) || "[]")
  const filtered = taxRates.filter((t: TaxRate) => t.id !== id)
  localStorage.setItem(STORAGE_KEYS.TAX_RATES, JSON.stringify(filtered))
  return filtered.length < taxRates.length
}

export function getDefaultTaxRate(tenantId: string): TaxRate | null {
  const taxRates = getTaxRates(tenantId)
  return taxRates.find((t) => t.isDefault && t.status === "active") || null
}

// Financial Reports
export function getBalanceSheet(tenantId: string) {
  const accounts = getAccounts(tenantId)

  const assets = accounts.filter((a) => a.type === "asset").reduce((sum, a) => sum + a.balance, 0)
  const liabilities = accounts.filter((a) => a.type === "liability").reduce((sum, a) => sum + a.balance, 0)
  const equity = accounts.filter((a) => a.type === "equity").reduce((sum, a) => sum + a.balance, 0)

  return {
    assets,
    liabilities,
    equity,
    total: assets - liabilities - equity,
  }
}

export function getIncomeStatement(tenantId: string, startDate?: string, endDate?: string) {
  const accounts = getAccounts(tenantId)

  const revenue = accounts.filter((a) => a.type === "revenue").reduce((sum, a) => sum + a.balance, 0)
  const expenses = accounts.filter((a) => a.type === "expense").reduce((sum, a) => sum + a.balance, 0)

  return {
    revenue,
    expenses,
    netIncome: revenue - expenses,
  }
}

export function getFinancialStats(tenantId: string) {
  const invoices = getInvoices(tenantId)
  const expenses = getExpenses(tenantId)
  const accounts = getAccounts(tenantId)

  const totalRevenue = invoices.filter((i) => i.status === "paid").reduce((sum, i) => sum + i.total, 0)
  const totalExpenses = expenses.filter((e) => e.status === "paid").reduce((sum, e) => sum + e.amount, 0)
  const outstandingInvoices = invoices.filter((i) => i.status === "sent" || i.status === "overdue").length
  const overdueInvoices = invoices.filter((i) => i.status === "overdue").length

  return {
    totalRevenue,
    totalExpenses,
    netProfit: totalRevenue - totalExpenses,
    outstandingInvoices,
    overdueInvoices,
    totalAccounts: accounts.length,
  }
}

// Initialize with sample data
export function initializeFinanceData(tenantId: string) {
  const accounts = getAccounts(tenantId)
  if (accounts.length === 0) {
    // Create sample chart of accounts
    const sampleAccounts = [
      {
        tenantId,
        code: "1000",
        name: "Cash",
        type: "asset" as const,
        balance: 50000,
        currency: "USD",
        status: "active" as const,
      },
      {
        tenantId,
        code: "1100",
        name: "Accounts Receivable",
        type: "asset" as const,
        balance: 15000,
        currency: "USD",
        status: "active" as const,
      },
      {
        tenantId,
        code: "1200",
        name: "Inventory",
        type: "asset" as const,
        balance: 25000,
        currency: "USD",
        status: "active" as const,
      },
      {
        tenantId,
        code: "2000",
        name: "Accounts Payable",
        type: "liability" as const,
        balance: 8000,
        currency: "USD",
        status: "active" as const,
      },
      {
        tenantId,
        code: "3000",
        name: "Owner's Equity",
        type: "equity" as const,
        balance: 50000,
        currency: "USD",
        status: "active" as const,
      },
      {
        tenantId,
        code: "4000",
        name: "Sales Revenue",
        type: "revenue" as const,
        balance: 75000,
        currency: "USD",
        status: "active" as const,
      },
      {
        tenantId,
        code: "5000",
        name: "Cost of Goods Sold",
        type: "expense" as const,
        balance: 30000,
        currency: "USD",
        status: "active" as const,
      },
      {
        tenantId,
        code: "5100",
        name: "Operating Expenses",
        type: "expense" as const,
        balance: 12000,
        currency: "USD",
        status: "active" as const,
      },
    ]

    sampleAccounts.forEach((account) => createAccount(account))

    const sampleTaxRates = [
      {
        tenantId,
        name: "Standard VAT",
        rate: 8,
        description: "Standard VAT rate",
        isDefault: true,
        status: "active" as const,
      },
      {
        tenantId,
        name: "Reduced VAT",
        rate: 5,
        description: "Reduced VAT rate for specific goods",
        isDefault: false,
        status: "active" as const,
      },
      {
        tenantId,
        name: "Zero Rate",
        rate: 0,
        description: "Zero-rated items",
        isDefault: false,
        status: "active" as const,
      },
    ]

    sampleTaxRates.forEach((taxRate) => createTaxRate(taxRate))

    // Create sample invoices
    const sampleInvoices = [
      {
        tenantId,
        customerId: "1",
        customerName: "John Doe",
        date: new Date().toISOString().split("T")[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        items: [{ id: "1", description: "Consulting Services", quantity: 10, unitPrice: 150, total: 1500 }],
        subtotal: 1500,
        tax: 120,
        total: 1620,
        amountPaid: 1620,
        status: "paid" as const,
        createdBy: "Admin",
      },
    ]

    sampleInvoices.forEach((invoice) => createInvoice(invoice))

    // Create sample expenses
    const sampleExpenses = [
      {
        tenantId,
        date: new Date().toISOString().split("T")[0],
        category: "Office Supplies",
        vendor: "Office Depot",
        amount: 250,
        paymentMethod: "Credit Card",
        description: "Monthly office supplies",
        status: "paid" as const,
        createdBy: "Admin",
      },
    ]

    sampleExpenses.forEach((expense) => createExpense(expense))
  }
}
