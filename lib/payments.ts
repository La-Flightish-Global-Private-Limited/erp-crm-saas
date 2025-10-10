// Payment tracking system for invoices

export interface Payment {
  id: string
  tenantId: string
  invoiceId: string
  amount: number
  currency: string
  paymentMethod: "cash" | "credit_card" | "bank_transfer" | "check" | "paypal" | "stripe" | "other"
  paymentDate: string
  reference?: string
  notes?: string
  createdBy: string
  createdAt: string
}

const STORAGE_KEY = "payments"

export function getPayments(tenantId: string): Payment[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return []
  const allPayments: Payment[] = JSON.parse(data)
  return allPayments.filter((p) => p.tenantId === tenantId)
}

export function getPaymentsByInvoice(invoiceId: string): Payment[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return []
  const allPayments: Payment[] = JSON.parse(data)
  return allPayments.filter((p) => p.invoiceId === invoiceId)
}

export function createPayment(payment: Payment): void {
  if (typeof window === "undefined") return
  const data = localStorage.getItem(STORAGE_KEY)
  const payments: Payment[] = data ? JSON.parse(data) : []
  payments.push(payment)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payments))
}

export function updatePayment(id: string, updates: Partial<Payment>): void {
  if (typeof window === "undefined") return
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return
  const payments: Payment[] = JSON.parse(data)
  const index = payments.findIndex((p) => p.id === id)
  if (index !== -1) {
    payments[index] = { ...payments[index], ...updates }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payments))
  }
}

export function deletePayment(id: string): void {
  if (typeof window === "undefined") return
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return
  const payments: Payment[] = JSON.parse(data)
  const filtered = payments.filter((p) => p.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
}

export function getTotalPaid(invoiceId: string): number {
  const payments = getPaymentsByInvoice(invoiceId)
  return payments.reduce((sum, p) => sum + p.amount, 0)
}
