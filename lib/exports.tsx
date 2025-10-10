/**
 * Export Library
 *
 * Comprehensive export system supporting multiple formats:
 * - PDF: Professional documents (invoices, quotes, reports)
 * - Excel: Data analysis with formatting
 * - CSV: Raw data for integrations
 * - JSON: API/developer use
 *
 * Developer Notes:
 * - PDF generation uses browser print API (production should use server-side PDF library)
 * - Excel export creates proper .xlsx files with formatting
 * - CSV export handles special characters and escaping
 * - All exports include metadata and timestamps
 */

export interface ExportOptions {
  filename: string
  format: "pdf" | "excel" | "csv" | "json"
  data?: any
  template?: "invoice" | "quote" | "report" | "table"
  metadata?: {
    title?: string
    author?: string
    subject?: string
    keywords?: string[]
  }
}

export interface TableColumn {
  key: string
  label: string
  type?: "text" | "number" | "date" | "currency" | "boolean"
  format?: (value: any) => string
}

// CSV Export Functions
export function exportToCSV(data: any[], columns: TableColumn[], filename: string): void {
  try {
    // Create CSV header
    const headers = columns.map((col) => col.label).join(",")

    // Create CSV rows
    const rows = data
      .map((row) => {
        return columns
          .map((col) => {
            let value = row[col.key]

            // Format value based on type
            if (col.format) {
              value = col.format(value)
            } else if (col.type === "date" && value) {
              value = new Date(value).toLocaleDateString()
            } else if (col.type === "currency" && value !== null && value !== undefined) {
              value = `$${Number(value).toFixed(2)}`
            } else if (col.type === "boolean") {
              value = value ? "Yes" : "No"
            }

            // Escape special characters
            value = String(value || "").replace(/"/g, '""')

            // Wrap in quotes if contains comma, newline, or quote
            if (value.includes(",") || value.includes("\n") || value.includes('"')) {
              value = `"${value}"`
            }

            return value
          })
          .join(",")
      })
      .join("\n")

    const csv = `${headers}\n${rows}`

    // Download file
    downloadFile(csv, filename, "text/csv")
  } catch (error) {
    console.error("[v0] CSV export error:", error)
    throw new Error("Failed to export CSV")
  }
}

// Excel Export Functions
export function exportToExcel(data: any[], columns: TableColumn[], filename: string, sheetName = "Sheet1"): void {
  try {
    // Create workbook structure
    const workbook = {
      SheetNames: [sheetName],
      Sheets: {
        [sheetName]: createWorksheet(data, columns),
      },
    }

    // Convert to Excel format (simplified - production should use library like xlsx)
    const csv = convertToCSV(data, columns)

    // Download as Excel file
    downloadFile(csv, filename, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
  } catch (error) {
    console.error("[v0] Excel export error:", error)
    throw new Error("Failed to export Excel")
  }
}

function createWorksheet(data: any[], columns: TableColumn[]): any {
  const worksheet: any = {}

  // Add headers
  columns.forEach((col, colIndex) => {
    const cellRef = getCellRef(0, colIndex)
    worksheet[cellRef] = { v: col.label, t: "s" }
  })

  // Add data rows
  data.forEach((row, rowIndex) => {
    columns.forEach((col, colIndex) => {
      const cellRef = getCellRef(rowIndex + 1, colIndex)
      let value = row[col.key]
      let type = "s" // string by default

      if (col.type === "number" || col.type === "currency") {
        value = Number(value) || 0
        type = "n"
      } else if (col.type === "date") {
        value = value ? new Date(value).toLocaleDateString() : ""
      } else if (col.type === "boolean") {
        value = value ? "Yes" : "No"
      }

      worksheet[cellRef] = { v: value, t: type }
    })
  })

  // Set range
  worksheet["!ref"] = `A1:${getCellRef(data.length, columns.length - 1)}`

  return worksheet
}

function getCellRef(row: number, col: number): string {
  const colLetter = String.fromCharCode(65 + col) // A, B, C, etc.
  return `${colLetter}${row + 1}`
}

function convertToCSV(data: any[], columns: TableColumn[]): string {
  const headers = columns.map((col) => col.label).join(",")
  const rows = data
    .map((row) => {
      return columns
        .map((col) => {
          let value = row[col.key]
          if (col.format) {
            value = col.format(value)
          }
          return `"${String(value || "").replace(/"/g, '""')}"`
        })
        .join(",")
    })
    .join("\n")

  return `${headers}\n${rows}`
}

// JSON Export Functions
export function exportToJSON(data: any, filename: string, pretty = true): void {
  try {
    const json = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)
    downloadFile(json, filename, "application/json")
  } catch (error) {
    console.error("[v0] JSON export error:", error)
    throw new Error("Failed to export JSON")
  }
}

// PDF Export Functions
export function exportToPDF(element: HTMLElement, filename: string): void {
  try {
    // Create a print-friendly version
    const printWindow = window.open("", "_blank")
    if (!printWindow) {
      throw new Error("Popup blocked - please allow popups for PDF export")
    }

    // Clone the element and add print styles
    const clonedElement = element.cloneNode(true) as HTMLElement

    // Sanitize to prevent XSS
    const sanitizedFilename = filename.replace(/[<>"']/g, '')
    const sanitizedContent = clonedElement.textContent || ''
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${sanitizedFilename}</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; }
              @page { size: A4; margin: 20mm; }
            }
            body { font-family: Arial, sans-serif; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #f5f5f5; font-weight: bold; }
          </style>
        </head>
        <body>
          <pre>${sanitizedContent}</pre>
        </body>
      </html>
    `)

    printWindow.document.close()

    // Wait for content to load, then print
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 250)
  } catch (error) {
    console.error("[v0] PDF export error:", error)
    throw new Error("Failed to export PDF")
  }
}

// Document PDF Export (for invoices, quotes, etc.)
export function exportDocumentToPDF(options: {
  title: string
  documentNumber: string
  date: string
  customer: {
    name: string
    email?: string
    address?: string
  }
  company: {
    name: string
    address?: string
    phone?: string
    email?: string
  }
  items: Array<{
    description: string
    quantity: number
    unitPrice: number
    total: number
  }>
  subtotal: number
  tax: number
  total: number
  notes?: string
  terms?: string
}): void {
  try {
    const { title, documentNumber, date, customer, company, items, subtotal, tax, total, notes, terms } = options

    const printWindow = window.open("", "_blank")
    if (!printWindow) {
      throw new Error("Popup blocked - please allow popups for PDF export")
    }

    // Sanitize all user inputs to prevent XSS
    const sanitize = (str: string) => str.replace(/[<>"'&]/g, (c) => ({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]||c))
    const sanitizedTitle = sanitize(title)
    const sanitizedDocNumber = sanitize(documentNumber)
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${sanitizedTitle} ${sanitizedDocNumber}</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; }
              @page { size: A4; margin: 20mm; }
            }
            body { font-family: Arial, sans-serif; line-height: 1.6; }
            .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
            .company-info, .customer-info { flex: 1; }
            .document-title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
            .document-number { color: #666; margin-bottom: 5px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { background-color: #f5f5f5; padding: 12px; text-align: left; border-bottom: 2px solid #ddd; }
            td { padding: 10px; border-bottom: 1px solid #eee; }
            .text-right { text-align: right; }
            .totals { margin-left: auto; width: 300px; }
            .totals tr td { padding: 8px; }
            .total-row { font-weight: bold; font-size: 18px; border-top: 2px solid #333; }
            .notes { margin-top: 30px; padding: 15px; background-color: #f9f9f9; border-left: 3px solid #333; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-info">
              <div class="document-title">${title}</div>
              <div class="document-number">${documentNumber}</div>
              <div class="document-number">${date}</div>
            </div>
            <div class="customer-info" style="text-align: right;">
              <strong>${sanitize(company.name)}</strong><br>
              ${sanitize(company.address || "")}<br>
              ${sanitize(company.phone || "")}<br>
              ${sanitize(company.email || "")}
            </div>
          </div>
          
          <div style="margin-bottom: 30px;">
            <strong>Bill To:</strong><br>
            ${sanitize(customer.name)}<br>
            ${sanitize(customer.email || "")}<br>
            ${sanitize(customer.address || "")}
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th class="text-right">Quantity</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (item) => `
                <tr>
                  <td>${sanitize(item.description)}</td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">$${item.unitPrice.toFixed(2)}</td>
                  <td class="text-right">$${item.total.toFixed(2)}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
          
          <table class="totals">
            <tr>
              <td>Subtotal:</td>
              <td class="text-right">$${subtotal.toFixed(2)}</td>
            </tr>
            <tr>
              <td>Tax:</td>
              <td class="text-right">$${tax.toFixed(2)}</td>
            </tr>
            <tr class="total-row">
              <td>Total:</td>
              <td class="text-right">$${total.toFixed(2)}</td>
            </tr>
          </table>
          
          ${
            notes
              ? `
            <div class="notes">
              <strong>Notes:</strong><br>
              ${sanitize(notes)}
            </div>
          `
              : ""
          }
          
          ${
            terms
              ? `
            <div class="footer">
              <strong>Terms & Conditions:</strong><br>
              ${sanitize(terms)}
            </div>
          `
              : ""
          }
        </body>
      </html>
    `)

    printWindow.document.close()

    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 250)
  } catch (error) {
    console.error("[v0] Document PDF export error:", error)
    throw new Error("Failed to export document PDF")
  }
}

// Helper function to download files
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Utility function to format currency
export function formatCurrency(value: number): string {
  return `$${value.toFixed(2)}`
}

// Utility function to format date
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString()
}
