"use client"

import type React from "react"

import { useState } from "react"
import { createPayment, getPaymentsByInvoice, deletePayment, type Payment } from "@/lib/payments"
import { formatCurrency, getConfig } from "@/lib/config"
import { showToast } from "@/lib/toast"
import { sanitizeInput } from "@/lib/sanitize"

interface PaymentTrackerProps {
  invoiceId: string
  invoiceTotal: number
  currency: string
  tenantId: string
  userId: string
  onPaymentAdded?: () => void
}

export function PaymentTracker({
  invoiceId,
  invoiceTotal,
  currency,
  tenantId,
  userId,
  onPaymentAdded,
}: PaymentTrackerProps) {
  const [payments, setPayments] = useState<Payment[]>(getPaymentsByInvoice(invoiceId))
  const [isAddingPayment, setIsAddingPayment] = useState(false)
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    paymentMethod: "bank_transfer" as Payment["paymentMethod"],
    paymentDate: new Date().toISOString().split("T")[0],
    reference: "",
    notes: "",
  })
  const config = getConfig()

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const remainingBalance = invoiceTotal - totalPaid

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault()

    if (paymentForm.amount <= 0) {
      showToast("Payment amount must be greater than zero", "error")
      return
    }

    if (paymentForm.amount > remainingBalance) {
      showToast("Payment amount cannot exceed remaining balance", "error")
      return
    }

    const newPayment: Payment = {
      id: `payment_${Date.now()}`,
      tenantId,
      invoiceId,
      amount: paymentForm.amount,
      currency,
      paymentMethod: paymentForm.paymentMethod,
      paymentDate: paymentForm.paymentDate,
      reference: paymentForm.reference,
      notes: paymentForm.notes,
      createdBy: userId,
      createdAt: new Date().toISOString(),
    }

    createPayment(newPayment)
    setPayments([...payments, newPayment])
    setIsAddingPayment(false)
    setPaymentForm({
      amount: 0,
      paymentMethod: "bank_transfer",
      paymentDate: new Date().toISOString().split("T")[0],
      reference: "",
      notes: "",
    })
    showToast("Payment recorded successfully", "success")
    onPaymentAdded?.()
  }

  const handleDeletePayment = (paymentId: string) => {
    if (confirm("Are you sure you want to delete this payment?")) {
      deletePayment(paymentId)
      setPayments(payments.filter((p) => p.id !== paymentId))
      showToast("Payment deleted successfully", "success")
      onPaymentAdded?.()
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-muted p-4 rounded-lg space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Invoice Total:</span>
          <span className="font-semibold text-foreground">{formatCurrency(invoiceTotal, currency, config)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Total Paid:</span>
          <span className="font-semibold text-green-600 dark:text-green-400">
            {formatCurrency(totalPaid, currency, config)}
          </span>
        </div>
        <div className="flex justify-between text-lg font-bold border-t pt-2">
          <span className="text-foreground">Remaining Balance:</span>
          <span
            className={remainingBalance > 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}
          >
            {formatCurrency(remainingBalance, currency, config)}
          </span>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-foreground">Payment History</h3>
        {remainingBalance > 0 && (
          <button
            onClick={() => setIsAddingPayment(true)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 text-sm"
          >
            Record Payment
          </button>
        )}
      </div>

      {payments.length > 0 ? (
        <div className="space-y-2">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="bg-card border border-border rounded-lg p-4 flex justify-between items-start"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-semibold text-foreground">
                    {formatCurrency(payment.amount, currency, config)}
                  </span>
                  <span className="px-2 py-1 rounded text-xs bg-muted text-muted-foreground">
                    {payment.paymentMethod.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>Date: {payment.paymentDate}</div>
                  {payment.reference && <div>Reference: {sanitizeInput(payment.reference)}</div>}
                  {payment.notes && <div>Notes: {sanitizeInput(payment.notes)}</div>}
                </div>
              </div>
              <button
                onClick={() => handleDeletePayment(payment.id)}
                className="text-red-600 dark:text-red-400 hover:underline text-sm"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">No payments recorded yet</div>
      )}

      {isAddingPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-border">
              <h2 className="text-xl font-semibold text-foreground">Record Payment</h2>
            </div>
            <form onSubmit={handleAddPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Amount * (Max: {formatCurrency(remainingBalance, currency, config)})
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={remainingBalance}
                  required
                  value={paymentForm.amount || ""}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number.parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Payment Method *</label>
                <select
                  required
                  value={paymentForm.paymentMethod}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, paymentMethod: e.target.value as Payment["paymentMethod"] })
                  }
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                >
                  <option value="cash">Cash</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="check">Check</option>
                  <option value="paypal">PayPal</option>
                  <option value="stripe">Stripe</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Payment Date *</label>
                <input
                  type="date"
                  required
                  value={paymentForm.paymentDate}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Reference Number</label>
                <input
                  type="text"
                  value={paymentForm.reference}
                  onChange={(e) => setPaymentForm({ ...paymentForm, reference: e.target.value })}
                  placeholder="Transaction ID, Check #, etc."
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Notes</label>
                <textarea
                  rows={3}
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  placeholder="Additional payment details..."
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddingPayment(false)}
                  className="px-4 py-2 border border-input rounded-lg text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
