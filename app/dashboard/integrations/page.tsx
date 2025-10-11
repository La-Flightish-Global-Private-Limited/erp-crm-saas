"use client"

import type React from "react"


import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"

import {
  getIntegrations,
  saveIntegration,
  IntegrationType,
  IntegrationStatus,
  type Integration,
} from "@/lib/integrations"
import { Permission, userHasPermission } from "@/lib/rbac"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function IntegrationsPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [selectedType, setSelectedType] = useState<IntegrationType | "all">("all")
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null)
  const [configData, setConfigData] = useState<Record<string, string>>({})

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadIntegrations()
  }, [router])

  const loadIntegrations = () => {
    const data = getIntegrations()
    setIntegrations(data)
  }

  const filteredIntegrations =
    selectedType === "all" ? integrations : integrations.filter((i) => i.type === selectedType)

  const handleConnect = (integration: Integration) => {
    setSelectedIntegration(integration)
    setConfigData(integration.config || {})
    setModalVisible(true)
  }

  const handleDisconnect = (integration: Integration) => {
    if (confirm(`Are you sure you want to disconnect ${integration.name}?`)) {
      const updated = {
        ...integration,
        status: IntegrationStatus.DISCONNECTED,
        connectedAt: undefined,
        lastSyncAt: undefined,
        config: undefined,
      }
      saveIntegration(updated)
      loadIntegrations()
      alert(`${integration.name} disconnected successfully`)
    }
  }

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedIntegration) return

    const updated = {
      ...selectedIntegration,
      status: IntegrationStatus.CONNECTED,
      connectedAt: new Date().toISOString(),
      lastSyncAt: new Date().toISOString(),
      config: configData,
    }
    saveIntegration(updated)
    loadIntegrations()
    setModalVisible(false)
    alert(`${selectedIntegration.name} connected successfully`)
  }

  const getStatusColor = (status: IntegrationStatus) => {
    switch (status) {
      case IntegrationStatus.CONNECTED:
        return "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
      case IntegrationStatus.PENDING:
        return "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
      case IntegrationStatus.ERROR:
        return "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
      default:
        return "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
    }
  }

  const getTypeLabel = (type: IntegrationType) => {
    switch (type) {
      case IntegrationType.CRM:
        return "CRM"
      case IntegrationType.ERP_FINANCE:
        return "ERP & Finance"
      case IntegrationType.PAYMENT:
        return "Payment Gateway"
      case IntegrationType.MARKETING:
        return "Marketing Automation"
      default:
        return type
    }
  }

  if (!currentUser) return null

  const canManageIntegrations = userHasPermission(currentUser, Permission.MANAGE_SETTINGS)

  return (
    <div><div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">Integrations</h2>
        <p className="text-foreground/90">Connect your ERP/CRM system with external services and platforms</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedType("all")}
          className={`px-4 py-2 rounded whitespace-nowrap transition-colors ${
            selectedType === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
          }`}
        >
          All Integrations
        </button>
        <button
          onClick={() => setSelectedType(IntegrationType.CRM)}
          className={`px-4 py-2 rounded whitespace-nowrap transition-colors ${
            selectedType === IntegrationType.CRM
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-foreground hover:bg-muted/80"
          }`}
        >
          CRM
        </button>
        <button
          onClick={() => setSelectedType(IntegrationType.ERP_FINANCE)}
          className={`px-4 py-2 rounded whitespace-nowrap transition-colors ${
            selectedType === IntegrationType.ERP_FINANCE
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-foreground hover:bg-muted/80"
          }`}
        >
          ERP & Finance
        </button>
        <button
          onClick={() => setSelectedType(IntegrationType.PAYMENT)}
          className={`px-4 py-2 rounded whitespace-nowrap transition-colors ${
            selectedType === IntegrationType.PAYMENT
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-foreground hover:bg-muted/80"
          }`}
        >
          Payments
        </button>
        <button
          onClick={() => setSelectedType(IntegrationType.MARKETING)}
          className={`px-4 py-2 rounded whitespace-nowrap transition-colors ${
            selectedType === IntegrationType.MARKETING
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-foreground hover:bg-muted/80"
          }`}
        >
          Marketing
        </button>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIntegrations.map((integration) => (
          <div key={integration.id} className="bg-card rounded-lg border border-border-2 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="text-3xl">{integration.logo}</div>
                <div>
                  <h3 className="font-semibold text-foreground">{integration.name}</h3>
                  <p className="text-xs text-foreground/90">{getTypeLabel(integration.type)}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(integration.status)}`}>
                {integration.status}
              </span>
            </div>

            <p className="text-sm text-foreground/90 mb-4">{integration.description}</p>

            {integration.status === IntegrationStatus.CONNECTED && (
              <div className="text-xs text-foreground/90 mb-4">
                <p>Connected: {new Date(integration.connectedAt!).toLocaleDateString()}</p>
                {integration.lastSyncAt && <p>Last sync: {new Date(integration.lastSyncAt).toLocaleString()}</p>}
              </div>
            )}

            {canManageIntegrations && (
              <div className="flex gap-2">
                {integration.status === IntegrationStatus.CONNECTED ? (
                  <button
                    onClick={() => handleDisconnect(integration)}
                    className="flex-1 px-4 py-2 border border-2-destructive rounded text-destructive hover:bg-destructive/10 text-sm transition-colors"
                  >
                    Disconnect
                  </button>
                ) : (
                  <button
                    onClick={() => handleConnect(integration)}
                    className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 text-sm transition-colors"
                  >
                    Connect
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Configuration Modal */}
      {modalVisible && selectedIntegration && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md border border-border-2">
            <h2 className="text-xl font-bold text-foreground mb-4">Connect {selectedIntegration.name}</h2>
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  API Key <span className="text-destructive">*</span>
                </label>
                <input
                  type="password"
                  value={configData.apiKey || ""}
                  onChange={(e) => setConfigData({ ...configData, apiKey: e.target.value })}
                  required
                  placeholder="Enter your API key"
                  className="w-full px-3 py-2 border border-2-input rounded bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  API Secret <span className="text-destructive">*</span>
                </label>
                <input
                  type="password"
                  value={configData.apiSecret || ""}
                  onChange={(e) => setConfigData({ ...configData, apiSecret: e.target.value })}
                  required
                  placeholder="Enter your API secret"
                  className="w-full px-3 py-2 border border-2-input rounded bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Webhook URL (Optional)</label>
                <input
                  type="url"
                  value={configData.webhookUrl || ""}
                  onChange={(e) => setConfigData({ ...configData, webhookUrl: e.target.value })}
                  placeholder="https://your-domain.com/webhooks"
                  className="w-full px-3 py-2 border border-2-input rounded bg-background text-foreground"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="px-4 py-2 border border-border-2 rounded text-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
                >
                  Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>)
}
