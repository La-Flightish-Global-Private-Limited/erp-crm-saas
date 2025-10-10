/**
 * Whitelabel Service
 *
 * Manages partner branding, domains, content, and feature access.
 * Provides hierarchical configuration lookup (Partner → Global defaults).
 *
 * Developer Notes:
 * - Partners can rebrand the entire platform with their own logos, colors, and content
 * - Supports custom domain mapping for partner-specific URLs
 * - Feature flags control which modules each partner can access
 * - All branding is applied dynamically based on the current partner context
 */

export interface Partner {
  id: string
  name: string
  slug: string // URL-friendly identifier
  status: "active" | "inactive" | "trial" | "suspended"
  tier: "basic" | "professional" | "enterprise"
  createdAt: Date
  expiresAt?: Date

  // Contact information
  contactName: string
  contactEmail: string
  contactPhone?: string

  // Business details
  revenueShare?: number // Percentage for reseller model
  monthlyFee?: number
  setupFee?: number
}

export interface PartnerBranding {
  partnerId: string

  // Visual branding
  primaryColor: string
  secondaryColor: string
  accentColor: string
  logoUrl?: string
  faviconUrl?: string
  loginBackgroundUrl?: string

  // Typography
  fontFamily?: string
  fontUrl?: string

  // Custom CSS
  customCss?: string
}

export interface PartnerDomain {
  id: string
  partnerId: string
  domain: string
  isPrimary: boolean
  sslEnabled: boolean
  sslExpiresAt?: Date
  verificationStatus: "pending" | "verified" | "failed"
  verificationToken?: string
  createdAt: Date
}

export interface PartnerContent {
  partnerId: string

  // Company information
  companyName: string
  productName: string
  tagline?: string

  // Legal documents
  termsOfServiceUrl?: string
  privacyPolicyUrl?: string

  // Contact information
  supportEmail: string
  supportPhone?: string
  address?: string

  // Social media
  websiteUrl?: string
  linkedinUrl?: string
  twitterUrl?: string
  facebookUrl?: string
}

export interface PartnerFeatures {
  partnerId: string

  // Module access
  enableCRM: boolean
  enableSales: boolean
  enableInventory: boolean
  enableFinance: boolean
  enableVendors: boolean
  enableReports: boolean
  enableWorkflows: boolean
  enableIntegrations: boolean

  // Limits
  maxUsers: number
  maxStorage: number // in GB
  apiRateLimit: number // requests per hour

  // Advanced features
  enableWhitelabel: boolean
  enableCustomDomain: boolean
  enableAdvancedAnalytics: boolean
  enableAPIAccess: boolean
}

export interface PartnerAnalytics {
  partnerId: string
  date: Date

  // Usage metrics
  activeUsers: number
  totalUsers: number
  storageUsed: number // in GB
  apiCalls: number

  // Revenue metrics
  monthlyRevenue: number
  setupRevenue: number

  // System health
  uptime: number // percentage
  avgResponseTime: number // in ms
  errorRate: number // percentage
}

class WhitelabelService {
  private static instance: WhitelabelService
  private partners: Map<string, Partner> = new Map()
  private branding: Map<string, PartnerBranding> = new Map()
  private domains: Map<string, PartnerDomain[]> = new Map()
  private content: Map<string, PartnerContent> = new Map()
  private features: Map<string, PartnerFeatures> = new Map()
  private analytics: Map<string, PartnerAnalytics[]> = new Map()

  private constructor() {
    this.loadFromStorage()
    this.initializeDefaultPartner()
  }

  static getInstance(): WhitelabelService {
    if (!WhitelabelService.instance) {
      WhitelabelService.instance = new WhitelabelService()
    }
    return WhitelabelService.instance
  }

  private loadFromStorage(): void {
    if (typeof window === "undefined") return

    try {
      const partnersData = localStorage.getItem("whitelabel_partners")
      const brandingData = localStorage.getItem("whitelabel_branding")
      const domainsData = localStorage.getItem("whitelabel_domains")
      const contentData = localStorage.getItem("whitelabel_content")
      const featuresData = localStorage.getItem("whitelabel_features")
      const analyticsData = localStorage.getItem("whitelabel_analytics")

      if (partnersData) {
        const partners = JSON.parse(partnersData)
        partners.forEach((p: Partner) => {
          this.partners.set(p.id, { ...p, createdAt: new Date(p.createdAt) })
        })
      }

      if (brandingData) {
        const branding = JSON.parse(brandingData)
        branding.forEach((b: PartnerBranding) => {
          this.branding.set(b.partnerId, b)
        })
      }

      if (domainsData) {
        const domains = JSON.parse(domainsData)
        Object.entries(domains).forEach(([partnerId, domainList]) => {
          this.domains.set(
            partnerId,
            (domainList as any[]).map((d) => ({
              ...d,
              createdAt: new Date(d.createdAt),
            })),
          )
        })
      }

      if (contentData) {
        const content = JSON.parse(contentData)
        content.forEach((c: PartnerContent) => {
          this.content.set(c.partnerId, c)
        })
      }

      if (featuresData) {
        const features = JSON.parse(featuresData)
        features.forEach((f: PartnerFeatures) => {
          this.features.set(f.partnerId, f)
        })
      }

      if (analyticsData) {
        const analytics = JSON.parse(analyticsData)
        Object.entries(analytics).forEach(([partnerId, analyticsList]) => {
          this.analytics.set(
            partnerId,
            (analyticsList as any[]).map((a) => ({
              ...a,
              date: new Date(a.date),
            })),
          )
        })
      }
    } catch (error) {
      console.error("Error loading whitelabel data:", error)
    }
  }

  private saveToStorage(): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem("whitelabel_partners", JSON.stringify(Array.from(this.partners.values())))
      localStorage.setItem("whitelabel_branding", JSON.stringify(Array.from(this.branding.values())))

      const domainsObj: Record<string, PartnerDomain[]> = {}
      this.domains.forEach((value, key) => {
        domainsObj[key] = value
      })
      localStorage.setItem("whitelabel_domains", JSON.stringify(domainsObj))

      localStorage.setItem("whitelabel_content", JSON.stringify(Array.from(this.content.values())))
      localStorage.setItem("whitelabel_features", JSON.stringify(Array.from(this.features.values())))

      const analyticsObj: Record<string, PartnerAnalytics[]> = {}
      this.analytics.forEach((value, key) => {
        analyticsObj[key] = value
      })
      localStorage.setItem("whitelabel_analytics", JSON.stringify(analyticsObj))
    } catch (error) {
      console.error("Error saving whitelabel data:", error)
    }
  }

  private initializeDefaultPartner(): void {
    if (this.partners.size === 0) {
      const defaultPartner: Partner = {
        id: "default",
        name: "Default Platform",
        slug: "default",
        status: "active",
        tier: "enterprise",
        createdAt: new Date(),
        contactName: "Admin",
        contactEmail: "admin@example.com",
      }

      const defaultBranding: PartnerBranding = {
        partnerId: "default",
        primaryColor: "#3b82f6",
        secondaryColor: "#8b5cf6",
        accentColor: "#10b981",
      }

      const defaultContent: PartnerContent = {
        partnerId: "default",
        companyName: "ERP/CRM Platform",
        productName: "Business Suite",
        supportEmail: "support@example.com",
      }

      const defaultFeatures: PartnerFeatures = {
        partnerId: "default",
        enableCRM: true,
        enableSales: true,
        enableInventory: true,
        enableFinance: true,
        enableVendors: true,
        enableReports: true,
        enableWorkflows: true,
        enableIntegrations: true,
        maxUsers: 1000,
        maxStorage: 1000,
        apiRateLimit: 10000,
        enableWhitelabel: true,
        enableCustomDomain: true,
        enableAdvancedAnalytics: true,
        enableAPIAccess: true,
      }

      this.partners.set("default", defaultPartner)
      this.branding.set("default", defaultBranding)
      this.content.set("default", defaultContent)
      this.features.set("default", defaultFeatures)
      this.saveToStorage()
    }
  }

  // Partner Management
  createPartner(partner: Omit<Partner, "id" | "createdAt">): Partner {
    const newPartner: Partner = {
      ...partner,
      id: `partner_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
    }

    this.partners.set(newPartner.id, newPartner)

    // Initialize default branding
    this.branding.set(newPartner.id, {
      partnerId: newPartner.id,
      primaryColor: "#3b82f6",
      secondaryColor: "#8b5cf6",
      accentColor: "#10b981",
    })

    // Initialize default content
    this.content.set(newPartner.id, {
      partnerId: newPartner.id,
      companyName: partner.name,
      productName: "Business Suite",
      supportEmail: partner.contactEmail,
    })

    // Initialize default features based on tier
    const features: PartnerFeatures = {
      partnerId: newPartner.id,
      enableCRM: true,
      enableSales: true,
      enableInventory: partner.tier !== "basic",
      enableFinance: partner.tier !== "basic",
      enableVendors: partner.tier === "enterprise",
      enableReports: true,
      enableWorkflows: partner.tier !== "basic",
      enableIntegrations: partner.tier === "enterprise",
      maxUsers: partner.tier === "basic" ? 10 : partner.tier === "professional" ? 50 : 1000,
      maxStorage: partner.tier === "basic" ? 10 : partner.tier === "professional" ? 100 : 1000,
      apiRateLimit: partner.tier === "basic" ? 1000 : partner.tier === "professional" ? 5000 : 10000,
      enableWhitelabel: partner.tier === "enterprise",
      enableCustomDomain: partner.tier !== "basic",
      enableAdvancedAnalytics: partner.tier === "enterprise",
      enableAPIAccess: partner.tier !== "basic",
    }
    this.features.set(newPartner.id, features)

    this.saveToStorage()
    return newPartner
  }

  updatePartner(id: string, updates: Partial<Partner>): Partner | null {
    const partner = this.partners.get(id)
    if (!partner) return null

    const updated = { ...partner, ...updates }
    this.partners.set(id, updated)
    this.saveToStorage()
    return updated
  }

  deletePartner(id: string): boolean {
    if (id === "default") return false // Cannot delete default partner

    const deleted = this.partners.delete(id)
    if (deleted) {
      this.branding.delete(id)
      this.domains.delete(id)
      this.content.delete(id)
      this.features.delete(id)
      this.analytics.delete(id)
      this.saveToStorage()
    }
    return deleted
  }

  getPartner(id: string): Partner | null {
    return this.partners.get(id) || null
  }

  getPartnerBySlug(slug: string): Partner | null {
    return Array.from(this.partners.values()).find((p) => p.slug === slug) || null
  }

  getPartnerByDomain(domain: string): Partner | null {
    for (const [partnerId, domainList] of this.domains.entries()) {
      const found = domainList.find((d) => d.domain === domain && d.verificationStatus === "verified")
      if (found) {
        return this.partners.get(partnerId) || null
      }
    }
    return null
  }

  getAllPartners(): Partner[] {
    return Array.from(this.partners.values())
  }

  // Branding Management
  updateBranding(partnerId: string, branding: Partial<PartnerBranding>): PartnerBranding | null {
    const existing = this.branding.get(partnerId)
    if (!existing) return null

    const updated = { ...existing, ...branding, partnerId }
    this.branding.set(partnerId, updated)
    this.saveToStorage()
    return updated
  }

  getBranding(partnerId: string): PartnerBranding | null {
    return this.branding.get(partnerId) || this.branding.get("default") || null
  }

  // Domain Management
  addDomain(domain: Omit<PartnerDomain, "id" | "createdAt">): PartnerDomain {
    const newDomain: PartnerDomain = {
      ...domain,
      id: `domain_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      verificationToken: Math.random().toString(36).substr(2, 32),
    }

    const domains = this.domains.get(domain.partnerId) || []

    // If this is primary, unset other primary domains
    if (newDomain.isPrimary) {
      domains.forEach((d) => (d.isPrimary = false))
    }

    domains.push(newDomain)
    this.domains.set(domain.partnerId, domains)
    this.saveToStorage()
    return newDomain
  }

  updateDomain(id: string, updates: Partial<PartnerDomain>): PartnerDomain | null {
    for (const [partnerId, domainList] of this.domains.entries()) {
      const index = domainList.findIndex((d) => d.id === id)
      if (index !== -1) {
        const updated = { ...domainList[index], ...updates }

        // If setting as primary, unset other primary domains
        if (updates.isPrimary) {
          domainList.forEach((d) => (d.isPrimary = false))
        }

        domainList[index] = updated
        this.domains.set(partnerId, domainList)
        this.saveToStorage()
        return updated
      }
    }
    return null
  }

  deleteDomain(id: string): boolean {
    for (const [partnerId, domainList] of this.domains.entries()) {
      const filtered = domainList.filter((d) => d.id !== id)
      if (filtered.length !== domainList.length) {
        this.domains.set(partnerId, filtered)
        this.saveToStorage()
        return true
      }
    }
    return false
  }

  getDomains(partnerId: string): PartnerDomain[] {
    return this.domains.get(partnerId) || []
  }

  // Content Management
  updateContent(partnerId: string, content: Partial<PartnerContent>): PartnerContent | null {
    const existing = this.content.get(partnerId)
    if (!existing) return null

    const updated = { ...existing, ...content, partnerId }
    this.content.set(partnerId, updated)
    this.saveToStorage()
    return updated
  }

  getContent(partnerId: string): PartnerContent | null {
    return this.content.get(partnerId) || this.content.get("default") || null
  }

  // Features Management
  updateFeatures(partnerId: string, features: Partial<PartnerFeatures>): PartnerFeatures | null {
    const existing = this.features.get(partnerId)
    if (!existing) return null

    const updated = { ...existing, ...features, partnerId }
    this.features.set(partnerId, updated)
    this.saveToStorage()
    return updated
  }

  getFeatures(partnerId: string): PartnerFeatures | null {
    return this.features.get(partnerId) || this.features.get("default") || null
  }

  hasFeature(partnerId: string, feature: keyof Omit<PartnerFeatures, "partnerId">): boolean {
    const features = this.getFeatures(partnerId)
    if (!features) return false
    return features[feature] as boolean
  }

  // Analytics Management
  recordAnalytics(analytics: Omit<PartnerAnalytics, "date">): void {
    const record: PartnerAnalytics = {
      ...analytics,
      date: new Date(),
    }

    const existing = this.analytics.get(analytics.partnerId) || []
    existing.push(record)

    // Keep only last 90 days
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)
    const filtered = existing.filter((a) => a.date >= ninetyDaysAgo)

    this.analytics.set(analytics.partnerId, filtered)
    this.saveToStorage()
  }

  getAnalytics(partnerId: string, days = 30): PartnerAnalytics[] {
    const all = this.analytics.get(partnerId) || []
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)
    return all.filter((a) => a.date >= cutoff)
  }

  // Apply branding to CSS variables
  applyBranding(partnerId: string): void {
    if (typeof window === "undefined") return

    const branding = this.getBranding(partnerId)
    if (!branding) return

    const root = document.documentElement
    root.style.setProperty("--partner-primary", branding.primaryColor)
    root.style.setProperty("--partner-secondary", branding.secondaryColor)
    root.style.setProperty("--partner-accent", branding.accentColor)

    if (branding.fontFamily && branding.fontUrl) {
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = branding.fontUrl
      document.head.appendChild(link)
      root.style.setProperty("--partner-font", branding.fontFamily)
    }

    if (branding.customCss) {
      const style = document.createElement("style")
      style.textContent = branding.customCss
      document.head.appendChild(style)
    }

    if (branding.faviconUrl) {
      const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement
      if (favicon) {
        favicon.href = branding.faviconUrl
      }
    }
  }
}

export const whitelabelService = WhitelabelService.getInstance()

// Helper functions
export function getCurrentPartner(): Partner | null {
  if (typeof window === "undefined") return null

  // Try to get partner from domain
  const domain = window.location.hostname
  const partner = whitelabelService.getPartnerByDomain(domain)
  if (partner) return partner

  // Try to get partner from subdomain
  const subdomain = domain.split(".")[0]
  const partnerBySlug = whitelabelService.getPartnerBySlug(subdomain)
  if (partnerBySlug) return partnerBySlug

  // Default to default partner
  return whitelabelService.getPartner("default")
}

export function getCurrentBranding(): PartnerBranding | null {
  const partner = getCurrentPartner()
  if (!partner) return null
  return whitelabelService.getBranding(partner.id)
}

export function getCurrentContent(): PartnerContent | null {
  const partner = getCurrentPartner()
  if (!partner) return null
  return whitelabelService.getContent(partner.id)
}

export function getCurrentFeatures(): PartnerFeatures | null {
  const partner = getCurrentPartner()
  if (!partner) return null
  return whitelabelService.getFeatures(partner.id)
}
