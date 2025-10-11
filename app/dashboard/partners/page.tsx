"use client"

import type React from "react"
import { useState, useEffect } from "react"


import { useAuth } from "@/lib/auth"
import { useRouter } from "next/navigation"
import { canUserPerform } from "@/lib/rbac"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
  getPartners,
  getPartnerIntegrations,
  approvePartner,
  approveIntegration,
  rejectIntegration,
  registerPartner,
  submitIntegration,
  type Partner,
  type PartnerIntegration,
} from "@/lib/partner-ecosystem"

export default function PartnersPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"partners" | "integrations" | "register" | "submit">("partners")
  const [partners, setPartners] = useState<Partner[]>([])
  const [integrations, setIntegrations] = useState<PartnerIntegration[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (!user) {
      router.push("/auth/login")
      return
    }
    loadData()
  }, [user, router])

  const loadData = () => {
    setPartners(getPartners())
    setIntegrations(getPartnerIntegrations())
  }

  const handleApprovePartner = (partnerId: string) => {
    if (approvePartner(partnerId)) {
      loadData()
    }
  }

  const handleApproveIntegration = (integrationId: string) => {
    if (approveIntegration(integrationId)) {
      loadData()
    }
  }

  const handleRejectIntegration = (integrationId: string) => {
    const reason = prompt("Enter rejection reason:")
    if (reason && rejectIntegration(integrationId, reason)) {
      loadData()
    }
  }

  const handleRegisterPartner = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    registerPartner({
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      company: formData.get("company") as string,
      website: formData.get("website") as string,
      description: formData.get("description") as string,
    })

    e.currentTarget.reset()
    setActiveTab("partners")
    loadData()
  }

  const handleSubmitIntegration = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const partner = partners.find((p) => p.id === formData.get("partnerId"))
    if (!partner) return

    submitIntegration({
      partnerId: partner.id,
      partnerName: partner.name,
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as any,
      version: formData.get("version") as string,
      screenshots: [],
      documentation: formData.get("documentation") as string,
      webhookUrl: (formData.get("webhookUrl") as string) || undefined,
      pricing: {
        model: formData.get("pricingModel") as any,
        price: formData.get("price") ? Number.parseFloat(formData.get("price") as string) : undefined,
        currency: "USD",
      },
    })

    e.currentTarget.reset()
    setActiveTab("integrations")
    loadData()
  }

  const filteredPartners = partners.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.company.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const filteredIntegrations = integrations.filter(
    (i) =>
      i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.partnerName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const canManage = user ? canUserPerform(user, "manage_integrations") : false

  const stats = {
    totalPartners: partners.length,
    approvedPartners: partners.filter((p) => p.status === "approved").length,
    pendingPartners: partners.filter((p) => p.status === "pending").length,
    totalIntegrations: integrations.length,
    approvedIntegrations: integrations.filter((i) => i.status === "approved").length,
    pendingIntegrations: integrations.filter((i) => i.status === "pending_review").length,
    totalInstalls: integrations.reduce((sum, i) => sum + i.installs, 0),
  }

  return (
    <div><div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Partner Ecosystem</h1>
          <p className="text-foreground/70 mt-1">
            {canManage ? "Manage partners and their integrations" : "View partner integrations"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm text-foreground/70">Total Partners</div>
            <div className="text-3xl font-bold text-foreground mt-2">{stats.totalPartners}</div>
            <div className="text-xs text-foreground/60 mt-1">{stats.approvedPartners} approved</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm text-foreground/70">Integrations</div>
            <div className="text-3xl font-bold text-foreground mt-2">{stats.totalIntegrations}</div>
            <div className="text-xs text-foreground/60 mt-1">{stats.approvedIntegrations} live</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm text-foreground/70">Total Installs</div>
            <div className="text-3xl font-bold text-foreground mt-2">{stats.totalInstalls.toLocaleString()}</div>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border-2">
            <div className="text-sm text-foreground/70">Pending Review</div>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-2">
              {stats.pendingPartners + stats.pendingIntegrations}
            </div>
            <div className="text-xs text-foreground/60 mt-1">
              {stats.pendingPartners}P / {stats.pendingIntegrations}I
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-border-2">
          <div className="flex space-x-8">
            {(canManage ? ["partners", "integrations", "register", "submit"] : ["partners", "integrations"]).map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors ${
                    activeTab === tab
                      ? "border-primary text-foreground"
                      : "border-transparent text-foreground/60 hover:text-foreground hover:border-border"
                  }`}
                >
                  {tab.replace("_", " ")}
                </button>
              ),
            )}
          </div>
        </div>

        {/* Content */}
        {activeTab === "partners" && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Search partners by name or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="bg-card rounded-lg border border-border-2 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Partner</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Company</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Email</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Integrations</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Installs</th>
                      {canManage && (
                        <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Actions</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-2">
                    {filteredPartners.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-foreground/60">
                          No partners found
                        </td>
                      </tr>
                    ) : (
                      filteredPartners.map((partner) => (
                        <tr key={partner.id} className="hover:bg-muted/50 transition-colors">
                          <td className="py-4 px-4">
                            <div className="font-medium text-foreground">{partner.name}</div>
                          </td>
                          <td className="py-4 px-4 text-sm text-foreground/70">{partner.company}</td>
                          <td className="py-4 px-4 text-sm text-foreground/70">{partner.email}</td>
                          <td className="py-4 px-4">
                            <span
                              className={`px-3 py-1 text-xs font-medium rounded-full ${
                                partner.status === "approved"
                                  ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
                                  : partner.status === "pending"
                                    ? "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200"
                                    : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200"
                              }`}
                            >
                              {partner.status}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm font-semibold text-foreground">{partner.totalIntegrations}</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm font-semibold text-foreground">
                              {partner.totalInstalls.toLocaleString()}
                            </span>
                          </td>
                          {canManage && (
                            <td className="py-4 px-4">
                              {partner.status === "pending" && (
                                <button
                                  onClick={() => handleApprovePartner(partner.id)}
                                  className="text-sm text-primary hover:underline font-medium"
                                >
                                  Approve
                                </button>
                              )}
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "integrations" && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Search integrations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {filteredIntegrations.length === 0 ? (
              <div className="bg-card rounded-lg border border-border-2 p-12 text-center">
                <div className="text-4xl mb-4">🔌</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No integrations found</h3>
                <p className="text-foreground/70">Try adjusting your search criteria</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredIntegrations.map((integration) => (
                  <div
                    key={integration.id}
                    className="bg-card rounded-lg border border-border p-6 hover:shadow-lg transition-all hover:border-2-primary/50"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground text-lg mb-1">{integration.name}</h3>
                        <p className="text-sm text-foreground/70">by {integration.partnerName}</p>
                      </div>
                      <span
                        className={`px-3 py-1 text-xs font-medium rounded-full flex-shrink-0 ${
                          integration.status === "approved"
                            ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
                            : integration.status === "pending_review"
                              ? "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200"
                              : integration.status === "rejected"
                                ? "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200"
                                : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {integration.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/70 mb-4 line-clamp-2 leading-relaxed">
                      {integration.description}
                    </p>
                    <div className="flex items-center justify-between text-sm mb-4 pt-4 border-t border-border-2">
                      <span className="px-3 py-1 bg-muted text-foreground rounded-full text-xs font-medium capitalize">
                        {integration.category}
                      </span>
                      <span className="text-foreground/70 font-medium">
                        {integration.installs.toLocaleString()} installs
                      </span>
                    </div>
                    {canManage && integration.status === "pending_review" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveIntegration(integration.id)}
                          className="flex-1 px-4 py-2 bg-green-600 dark:bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-700 dark:hover:bg-green-600 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectIntegration(integration.id)}
                          className="flex-1 px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg text-sm font-medium hover:bg-red-700 dark:hover:bg-red-600 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {canManage && activeTab === "register" && (
          <div className="bg-card rounded-lg border border-border-2 p-8 max-w-2xl mx-auto">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-foreground mb-2">Register as Partner</h2>
              <p className="text-foreground/70">Join our partner ecosystem and start building integrations</p>
            </div>
            <form onSubmit={handleRegisterPartner} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="partner@company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Company *</label>
                <input
                  type="text"
                  name="company"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Your company name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Website *</label>
                <input
                  type="url"
                  name="website"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="https://yourcompany.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Description *</label>
                <textarea
                  name="description"
                  required
                  rows={4}
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Tell us about your company and what integrations you plan to build..."
                />
              </div>
              <button
                type="submit"
                className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors"
              >
                Register Partner
              </button>
            </form>
          </div>
        )}

        {canManage && activeTab === "submit" && (
          <div className="bg-card rounded-lg border border-border-2 p-8 max-w-2xl mx-auto">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-foreground mb-2">Submit Integration</h2>
              <p className="text-foreground/70">Submit your integration for review and approval</p>
            </div>
            <form onSubmit={handleSubmitIntegration} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Partner *</label>
                <select
                  name="partnerId"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Partner</option>
                  {partners
                    .filter((p) => p.status === "approved")
                    .map((partner) => (
                      <option key={partner.id} value={partner.id}>
                        {partner.name} - {partner.company}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Integration Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="My Awesome Integration"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Description *</label>
                <textarea
                  name="description"
                  required
                  rows={3}
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Describe what your integration does..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Category *</label>
                  <select
                    name="category"
                    required
                    className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="crm">CRM</option>
                    <option value="erp">ERP</option>
                    <option value="payment">Payment</option>
                    <option value="marketing">Marketing</option>
                    <option value="communication">Communication</option>
                    <option value="analytics">Analytics</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Version *</label>
                  <input
                    type="text"
                    name="version"
                    required
                    placeholder="1.0.0"
                    className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Documentation URL *</label>
                <input
                  type="url"
                  name="documentation"
                  required
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="https://docs.yourintegration.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Webhook URL (optional)</label>
                <input
                  type="url"
                  name="webhookUrl"
                  className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="https://api.yourintegration.com/webhook"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Pricing Model *</label>
                  <select
                    name="pricingModel"
                    required
                    className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="free">Free</option>
                    <option value="freemium">Freemium</option>
                    <option value="paid">One-time Payment</option>
                    <option value="subscription">Subscription</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Price (if applicable)</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors"
              >
                Submit Integration
              </button>
            </form>
          </div>
        )}
      </div>
    </div>)
}
