"use client"
import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { getQuoteById, type Quote } from "@/lib/quotes"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function QuoteDetailPage() {
  const router = useRouter()
  const params = useParams()
  const [quote, setQuote] = useState<Quote | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }

    const quoteId = params.id as string
    const data = getQuoteById(quoteId)
    
    if (!data || data.tenantId !== user.tenantId) {
      router.push("/dashboard/quotes")
      return
    }

    setQuote(data)
    setLoading(false)
  }, [params.id, router])

  if (loading || !quote) return null

  return (
    <div>
      <div className="mb-6">
        <Link href="/dashboard/quotes" className="text-sm text-primary hover:underline mb-2 inline-block">
          ← Back to Quotes
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{quote.quoteNumber}</h2>
            <p className="text-sm text-muted-foreground mt-1">Quote Details</p>
          </div>
          <Badge>{quote.status}</Badge>
        </div>
      </div>

      <div className="grid gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Customer Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{quote.customerName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{quote.customerEmail}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Items</h3>
          <div className="space-y-2">
            {(quote.items || quote.lineItems || []).map((item, idx) => (
              <div key={idx} className="flex justify-between border-2-b pb-2">
                <div>
                  <p className="font-medium">{item.productName || item.name}</p>
                  <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">${((item.unitPrice || item.price || 0) * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-2-t space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${quote.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>${quote.taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${quote.total.toFixed(2)}</span>
            </div>
          </div>
      </Card>
    </div>
  </div>
  )
}
