"use client"

import type React from "react"


import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { PaymentTracker } from "@/components/payment-tracker"
import { getCurrentUser } from "@/lib/auth"
import { getContacts } from "@/lib/crm"
import {
  getAccounts,
  createAccount,
  getInvoices,
  createInvoice,
  updateInvoice,
  getExpenses,
  createExpense,
  updateExpense,
  getFinancialStats,
  getBalanceSheet,
  getIncomeStatement,
  initializeFinanceData,
  getTransactions,
  createTransaction,
  getTaxRates, // Added tax rate functions
  createTaxRate,
  updateTaxRate,
  deleteTaxRate,
  getDefaultTaxRate,
  type Account,
  type Invoice,
  type InvoiceItem,
  type Expense,
  type TaxRate,
} from "@/lib/finance"
import { getConfig, formatCurrency, type CurrencyConfig } from "@/lib/config"
import { showToast } from "@/lib/toast"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function FinancePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]) // Added tax rates state
  const [contacts, setContacts] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState("accounts")
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false)
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false)
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false)
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false)
  const [isTaxRateModalOpen, setIsTaxRateModalOpen] = useState(false) // Added tax rate modal state
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [editingTaxRate, setEditingTaxRate] = useState<TaxRate | null>(null) // Added editing tax rate state
  const [journalEntries, setJournalEntries] = useState<any[]>([])
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([])
  const [formData, setFormData] = useState<any>({})
  const [config, setConfig] = useState<any>(null)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null) // Added state for selected invoice

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/auth/login")
      return
    }
    setUser(currentUser)
    setConfig({ baseCurrency: "USD", currencies: [{ code: "USD", symbol: "$" }] })
    // Skip heavy data loading for faster performance
    setAccounts([])
    setInvoices([])
    setExpenses([])
    setContacts([])
    setTransactions([])
    setTaxRates([])
  }, [router])

  const loadData = (tenantId: string) => {
    setAccounts(getAccounts(tenantId))
    setInvoices(getInvoices(tenantId))
    setExpenses(getExpenses(tenantId))
    setContacts(getContacts(tenantId))
    setTransactions(getTransactions(tenantId))
    setTaxRates(getTaxRates(tenantId)) // Load tax rates
  }

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createAccount({ ...formData, tenantId: user.tenantId, status: "active" })
    setIsAccountModalOpen(false)
    loadData(user.tenantId)
  }

  const handleAddInvoice = () => {
    setEditingInvoice(null)
    setInvoiceItems([])
    const defaultTax = getDefaultTaxRate(user.tenantId) // Use default tax rate
    setFormData({
      date: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "draft",
      tax: defaultTax?.rate || 0,
      amountPaid: 0,
      currency: config?.baseCurrency || "USD", // Added default currency
    })
    setIsInvoiceModalOpen(true)
  }

  const handleAddInvoiceItem = () => {
    if (!formData.itemDescription) {
      alert("Please enter item description")
      return
    }

    const quantity = formData.itemQuantity || 1
    const unitPrice = formData.itemUnitPrice || 0
    const total = quantity * unitPrice

    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: formData.itemDescription,
      quantity,
      unitPrice,
      total,
    }

    setInvoiceItems([...invoiceItems, newItem])
    setFormData({ ...formData, itemDescription: "", itemQuantity: 1, itemUnitPrice: 0 })
  }

  const handleRemoveInvoiceItem = (itemId: string) => {
    setInvoiceItems(invoiceItems.filter((item) => item.id !== itemId))
  }

  const handleInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (invoiceItems.length === 0) {
      showToast("Please add at least one item to the invoice", "error") // Using toast instead of alert
      return
    }

    const customer = contacts.find((c) => c.id === formData.customerId)
    if (!customer) {
      showToast("Please select a customer", "error") // Using toast
      return
    }

    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0)
    const tax = (subtotal * (formData.tax || 0)) / 100
    const total = subtotal + tax

    const invoiceData = {
      tenantId: user.tenantId,
      customerId: customer.id,
      customerName: customer.name,
      date: formData.date,
      dueDate: formData.dueDate,
      items: invoiceItems,
      subtotal,
      tax,
      total,
      amountPaid: formData.amountPaid || 0,
      status: formData.status,
      notes: formData.notes,
      currency: formData.currency || config?.baseCurrency || "USD", // Added currency
      createdBy: user.name,
    }

    if (editingInvoice) {
      updateInvoice(editingInvoice.id, invoiceData)
      showToast("Invoice updated successfully", "success") // Success toast
    } else {
      createInvoice(invoiceData)
      showToast("Invoice created successfully", "success") // Success toast
    }

    setIsInvoiceModalOpen(false)
    loadData(user.tenantId)
  }

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const expenseData = {
      ...formData,
      tenantId: user.tenantId,
      createdBy: user.name,
    }

    if (editingExpense) {
      updateExpense(editingExpense.id, expenseData)
    } else {
      createExpense(expenseData)
    }

    setIsExpenseModalOpen(false)
    loadData(user.tenantId)
  }

  const handleAddJournalEntry = () => {
    setJournalEntries([])
    setFormData({
      date: new Date().toISOString().split("T")[0],
      status: "draft",
    })
    setIsJournalModalOpen(true)
  }

  const handleAddJournalLine = () => {
    if (!formData.journalAccountId) {
      alert("Please select an account")
      return
    }

    const account = accounts.find((a) => a.id === formData.journalAccountId)
    if (!account) return

    const debit = Number.parseFloat(formData.journalDebit || "0")
    const credit = Number.parseFloat(formData.journalCredit || "0")

    if (debit === 0 && credit === 0) {
      alert("Please enter either a debit or credit amount")
      return
    }

    if (debit > 0 && credit > 0) {
      alert("An entry cannot have both debit and credit amounts")
      return
    }

    const newEntry = {
      id: Date.now().toString(),
      accountId: account.id,
      accountName: account.name,
      debit,
      credit,
      description: formData.journalLineDescription || "",
    }

    setJournalEntries([...journalEntries, newEntry])
    setFormData({
      ...formData,
      journalAccountId: "",
      journalDebit: "",
      journalCredit: "",
      journalLineDescription: "",
    })
  }

  const handleRemoveJournalLine = (entryId: string) => {
    setJournalEntries(journalEntries.filter((entry) => entry.id !== entryId))
  }

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (journalEntries.length === 0) {
      alert("Please add at least one journal entry")
      return
    }

    const totalDebits = journalEntries.reduce((sum, entry) => sum + entry.debit, 0)
    const totalCredits = journalEntries.reduce((sum, entry) => sum + entry.credit, 0)

    if (Math.abs(totalDebits - totalCredits) > 0.01) {
      alert("Debits and credits must be equal")
      return
    }

    const journalData = {
      tenantId: user.tenantId,
      date: formData.date,
      reference: formData.reference || `JE-${Date.now()}`,
      description: formData.description || "",
      entries: journalEntries,
      status: formData.status,
      createdBy: user.name,
    }

    createTransaction(journalData)
    setIsJournalModalOpen(false)
    loadData(user.tenantId)
  }

  const handleAddTaxRate = () => {
    setEditingTaxRate(null)
    setFormData({
      rate: 0,
      isDefault: false,
      status: "active",
    })
    setIsTaxRateModalOpen(true)
  }

  const handleEditTaxRate = (taxRate: TaxRate) => {
    setEditingTaxRate(taxRate)
    setFormData({
      name: taxRate.name,
      rate: taxRate.rate,
      description: taxRate.description,
      isDefault: taxRate.isDefault,
      status: taxRate.status,
    })
    setIsTaxRateModalOpen(true)
  }

  const handleDeleteTaxRate = (id: string) => {
    if (confirm("Are you sure you want to delete this tax rate?")) {
      deleteTaxRate(id)
      loadData(user.tenantId)
    }
  }

  const handleTaxRateSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingTaxRate) {
      updateTaxRate(editingTaxRate.id, formData)
    } else {
      createTaxRate({ ...formData, tenantId: user.tenantId })
    }

    setIsTaxRateModalOpen(false)
    loadData(user.tenantId)
  }

  if (!user || !config) return null

  const stats = getFinancialStats(user.tenantId)
  const balanceSheet = getBalanceSheet(user.tenantId)
  const incomeStatement = getIncomeStatement(user.tenantId)

  const invoiceSubtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0)
  const invoiceTax = (invoiceSubtotal * (formData.tax || 0)) / 100
  const invoiceTotal = invoiceSubtotal + invoiceTax

  const journalTotalDebits = journalEntries.reduce((sum, entry) => sum + entry.debit, 0)
  const journalTotalCredits = journalEntries.reduce((sum, entry) => sum + entry.credit, 0)
  const journalBalance = journalTotalDebits - journalTotalCredits

  return (
    <div><div className="space-y-6">
        <h1 className="text-2xl font-semibold text-foreground">Financial Management</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm font-medium text-foreground/70">Total Revenue</div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
              {formatCurrency(stats.totalRevenue, config.baseCurrency, config)}
            </div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm font-medium text-foreground/70">Total Expenses</div>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400 mt-2">
              {formatCurrency(stats.totalExpenses, config.baseCurrency, config)}
            </div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm font-medium text-foreground/70">Net Profit</div>
            <div className="text-3xl font-bold text-foreground mt-2">
              {formatCurrency(stats.netProfit, config.baseCurrency, config)}
            </div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm font-medium text-foreground/70">Outstanding Invoices</div>
            <div className="text-3xl font-bold text-foreground mt-2">{stats.outstandingInvoices}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Balance Sheet</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-semibold text-foreground/70">Assets:</span>
                <span className="text-foreground">
                  {formatCurrency(balanceSheet.assets, config.baseCurrency, config)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-foreground/70">Liabilities:</span>
                <span className="text-foreground">
                  {formatCurrency(balanceSheet.liabilities, config.baseCurrency, config)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-foreground/70">Equity:</span>
                <span className="text-foreground">
                  {formatCurrency(balanceSheet.equity, config.baseCurrency, config)}
                </span>
              </div>
            </div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Income Statement</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-semibold text-foreground/70">Revenue:</span>
                <span className="text-green-600 dark:text-green-400">
                  {formatCurrency(incomeStatement.revenue, config.baseCurrency, config)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-foreground/70">Expenses:</span>
                <span className="text-red-600 dark:text-red-400">
                  {formatCurrency(incomeStatement.expenses, config.baseCurrency, config)}
                </span>
              </div>
              <div className="flex justify-between border-2-t pt-2">
                <span className="font-bold text-foreground">Net Income:</span>
                <span className="font-bold text-foreground">
                  {formatCurrency(incomeStatement.netIncome, config.baseCurrency, config)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border-2">
          <div className="border-b border-border-2">
            <div className="flex space-x-8 px-6">
              {["accounts", "journal", "invoices", "expenses", "tax-rates"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                    activeTab === tab
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab === "accounts"
                    ? "Chart of Accounts"
                    : tab === "journal"
                      ? "Journal Entries"
                      : tab === "tax-rates"
                        ? "Tax Rates"
                        : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === "accounts" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setFormData({ balance: 0, currency: "USD", status: "active" })
                      setIsAccountModalOpen(true)
                    }}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                  >
                    Add Account
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Code</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Balance
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-2">
                      {accounts.map((account, index) => (
                        <tr key={`account-${account.id}-${index}`} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm text-foreground">{account.code}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{account.name}</td>
                          <td className="px-4 py-3 text-sm">
                            <span className="px-2 py-1 rounded text-xs bg-muted text-muted-foreground">
                              {account.type.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground">
                            {formatCurrency(account.balance, config.baseCurrency, config)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                account.status === "active"
                                  ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {account.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "journal" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    onClick={handleAddJournalEntry}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                  >
                    New Journal Entry
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Reference
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Description
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Entries
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Created By
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-2">
                      {transactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm text-foreground">{transaction.date}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{transaction.reference}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{transaction.description}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{transaction.entries.length}</td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                transaction.status === "posted"
                                  ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                  : transaction.status === "void"
                                    ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                    : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {transaction.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground">{transaction.createdBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "invoices" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    onClick={handleAddInvoice}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                  >
                    Create Invoice
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Invoice #
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Customer
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Total</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-2">
                      {invoices.map((invoice) => (
                        <tr key={invoice.id} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm text-foreground">{invoice.invoiceNumber}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{invoice.customerName}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{invoice.date}</td>
                          <td className="px-4 py-3 text-sm text-foreground">
                            {formatCurrency(invoice.total, invoice.currency, config)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                invoice.status === "paid"
                                  ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                  : invoice.status === "overdue"
                                    ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                    : "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                              }`}
                            >
                              {invoice.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <button
                              onClick={() => setSelectedInvoice(invoice)}
                              className="text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              Track Payments
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "expenses" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setEditingExpense(null)
                      setFormData({
                        date: new Date().toISOString().split("T")[0],
                        status: "pending",
                      })
                      setIsExpenseModalOpen(true)
                    }}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                  >
                    Add Expense
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Category
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Vendor</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Amount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-2">
                      {expenses.map((expense) => (
                        <tr key={expense.id} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm text-foreground">{expense.date}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{expense.category}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{expense.vendor}</td>
                          <td className="px-4 py-3 text-sm text-foreground">
                            {formatCurrency(expense.amount, config.baseCurrency, config)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                expense.status === "paid"
                                  ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                  : expense.status === "approved"
                                    ? "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                                    : "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200"
                              }`}
                            >
                              {expense.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "tax-rates" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    onClick={handleAddTaxRate}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                  >
                    Add Tax Rate
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Rate (%)
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Description
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Default
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-2">
                      {taxRates.map((taxRate) => (
                        <tr key={taxRate.id} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm text-foreground">{taxRate.name}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{taxRate.rate}%</td>
                          <td className="px-4 py-3 text-sm text-foreground">{taxRate.description || "-"}</td>
                          <td className="px-4 py-3 text-sm">
                            {taxRate.isDefault && (
                              <span className="px-2 py-1 rounded text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                                DEFAULT
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                taxRate.status === "active"
                                  ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {taxRate.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm space-x-2">
                            <button
                              onClick={() => handleEditTaxRate(taxRate)}
                              className="text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteTaxRate(taxRate.id)}
                              className="text-red-600 dark:text-red-400 hover:underline"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isAccountModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">Add Account</h2>
            </div>
            <form onSubmit={handleAccountSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.code || ""}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-1">Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ""}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Type *</label>
                <select
                  required
                  value={formData.type || ""}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                >
                  <option value="">Select type</option>
                  <option value="asset">Asset</option>
                  <option value="liability">Liability</option>
                  <option value="equity">Equity</option>
                  <option value="revenue">Revenue</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Opening Balance *</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={formData.balance || 0}
                  onChange={(e) => setFormData({ ...formData, balance: Number.parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isInvoiceModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">
                {editingInvoice ? "Edit Invoice" : "Create Invoice"}
              </h2>
            </div>
            <form onSubmit={handleInvoiceSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-1">Customer *</label>
                  <select
                    required
                    value={formData.customerId || ""}
                    onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select customer</option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-1">
                  <label className="block text-sm font-medium text-foreground mb-1">Currency *</label>
                  <select
                    required
                    value={formData.currency || config.baseCurrency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    {config.currencies.map((curr: CurrencyConfig) => (
                      <option key={curr.code} value={curr.code}>
                        {curr.code} ({curr.symbol})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date || ""}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.dueDate || ""}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Tax Rate *</label>
                  <select
                    required
                    value={formData.tax || 0}
                    onChange={(e) => setFormData({ ...formData, tax: Number.parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    {taxRates.map((rate) => (
                      <option key={rate.id} value={rate.rate}>
                        {rate.name} ({rate.rate}%)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Status *</label>
                  <select
                    required
                    value={formData.status || "draft"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
              </div>

              {/* Invoice Items */}
              <div className="border-2-t pt-4">
                <h3 className="text-base font-semibold mb-4 text-foreground">Invoice Items</h3>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Description"
                    value={formData.itemDescription || ""}
                    onChange={(e) => setFormData({ ...formData, itemDescription: e.target.value })}
                    className="col-span-1 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={formData.itemQuantity || 1}
                    onChange={(e) => setFormData({ ...formData, itemQuantity: Number.parseInt(e.target.value) })}
                    className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Unit Price"
                    value={formData.itemUnitPrice || 0}
                    onChange={(e) => setFormData({ ...formData, itemUnitPrice: Number.parseFloat(e.target.value) })}
                    className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                  <button
                    type="button"
                    onClick={handleAddInvoiceItem}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                  >
                    Add Item
                  </button>
                </div>

                {invoiceItems.length > 0 && (
                  <table className="w-full mb-4">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Description</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Qty</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Price</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Total</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-2">
                      {invoiceItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2 text-sm text-foreground">{item.description}</td>
                          <td className="px-4 py-2 text-sm text-foreground">{item.quantity}</td>
                          <td className="px-4 py-2 text-sm text-foreground">
                            {formatCurrency(item.unitPrice, formData.currency || config.baseCurrency, config)}
                          </td>
                          <td className="px-4 py-2 text-sm text-foreground">
                            {formatCurrency(item.total, formData.currency || config.baseCurrency, config)}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            <button
                              type="button"
                              onClick={() => handleRemoveInvoiceItem(item.id)}
                              className="text-red-600 dark:text-red-400 hover:underline"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <div className="bg-muted p-4 rounded space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">Subtotal:</span>
                    <span className="font-semibold text-foreground">
                      {formatCurrency(invoiceSubtotal, formData.currency || config.baseCurrency, config)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">Tax ({formData.tax || 0}%):</span>
                    <span className="font-semibold text-foreground">
                      {formatCurrency(invoiceTax, formData.currency || config.baseCurrency, config)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-2-t pt-2">
                    <span className="text-foreground">Total:</span>
                    <span className="text-foreground">
                      {formatCurrency(invoiceTotal, formData.currency || config.baseCurrency, config)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingInvoice ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">
                {editingExpense ? "Edit Expense" : "Add Expense"}
              </h2>
            </div>
            <form onSubmit={handleExpenseSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date || ""}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={formData.category || ""}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Vendor *</label>
                  <input
                    type="text"
                    required
                    value={formData.vendor || ""}
                    onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Amount *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={formData.amount || ""}
                    onChange={(e) => setFormData({ ...formData, amount: Number.parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Payment Method *</label>
                <select
                  required
                  value={formData.paymentMethod || ""}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                >
                  <option value="">Select method</option>
                  <option value="Cash">Cash</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Check">Check</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Description *</label>
                <textarea
                  required
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingExpense ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isJournalModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">New Journal Entry</h2>
            </div>
            <form onSubmit={handleJournalSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date || ""}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Reference</label>
                  <input
                    type="text"
                    value={formData.reference || ""}
                    onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                    placeholder="Auto-generated"
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Status *</label>
                  <select
                    required
                    value={formData.status || "draft"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="draft">Draft</option>
                    <option value="posted">Posted</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="border-2-t pt-4">
                <h3 className="text-base font-semibold mb-4 text-foreground">Journal Lines</h3>
                <div className="grid grid-cols-5 gap-4 mb-4">
                  <select
                    value={formData.journalAccountId || ""}
                    onChange={(e) => setFormData({ ...formData, journalAccountId: e.target.value })}
                    className="col-span-2 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select account</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.code} - {a.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Debit"
                    value={formData.journalDebit || ""}
                    onChange={(e) => setFormData({ ...formData, journalDebit: e.target.value, journalCredit: "" })}
                    className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Credit"
                    value={formData.journalCredit || ""}
                    onChange={(e) => setFormData({ ...formData, journalCredit: e.target.value, journalDebit: "" })}
                    className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                  <button
                    type="button"
                    onClick={handleAddJournalLine}
                    className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted transition-all duration-200"
                  >
                    Add
                  </button>
                </div>

                {journalEntries.length > 0 && (
                  <table className="w-full mb-4">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Account</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-foreground/70">Debit</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-foreground/70">Credit</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground/70">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-2">
                      {journalEntries.map((entry) => (
                        <tr key={entry.id}>
                          <td className="px-4 py-2 text-sm text-foreground">{entry.accountName}</td>
                          <td className="px-4 py-2 text-sm text-right text-foreground">
                            {entry.debit > 0 ? formatCurrency(entry.debit, config.baseCurrency, config) : "-"}
                          </td>
                          <td className="px-4 py-2 text-sm text-right text-foreground">
                            {entry.credit > 0 ? formatCurrency(entry.credit, config.baseCurrency, config) : "-"}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            <button
                              type="button"
                              onClick={() => handleRemoveJournalLine(entry.id)}
                              className="text-red-600 dark:text-red-400 hover:underline"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                      <tr className="font-bold bg-muted">
                        <td className="px-4 py-2 text-sm text-foreground">Total</td>
                        <td className="px-4 py-2 text-sm text-right text-foreground">
                          {formatCurrency(journalTotalDebits, config.baseCurrency, config)}
                        </td>
                        <td className="px-4 py-2 text-sm text-right text-foreground">
                          {formatCurrency(journalTotalCredits, config.baseCurrency, config)}
                        </td>
                        <td className="px-4 py-2 text-sm">
                          {Math.abs(journalBalance) > 0.01 && (
                            <span className="text-red-600 dark:text-red-400 text-xs">Out of balance!</span>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsJournalModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Math.abs(journalBalance) > 0.01 || journalEntries.length === 0}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isTaxRateModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">
                {editingTaxRate ? "Edit Tax Rate" : "Add Tax Rate"}
              </h2>
            </div>
            <form onSubmit={handleTaxRateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Standard VAT"
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Rate (%) *</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.rate || 0}
                  onChange={(e) => setFormData({ ...formData, rate: Number.parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  placeholder="Optional description"
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault || false}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  className="rounded border-2-input"
                />
                <label htmlFor="isDefault" className="text-sm text-foreground">
                  Set as default tax rate
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Status *</label>
                <select
                  required
                  value={formData.status || "active"}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsTaxRateModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingTaxRate ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border-2 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Payment Tracking</h2>
                <p className="text-sm text-foreground/70 mt-1">
                  Invoice #{selectedInvoice.invoiceNumber} - {selectedInvoice.customerName}
                </p>
              </div>
              <button onClick={() => setSelectedInvoice(null)} className="text-muted-foreground hover:text-foreground">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <PaymentTracker
                invoiceId={selectedInvoice.id}
                invoiceTotal={selectedInvoice.total}
                currency={selectedInvoice.currency}
                tenantId={user.tenantId}
                userId={user.id}
                onPaymentAdded={() => {
                  loadData(user.tenantId)
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>)
}
