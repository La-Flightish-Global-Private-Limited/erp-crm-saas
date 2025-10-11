"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"


import { getQuoteById } from "@/lib/quotes"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
  compareQuotes,
  formatCurrency,
  formatPercent,
  type QuoteComparison,
  type TextDiff,
} from "@/lib/quote-comparison"

export default function QuoteComparePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [comparison, setComparison] = useState<QuoteComparison | null>(null)
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<"side-by-side" | "unified">("side-by-side")

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)

    // Get quote IDs from URL params
    const quoteAId = searchParams.get("a")
    const quoteBId = searchParams.get("b")

    if (!quoteAId || !quoteBId) {
      alert("Please select two quotes to compare")
      router.push("/dashboard/quotes")
      return
    }

    const quoteA = getQuoteById(quoteAId)
    const quoteB = getQuoteById(quoteBId)

    if (!quoteA || !quoteB) {
      alert("One or both quotes not found")
      router.push("/dashboard/quotes")
      return
    }

    // Generate comparison
    const comp = compareQuotes(quoteA, quoteB)
    setComparison(comp)
    setLoading(false)
  }, [router, searchParams])

  const renderTextDiff = (diffs: TextDiff[]) => {
    return (
      <div className="whitespace-pre-wrap font-mono text-sm">
        {diffs.map((diff, index) => {
          if (diff.type === "added") {
            return (
              <span key={index} className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                {diff.text}
              </span>
            )
          } else if (diff.type === "removed") {
            return (
              <span key={index} className="bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 line-through">
                {diff.text}
              </span>
            )
          } else {
            return <span key={index}>{diff.text}</span>
          }
        })}
      </div>
    )
  }

  if (loading || !comparison || !currentUser) {
    return (
      <div><div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading comparison...</div>
        </div>
      </div>)
  }

  const { quoteA, quoteB, summary, lineItemChanges, termsDiff, notesDiff, pricingChanges } = comparison

  return (
    <div><div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Quote Comparison</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Comparing {quoteA.quoteNumber} (v{quoteA.version}) vs {quoteB.quoteNumber} (v{quoteB.version})
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("side-by-side")}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                viewMode === "side-by-side"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              Side-by-Side
            </button>
            <button
              onClick={() => setViewMode("unified")}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                viewMode === "unified"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              Unified
            </button>
            <button
              onClick={() => router.push("/dashboard/quotes")}
              className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 text-sm font-medium"
            >
              Back to Quotes
            </button>
          </div>
        </div>

        {/* Change Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-card border border-border-2 rounded-lg p-4">
            <div className="text-sm text-muted-foreground mb-1">Total Value Change</div>
            <div
              className={`text-2xl font-bold ${summary.totalValueChange >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
            >
              {formatCurrency(summary.totalValueChange)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{formatPercent(summary.totalValueChangePercent)}</div>
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-4">
            <div className="text-sm text-muted-foreground mb-1">Items Added</div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">+{summary.itemsAdded}</div>
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-4">
            <div className="text-sm text-muted-foreground mb-1">Items Removed</div>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">-{summary.itemsRemoved}</div>
          </div>

          <div className="bg-card border border-border-2 rounded-lg p-4">
            <div className="text-sm text-muted-foreground mb-1">Items Modified</div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{summary.itemsModified}</div>
          </div>
        </div>

        {/* Pricing Comparison */}
        <div className="bg-card border border-border-2 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Pricing Changes</h3>
          <div className="space-y-3">
            {Object.entries(pricingChanges).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between py-2 border-b border-border last:border-2-0">
                <span className="text-sm font-medium text-foreground capitalize">{key}</span>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">{formatCurrency(value.old)}</span>
                  <span className="text-sm text-muted-foreground">→</span>
                  <span className="text-sm font-medium text-foreground">{formatCurrency(value.new)}</span>
                  <span
                    className={`text-sm font-medium ${
                      value.change > 0
                        ? "text-green-600 dark:text-green-400"
                        : value.change < 0
                          ? "text-red-600 dark:text-red-400"
                          : "text-muted-foreground"
                    }`}
                  >
                    {value.change > 0 ? "+" : ""}
                    {formatCurrency(value.change)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Line Items Comparison */}
        <div className="bg-card border border-border-2 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Line Items Changes</h3>
          {lineItemChanges.length === 0 ? (
            <p className="text-sm text-muted-foreground">No line item changes</p>
          ) : (
            <div className="space-y-3">
              {lineItemChanges.map((change, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg ${
                    change.type === "added"
                      ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                      : change.type === "removed"
                        ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                        : "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded ${
                            change.type === "added"
                              ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                              : change.type === "removed"
                                ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                : "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                          }`}
                        >
                          {change.type.toUpperCase()}
                        </span>
                        <span className="text-sm font-medium text-foreground capitalize">{change.field}</span>
                      </div>
                      {change.field === "lineItem" && change.item && (
                        <div className="text-sm text-foreground">
                          <div className="font-medium">{change.item.productName}</div>
                          <div className="text-muted-foreground">
                            Qty: {change.item.quantity} × {formatCurrency(change.item.unitPrice)} ={" "}
                            {formatCurrency(change.item.total)}
                          </div>
                        </div>
                      )}
                      {change.field !== "lineItem" && (
                        <div className="text-sm">
                          {change.oldValue !== undefined && (
                            <span className="text-red-600 dark:text-red-400 line-through mr-2">
                              {typeof change.oldValue === "number" ? formatCurrency(change.oldValue) : change.oldValue}
                            </span>
                          )}
                          {change.newValue !== undefined && (
                            <span className="text-green-600 dark:text-green-400 font-medium">
                              {typeof change.newValue === "number" ? formatCurrency(change.newValue) : change.newValue}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Terms & Conditions Comparison */}
        {termsDiff.some((d) => d.type !== "unchanged") && (
          <div className="bg-card border border-border-2 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Terms & Conditions Changes</h3>
            {renderTextDiff(termsDiff)}
          </div>
        )}

        {/* Notes Comparison */}
        {notesDiff.some((d) => d.type !== "unchanged") && (
          <div className="bg-card border border-border-2 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Notes Changes</h3>
            {renderTextDiff(notesDiff)}
          </div>
        )}
      </div>
    </div>)
}
