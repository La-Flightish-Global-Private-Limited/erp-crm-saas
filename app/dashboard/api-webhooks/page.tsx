"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"
import { showToast } from "@/lib/toast"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


interface Webhook {
  id: string
  name: string
  url: string
  events: string[]
  isActive: boolean
  secret: string
  lastTriggered?: string
  successCount: number
  failureCount: number
  createdAt: string
}

const AVAILABLE_EVENTS = [
  "contact.created",
  "contact.updated", 
  "contact.deleted",
  "lead.created",
  "lead.updated",
  "lead.converted",
  "order.created",
  "order.updated",
  "order.completed",
  "invoice.created",
  "invoice.paid",
  "vendor.created",
  "vendor.updated",
]

export default function ApiWebhooksPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [webhooks, setWebhooks] = useState<Webhook[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingWebhook, setEditingWebhook] = useState<Webhook | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    url: "",
    events: [] as string[],
    isActive: true,
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadWebhooks()
  }, [router])

  const loadWebhooks = () => {
    const stored = localStorage.getItem("api_webhooks")
    if (stored) {
      try {
        setWebhooks(JSON.parse(stored))
      } catch {
        setWebhooks([])
      }
    }
  }

  const saveWebhooks = (newWebhooks: Webhook[]) => {
    localStorage.setItem("api_webhooks", JSON.stringify(newWebhooks))
    setWebhooks(newWebhooks)
  }

  const generateSecret = () => {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  }

  const handleAddWebhook = () => {
    setEditingWebhook(null)
    setFormData({
      name: "",
      url: "",
      events: [],
      isActive: true,
    })
    setModalVisible(true)
  }

  const handleEditWebhook = (webhook: Webhook) => {
    setEditingWebhook(webhook)
    setFormData({
      name: webhook.name,
      url: webhook.url,
      events: webhook.events,
      isActive: webhook.isActive,
    })
    setModalVisible(true)
  }

  const handleDeleteWebhook = (webhookId: string) => {
    if (!confirm("Are you sure you want to delete this webhook?")) return
    const updated = webhooks.filter((w) => w.id !== webhookId)
    saveWebhooks(updated)
    showToast("Webhook deleted successfully", "success")
  }

  const handleToggleActive = (webhookId: string) => {
    const updated = webhooks.map((w) =>
      w.id === webhookId ? { ...w, isActive: !w.isActive } : w
    )
    saveWebhooks(updated)
    showToast("Webhook status updated", "success")
  }

  const handleTestWebhook = async (webhook: Webhook) => {
    try {
      const testPayload = {
        event: "test.webhook",
        timestamp: new Date().toISOString(),
        data: { message: "This is a test webhook" }
      }

      const response = await fetch(webhook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Secret": webhook.secret,
        },
        body: JSON.stringify(testPayload),
      })

      if (response.ok) {
        showToast("Webhook test successful", "success")
      } else {
        showToast("Webhook test failed", "error")
      }
    } catch (error) {
      showToast("Webhook test failed", "error")
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const webhookData: Webhook = {
      id: editingWebhook?.id || `webhook_${Date.now()}`,
      name: formData.name,
      url: formData.url,
      events: formData.events,
      isActive: formData.isActive,
      secret: editingWebhook?.secret || generateSecret(),
      successCount: editingWebhook?.successCount || 0,
      failureCount: editingWebhook?.failureCount || 0,
      createdAt: editingWebhook?.createdAt || new Date().toISOString(),
    }

    if (editingWebhook) {
      const updated = webhooks.map((w) => (w.id === editingWebhook.id ? webhookData : w))
      saveWebhooks(updated)
      showToast("Webhook updated successfully", "success")
    } else {
      saveWebhooks([...webhooks, webhookData])
      showToast("Webhook created successfully", "success")
    }

    setModalVisible(false)
  }

  const toggleEvent = (event: string) => {
    if (formData.events.includes(event)) {
      setFormData({
        ...formData,
        events: formData.events.filter((e) => e !== event),
      })
    } else {
      setFormData({
        ...formData,
        events: [...formData.events, event],
      })
    }
  }

  if (!currentUser) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">API Webhooks</h1>
          <p className="text-muted-foreground mt-1">Configure webhooks to receive real-time notifications</p>
        </div>
        <button
          onClick={handleAddWebhook}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
        >
          Create Webhook
        </button>
      </div>

      <div className="space-y-4">
        {webhooks.map((webhook) => (
          <div key={webhook.id} className="border border-border-2 rounded-lg p-6 bg-card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-foreground">{webhook.name}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    webhook.isActive 
                      ? "bg-green-100 text-green-800" 
                      : "bg-gray-100 text-gray-800"
                  }`}>
                    {webhook.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{webhook.url}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {webhook.events.map((event) => (
                    <span key={event} className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">
                      {event}
                    </span>
                  ))}
                </div>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span>Success: {webhook.successCount}</span>
                  <span>Failures: {webhook.failureCount}</span>
                  {webhook.lastTriggered && (
                    <span>Last: {new Date(webhook.lastTriggered).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleTestWebhook(webhook)}
                  className="px-3 py-1 text-sm border border-border-2 rounded hover:bg-muted text-foreground"
                >
                  Test
                </button>
                <button
                  onClick={() => handleToggleActive(webhook.id)}
                  className={`px-3 py-1 text-sm rounded ${
                    webhook.isActive
                      ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                      : "bg-green-100 text-green-800 hover:bg-green-200"
                  }`}
                >
                  {webhook.isActive ? "Disable" : "Enable"}
                </button>
                <button
                  onClick={() => handleEditWebhook(webhook)}
                  className="px-3 py-1 text-sm border border-border-2 rounded hover:bg-muted text-foreground"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteWebhook(webhook.id)}
                  className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}

        {webhooks.length === 0 && (
          <div className="text-center py-12 border border-border-2 rounded-lg bg-card">
            <h3 className="text-lg font-semibold text-foreground mb-2">No webhooks configured</h3>
            <p className="text-muted-foreground mb-4">Create your first webhook to start receiving notifications</p>
            <button
              onClick={handleAddWebhook}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
            >
              Create Webhook
            </button>
          </div>
        )}
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {editingWebhook ? "Edit Webhook" : "Create Webhook"}
              </h3>
              <button onClick={() => setModalVisible(false)} className="text-muted-foreground hover:text-foreground">
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Webhook Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  placeholder="My Webhook"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Endpoint URL</label>
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  placeholder="https://your-app.com/webhooks"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Events to Subscribe</label>
                <div className="space-y-2 border border-border-2 rounded-lg p-4 max-h-48 overflow-y-auto">
                  {AVAILABLE_EVENTS.map((event) => (
                    <label key={event} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.events.includes(event)}
                        onChange={() => toggleEvent(event)}
                        className="rounded"
                      />
                      <span className="text-sm text-foreground">{event}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm text-foreground">Active</span>
                </label>
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="px-4 py-2 border border-border-2 rounded-lg hover:bg-muted text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingWebhook ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}