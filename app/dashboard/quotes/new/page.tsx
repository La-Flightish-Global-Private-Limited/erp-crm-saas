"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, getCurrentTenant } from "@/lib/auth"
import { getContacts } from "@/lib/crm"
import { saveQuote, type Quote, type QuoteItem } from "@/lib/quotes"
import { showToast } from "@/lib/toast"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


export default function NewQuotePage() {
  const router = useRouter()
  const [contacts] = useState(() => {
    const user = getCurrentUser()
    return user ? getContacts(user.tenantId) : []
  })
  
  const [formData, setFormData] = useState({
    customerId: "",
    customerName: "",
    customerEmail: "",
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    notes: "",
  })
  
  const [items, setItems] = useState<QuoteItem[]>([])
  const [currentItem, setCurrentItem] = useState({
    name: "",
    description: "",
    quantity: 1,
    price: 0,
  })

  const addItem = () => {
    if (!currentItem.name || currentItem.price <= 0) {
      showToast("Please fill in item details", "error")
      return
    }
    
    const newItem: QuoteItem = {
      id: `item_${Date.now()}`,
      name: currentItem.name,
      description: currentItem.description,
      quantity: currentItem.quantity,
      price: currentItem.price,
      total: currentItem.quantity * currentItem.price,
    }
    
    setItems([...items, newItem])
    setCurrentItem({ name: "", description: "", quantity: 1, price: 0 })
  }

  const removeItem = (itemId: string) => {
    setItems(items.filter(item => item.id !== itemId))
  }

  const subtotal = items.reduce((sum, item) => sum + item.total, 0)
  const tax = subtotal * 0.1
  const total = subtotal + tax

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const user = getCurrentUser()
    const tenant = getCurrentTenant()
    if (!user || !tenant) return

    if (items.length === 0) {
      showToast("Please add at least one item", "error")
      return
    }

    const quote: Quote = {
      id: `quote_${Date.now()}`,
      quoteNumber: `QUO-${Date.now()}`,
      tenantId: tenant.id,
      customerId: formData.customerId,
      customerName: formData.customerName,
      customerEmail: formData.customerEmail,
      items,
      subtotal,
      taxAmount: tax,
      total,
      status: "draft",
      validUntil: formData.validUntil,
      notes: formData.notes,
      createdAt: new Date().toISOString(),
      createdBy: user.id,
    }

    saveQuote(quote)
    showToast("Quote created successfully", "success")
    router.push("/dashboard/quotes")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Create New Quote</h1>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 border border-border-2 rounded-lg hover:bg-muted text-foreground"
        >
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border border-border-2 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Customer Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">Customer</label>
              <select
                value={formData.customerId}
                onChange={(e) => {
                  const contact = contacts.find(c => c.id === e.target.value)
                  setFormData({
                    ...formData,
                    customerId: e.target.value,
                    customerName: contact ? `${contact.firstName} ${contact.lastName}` : "",
                    customerEmail: contact?.email || "",
                  })
                }}
                className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                required
              >
                <option value="">Select Customer</option>
                {contacts.map(contact => (
                  <option key={contact.id} value={contact.id}>
                    {contact.firstName} {contact.lastName} - {contact.email}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">Valid Until</label>
              <input
                type="date"
                value={formData.validUntil}
                onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                required
              />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border-2 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Quote Items</h3>
          
          <div className="grid grid-cols-5 gap-4 mb-4">
            <input
              type="text"
              placeholder="Item name"
              value={currentItem.name}
              onChange={(e) => setCurrentItem({ ...currentItem, name: e.target.value })}
              className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
            />
            <input
              type="text"
              placeholder="Description"
              value={currentItem.description}
              onChange={(e) => setCurrentItem({ ...currentItem, description: e.target.value })}
              className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
            />
            <input
              type="number"
              placeholder="Qty"
              min="1"
              value={currentItem.quantity}
              onChange={(e) => setCurrentItem({ ...currentItem, quantity: Number(e.target.value) })}
              className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
            />
            <input
              type="number"
              placeholder="Price"
              min="0"
              step="0.01"
              value={currentItem.price}
              onChange={(e) => setCurrentItem({ ...currentItem, price: Number(e.target.value) })}
              className="px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
            />
            <button
              type="button"
              onClick={addItem}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
            >
              Add Item
            </button>
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 border border-border-2 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-foreground">{item.name}</div>
                    <div className="text-sm text-muted-foreground">{item.description}</div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {item.quantity} × ${item.price} = ${item.total}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="ml-4 text-red-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              ))}
              
              <div className="border-t border-border-2 pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (10%):</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-card border border-border-2 rounded-lg p-6">
          <label className="block text-sm font-medium mb-2 text-foreground">Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
            placeholder="Additional notes or terms..."
          />
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 border border-border-2 rounded-lg hover:bg-muted text-foreground"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
          >
            Create Quote
          </button>
        </div>
      </form>
    </div>
  )
}