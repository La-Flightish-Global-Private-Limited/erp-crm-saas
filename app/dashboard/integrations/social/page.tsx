"use client"

import { useState, useEffect } from "react"


import { getCurrentUser } from "@/lib/auth"
import {
  getSocialIntegrations,
  saveSocialIntegration,
  deleteSocialIntegration,
  testSocialIntegration,
  syncMessages,
  getChannelInstructions,
  type SocialIntegrationConfig,
  type SocialChannel,
} from "@/lib/social-integrations"
import { canUserPerform } from "@/lib/rbac"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function SocialIntegrationsPage() {
  const [user, setUser] = useState(getCurrentUser())
  const [integrations, setIntegrations] = useState<SocialIntegrationConfig[]>([])
  const [showModal, setShowModal] = useState(false)
  const [selectedChannel, setSelectedChannel] = useState<SocialChannel | null>(null)
  const [formData, setFormData] = useState<Partial<SocialIntegrationConfig>>({})
  const [testing, setTesting] = useState(false)
  const [syncing, setSyncing] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      loadIntegrations()
    }
  }, [user])

  const loadIntegrations = () => {
    if (!user) return
    const data = getSocialIntegrations(user.tenantId)
    setIntegrations(data)
  }

  const handleAddIntegration = (channel: SocialChannel) => {
    setSelectedChannel(channel)
    setFormData({
      id: Date.now().toString(),
      channel,
      name: `${channel.charAt(0).toUpperCase() + channel.slice(1)} Integration`,
      enabled: true,
      credentials: {},
      status: "inactive",
      tenantId: user!.tenantId,
    })
    setShowModal(true)
  }

  const handleEditIntegration = (integration: SocialIntegrationConfig) => {
    setSelectedChannel(integration.channel)
    setFormData(integration)
    setShowModal(true)
  }

  const handleSave = () => {
    if (!formData.id || !user) return
    saveSocialIntegration(formData as SocialIntegrationConfig)
    setShowModal(false)
    setFormData({})
    setSelectedChannel(null)
    loadIntegrations()
  }

  const handleTest = async () => {
    if (!formData.id) return
    setTesting(true)
    const result = await testSocialIntegration(formData as SocialIntegrationConfig)
    alert(result.message)
    if (result.success) {
      setFormData({ ...formData, status: "active" })
    }
    setTesting(false)
  }

  const handleSync = async (integration: SocialIntegrationConfig) => {
    setSyncing(integration.id)
    const result = await syncMessages(integration)
    if (result.success) {
      alert(`Synced ${result.count} new messages from ${integration.name}`)
      integration.lastSync = new Date().toISOString()
      saveSocialIntegration(integration)
      loadIntegrations()
    }
    setSyncing(null)
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this integration?")) {
      deleteSocialIntegration(id)
      loadIntegrations()
    }
  }

  const canManage = user && canUserPerform(user, "manage_integrations")

  const channels: { id: SocialChannel; name: string; icon: string; color: string }[] = [
    { id: "instagram", name: "Instagram", icon: "📷", color: "bg-pink-500" },
    { id: "facebook", name: "Facebook Messenger", icon: "💬", color: "bg-blue-500" },
    { id: "whatsapp", name: "WhatsApp Business", icon: "📱", color: "bg-green-500" },
    { id: "email", name: "Email (SMTP/IMAP)", icon: "✉️", color: "bg-gray-500" },
    { id: "sms", name: "SMS Gateway", icon: "📨", color: "bg-purple-500" },
  ]

  return (
    <div><div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Social Media Integrations</h1>
          <p className="text-muted-foreground">
            Connect your social media channels to receive messages in the unified inbox
          </p>
        </div>

        {/* Channel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {channels.map((channel) => {
            const existing = integrations.find((i) => i.channel === channel.id)
            return (
              <div key={channel.id} className="bg-card rounded-lg border border-border-2 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-lg ${channel.color} flex items-center justify-center text-2xl`}>
                      {channel.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{channel.name}</h3>
                      {existing && (
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            existing.status === "active"
                              ? "bg-green-100 text-green-600"
                              : existing.status === "error"
                                ? "bg-red-100 text-red-600"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {existing.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {existing ? (
                  <div className="space-y-3">
                    <div className="text-sm text-muted-foreground">
                      <div className="flex justify-between mb-1">
                        <span>Last Sync:</span>
                        <span>{existing.lastSync ? new Date(existing.lastSync).toLocaleString() : "Never"}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {canManage && (
                        <>
                          <button
                            onClick={() => handleEditIntegration(existing)}
                            className="flex-1 px-3 py-2 text-sm border border-2-input text-foreground rounded-lg hover:bg-muted"
                          >
                            Configure
                          </button>
                          <button
                            onClick={() => handleSync(existing)}
                            disabled={syncing === existing.id}
                            className="flex-1 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50"
                          >
                            {syncing === existing.id ? "Syncing..." : "Sync"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  canManage && (
                    <button
                      onClick={() => handleAddIntegration(channel.id)}
                      className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                    >
                      Connect {channel.name}
                    </button>
                  )
                )}
              </div>
            )
          })}
        </div>

        {/* Configuration Modal */}
        {showModal && selectedChannel && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-border-2">
                <h2 className="text-2xl font-bold text-foreground">
                  Configure {selectedChannel.charAt(0).toUpperCase() + selectedChannel.slice(1)} Integration
                </h2>
              </div>

              <div className="p-6 space-y-6">
                {/* Instructions */}
                <div className="bg-blue-50 border border-2-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-2">Setup Instructions:</h3>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
                    {getChannelInstructions(selectedChannel).map((instruction, index) => (
                      <li key={index}>{instruction}</li>
                    ))}
                  </ol>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Integration Name</label>
                    <input
                      type="text"
                      value={formData.name || ""}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    />
                  </div>

                  {selectedChannel === "instagram" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Access Token</label>
                        <input
                          type="password"
                          value={formData.credentials?.accessToken || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, accessToken: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Business Account ID</label>
                        <input
                          type="text"
                          value={formData.credentials?.businessAccountId || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, businessAccountId: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                    </>
                  )}

                  {selectedChannel === "facebook" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Page Access Token</label>
                        <input
                          type="password"
                          value={formData.credentials?.accessToken || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, accessToken: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">App ID</label>
                        <input
                          type="text"
                          value={formData.credentials?.appId || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, appId: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">App Secret</label>
                        <input
                          type="password"
                          value={formData.credentials?.appSecret || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, appSecret: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                    </>
                  )}

                  {selectedChannel === "whatsapp" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Access Token</label>
                        <input
                          type="password"
                          value={formData.credentials?.accessToken || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, accessToken: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Phone Number ID</label>
                        <input
                          type="text"
                          value={formData.credentials?.phoneNumberId || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, phoneNumberId: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Business Account ID</label>
                        <input
                          type="text"
                          value={formData.credentials?.businessAccountId || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, businessAccountId: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                    </>
                  )}

                  {selectedChannel === "email" && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1">SMTP Host</label>
                          <input
                            type="text"
                            value={formData.credentials?.smtpHost || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                credentials: { ...formData.credentials, smtpHost: e.target.value },
                              })
                            }
                            className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1">SMTP Port</label>
                          <input
                            type="number"
                            value={formData.credentials?.smtpPort || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                credentials: { ...formData.credentials, smtpPort: Number.parseInt(e.target.value) },
                              })
                            }
                            className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">SMTP Username</label>
                        <input
                          type="text"
                          value={formData.credentials?.smtpUser || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, smtpUser: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">SMTP Password</label>
                        <input
                          type="password"
                          value={formData.credentials?.smtpPassword || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, smtpPassword: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1">IMAP Host</label>
                          <input
                            type="text"
                            value={formData.credentials?.imapHost || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                credentials: { ...formData.credentials, imapHost: e.target.value },
                              })
                            }
                            className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1">IMAP Port</label>
                          <input
                            type="number"
                            value={formData.credentials?.imapPort || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                credentials: { ...formData.credentials, imapPort: Number.parseInt(e.target.value) },
                              })
                            }
                            className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {selectedChannel === "sms" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">API Key</label>
                        <input
                          type="password"
                          value={formData.credentials?.apiKey || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, apiKey: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">API Secret</label>
                        <input
                          type="password"
                          value={formData.credentials?.apiSecret || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, apiSecret: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Phone Number ID</label>
                        <input
                          type="text"
                          value={formData.credentials?.phoneNumberId || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              credentials: { ...formData.credentials, phoneNumberId: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Webhook URL (for receiving messages)
                    </label>
                    <input
                      type="text"
                      value={formData.webhookUrl || ""}
                      onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
                      placeholder="https://your-domain.com/api/webhooks/social"
                      className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="enabled"
                      checked={formData.enabled || false}
                      onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <label htmlFor="enabled" className="text-sm text-foreground">
                      Enable this integration
                    </label>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-border-2 flex justify-between">
                <div className="flex gap-2">
                  <button
                    onClick={handleTest}
                    disabled={testing}
                    className="px-4 py-2 border border-2-input text-foreground rounded-lg hover:bg-muted disabled:opacity-50 transition-all duration-200"
                  >
                    {testing ? "Testing..." : "Test Connection"}
                  </button>
                  {formData.id && integrations.find((i) => i.id === formData.id) && (
                    <button
                      onClick={() => {
                        handleDelete(formData.id!)
                        setShowModal(false)
                      }}
                      className="px-4 py-2 border border-2-red-300 text-red-700 rounded-lg hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowModal(false)
                      setFormData({})
                      setSelectedChannel(null)
                    }}
                    className="px-4 py-2 border border-2-input text-foreground rounded-lg hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                  >
                    Save Integration
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>)
}
