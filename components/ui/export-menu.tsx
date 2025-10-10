/**
 * Export Menu Component
 *
 * Reusable dropdown menu for exporting data in multiple formats.
 * Supports PDF, Excel, CSV, and JSON exports.
 *
 * Usage:
 * <ExportMenu
 *   data={tableData}
 *   columns={tableColumns}
 *   filename="sales-report"
 *   formats={['pdf', 'excel', 'csv']}
 * />
 */

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { exportToCSV, exportToExcel, exportToJSON, exportToPDF, type TableColumn } from "@/lib/exports"
import { showToast } from "@/lib/toast"

interface ExportMenuProps {
  data: any[]
  columns: TableColumn[]
  filename: string
  formats?: Array<"pdf" | "excel" | "csv" | "json">
  pdfElement?: HTMLElement | null
  onExport?: (format: string) => void
}

export function ExportMenu({
  data,
  columns,
  filename,
  formats = ["excel", "csv", "json"],
  pdfElement,
  onExport,
}: ExportMenuProps) {
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async (format: "pdf" | "excel" | "csv" | "json") => {
    try {
      setIsExporting(true)

      const timestamp = new Date().toISOString().split("T")[0]
      const fullFilename = `${filename}-${timestamp}`

      switch (format) {
        case "pdf":
          if (pdfElement) {
            exportToPDF(pdfElement, `${fullFilename}.pdf`)
          } else {
            showToast("PDF export requires a document element", "error")
            return
          }
          break

        case "excel":
          exportToExcel(data, columns, `${fullFilename}.xlsx`)
          break

        case "csv":
          exportToCSV(data, columns, `${fullFilename}.csv`)
          break

        case "json":
          exportToJSON(data, `${fullFilename}.json`)
          break
      }

      showToast(`Exported as ${format.toUpperCase()}`, "success")
      onExport?.(format)
    } catch (error) {
      console.error("[v0] Export error:", error)
      showToast(`Failed to export as ${format.toUpperCase()}`, "error")
    } finally {
      setIsExporting(false)
    }
  }

  const formatLabels = {
    pdf: "Export as PDF",
    excel: "Export as Excel",
    csv: "Export as CSV",
    json: "Export as JSON",
  }

  const formatIcons = {
    pdf: "📄",
    excel: "📊",
    csv: "📋",
    json: "{ }",
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={isExporting}>
          {isExporting ? "Exporting..." : "Export"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {formats.map((format) => (
          <DropdownMenuItem key={format} onClick={() => handleExport(format)} disabled={isExporting}>
            <span className="mr-2">{formatIcons[format]}</span>
            {formatLabels[format]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
