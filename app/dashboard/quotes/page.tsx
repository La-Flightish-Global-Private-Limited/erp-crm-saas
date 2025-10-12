"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"
import { Permission, userHasPermission } from "@/lib/rbac"


import { getQuotes, deleteQuote, convertQuoteToOrder, generateMockQuotes, type Quote } from "@/lib/quotes"
import { DataTable, type Column } from "@/components/ui/data-table"
import type { Filter } from "@/components/ui/filter-panel"
import { BulkActions } from "@/components/ui/bulk-actions"
import Link from "next/link"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

const statusColors: Record<Quote["status"], string> = {
  draft: "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200",
  sent: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
  viewed: "bg-cyan-100 dark:bg-cyan-900 text-cyan-800 dark:text-cyan-200",
  accepted: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200",
  declined: "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200",
  expired: "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200",
}

const statusLabels: Record<Quote["status"], string> = {
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
}

export default function QuotesPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedItems, setSelectedItems] = useState<string[]>([])

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadQuotes(user.tenantId)
  }, [router])

  const loadQuotes = async (tenantId: string) => {
    setLoading(true)
    try {
      let data = await getQuotes(tenantId)

      // Generate mock data if empty
      if (data.length === 0) {
        await generateMockQuotes(tenantId, 15)
        data = await getQuotes(tenantId)
      }

      setQuotes(data)
    } catch (error) {
      console.error('Failed to load quotes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (quoteId: string) => {
    if (confirm("Are you sure you want to delete this quote?")) {
      try {
        await deleteQuote(quoteId)
        loadQuotes(currentUser!.tenantId)
      } catch (error) {
        console.error('Failed to delete quote:', error)
        alert('Failed to delete quote. Please try again.')
      }
    }
  }

  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedItems.length} quote(s)?`)) {
      try {
        await Promise.all(selectedItems.map(id => deleteQuote(id)))
        setSelectedItems([])
        loadQuotes(currentUser!.tenantId)
      } catch (error) {
        console.error('Failed to delete quotes:', error)
        alert('Failed to delete some quotes. Please try again.')
      }
    }
  }

  const handleConvertToOrder = async (quote: Quote) => {
    if (quote.status !== "accepted" && quote.status !== "sent" && quote.status !== "viewed") {
      alert("Only sent, viewed, or accepted quotes can be converted to orders")
      return
    }

    if (
      confirm(
        `Convert quote ${quote.quoteNumber} to a sales order?\n\nThis will:\n- Create a new sales order\n- Reserve inventory for the items\n- Mark the quote as accepted`,
      )
    ) {
      try {
        const { orderNumber, orderId } = await convertQuoteToOrder(quote, currentUser!.id)
        alert(
          `Quote successfully converted!\n\nOrder Number: ${orderNumber}\n\nYou can view the order in the Orders section.`,
        )
        loadQuotes(currentUser!.tenantId)

        // Optionally navigate to the new order
        if (confirm("Would you like to view the new order now?")) {
          router.push(`/dashboard/orders`)
        }
      } catch (error) {
        console.error("Error converting quote to order:", error)
        alert("Failed to convert quote to order. Please try again.")
      }
    }
  }

  const handleExport = () => {
    const dataToExport = selectedItems.length > 0 ? quotes.filter((q) => selectedItems.includes(q.id)) : quotes

    const csv = [
      ["Quote #", "Customer", "Status", "Valid Until", "Subtotal", "Tax", "Total", "Created"],
      ...dataToExport.map((quote) => [
        quote.quoteNumber,
        quote.customerName,
        statusLabels[quote.status],
        new Date(quote.validUntil).toLocaleDateString(),
        quote.subtotal.toFixed(2),
        quote.taxAmount.toFixed(2),
        quote.total.toFixed(2),
        new Date(quote.createdAt).toLocaleDateString(),
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `quotes-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const handleCompare = () => {
    if (selectedItems.length !== 2) {
      alert("Please select exactly 2 quotes to compare")
      return
    }

    const [quoteAId, quoteBId] = selectedItems
    router.push(`/dashboard/quotes/compare?a=${quoteAId}&b=${quoteBId}`)
  }

  const canManage = userHasPermission(currentUser, Permission.MANAGE_SALES)

  const columns: Column<Quote>[] = [
    {
      key: "quoteNumber",
      label: "Quote #",
      sortable: true,
      render: (quote) => (
        <Link href={`/dashboard/quotes/${quote.id}`} className="text-primary hover:underline font-medium">
          {quote.quoteNumber}
        </Link>
      ),
    },
    {
      key: "customerName",
      label: "Customer",
      sortable: true,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (quote) => (
        <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[quote.status]}`}>
          {statusLabels[quote.status]}
        </span>
      ),
    },
    {
      key: "validUntil",
      label: "Valid Until",
      sortable: true,
      render: (quote) => new Date(quote.validUntil).toLocaleDateString(),
    },
    {
      key: "total",
      label: "Total",
      sortable: true,
      render: (quote) =>
        `$${quote.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    },
    {
      key: "createdAt",
      label: "Created",
      sortable: true,
      render: (quote) => new Date(quote.createdAt).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (quote) => (
        <div className="flex gap-2">
          {(quote.status === "sent" || quote.status === "viewed" || quote.status === "accepted") &&
            !quote.convertedToOrderId &&
            canManage && (
              <button
                onClick={() => handleConvertToOrder(quote)}
                className="text-sm text-primary hover:underline font-medium"
              >
                Convert to Order
              </button>
            )}
          {quote.convertedToOrderId && (
            <Link
              href={`/dashboard/orders`}
              className="text-sm text-green-600 dark:text-green-400 hover:underline flex items-center gap-1"
            >
              Converted
            </Link>
          )}
        </div>
      ),
    },
  ]

  const filters: Filter[] = [
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Sent", value: "sent" },
        { label: "Viewed", value: "viewed" },
        { label: "Accepted", value: "accepted" },
        { label: "Declined", value: "declined" },
        { label: "Expired", value: "expired" },
      ],
    },
    {
      key: "total",
      label: "Min Total",
      type: "number",
    },
  ]

  if (!currentUser) return null

  return (
    <div><div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Quotes & Estimates</h2>
          <p className="text-sm text-muted-foreground mt-1">Create and manage customer quotes and estimates</p>
        </div>
        {canManage && (
          <Link
            href="/dashboard/quotes/new"
            className="rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 font-medium"
          >
            + Create Quote
          </Link>
        )}
      </div>

      <DataTable
        data={quotes}
        columns={columns}
        searchKeys={["quoteNumber", "customerName", "customerEmail"]}
        filters={filters}
        onEdit={canManage ? (quote) => router.push(`/dashboard/quotes/${quote.id}/edit`) : undefined}
        onDelete={canManage ? handleDelete : undefined}
        selectable={canManage}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
      />

      {canManage && selectedItems.length > 0 && (
        <BulkActions
          selectedCount={selectedItems.length}
          onDelete={handleBulkDelete}
          onExport={handleExport}
          onClearSelection={() => setSelectedItems([])}
          customActions={
            selectedItems.length === 2 ? (
              <button
                onClick={handleCompare}
                className="rounded-lg bg-blue-600 dark:bg-blue-500 px-4 py-2 text-white hover:bg-blue-700 dark:hover:bg-blue-600 font-medium text-sm transition-all duration-200"
              >
                Compare Quotes
              </button>
            ) : null
          }
        />
      )}
    </div>)
}
