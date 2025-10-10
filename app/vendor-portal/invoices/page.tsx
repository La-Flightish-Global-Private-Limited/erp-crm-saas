/**
 * VENDOR PORTAL INVOICES PAGE
 *
 * Purpose: Allows vendors to view and submit invoices
 *
 * Features:
 * - View all submitted invoices
 * - Track invoice status (submitted, approved, paid)
 * - Submit new invoices against POs
 * - Upload supporting documents
 *
 * Backend Integration:
 * - GET /api/vendor-portal/invoices - Fetch vendor's invoices
 * - POST /api/vendor-portal/invoices - Submit new invoice
 * - GET /api/vendor-portal/invoices/:id - Get invoice details
 */

"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { showToast } from "@/lib/toast"
import {
  getCurrentVendorSession,
  getVendorInvoices,
  submitVendorInvoice,
  getInvoiceStatusColor,
  type VendorInvoice,
} from "@/lib/vendor-portal"

export default function VendorPortalInvoicesPage() {
  const router = useRouter()
  const [session, setSession] = useState(getCurrentVendorSession())
  const [invoices, setInvoices] = useState<VendorInvoice[]>([])
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [formData, setFormData] = useState({
    invoiceNumber: "",
    poNumber: "",
    amount: "",
    dueDate: "",
    items: "",
  })

  useEffect(() => {
    const currentSession = getCurrentVendorSession()
    if (!currentSession) {
      router.push("/vendor-portal/login")
      return
    }

    setSession(currentSession)
    setInvoices(getVendorInvoices(currentSession.vendorId))
  }, [router])

  const handleSubmitInvoice = () => {
    if (!formData.invoiceNumber || !formData.poNumber || !formData.amount) {
      showToast("Please fill in all required fields", "error")
      return
    }

    const items = formData.items.split("\n").map((line) => {
      const [description, quantity, unitPrice] = line.split(",").map((s) => s.trim())
      return {
        description,
        quantity: Number.parseInt(quantity),
        unitPrice: Number.parseFloat(unitPrice),
        totalPrice: Number.parseInt(quantity) * Number.parseFloat(unitPrice),
      }
    })

    const newInvoice = submitVendorInvoice({
      invoiceNumber: formData.invoiceNumber,
      poNumber: formData.poNumber,
      amount: Number.parseFloat(formData.amount),
      dueDate: formData.dueDate,
      items,
      documents: [],
    })

    setInvoices([...invoices, newInvoice])
    setShowSubmitModal(false)
    setFormData({ invoiceNumber: "", poNumber: "", amount: "", dueDate: "", items: "" })
    showToast("Invoice submitted successfully", "success")
  }

  const columns = [
    {
      key: "invoiceNumber",
      label: "Invoice #",
      render: (invoice: VendorInvoice) => <span className="font-medium text-foreground">{invoice.invoiceNumber}</span>,
    },
    {
      key: "poNumber",
      label: "PO #",
      render: (invoice: VendorInvoice) => <span className="text-foreground/70">{invoice.poNumber}</span>,
    },
    {
      key: "amount",
      label: "Amount",
      render: (invoice: VendorInvoice) => (
        <span className="font-medium text-foreground">${invoice.amount.toLocaleString()}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (invoice: VendorInvoice) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getInvoiceStatusColor(invoice.status)}`}>
          {invoice.status}
        </span>
      ),
    },
    {
      key: "submittedDate",
      label: "Submitted",
      render: (invoice: VendorInvoice) => (
        <span className="text-foreground/70">
          {invoice.submittedDate ? new Date(invoice.submittedDate).toLocaleDateString() : "-"}
        </span>
      ),
    },
    {
      key: "dueDate",
      label: "Due Date",
      render: (invoice: VendorInvoice) => (
        <span className="text-foreground/70">{new Date(invoice.dueDate).toLocaleDateString()}</span>
      ),
    },
  ]

  if (!session) {
    return <div className="p-6">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Invoices</h1>
              <p className="text-foreground/70">Manage your invoices</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => router.push("/vendor-portal/dashboard")}>
                Back to Dashboard
              </Button>
              <Button onClick={() => setShowSubmitModal(true)}>Submit Invoice</Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DataTable data={invoices} columns={columns} searchKey="invoiceNumber" searchPlaceholder="Search invoices..." />
      </main>

      {/* Submit Invoice Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-foreground mb-4">Submit Invoice</h2>

            <div className="space-y-4">
              <div>
                <Label>Invoice Number *</Label>
                <Input
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                  placeholder="INV-2024-001"
                />
              </div>

              <div>
                <Label>Purchase Order Number *</Label>
                <Input
                  value={formData.poNumber}
                  onChange={(e) => setFormData({ ...formData, poNumber: e.target.value })}
                  placeholder="PO-2024-001"
                />
              </div>

              <div>
                <Label>Total Amount *</Label>
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="15000"
                />
              </div>

              <div>
                <Label>Due Date</Label>
                <Input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>

              <div>
                <Label>Line Items (format: description, quantity, unit price - one per line)</Label>
                <textarea
                  className="w-full min-h-[100px] px-3 py-2 border border-border rounded-md bg-background text-foreground"
                  value={formData.items}
                  onChange={(e) => setFormData({ ...formData, items: e.target.value })}
                  placeholder="Office Chairs, 50, 200&#10;Desks, 25, 200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowSubmitModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitInvoice}>Submit Invoice</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
