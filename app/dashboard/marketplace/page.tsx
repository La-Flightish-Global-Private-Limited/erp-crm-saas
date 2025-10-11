"use client"

import type React from "react"
import { useState, useEffect } from "react"


import { useAuth } from "@/lib/auth"
import { useRouter } from "next/navigation"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
  getPartnerIntegrations,
  installIntegration,
  getIntegrationInstalls,
  getIntegrationReviews,
  addReview,
  type PartnerIntegration,
} from "@/lib/partner-ecosystem"

export default function MarketplacePage() {
  const { user } = useAuth()
  const router = useRouter()
  const [integrations, setIntegrations] = useState<PartnerIntegration[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedIntegration, setSelectedIntegration] = useState<PartnerIntegration | null>(null)
  const [showInstallModal, setShowInstallModal] = useState(false)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [userInstalls, setUserInstalls] = useState<string[]>([])

  useEffect(() => {
    if (!user) {
      router.push("/auth/login")
      return
    }
    loadData()
  }, [user, router])

  const loadData = () => {
    const allIntegrations = getPartnerIntegrations().filter((i) => i.status === "approved")
    setIntegrations(allIntegrations)

    const installs = getIntegrationInstalls().filter((i) => i.userId === user?.id)
    setUserInstalls(installs.map((i) => i.integrationId))
  }

  const filteredIntegrations = integrations.filter((integration) => {
    const matchesCategory = selectedCategory === "all" || integration.category === selectedCategory
    const matchesSearch =
      integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      integration.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleInstall = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedIntegration || !user) return

    const formData = new FormData(e.currentTarget)
    const config: Record<string, any> = {}
    formData.forEach((value, key) => {
      config[key] = value
    })

    installIntegration(selectedIntegration.id, user.id, user.tenantId, config)
    setShowInstallModal(false)
    setSelectedIntegration(null)
    loadData()
  }

  const handleReview = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedIntegration || !user) return

    const formData = new FormData(e.currentTarget)
    const rating = Number.parseInt(formData.get("rating") as string)
    const comment = formData.get("comment") as string

    addReview(selectedIntegration.id, user.id, user.name, rating, comment)
    setShowReviewModal(false)
    setSelectedIntegration(null)
    loadData()
  }

  const categories = [
    { value: "all", label: "All Categories", icon: "🔌" },
    { value: "crm", label: "CRM", icon: "👥" },
    { value: "erp", label: "ERP", icon: "📊" },
    { value: "payment", label: "Payment", icon: "💳" },
    { value: "marketing", label: "Marketing", icon: "📢" },
    { value: "communication", label: "Communication", icon: "💬" },
    { value: "analytics", label: "Analytics", icon: "📈" },
    { value: "other", label: "Other", icon: "⚙️" },
  ]

  return (
    <div><div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Integration Marketplace</h1>
          <p className="text-muted-foreground mt-1">Discover and install integrations from our partner ecosystem</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm text-muted-foreground">Available Integrations</div>
            <div className="text-3xl font-bold text-foreground mt-2">{integrations.length}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm text-muted-foreground">Your Installs</div>
            <div className="text-3xl font-bold text-primary mt-2">{userInstalls.length}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm text-muted-foreground">Total Installs</div>
            <div className="text-3xl font-bold text-foreground mt-2">
              {integrations.reduce((sum, i) => sum + i.installs, 0).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search integrations by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-w-[200px]"
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.icon} {cat.label}
              </option>
            ))}
          </select>
        </div>

        {filteredIntegrations.length === 0 ? (
          <div className="bg-card rounded-lg border border-border-2 p-16 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No integrations found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIntegrations.map((integration) => {
              const isInstalled = userInstalls.includes(integration.id)
              const reviews = getIntegrationReviews().filter((r) => r.integrationId === integration.id)

              return (
                <div
                  key={integration.id}
                  className="bg-card rounded-lg border border-border p-6 hover:shadow-xl transition-all hover:border-2-primary/50 flex flex-col"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground mb-1">{integration.name}</h3>
                      <p className="text-sm text-muted-foreground">by {integration.partnerName}</p>
                    </div>
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-muted text-foreground capitalize flex-shrink-0">
                      {integration.category}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3 leading-relaxed flex-grow">
                    {integration.description}
                  </p>

                  <div className="flex items-center justify-between mb-4 pt-4 border-t border-border-2">
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-500 text-lg">★</span>
                        <span className="font-semibold text-foreground">{integration.rating.toFixed(1)}</span>
                      </div>
                      <div className="text-muted-foreground">{integration.installs.toLocaleString()} installs</div>
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {integration.pricing.model === "free" ? (
                        <span className="text-green-600 dark:text-green-400">Free</span>
                      ) : (
                        `$${integration.pricing.price}`
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {isInstalled ? (
                      <button
                        disabled
                        className="flex-1 px-4 py-2 bg-muted text-muted-foreground rounded-lg cursor-not-allowed font-medium transition-all duration-200"
                      >
                        ✓ Installed
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedIntegration(integration)
                          setShowInstallModal(true)
                        }}
                        className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors"
                      >
                        Install
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setSelectedIntegration(integration)
                        setShowReviewModal(true)
                      }}
                      className="px-4 py-2 border border-2-input text-foreground rounded-lg hover:bg-muted font-medium transition-colors"
                    >
                      Review
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showInstallModal && selectedIntegration && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Install {selectedIntegration.name}</h2>
            <p className="text-muted-foreground mb-6">Configure your integration settings</p>
            <form onSubmit={handleInstall} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">API Key *</label>
                <input
                  type="text"
                  name="apiKey"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter your API key"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Webhook URL (optional)</label>
                <input
                  type="url"
                  name="webhookUrl"
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="https://your-webhook-url.com"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors"
                >
                  Install Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowInstallModal(false)
                    setSelectedIntegration(null)
                  }}
                  className="flex-1 px-6 py-3 border border-2-input text-foreground rounded-lg hover:bg-muted font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showReviewModal && selectedIntegration && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Review {selectedIntegration.name}</h2>
            <p className="text-muted-foreground mb-6">Share your experience with this integration</p>
            <form onSubmit={handleReview} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Rating *</label>
                <select
                  name="rating"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="5">★★★★★ Excellent</option>
                  <option value="4">★★★★☆ Good</option>
                  <option value="3">★★★☆☆ Average</option>
                  <option value="2">★★☆☆☆ Poor</option>
                  <option value="1">★☆☆☆☆ Terrible</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Comment *</label>
                <textarea
                  name="comment"
                  required
                  rows={4}
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Tell us about your experience..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors"
                >
                  Submit Review
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReviewModal(false)
                    setSelectedIntegration(null)
                  }}
                  className="flex-1 px-6 py-3 border border-2-input text-foreground rounded-lg hover:bg-muted font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>)
}
