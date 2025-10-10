/**
 * Advanced Report Builder System
 * Custom reports with filtering, grouping, and export capabilities
 */

interface ReportField {
  id: string
  name: string
  type: "string" | "number" | "date" | "boolean"
  source: string
  aggregation?: "sum" | "avg" | "count" | "min" | "max"
}

interface ReportFilter {
  field: string
  operator: "equals" | "contains" | "greater_than" | "less_than" | "between" | "in"
  value: any
}

interface ReportGroup {
  field: string
  order: "asc" | "desc"
}

interface ReportDefinition {
  id: string
  name: string
  description: string
  fields: ReportField[]
  filters: ReportFilter[]
  groupBy: ReportGroup[]
  sortBy: ReportGroup[]
  chartType?: "bar" | "line" | "pie" | "table"
  createdBy: string
  createdAt: string
  tenantId: string
}

interface ReportData {
  headers: string[]
  rows: any[][]
  summary?: Record<string, number>
}

const REPORTS_KEY = "erp_custom_reports"

export function getReports(tenantId: string): ReportDefinition[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(REPORTS_KEY)
  if (!data) return []
  return JSON.parse(data).filter((r: ReportDefinition) => r.tenantId === tenantId)
}

export function saveReport(report: ReportDefinition): void {
  if (typeof window === "undefined") return
  const reports = JSON.parse(localStorage.getItem(REPORTS_KEY) || "[]")
  const index = reports.findIndex((r: ReportDefinition) => r.id === report.id)
  
  if (index !== -1) {
    reports[index] = report
  } else {
    reports.push(report)
  }
  
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports))
}

export function generateReport(reportId: string, tenantId: string): ReportData {
  const report = getReports(tenantId).find(r => r.id === reportId)
  if (!report) throw new Error("Report not found")
  
  // Get data from various sources
  const sourceData = getSourceData(report.fields, tenantId)
  
  // Apply filters
  let filteredData = applyFilters(sourceData, report.filters)
  
  // Apply grouping
  if (report.groupBy.length > 0) {
    filteredData = applyGrouping(filteredData, report.groupBy, report.fields)
  }
  
  // Apply sorting
  if (report.sortBy.length > 0) {
    filteredData = applySorting(filteredData, report.sortBy)
  }
  
  // Format output
  const headers = report.fields.map(f => f.name)
  const rows = filteredData.map(row => 
    report.fields.map(field => row[field.id] || "")
  )
  
  // Calculate summary
  const summary = calculateSummary(filteredData, report.fields)
  
  return { headers, rows, summary }
}

export function exportReport(
  reportData: ReportData, 
  format: "csv" | "excel" | "pdf" | "json"
): string | Blob {
  switch (format) {
    case "csv":
      return exportToCSV(reportData)
    case "json":
      return JSON.stringify(reportData, null, 2)
    case "excel":
      return exportToExcel(reportData)
    case "pdf":
      return exportToPDF(reportData)
    default:
      throw new Error("Unsupported format")
  }
}

function getSourceData(fields: ReportField[], tenantId: string): any[] {
  const data: any[] = []
  
  // Aggregate data from different sources
  const sources = [...new Set(fields.map(f => f.source))]
  
  sources.forEach(source => {
    const sourceData = getDataFromSource(source, tenantId)
    data.push(...sourceData)
  })
  
  return data
}

function getDataFromSource(source: string, tenantId: string): any[] {
  // In production, this would query actual databases
  const mockData: Record<string, any[]> = {
    orders: JSON.parse(localStorage.getItem("erp_orders") || "[]"),
    invoices: JSON.parse(localStorage.getItem("erp_invoices") || "[]"),
    contacts: JSON.parse(localStorage.getItem("erp_contacts") || "[]"),
    products: JSON.parse(localStorage.getItem("erp_products") || "[]")
  }
  
  return (mockData[source] || []).filter((item: any) => item.tenantId === tenantId)
}

function applyFilters(data: any[], filters: ReportFilter[]): any[] {
  return data.filter(row => {
    return filters.every(filter => {
      const value = row[filter.field]
      
      switch (filter.operator) {
        case "equals":
          return value === filter.value
        case "contains":
          return String(value).toLowerCase().includes(String(filter.value).toLowerCase())
        case "greater_than":
          return Number(value) > Number(filter.value)
        case "less_than":
          return Number(value) < Number(filter.value)
        case "between":
          return Number(value) >= filter.value.min && Number(value) <= filter.value.max
        case "in":
          return Array.isArray(filter.value) && filter.value.includes(value)
        default:
          return true
      }
    })
  })
}

function applyGrouping(data: any[], groupBy: ReportGroup[], fields: ReportField[]): any[] {
  if (groupBy.length === 0) return data
  
  const grouped = data.reduce((acc, row) => {
    const key = groupBy.map(g => row[g.field]).join("|")
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(row)
    return acc
  }, {} as Record<string, any[]>)
  
  // Aggregate grouped data
  return Object.entries(grouped).map(([key, rows]) => {
    const result: any = {}
    
    // Set group fields
    groupBy.forEach((g, index) => {
      result[g.field] = key.split("|")[index]
    })
    
    // Aggregate other fields
    fields.forEach(field => {
      if (groupBy.some(g => g.field === field.id)) return
      
      if (field.aggregation) {
        const values = rows.map(r => Number(r[field.id]) || 0)
        switch (field.aggregation) {
          case "sum":
            result[field.id] = values.reduce((a, b) => a + b, 0)
            break
          case "avg":
            result[field.id] = values.reduce((a, b) => a + b, 0) / values.length
            break
          case "count":
            result[field.id] = values.length
            break
          case "min":
            result[field.id] = Math.min(...values)
            break
          case "max":
            result[field.id] = Math.max(...values)
            break
        }
      } else {
        result[field.id] = rows[0][field.id]
      }
    })
    
    return result
  })
}

function applySorting(data: any[], sortBy: ReportGroup[]): any[] {
  return data.sort((a, b) => {
    for (const sort of sortBy) {
      const aVal = a[sort.field]
      const bVal = b[sort.field]
      
      if (aVal < bVal) return sort.order === "asc" ? -1 : 1
      if (aVal > bVal) return sort.order === "asc" ? 1 : -1
    }
    return 0
  })
}

function calculateSummary(data: any[], fields: ReportField[]): Record<string, number> {
  const summary: Record<string, number> = {}
  
  fields.forEach(field => {
    if (field.type === "number") {
      const values = data.map(row => Number(row[field.id]) || 0)
      summary[`${field.id}_sum`] = values.reduce((a, b) => a + b, 0)
      summary[`${field.id}_avg`] = values.length > 0 ? summary[`${field.id}_sum`] / values.length : 0
      summary[`${field.id}_count`] = values.length
    }
  })
  
  return summary
}

function exportToCSV(data: ReportData): string {
  const rows = [data.headers, ...data.rows]
  return rows.map(row => row.map(cell => `"${cell}"`).join(",")).join("\n")
}

function exportToExcel(data: ReportData): Blob {
  // In production, use a library like xlsx
  const csv = exportToCSV(data)
  return new Blob([csv], { type: "application/vnd.ms-excel" })
}

function exportToPDF(data: ReportData): Blob {
  // In production, use a library like jsPDF
  const content = `Report Data\n\n${exportToCSV(data)}`
  return new Blob([content], { type: "application/pdf" })
}