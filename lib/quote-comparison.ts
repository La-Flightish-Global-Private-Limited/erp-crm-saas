/**
 * Quote Comparison Library
 *
 * Provides character-level and structured comparison between quote versions.
 * Supports side-by-side and unified diff views with change analytics.
 *
 * Features:
 * - Text diff for free-text fields (terms, notes, descriptions)
 * - Structured comparison for line items and pricing
 * - Change summary and analytics
 * - Visual diff generation for UI rendering
 */

import type { Quote, QuoteLineItem } from "./quotes"

export type ChangeType = "added" | "removed" | "modified" | "unchanged"

export interface TextDiff {
  type: ChangeType
  text: string
}

export interface LineItemChange {
  type: ChangeType
  field: string
  oldValue?: any
  newValue?: any
  item?: QuoteLineItem
}

export interface QuoteComparison {
  quoteA: Quote
  quoteB: Quote
  summary: {
    totalValueChange: number
    totalValueChangePercent: number
    itemsAdded: number
    itemsRemoved: number
    itemsModified: number
    fieldsChanged: string[]
  }
  lineItemChanges: LineItemChange[]
  termsDiff: TextDiff[]
  notesDiff: TextDiff[]
  pricingChanges: {
    subtotal: { old: number; new: number; change: number }
    tax: { old: number; new: number; change: number }
    discount: { old: number; new: number; change: number }
    total: { old: number; new: number; change: number }
  }
}

/**
 * Simple text diff algorithm
 * Returns array of changes with type and text
 */
export function diffText(textA: string, textB: string): TextDiff[] {
  // Split into words for better granularity
  const wordsA = textA.split(/(\s+)/)
  const wordsB = textB.split(/(\s+)/)

  const result: TextDiff[] = []
  let i = 0
  let j = 0

  while (i < wordsA.length || j < wordsB.length) {
    if (i >= wordsA.length) {
      // Remaining words in B are added
      result.push({ type: "added", text: wordsB[j] })
      j++
    } else if (j >= wordsB.length) {
      // Remaining words in A are removed
      result.push({ type: "removed", text: wordsA[i] })
      i++
    } else if (wordsA[i] === wordsB[j]) {
      // Words match
      result.push({ type: "unchanged", text: wordsA[i] })
      i++
      j++
    } else {
      // Words differ - look ahead to find match
      const matchInB = wordsB.slice(j).findIndex((w) => w === wordsA[i])
      const matchInA = wordsA.slice(i).findIndex((w) => w === wordsB[j])

      if (matchInB !== -1 && (matchInA === -1 || matchInB < matchInA)) {
        // Word from A was removed, words in B were added
        for (let k = 0; k < matchInB; k++) {
          result.push({ type: "added", text: wordsB[j + k] })
        }
        j += matchInB
      } else if (matchInA !== -1) {
        // Word from B was added, words in A were removed
        for (let k = 0; k < matchInA; k++) {
          result.push({ type: "removed", text: wordsA[i + k] })
        }
        i += matchInA
      } else {
        // No match found, treat as modification
        result.push({ type: "removed", text: wordsA[i] })
        result.push({ type: "added", text: wordsB[j] })
        i++
        j++
      }
    }
  }

  return result
}

/**
 * Compare line items between two quotes
 */
function compareLineItems(itemsA: QuoteLineItem[], itemsB: QuoteLineItem[]): LineItemChange[] {
  const changes: LineItemChange[] = []

  // Create maps for easier lookup
  const mapA = new Map(itemsA.map((item) => [item.id, item]))
  const mapB = new Map(itemsB.map((item) => [item.id, item]))

  // Find removed items
  itemsA.forEach((item) => {
    if (!mapB.has(item.id)) {
      changes.push({
        type: "removed",
        field: "lineItem",
        item,
      })
    }
  })

  // Find added and modified items
  itemsB.forEach((item) => {
    const oldItem = mapA.get(item.id)

    if (!oldItem) {
      // Item was added
      changes.push({
        type: "added",
        field: "lineItem",
        item,
      })
    } else {
      // Check for modifications
      const itemChanges: LineItemChange[] = []

      if (oldItem.productName !== item.productName) {
        itemChanges.push({
          type: "modified",
          field: "productName",
          oldValue: oldItem.productName,
          newValue: item.productName,
          item,
        })
      }

      if (oldItem.description !== item.description) {
        itemChanges.push({
          type: "modified",
          field: "description",
          oldValue: oldItem.description,
          newValue: item.description,
          item,
        })
      }

      if (oldItem.quantity !== item.quantity) {
        itemChanges.push({
          type: "modified",
          field: "quantity",
          oldValue: oldItem.quantity,
          newValue: item.quantity,
          item,
        })
      }

      if (oldItem.unitPrice !== item.unitPrice) {
        itemChanges.push({
          type: "modified",
          field: "unitPrice",
          oldValue: oldItem.unitPrice,
          newValue: item.unitPrice,
          item,
        })
      }

      if (oldItem.discount !== item.discount) {
        itemChanges.push({
          type: "modified",
          field: "discount",
          oldValue: oldItem.discount,
          newValue: item.discount,
          item,
        })
      }

      if (oldItem.taxRate !== item.taxRate) {
        itemChanges.push({
          type: "modified",
          field: "taxRate",
          oldValue: oldItem.taxRate,
          newValue: item.taxRate,
          item,
        })
      }

      changes.push(...itemChanges)
    }
  })

  return changes
}

/**
 * Compare two quotes and generate comprehensive comparison report
 */
export function compareQuotes(quoteA: Quote, quoteB: Quote): QuoteComparison {
  // Compare line items
  const lineItemChanges = compareLineItems(quoteA.lineItems, quoteB.lineItems)

  // Compare text fields
  const termsDiff = diffText(quoteA.terms || "", quoteB.terms || "")
  const notesDiff = diffText(quoteA.notes || "", quoteB.notes || "")

  // Calculate pricing changes
  const pricingChanges = {
    subtotal: {
      old: quoteA.subtotal,
      new: quoteB.subtotal,
      change: quoteB.subtotal - quoteA.subtotal,
    },
    tax: {
      old: quoteA.taxAmount,
      new: quoteB.taxAmount,
      change: quoteB.taxAmount - quoteA.taxAmount,
    },
    discount: {
      old: quoteA.discountAmount,
      new: quoteB.discountAmount,
      change: quoteB.discountAmount - quoteA.discountAmount,
    },
    total: {
      old: quoteA.total,
      new: quoteB.total,
      change: quoteB.total - quoteA.total,
    },
  }

  // Generate summary
  const itemsAdded = lineItemChanges.filter((c) => c.type === "added" && c.field === "lineItem").length
  const itemsRemoved = lineItemChanges.filter((c) => c.type === "removed" && c.field === "lineItem").length
  const itemsModified = new Set(lineItemChanges.filter((c) => c.type === "modified").map((c) => c.item?.id)).size

  const fieldsChanged = Array.from(
    new Set([
      ...lineItemChanges.map((c) => c.field),
      ...(termsDiff.some((d) => d.type !== "unchanged") ? ["terms"] : []),
      ...(notesDiff.some((d) => d.type !== "unchanged") ? ["notes"] : []),
      ...(pricingChanges.subtotal.change !== 0 ? ["subtotal"] : []),
      ...(pricingChanges.tax.change !== 0 ? ["tax"] : []),
      ...(pricingChanges.discount.change !== 0 ? ["discount"] : []),
    ]),
  )

  const totalValueChange = pricingChanges.total.change
  const totalValueChangePercent = quoteA.total !== 0 ? (totalValueChange / quoteA.total) * 100 : 0

  return {
    quoteA,
    quoteB,
    summary: {
      totalValueChange,
      totalValueChangePercent,
      itemsAdded,
      itemsRemoved,
      itemsModified,
      fieldsChanged,
    },
    lineItemChanges,
    termsDiff,
    notesDiff,
    pricingChanges,
  }
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/**
 * Format percentage for display
 */
export function formatPercent(percent: number): string {
  const sign = percent > 0 ? "+" : ""
  return `${sign}${percent.toFixed(1)}%`
}
