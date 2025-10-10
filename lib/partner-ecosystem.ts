export interface Partner {
  id: string
  name: string
  email: string
  company: string
  website: string
  description: string
  logo?: string
  status: "pending" | "approved" | "suspended"
  apiKey: string
  createdAt: string
  approvedAt?: string
  totalIntegrations: number
  totalInstalls: number
}

export interface PartnerIntegration {
  id: string
  partnerId: string
  partnerName: string
  name: string
  description: string
  category: "crm" | "erp" | "payment" | "marketing" | "communication" | "analytics" | "other"
  version: string
  icon?: string
  screenshots: string[]
  documentation: string
  webhookUrl?: string
  oauthConfig?: {
    clientId: string
    clientSecret: string
    authUrl: string
    tokenUrl: string
    scopes: string[]
  }
  pricing: {
    model: "free" | "freemium" | "paid" | "subscription"
    price?: number
    currency?: string
  }
  status: "draft" | "pending_review" | "approved" | "rejected" | "suspended"
  installs: number
  rating: number
  reviews: number
  createdAt: string
  updatedAt: string
  approvedAt?: string
  rejectionReason?: string
}

export interface IntegrationInstall {
  id: string
  integrationId: string
  userId: string
  tenantId: string
  config: Record<string, any>
  status: "active" | "inactive" | "error"
  installedAt: string
  lastSyncAt?: string
}

export interface IntegrationReview {
  id: string
  integrationId: string
  userId: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}

// Partner Management
export function getPartners(): Partner[] {
  if (typeof window === "undefined") return []
  const partners = localStorage.getItem("partners")
  return partners ? JSON.parse(partners) : []
}

export function savePartners(partners: Partner[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem("partners", JSON.stringify(partners))
}

export function registerPartner(
  data: Omit<Partner, "id" | "apiKey" | "createdAt" | "status" | "totalIntegrations" | "totalInstalls">,
): Partner {
  const newPartner: Partner = {
    ...data,
    id: `partner_${Date.now()}`,
    apiKey: `pk_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    totalIntegrations: 0,
    totalInstalls: 0,
  }
  const partners = getPartners()
  partners.push(newPartner)
  savePartners(partners)
  return newPartner
}

export function approvePartner(partnerId: string): boolean {
  const partners = getPartners()
  const partner = partners.find((p) => p.id === partnerId)
  if (!partner) return false

  partner.status = "approved"
  partner.approvedAt = new Date().toISOString()
  savePartners(partners)
  return true
}

// Integration Management
export function getPartnerIntegrations(): PartnerIntegration[] {
  if (typeof window === "undefined") return []
  const integrations = localStorage.getItem("partner_integrations")
  return integrations ? JSON.parse(integrations) : []
}

export function savePartnerIntegrations(integrations: PartnerIntegration[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem("partner_integrations", JSON.stringify(integrations))
}

export function submitIntegration(
  data: Omit<PartnerIntegration, "id" | "createdAt" | "updatedAt" | "status" | "installs" | "rating" | "reviews">,
): PartnerIntegration {
  const newIntegration: PartnerIntegration = {
    ...data,
    id: `integration_${Date.now()}`,
    status: "pending_review",
    installs: 0,
    rating: 0,
    reviews: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  const integrations = getPartnerIntegrations()
  integrations.push(newIntegration)
  savePartnerIntegrations(integrations)

  // Update partner's total integrations
  const partners = getPartners()
  const partner = partners.find((p) => p.id === data.partnerId)
  if (partner) {
    partner.totalIntegrations++
    savePartners(partners)
  }

  return newIntegration
}

export function approveIntegration(integrationId: string): boolean {
  const integrations = getPartnerIntegrations()
  const integration = integrations.find((i) => i.id === integrationId)
  if (!integration) return false

  integration.status = "approved"
  integration.approvedAt = new Date().toISOString()
  savePartnerIntegrations(integrations)
  return true
}

export function rejectIntegration(integrationId: string, reason: string): boolean {
  const integrations = getPartnerIntegrations()
  const integration = integrations.find((i) => i.id === integrationId)
  if (!integration) return false

  integration.status = "rejected"
  integration.rejectionReason = reason
  savePartnerIntegrations(integrations)
  return true
}

// Installation Management
export function getIntegrationInstalls(): IntegrationInstall[] {
  if (typeof window === "undefined") return []
  const installs = localStorage.getItem("integration_installs")
  return installs ? JSON.parse(installs) : []
}

export function saveIntegrationInstalls(installs: IntegrationInstall[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem("integration_installs", JSON.stringify(installs))
}

export function installIntegration(
  integrationId: string,
  userId: string,
  tenantId: string,
  config: Record<string, any>,
): IntegrationInstall {
  const newInstall: IntegrationInstall = {
    id: `install_${Date.now()}`,
    integrationId,
    userId,
    tenantId,
    config,
    status: "active",
    installedAt: new Date().toISOString(),
  }
  const installs = getIntegrationInstalls()
  installs.push(newInstall)
  saveIntegrationInstalls(installs)

  // Update integration install count
  const integrations = getPartnerIntegrations()
  const integration = integrations.find((i) => i.id === integrationId)
  if (integration) {
    integration.installs++
    savePartnerIntegrations(integrations)

    // Update partner's total installs
    const partners = getPartners()
    const partner = partners.find((p) => p.id === integration.partnerId)
    if (partner) {
      partner.totalInstalls++
      savePartners(partners)
    }
  }

  return newInstall
}

// Review Management
export function getIntegrationReviews(): IntegrationReview[] {
  if (typeof window === "undefined") return []
  const reviews = localStorage.getItem("integration_reviews")
  return reviews ? JSON.parse(reviews) : []
}

export function saveIntegrationReviews(reviews: IntegrationReview[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem("integration_reviews", JSON.stringify(reviews))
}

export function addReview(
  integrationId: string,
  userId: string,
  userName: string,
  rating: number,
  comment: string,
): IntegrationReview {
  const newReview: IntegrationReview = {
    id: `review_${Date.now()}`,
    integrationId,
    userId,
    userName,
    rating,
    comment,
    createdAt: new Date().toISOString(),
  }
  const reviews = getIntegrationReviews()
  reviews.push(newReview)
  saveIntegrationReviews(reviews)

  // Update integration rating
  const integrations = getPartnerIntegrations()
  const integration = integrations.find((i) => i.id === integrationId)
  if (integration) {
    const integrationReviews = reviews.filter((r) => r.integrationId === integrationId)
    const avgRating = integrationReviews.reduce((sum, r) => sum + r.rating, 0) / integrationReviews.length
    integration.rating = Math.round(avgRating * 10) / 10
    integration.reviews = integrationReviews.length
    savePartnerIntegrations(integrations)
  }

  return newReview
}
