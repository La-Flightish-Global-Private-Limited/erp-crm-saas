"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"

import {
  getAPIKeys,
  createAPIKey,
  revokeAPIKey,
  deleteAPIKey,
  getWebhooks,
  createWebhook,
  updateWebhook,
  deleteWebhook,
  type APIKey,
  type Webhook,
  API_PERMISSIONS,
  WEBHOOK_EVENTS,
} from "@/lib/api-keys"
import { Permission, userHasPermission } from "@/lib/rbac"

export default function APIManagementPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<"api-keys" | "webhooks">("api-keys")
  const [apiKeys, setApiKeys] = useState<APIKey[]>([])
  const [webhooks, setWebhooks] = useState<Webhook[]>([])

  // API Key Modal State
  const [showAPIKeyModal, setShowAPIKeyModal] = useState(false)
  const [newAPIKeyName, setNewAPIKeyName] = useState("")
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [createdKey, setCreatedKey] = useState<APIKey | null>(null)

  // Webhook Modal State
  const [showWebhookModal, setShowWebhookModal] = useState(false)
  const [webhookName, setWebhookName] = useState("")
  const [webhookURL, setWebhookURL] = useState("")
  const [selectedEvents, setSelectedEvents] = useState<string[]>([])
  const [webhookStatus, setWebhookStatus] = useState<"active" | "inactive">("active")

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadData()
  }, [router])

  const loadData = () => {
    setApiKeys(getAPIKeys())
    setWebhooks(getWebhooks())
  }

  const handleCreateAPIKey = () => {
    if (!newAPIKeyName.trim() || selectedPermissions.length === 0) {
      alert("Please provide a name and select at least one permission")
      return
    }

    const key = createAPIKey({
      name: newAPIKeyName,
      permissions: selectedPermissions,
      createdBy: currentUser?.id || "system",
    })

    setCreatedKey(key)
    setNewAPIKeyName("")
    setSelectedPermissions([])
    loadData()
  }

  const handleRevokeKey = (keyId: string) => {
    if (confirm("Are you sure you want to revoke this API key? This action cannot be undone.")) {
      revokeAPIKey(keyId)
      loadData()
    }
  }

  const handleDeleteKey = (keyId: string) => {
    if (confirm("Are you sure you want to delete this API key? This action cannot be undone.")) {
      deleteAPIKey(keyId)
      loadData()
    }
  }

  const handleCreateWebhook = () => {
    if (!webhookName.trim() || !webhookURL.trim() || selectedEvents.length === 0) {
      alert("Please provide a name, URL, and select at least one event")
      return
    }

    createWebhook({
      name: webhookName,
      url: webhookURL,
      events: selectedEvents,
      status: webhookStatus,
    })

    setShowWebhookModal(false)
    setWebhookName("")
    setWebhookURL("")
    setSelectedEvents([])
    setWebhookStatus("active")
    loadData()
  }

  const handleToggleWebhook = (webhookId: string, currentStatus: "active" | "inactive") => {
    updateWebhook(webhookId, { status: currentStatus === "active" ? "inactive" : "active" })
    loadData()
  }

  const handleDeleteWebhook = (webhookId: string) => {
    if (confirm("Are you sure you want to delete this webhook?")) {
      deleteWebhook(webhookId)
      loadData()
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    alert("Copied to clipboard!")
  }

  if (!currentUser) return null

  const canManageAPI = userHasPermission(currentUser, Permission.MANAGE_SETTINGS)

  if (!canManageAPI) {
    return (
      <div><div className="text-center py-12">
          <p className="text-foreground/90">You don't have permission to manage API keys and webhooks.</p>
        </div>
      </div>)
  }

  return (
    <div><div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">API & Webhook Management</h2>
        <p className="text-foreground/90">Manage API keys and webhooks for external integrations</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-2 border-b border-border">
        <button
          onClick={() => setActiveTab("api-keys")}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === "api-keys"
              ? "text-primary border-b-2 border-primary"
              : "text-foreground/90 hover:text-foreground"
          }`}
        >
          API Keys
        </button>
        <button
          onClick={() => setActiveTab("webhooks")}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === "webhooks"
              ? "text-primary border-b-2 border-primary"
              : "text-foreground/90 hover:text-foreground"
          }`}
        >
          Webhooks
        </button>
      </div>

      {/* API Keys Tab */}
      {activeTab === "api-keys" && (
        <div>
          <div className="mb-4 flex justify-between items-center">
            <p className="text-sm text-foreground/90">
              API keys allow external applications to access your data programmatically
            </p>
            <button
              onClick={() => setShowAPIKeyModal(true)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
            >
              Create API Key
            </button>
          </div>

          <div className="space-y-4">
            {apiKeys.length === 0 ? (
              <div className="text-center py-12 bg-muted rounded-lg">
                <p className="text-foreground/90">No API keys created yet</p>
              </div>
            ) : (
              apiKeys.map((key) => (
                <div key={key.id} className="bg-card border border-border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-foreground">{key.name}</h3>
                      <p className="text-sm text-foreground/90">
                        Created {new Date(key.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        key.status === "active"
                          ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                      }`}
                    >
                      {key.status}
                    </span>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs text-foreground/90 block mb-1">API Key</label>
                    <div className="flex gap-2">
                      <code className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono text-foreground">
                        {key.status === "active" ? key.key : "••••••••••••••••••••••••••••••••"}
                      </code>
                      {key.status === "active" && (
                        <button
                          onClick={() => copyToClipboard(key.key)}
                          className="px-3 py-2 border border-border rounded hover:bg-muted transition-colors text-sm"
                        >
                          Copy
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs text-foreground/90 block mb-1">Permissions</label>
                    <div className="flex flex-wrap gap-1">
                      {key.permissions.map((perm) => (
                        <span key={perm} className="px-2 py-1 bg-muted rounded text-xs text-foreground">
                          {perm}
                        </span>
                      ))}
                    </div>
                  </div>

                  {key.lastUsedAt && (
                    <p className="text-xs text-foreground/90 mb-3">
                      Last used: {new Date(key.lastUsedAt).toLocaleString()}
                    </p>
                  )}

                  <div className="flex gap-2">
                    {key.status === "active" && (
                      <button
                        onClick={() => handleRevokeKey(key.id)}
                        className="px-3 py-1 border border-destructive rounded text-destructive hover:bg-destructive/10 text-sm transition-colors"
                      >
                        Revoke
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteKey(key.id)}
                      className="px-3 py-1 border border-border rounded text-foreground hover:bg-muted text-sm transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Webhooks Tab */}
      {activeTab === "webhooks" && (
        <div>
          <div className="mb-4 flex justify-between items-center">
            <p className="text-sm text-foreground/90">
              Webhooks notify your application when events occur in the system
            </p>
            <button
              onClick={() => setShowWebhookModal(true)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
            >
              Create Webhook
            </button>
          </div>

          <div className="space-y-4">
            {webhooks.length === 0 ? (
              <div className="text-center py-12 bg-muted rounded-lg">
                <p className="text-foreground/90">No webhooks configured yet</p>
              </div>
            ) : (
              webhooks.map((webhook) => (
                <div key={webhook.id} className="bg-card border border-border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-foreground">{webhook.name}</h3>
                      <p className="text-sm text-foreground/90">
                        Created {new Date(webhook.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        webhook.status === "active"
                          ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                      }`}
                    >
                      {webhook.status}
                    </span>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs text-foreground/90 block mb-1">Webhook URL</label>
                    <code className="block px-3 py-2 bg-muted rounded text-sm font-mono text-foreground break-all">
                      {webhook.url}
                    </code>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs text-foreground/90 block mb-1">Signing Secret</label>
                    <div className="flex gap-2">
                      <code className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono text-foreground">
                        {webhook.secret}
                      </code>
                      <button
                        onClick={() => copyToClipboard(webhook.secret)}
                        className="px-3 py-2 border border-border rounded hover:bg-muted transition-colors text-sm"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs text-foreground/90 block mb-1">Events</label>
                    <div className="flex flex-wrap gap-1">
                      {webhook.events.map((event) => (
                        <span key={event} className="px-2 py-1 bg-muted rounded text-xs text-foreground">
                          {event}
                        </span>
                      ))}
                    </div>
                  </div>

                  {webhook.lastTriggeredAt && (
                    <p className="text-xs text-foreground/90 mb-3">
                      Last triggered: {new Date(webhook.lastTriggeredAt).toLocaleString()}
                    </p>
                  )}

                  {webhook.failureCount > 0 && (
                    <p className="text-xs text-destructive mb-3">Failed deliveries: {webhook.failureCount}</p>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleWebhook(webhook.id, webhook.status)}
                      className="px-3 py-1 border border-border rounded text-foreground hover:bg-muted text-sm transition-colors"
                    >
                      {webhook.status === "active" ? "Disable" : "Enable"}
                    </button>
                    <button
                      onClick={() => handleDeleteWebhook(webhook.id)}
                      className="px-3 py-1 border border-destructive rounded text-destructive hover:bg-destructive/10 text-sm transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Create API Key Modal */}
      {showAPIKeyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg p-6 w-full max-w-2xl border border-border max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-foreground mb-4">Create API Key</h2>

            {createdKey ? (
              <div>
                <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded">
                  <p className="text-sm text-green-800 dark:text-green-200 mb-2">
                    API key created successfully! Make sure to copy it now - you won't be able to see it again.
                  </p>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-2">Your API Key</label>
                  <div className="flex gap-2">
                    <code className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono text-foreground break-all">
                      {createdKey.key}
                    </code>
                    <button
                      onClick={() => copyToClipboard(createdKey.key)}
                      className="px-3 py-2 border border-border rounded hover:bg-muted transition-colors text-sm"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setShowAPIKeyModal(false)
                      setCreatedKey(null)
                    }}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Name <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    value={newAPIKeyName}
                    onChange={(e) => setNewAPIKeyName(e.target.value)}
                    placeholder="e.g., Production API Key"
                    className="w-full px-3 py-2 border border-input rounded bg-background text-foreground"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Permissions <span className="text-destructive">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto p-2 border border-border rounded">
                    {API_PERMISSIONS.map((perm) => (
                      <label key={perm.value} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(perm.value)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedPermissions([...selectedPermissions, perm.value])
                            } else {
                              setSelectedPermissions(selectedPermissions.filter((p) => p !== perm.value))
                            }
                          }}
                          className="rounded"
                        />
                        <span className="text-sm text-foreground">{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    onClick={() => {
                      setShowAPIKeyModal(false)
                      setNewAPIKeyName("")
                      setSelectedPermissions([])
                    }}
                    className="px-4 py-2 border border-border rounded text-foreground hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateAPIKey}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
                  >
                    Create Key
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Webhook Modal */}
      {showWebhookModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg p-6 w-full max-w-2xl border border-border max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-foreground mb-4">Create Webhook</h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground mb-1">
                Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={webhookName}
                onChange={(e) => setWebhookName(e.target.value)}
                placeholder="e.g., Lead Notifications"
                className="w-full px-3 py-2 border border-input rounded bg-background text-foreground"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground mb-1">
                Webhook URL <span className="text-destructive">*</span>
              </label>
              <input
                type="url"
                value={webhookURL}
                onChange={(e) => setWebhookURL(e.target.value)}
                placeholder="https://your-domain.com/webhooks/endpoint"
                className="w-full px-3 py-2 border border-input rounded bg-background text-foreground"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground mb-2">
                Events <span className="text-destructive">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto p-2 border border-border rounded">
                {WEBHOOK_EVENTS.map((event) => (
                  <label key={event.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedEvents.includes(event.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedEvents([...selectedEvents, event.value])
                        } else {
                          setSelectedEvents(selectedEvents.filter((ev) => ev !== event.value))
                        }
                      }}
                      className="rounded"
                    />
                    <span className="text-sm text-foreground">{event.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground mb-1">Status</label>
              <select
                value={webhookStatus}
                onChange={(e) => setWebhookStatus(e.target.value as "active" | "inactive")}
                className="w-full px-3 py-2 border border-input rounded bg-background text-foreground"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <button
                onClick={() => {
                  setShowWebhookModal(false)
                  setWebhookName("")
                  setWebhookURL("")
                  setSelectedEvents([])
                  setWebhookStatus("active")
                }}
                className="px-4 py-2 border border-border rounded text-foreground hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateWebhook}
                className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
              >
                Create Webhook
              </button>
            </div>
          </div>
        </div>
      )}
    </div>)
}
