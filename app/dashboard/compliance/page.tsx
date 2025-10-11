"use client"

import type React from "react"


import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

import { getCurrentUser } from "@/lib/auth"
import {
  getComplianceSettings,
  saveComplianceSettings,
  getDefaultComplianceSettings,
  getOptOutRecords,
  addOptOutRecord,
  removeOptOutRecord,
  getComplianceAuditLog,
  exportUserData,
  type ComplianceSettings,
  type OptOutRecord,
  type ComplianceAuditLog,
} from "@/lib/communication-compliance"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Shield, FileText, UserX, Download, Trash2 } from "lucide-react"
import { showToast } from "@/lib/toast"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function CompliancePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [settings, setSettings] = useState<ComplianceSettings | null>(null)
  const [optOuts, setOptOuts] = useState<OptOutRecord[]>([])
  const [auditLogs, setAuditLogs] = useState<ComplianceAuditLog[]>([])
  const [activeTab, setActiveTab] = useState<"settings" | "opt-outs" | "audit">("settings")
  const [isOptOutModalOpen, setIsOptOutModalOpen] = useState(false)
  const [optOutForm, setOptOutForm] = useState<any>({})

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/auth/login")
      return
    }
    setUser(currentUser)
    loadData(currentUser.tenantId)
  }, [router])

  const loadData = (tenantId: string) => {
    let complianceSettings = getComplianceSettings(tenantId)
    if (!complianceSettings) {
      complianceSettings = getDefaultComplianceSettings(tenantId)
      saveComplianceSettings(complianceSettings)
    }
    setSettings(complianceSettings)
    setOptOuts(getOptOutRecords(tenantId))
    setAuditLogs(getComplianceAuditLog(tenantId, 50))
  }

  const handleSaveSettings = () => {
    if (!settings) return
    saveComplianceSettings(settings)
    showToast("Compliance settings saved successfully", "success")
  }

  const handleAddOptOut = (e: React.FormEvent) => {
    e.preventDefault()
    addOptOutRecord({
      tenantId: user.tenantId,
      email: optOutForm.email,
      phone: optOutForm.phone,
      optOutType: optOutForm.optOutType,
      reason: optOutForm.reason,
      source: "admin",
    })
    setIsOptOutModalOpen(false)
    setOptOutForm({})
    loadData(user.tenantId)
    showToast("Opt-out record added successfully", "success")
  }

  const handleRemoveOptOut = (id: string) => {
    if (confirm("Are you sure you want to remove this opt-out record?")) {
      removeOptOutRecord(id)
      loadData(user.tenantId)
      showToast("Opt-out record removed", "success")
    }
  }

  const handleExportUserData = () => {
    const email = prompt("Enter user email to export data:")
    if (!email) return

    const data = exportUserData(user.tenantId, email)
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `user-data-${email}-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    showToast("User data exported successfully", "success")
  }

  if (!user || !settings) return null

  return (
    <div><div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Communication Compliance</h1>
          <p className="text-muted-foreground mt-1">Manage GDPR, HIPAA, record retention, and opt-out preferences</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-border-2">
          <div className="flex space-x-8">
            {[
              { id: "settings", label: "Compliance Settings", icon: Shield },
              { id: "opt-outs", label: "Opt-Out Management", icon: UserX },
              { id: "audit", label: "Audit Log", icon: FileText },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            {/* GDPR & Privacy */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">GDPR & Privacy Compliance</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Enable GDPR Compliance</p>
                    <p className="text-sm text-muted-foreground">Enforce GDPR data protection requirements</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.gdpr.enabled}
                    onChange={(e) =>
                      setSettings({ ...settings, gdpr: { ...settings.gdpr, enabled: e.target.checked } })
                    }
                    className="h-4 w-4"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Data Retention (Days)</label>
                  <input
                    type="number"
                    value={settings.gdpr.dataRetentionDays}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        gdpr: { ...settings.gdpr, dataRetentionDays: Number.parseInt(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Auto-Delete After Retention</p>
                    <p className="text-sm text-muted-foreground">Automatically delete data after retention period</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.gdpr.autoDeleteAfterRetention}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        gdpr: { ...settings.gdpr, autoDeleteAfterRetention: e.target.checked },
                      })
                    }
                    className="h-4 w-4"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Consent Required</p>
                    <p className="text-sm text-muted-foreground">Require explicit consent for data processing</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.gdpr.consentRequired}
                    onChange={(e) =>
                      setSettings({ ...settings, gdpr: { ...settings.gdpr, consentRequired: e.target.checked } })
                    }
                    className="h-4 w-4"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Right to Erasure</p>
                    <p className="text-sm text-muted-foreground">Allow users to request data deletion</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.gdpr.rightToErasure}
                    onChange={(e) =>
                      setSettings({ ...settings, gdpr: { ...settings.gdpr, rightToErasure: e.target.checked } })
                    }
                    className="h-4 w-4"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Data Portability</p>
                    <p className="text-sm text-muted-foreground">Allow users to export their data</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.gdpr.dataPortability}
                    onChange={(e) =>
                      setSettings({ ...settings, gdpr: { ...settings.gdpr, dataPortability: e.target.checked } })
                    }
                    className="h-4 w-4"
                  />
                </div>
              </div>
            </Card>

            {/* Industry Regulations */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Industry Regulations</h2>
              <div className="space-y-6">
                {/* HIPAA */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">HIPAA Compliance</p>
                      <p className="text-sm text-muted-foreground">Healthcare data protection requirements</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.regulations.hipaa.enabled}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          regulations: {
                            ...settings.regulations,
                            hipaa: { ...settings.regulations.hipaa, enabled: e.target.checked },
                          },
                        })
                      }
                      className="h-4 w-4"
                    />
                  </div>

                  {settings.regulations.hipaa.enabled && (
                    <div className="ml-6 space-y-3 border-l-2 border-border-2 pl-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-foreground">Encrypt All Communications</p>
                        <input
                          type="checkbox"
                          checked={settings.regulations.hipaa.encryptCommunications}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              regulations: {
                                ...settings.regulations,
                                hipaa: { ...settings.regulations.hipaa, encryptCommunications: e.target.checked },
                              },
                            })
                          }
                          className="h-4 w-4"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-foreground">Audit All Access</p>
                        <input
                          type="checkbox"
                          checked={settings.regulations.hipaa.auditAllAccess}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              regulations: {
                                ...settings.regulations,
                                hipaa: { ...settings.regulations.hipaa, auditAllAccess: e.target.checked },
                              },
                            })
                          }
                          className="h-4 w-4"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-foreground mb-1">Minimum Retention (Years)</label>
                        <input
                          type="number"
                          value={settings.regulations.hipaa.minimumRetentionYears}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              regulations: {
                                ...settings.regulations,
                                hipaa: {
                                  ...settings.regulations.hipaa,
                                  minimumRetentionYears: Number.parseInt(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-32 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* FINRA */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">FINRA Compliance</p>
                      <p className="text-sm text-muted-foreground">Financial industry regulatory requirements</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.regulations.finra.enabled}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          regulations: {
                            ...settings.regulations,
                            finra: { ...settings.regulations.finra, enabled: e.target.checked },
                          },
                        })
                      }
                      className="h-4 w-4"
                    />
                  </div>

                  {settings.regulations.finra.enabled && (
                    <div className="ml-6 space-y-3 border-l-2 border-border-2 pl-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-foreground">Record All Communications</p>
                        <input
                          type="checkbox"
                          checked={settings.regulations.finra.recordAllCommunications}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              regulations: {
                                ...settings.regulations,
                                finra: { ...settings.regulations.finra, recordAllCommunications: e.target.checked },
                              },
                            })
                          }
                          className="h-4 w-4"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-foreground mb-1">Retention Period (Years)</label>
                        <input
                          type="number"
                          value={settings.regulations.finra.retentionYears}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              regulations: {
                                ...settings.regulations,
                                finra: {
                                  ...settings.regulations.finra,
                                  retentionYears: Number.parseInt(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-32 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* CAN-SPAM Compliance */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">CAN-SPAM Compliance</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Include Unsubscribe Link</p>
                    <p className="text-sm text-muted-foreground">Add unsubscribe link to all marketing emails</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.spam.includeUnsubscribeLink}
                    onChange={(e) =>
                      setSettings({ ...settings, spam: { ...settings.spam, includeUnsubscribeLink: e.target.checked } })
                    }
                    className="h-4 w-4"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Honor Opt-Outs Immediately</p>
                    <p className="text-sm text-muted-foreground">Process opt-out requests within 10 business days</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.spam.honorOptOutsImmediately}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        spam: { ...settings.spam, honorOptOutsImmediately: e.target.checked },
                      })
                    }
                    className="h-4 w-4"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Include Physical Address</p>
                    <p className="text-sm text-muted-foreground">Include valid physical postal address in emails</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.spam.includePhysicalAddress}
                    onChange={(e) =>
                      setSettings({ ...settings, spam: { ...settings.spam, includePhysicalAddress: e.target.checked } })
                    }
                    className="h-4 w-4"
                  />
                </div>
              </div>
            </Card>

            <div className="flex justify-end">
              <Button onClick={handleSaveSettings}>Save Compliance Settings</Button>
            </div>
          </div>
        )}

        {/* Opt-Outs Tab */}
        {activeTab === "opt-outs" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">{optOuts.length} opt-out records</p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleExportUserData}>
                  <Download className="h-4 w-4 mr-2" />
                  Export User Data
                </Button>
                <Button onClick={() => setIsOptOutModalOpen(true)}>Add Opt-Out</Button>
              </div>
            </div>

            <Card className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-2">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Email/Phone</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Reason</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Source</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {optOuts.map((record) => (
                      <tr key={record.id} className="border-b border-border-2 hover:bg-muted/50">
                        <td className="py-3 px-4 text-sm text-foreground">{record.email || record.phone}</td>
                        <td className="py-3 px-4">
                          <Badge>{record.optOutType}</Badge>
                        </td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">{record.reason || "-"}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">{record.source}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">
                          {new Date(record.optOutDate).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button variant="ghost" size="sm" onClick={() => handleRemoveOptOut(record.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* Audit Log Tab */}
        {activeTab === "audit" && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Compliance Audit Log</h2>
            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex items-start justify-between p-4 border border-border-2 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge>{log.action.replace(/_/g, " ")}</Badge>
                      <span className="text-sm font-medium text-foreground">{log.userName}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{log.details}</p>
                    {log.targetEmail && <p className="text-sm text-muted-foreground mt-1">Target: {log.targetEmail}</p>}
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Add Opt-Out Modal */}
      {isOptOutModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">Add Opt-Out Record</h2>
            </div>
            <form onSubmit={handleAddOptOut} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Opt-Out Type *</label>
                <select
                  required
                  value={optOutForm.optOutType || ""}
                  onChange={(e) => setOptOutForm({ ...optOutForm, optOutType: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                >
                  <option value="">Select type</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="phone">Phone</option>
                  <option value="all">All Communications</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Email</label>
                <input
                  type="email"
                  value={optOutForm.email || ""}
                  onChange={(e) => setOptOutForm({ ...optOutForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Phone</label>
                <input
                  type="tel"
                  value={optOutForm.phone || ""}
                  onChange={(e) => setOptOutForm({ ...optOutForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Reason</label>
                <textarea
                  value={optOutForm.reason || ""}
                  onChange={(e) => setOptOutForm({ ...optOutForm, reason: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsOptOutModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Opt-Out</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>)
}
