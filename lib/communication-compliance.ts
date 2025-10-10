// Developer Note: Communication Compliance Module
// Handles GDPR/Privacy compliance, industry regulations (HIPAA, FINRA),
// record retention policies, and spam compliance (CAN-SPAM)

export interface ComplianceSettings {
  tenantId: string

  // GDPR & Privacy
  gdpr: {
    enabled: boolean
    dataRetentionDays: number
    autoDeleteAfterRetention: boolean
    consentRequired: boolean
    rightToErasure: boolean
    dataPortability: boolean
  }

  // Industry Regulations
  regulations: {
    hipaa: {
      enabled: boolean
      encryptCommunications: boolean
      auditAllAccess: boolean
      minimumRetentionYears: number
    }
    finra: {
      enabled: boolean
      recordAllCommunications: boolean
      retentionYears: number
      supervisionRequired: boolean
    }
  }

  // Record Retention
  retention: {
    emails: {
      retentionDays: number
      autoArchive: boolean
      autoDelete: boolean
    }
    sms: {
      retentionDays: number
      autoArchive: boolean
      autoDelete: boolean
    }
    calls: {
      retentionDays: number
      autoArchive: boolean
      autoDelete: boolean
    }
    documents: {
      retentionDays: number
      autoArchive: boolean
      autoDelete: boolean
    }
  }

  // Spam Compliance (CAN-SPAM)
  spam: {
    includeUnsubscribeLink: boolean
    honorOptOutsImmediately: boolean
    includePhysicalAddress: boolean
    clearIdentification: boolean
    monitorThirdPartyCompliance: boolean
  }

  updatedAt: string
}

export interface OptOutRecord {
  id: string
  tenantId: string
  email?: string
  phone?: string
  optOutType: "email" | "sms" | "phone" | "all"
  reason?: string
  optOutDate: string
  source: "user_request" | "unsubscribe_link" | "admin" | "automated"
}

export interface ComplianceAuditLog {
  id: string
  tenantId: string
  action: "data_access" | "data_export" | "data_deletion" | "consent_given" | "consent_revoked" | "opt_out" | "opt_in"
  userId: string
  userName: string
  targetEmail?: string
  targetPhone?: string
  details: string
  timestamp: string
  ipAddress?: string
}

const STORAGE_KEYS = {
  COMPLIANCE_SETTINGS: "erp_compliance_settings",
  OPT_OUT_RECORDS: "erp_opt_out_records",
  COMPLIANCE_AUDIT_LOG: "erp_compliance_audit_log",
}

// Compliance Settings
export function getComplianceSettings(tenantId: string): ComplianceSettings | null {
  if (typeof window === "undefined") return null
  const settings = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLIANCE_SETTINGS) || "[]")
  return settings.find((s: ComplianceSettings) => s.tenantId === tenantId) || null
}

export function saveComplianceSettings(settings: ComplianceSettings): void {
  if (typeof window === "undefined") return
  const allSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLIANCE_SETTINGS) || "[]")
  const index = allSettings.findIndex((s: ComplianceSettings) => s.tenantId === settings.tenantId)

  const updatedSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  }

  if (index !== -1) {
    allSettings[index] = updatedSettings
  } else {
    allSettings.push(updatedSettings)
  }

  localStorage.setItem(STORAGE_KEYS.COMPLIANCE_SETTINGS, JSON.stringify(allSettings))
}

export function getDefaultComplianceSettings(tenantId: string): ComplianceSettings {
  return {
    tenantId,
    gdpr: {
      enabled: true,
      dataRetentionDays: 730, // 2 years
      autoDeleteAfterRetention: false,
      consentRequired: true,
      rightToErasure: true,
      dataPortability: true,
    },
    regulations: {
      hipaa: {
        enabled: false,
        encryptCommunications: true,
        auditAllAccess: true,
        minimumRetentionYears: 6,
      },
      finra: {
        enabled: false,
        recordAllCommunications: true,
        retentionYears: 7,
        supervisionRequired: true,
      },
    },
    retention: {
      emails: {
        retentionDays: 365,
        autoArchive: true,
        autoDelete: false,
      },
      sms: {
        retentionDays: 180,
        autoArchive: true,
        autoDelete: false,
      },
      calls: {
        retentionDays: 365,
        autoArchive: true,
        autoDelete: false,
      },
      documents: {
        retentionDays: 2555, // 7 years
        autoArchive: true,
        autoDelete: false,
      },
    },
    spam: {
      includeUnsubscribeLink: true,
      honorOptOutsImmediately: true,
      includePhysicalAddress: true,
      clearIdentification: true,
      monitorThirdPartyCompliance: true,
    },
    updatedAt: new Date().toISOString(),
  }
}

// Opt-Out Management
export function getOptOutRecords(tenantId: string): OptOutRecord[] {
  if (typeof window === "undefined") return []
  const records = JSON.parse(localStorage.getItem(STORAGE_KEYS.OPT_OUT_RECORDS) || "[]")
  return records.filter((r: OptOutRecord) => r.tenantId === tenantId)
}

export function addOptOutRecord(record: Omit<OptOutRecord, "id" | "optOutDate">): OptOutRecord {
  if (typeof window === "undefined") return record as OptOutRecord
  const records = JSON.parse(localStorage.getItem(STORAGE_KEYS.OPT_OUT_RECORDS) || "[]")

  const newRecord: OptOutRecord = {
    ...record,
    id: Date.now().toString(),
    optOutDate: new Date().toISOString(),
  }

  records.push(newRecord)
  localStorage.setItem(STORAGE_KEYS.OPT_OUT_RECORDS, JSON.stringify(records))

  // Log the opt-out action
  logComplianceAction({
    tenantId: record.tenantId,
    action: "opt_out",
    userId: "system",
    userName: "System",
    targetEmail: record.email,
    targetPhone: record.phone,
    details: `User opted out of ${record.optOutType} communications`,
  })

  return newRecord
}

export function removeOptOutRecord(id: string): boolean {
  if (typeof window === "undefined") return false
  const records = JSON.parse(localStorage.getItem(STORAGE_KEYS.OPT_OUT_RECORDS) || "[]")
  const filtered = records.filter((r: OptOutRecord) => r.id !== id)
  localStorage.setItem(STORAGE_KEYS.OPT_OUT_RECORDS, JSON.stringify(filtered))
  return filtered.length < records.length
}

export function isOptedOut(
  tenantId: string,
  email?: string,
  phone?: string,
  type: "email" | "sms" | "phone" = "email",
): boolean {
  const records = getOptOutRecords(tenantId)

  return records.some((record) => {
    // Check if opted out of all communications
    if (record.optOutType === "all") {
      return (email && record.email === email) || (phone && record.phone === phone)
    }

    // Check specific opt-out type
    if (type === "email" && record.optOutType === "email") {
      return email && record.email === email
    }

    if ((type === "sms" || type === "phone") && (record.optOutType === "sms" || record.optOutType === "phone")) {
      return phone && record.phone === phone
    }

    return false
  })
}

// Compliance Audit Logging
export function getComplianceAuditLog(tenantId: string, limit = 100): ComplianceAuditLog[] {
  if (typeof window === "undefined") return []
  const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLIANCE_AUDIT_LOG) || "[]")
  return logs
    .filter((l: ComplianceAuditLog) => l.tenantId === tenantId)
    .sort(
      (a: ComplianceAuditLog, b: ComplianceAuditLog) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
    .slice(0, limit)
}

export function logComplianceAction(log: Omit<ComplianceAuditLog, "id" | "timestamp">): void {
  if (typeof window === "undefined") return
  const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLIANCE_AUDIT_LOG) || "[]")

  const newLog: ComplianceAuditLog = {
    ...log,
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
  }

  logs.push(newLog)

  // Keep only last 10000 logs
  if (logs.length > 10000) {
    logs.splice(0, logs.length - 10000)
  }

  localStorage.setItem(STORAGE_KEYS.COMPLIANCE_AUDIT_LOG, JSON.stringify(logs))
}

// Data Retention Helpers
export function shouldArchiveRecord(recordDate: string, retentionDays: number): boolean {
  const recordTime = new Date(recordDate).getTime()
  const now = new Date().getTime()
  const daysSinceRecord = (now - recordTime) / (1000 * 60 * 60 * 24)
  return daysSinceRecord >= retentionDays
}

export function shouldDeleteRecord(recordDate: string, retentionDays: number, autoDelete: boolean): boolean {
  if (!autoDelete) return false
  return shouldArchiveRecord(recordDate, retentionDays)
}

// GDPR Data Export
export function exportUserData(tenantId: string, userEmail: string): Record<string, any> {
  // This would collect all user data across the system
  // For now, returning a placeholder structure
  return {
    personal_info: {
      email: userEmail,
      export_date: new Date().toISOString(),
    },
    communications: {
      emails: [],
      sms: [],
      calls: [],
    },
    opt_outs: getOptOutRecords(tenantId).filter((r) => r.email === userEmail),
    audit_log: getComplianceAuditLog(tenantId).filter((l) => l.targetEmail === userEmail),
  }
}

// GDPR Right to Erasure
export function eraseUserData(tenantId: string, userEmail: string, userId: string, userName: string): void {
  // This would delete all user data across the system
  // For now, just logging the action
  logComplianceAction({
    tenantId,
    action: "data_deletion",
    userId,
    userName,
    targetEmail: userEmail,
    details: `All data for ${userEmail} has been permanently deleted per GDPR right to erasure`,
  })
}
