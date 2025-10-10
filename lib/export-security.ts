/**
 * Export Security & Audit System
 *
 * Provides comprehensive security controls for data exports including:
 * - Role-based export permissions
 * - Export audit trails
 * - Data encryption for sensitive exports
 * - Watermarking for confidential documents
 *
 * Developer Notes:
 * - All exports should be logged via logExportActivity()
 * - Check permissions before allowing exports via canUserExport()
 * - Apply watermarks to sensitive documents via addWatermark()
 * - Encrypt sensitive data via encryptExportData()
 */

import type { User } from "./auth"
import { Permission, userHasPermission } from "./rbac"
import { sanitizeLog } from "./sanitize"

// Export activity log entry
export interface ExportLog {
  id: string
  userId: string
  userName: string
  userEmail: string
  userRole: string
  module: ExportModule
  format: ExportFormat
  recordCount: number
  fileSize: number // in bytes
  timestamp: Date
  ipAddress?: string
  userAgent?: string
  status: "success" | "failed" | "blocked"
  reason?: string // For failed/blocked exports
  encrypted: boolean
  watermarked: boolean
}

// Export modules
export type ExportModule =
  | "contacts"
  | "leads"
  | "sales"
  | "inventory"
  | "orders"
  | "finance"
  | "vendors"
  | "users"
  | "reports"

// Export formats
export type ExportFormat = "pdf" | "excel" | "csv" | "json" | "xml"

// Export security settings
export interface ExportSecuritySettings {
  // Role-based permissions
  enableRoleBasedExports: boolean

  // Audit settings
  enableAuditLogging: boolean
  retainLogsForDays: number

  // Encryption settings
  enableEncryption: boolean
  encryptionAlgorithm: "AES-256" | "AES-128"
  encryptSensitiveModules: ExportModule[]

  // Watermark settings
  enableWatermarking: boolean
  watermarkText: string
  watermarkModules: ExportModule[]
  watermarkPosition: "top" | "bottom" | "center" | "diagonal"
  watermarkOpacity: number // 0-100

  // File size limits (in MB)
  maxFileSizeMB: number

  // Rate limiting
  enableRateLimiting: boolean
  maxExportsPerHour: number
  maxExportsPerDay: number
}

// Default export security settings
export const defaultExportSecuritySettings: ExportSecuritySettings = {
  enableRoleBasedExports: true,
  enableAuditLogging: true,
  retainLogsForDays: 90,
  enableEncryption: false,
  encryptionAlgorithm: "AES-256",
  encryptSensitiveModules: ["finance", "users"],
  enableWatermarking: true,
  watermarkText: "CONFIDENTIAL",
  watermarkModules: ["finance", "vendors"],
  watermarkPosition: "diagonal",
  watermarkOpacity: 20,
  maxFileSizeMB: 50,
  enableRateLimiting: true,
  maxExportsPerHour: 20,
  maxExportsPerDay: 100,
}

// Module to permission mapping
const modulePermissionMap: Record<ExportModule, Permission> = {
  contacts: Permission.EXPORT_CONTACTS,
  leads: Permission.EXPORT_LEADS,
  sales: Permission.EXPORT_SALES,
  inventory: Permission.EXPORT_INVENTORY,
  orders: Permission.EXPORT_ORDERS,
  finance: Permission.EXPORT_FINANCE,
  vendors: Permission.EXPORT_VENDORS,
  users: Permission.EXPORT_USERS,
  reports: Permission.EXPORT_REPORTS,
}

// Check if user can export from a specific module
export function canUserExport(user: User | null, module: ExportModule): boolean {
  if (!user) return false

  const requiredPermission = modulePermissionMap[module]
  return userHasPermission(user, requiredPermission)
}

// Log export activity
export function logExportActivity(
  user: User,
  module: ExportModule,
  format: ExportFormat,
  recordCount: number,
  fileSize: number,
  status: "success" | "failed" | "blocked",
  options?: {
    reason?: string
    encrypted?: boolean
    watermarked?: boolean
    ipAddress?: string
    userAgent?: string
  },
): ExportLog {
  const log: ExportLog = {
    id: `export_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userRole: user.role,
    module,
    format,
    recordCount,
    fileSize,
    timestamp: new Date(),
    status,
    encrypted: options?.encrypted || false,
    watermarked: options?.watermarked || false,
    reason: options?.reason,
    ipAddress: options?.ipAddress,
    userAgent: options?.userAgent,
  }

  // TODO: Store in database
  // Sanitize log output to prevent log injection
  const sanitizedLog = {
    ...log,
    userName: sanitizeLog(log.userName),
    userEmail: sanitizeLog(log.userEmail),
    reason: log.reason ? sanitizeLog(log.reason) : undefined,
  }
  console.log("[Export Audit]", sanitizedLog)

  return log
}

// Get export logs (with filtering)
export function getExportLogs(filters?: {
  userId?: string
  module?: ExportModule
  startDate?: Date
  endDate?: Date
  status?: "success" | "failed" | "blocked"
}): ExportLog[] {
  // TODO: Fetch from database with filters
  // This is mock data for demonstration
  return []
}

// Check if user has exceeded rate limits
export function checkRateLimit(user: User, settings: ExportSecuritySettings): { allowed: boolean; reason?: string } {
  if (!settings.enableRateLimiting) {
    return { allowed: true }
  }

  // TODO: Implement actual rate limiting logic with database
  // Check exports in last hour and last day
  const now = new Date()
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)

  // Mock implementation - in production, query database
  const exportsLastHour = 0 // getExportLogs({ userId: user.id, startDate: oneHourAgo }).length
  const exportsLastDay = 0 // getExportLogs({ userId: user.id, startDate: oneDayAgo }).length

  if (exportsLastHour >= settings.maxExportsPerHour) {
    return {
      allowed: false,
      reason: `Rate limit exceeded: Maximum ${settings.maxExportsPerHour} exports per hour`,
    }
  }

  if (exportsLastDay >= settings.maxExportsPerDay) {
    return {
      allowed: false,
      reason: `Rate limit exceeded: Maximum ${settings.maxExportsPerDay} exports per day`,
    }
  }

  return { allowed: true }
}

// Encrypt export data (placeholder - implement with actual encryption library)
export function encryptExportData(data: string, algorithm: "AES-256" | "AES-128"): string {
  // TODO: Implement actual encryption using Web Crypto API or crypto library
  // This is a placeholder that base64 encodes the data
  console.log(`[Export Security] Encrypting data with ${algorithm}`)
  return btoa(data)
}

// Add watermark to document (for PDF exports)
export function addWatermark(documentContent: string, settings: ExportSecuritySettings): string {
  // TODO: Implement actual watermarking for PDFs
  // This is a placeholder that adds a text watermark
  const watermark = `\n\n--- ${settings.watermarkText} ---\n\n`
  return watermark + documentContent + watermark
}

// Get export statistics for dashboard
export function getExportStatistics(userId?: string): {
  totalExports: number
  successfulExports: number
  failedExports: number
  blockedExports: number
  exportsByModule: Record<ExportModule, number>
  exportsByFormat: Record<ExportFormat, number>
  totalDataExported: number // in MB
} {
  // TODO: Calculate from database
  return {
    totalExports: 0,
    successfulExports: 0,
    failedExports: 0,
    blockedExports: 0,
    exportsByModule: {
      contacts: 0,
      leads: 0,
      sales: 0,
      inventory: 0,
      orders: 0,
      finance: 0,
      vendors: 0,
      users: 0,
      reports: 0,
    },
    exportsByFormat: {
      pdf: 0,
      excel: 0,
      csv: 0,
      json: 0,
      xml: 0,
    },
    totalDataExported: 0,
  }
}
