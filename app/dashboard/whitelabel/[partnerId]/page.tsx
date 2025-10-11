"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  whitelabelService,
  type Partner,
  type PartnerBranding,
  type PartnerDomain,
  type PartnerContent,
  type PartnerFeatures,
} from "@/lib/whitelabel-service"
import { showToast } from "@/lib/toast"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
  ArrowLeft,
  Save,
  Palette,
  Globe,
  FileText,
  Settings,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react"

/**
 * Partner Detail Page
 *
 * Comprehensive configuration interface for managing a single partner's
 * branding, domains, content, and feature access.
 */

export default function PartnerDetailPage() {
  const params = useParams()
  const router = useRouter()
  const partnerId = params.partnerId as string

  const [partner, setPartner] = useState<Partner | null>(null)
  const [branding, setBranding] = useState<PartnerBranding | null>(null)
  const [domains, setDomains] = useState<PartnerDomain[]>([])
  const [content, setContent] = useState<PartnerContent | null>(null)
  const [features, setFeatures] = useState<PartnerFeatures | null>(null)
  const [newDomain, setNewDomain] = useState("")

  useEffect(() => {
    const p = whitelabelService.getPartner(partnerId)
    if (!p) {
      router.push("/dashboard/whitelabel")
      return
    }

    setPartner(p)
    setBranding(whitelabelService.getBranding(partnerId))
    setDomains(whitelabelService.getDomains(partnerId))
    setContent(whitelabelService.getContent(partnerId))
    setFeatures(whitelabelService.getFeatures(partnerId))
  }, [partnerId, router])

  const handleSaveBranding = () => {
    if (!branding) return
    whitelabelService.updateBranding(partnerId, branding)
    showToast("Branding updated successfully", "success")
  }

  const handleSaveContent = () => {
    if (!content) return
    whitelabelService.updateContent(partnerId, content)
    showToast("Content updated successfully", "success")
  }

  const handleSaveFeatures = () => {
    if (!features) return
    whitelabelService.updateFeatures(partnerId, features)
    showToast("Features updated successfully", "success")
  }

  const handleAddDomain = () => {
    if (!newDomain) return

    const domain = whitelabelService.addDomain({
      partnerId,
      domain: newDomain,
      isPrimary: domains.length === 0,
      sslEnabled: false,
      verificationStatus: "pending",
    })

    setDomains([...domains, domain])
    setNewDomain("")
    showToast("Domain added successfully", "success")
  }

  const handleDeleteDomain = (domainId: string) => {
    whitelabelService.deleteDomain(domainId)
    setDomains(domains.filter((d) => d.id !== domainId))
    showToast("Domain deleted successfully", "success")
  }

  const handleVerifyDomain = (domainId: string) => {
    whitelabelService.updateDomain(domainId, { verificationStatus: "verified" })
    setDomains(whitelabelService.getDomains(partnerId))
    showToast("Domain verified successfully", "success")
  }

  if (!partner || !branding || !content || !features) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/whitelabel")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{partner.name}</h1>
            <p className="text-muted-foreground mt-1">@{partner.slug}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{partner.status}</Badge>
          <Badge variant="outline">{partner.tier}</Badge>
        </div>
      </div>

      <Tabs defaultValue="branding" className="space-y-6">
        <TabsList>
          <TabsTrigger value="branding">
            <Palette className="h-4 w-4 mr-2" />
            Branding
          </TabsTrigger>
          <TabsTrigger value="domains">
            <Globe className="h-4 w-4 mr-2" />
            Domains
          </TabsTrigger>
          <TabsTrigger value="content">
            <FileText className="h-4 w-4 mr-2" />
            Content
          </TabsTrigger>
          <TabsTrigger value="features">
            <Settings className="h-4 w-4 mr-2" />
            Features
          </TabsTrigger>
        </TabsList>

        <TabsContent value="branding" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Visual Branding</h3>
            <div className="grid gap-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={branding.primaryColor}
                      onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      value={branding.primaryColor}
                      onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">Secondary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={branding.secondaryColor}
                      onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      value={branding.secondaryColor}
                      onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                      placeholder="#8b5cf6"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accentColor">Accent Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="accentColor"
                      type="color"
                      value={branding.accentColor}
                      onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      value={branding.accentColor}
                      onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                      placeholder="#10b981"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="logoUrl">Logo URL</Label>
                  <Input
                    id="logoUrl"
                    placeholder="https://example.com/logo.png"
                    value={branding.logoUrl || ""}
                    onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="faviconUrl">Favicon URL</Label>
                  <Input
                    id="faviconUrl"
                    placeholder="https://example.com/favicon.ico"
                    value={branding.faviconUrl || ""}
                    onChange={(e) => setBranding({ ...branding, faviconUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="loginBackgroundUrl">Login Background URL</Label>
                <Input
                  id="loginBackgroundUrl"
                  placeholder="https://example.com/background.jpg"
                  value={branding.loginBackgroundUrl || ""}
                  onChange={(e) => setBranding({ ...branding, loginBackgroundUrl: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fontFamily">Font Family</Label>
                  <Input
                    id="fontFamily"
                    placeholder="Inter, sans-serif"
                    value={branding.fontFamily || ""}
                    onChange={(e) => setBranding({ ...branding, fontFamily: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fontUrl">Font URL</Label>
                  <Input
                    id="fontUrl"
                    placeholder="https://fonts.googleapis.com/css2?family=Inter"
                    value={branding.fontUrl || ""}
                    onChange={(e) => setBranding({ ...branding, fontUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customCss">Custom CSS</Label>
                <Textarea
                  id="customCss"
                  placeholder=".custom-class { color: red; }"
                  value={branding.customCss || ""}
                  onChange={(e) => setBranding({ ...branding, customCss: e.target.value })}
                  rows={6}
                />
              </div>

              <Button onClick={handleSaveBranding}>
                <Save className="h-4 w-4 mr-2" />
                Save Branding
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="domains" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Custom Domains</h3>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input placeholder="app.example.com" value={newDomain} onChange={(e) => setNewDomain(e.target.value)} />
                <Button onClick={handleAddDomain}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Domain
                </Button>
              </div>

              <div className="space-y-2">
                {domains.map((domain) => (
                  <div
                    key={domain.id}
                    className="flex items-center justify-between p-4 border-2 border-2-border-2 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">{domain.domain}</span>
                          {domain.isPrimary && (
                            <Badge variant="outline" className="text-xs">
                              Primary
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>SSL: {domain.sslEnabled ? "Enabled" : "Disabled"}</span>
                          <span className="flex items-center gap-1">
                            {domain.verificationStatus === "verified" && (
                              <>
                                <CheckCircle2 className="h-3 w-3 text-green-500" />
                                Verified
                              </>
                            )}
                            {domain.verificationStatus === "pending" && (
                              <>
                                <AlertCircle className="h-3 w-3 text-yellow-500" />
                                Pending
                              </>
                            )}
                            {domain.verificationStatus === "failed" && (
                              <>
                                <XCircle className="h-3 w-3 text-red-500" />
                                Failed
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {domain.verificationStatus === "pending" && (
                        <Button size="sm" variant="outline" onClick={() => handleVerifyDomain(domain.id)}>
                          Verify
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => handleDeleteDomain(domain.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {domains.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No custom domains configured</p>
                )}
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Company Information</h3>
            <div className="grid gap-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={content.companyName}
                    onChange={(e) => setContent({ ...content, companyName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productName">Product Name</Label>
                  <Input
                    id="productName"
                    value={content.productName}
                    onChange={(e) => setContent({ ...content, productName: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tagline">Tagline</Label>
                <Input
                  id="tagline"
                  placeholder="Your business, simplified"
                  value={content.tagline || ""}
                  onChange={(e) => setContent({ ...content, tagline: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supportEmail">Support Email</Label>
                  <Input
                    id="supportEmail"
                    type="email"
                    value={content.supportEmail}
                    onChange={(e) => setContent({ ...content, supportEmail: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supportPhone">Support Phone</Label>
                  <Input
                    id="supportPhone"
                    value={content.supportPhone || ""}
                    onChange={(e) => setContent({ ...content, supportPhone: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={content.address || ""}
                  onChange={(e) => setContent({ ...content, address: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="termsUrl">Terms of Service URL</Label>
                  <Input
                    id="termsUrl"
                    value={content.termsOfServiceUrl || ""}
                    onChange={(e) => setContent({ ...content, termsOfServiceUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="privacyUrl">Privacy Policy URL</Label>
                  <Input
                    id="privacyUrl"
                    value={content.privacyPolicyUrl || ""}
                    onChange={(e) => setContent({ ...content, privacyPolicyUrl: e.target.value })}
                  />
                </div>
              </div>

              <Button onClick={handleSaveContent}>
                <Save className="h-4 w-4 mr-2" />
                Save Content
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Module Access</h3>
            <div className="grid gap-4">
              {[
                { key: "enableCRM", label: "CRM" },
                { key: "enableSales", label: "Sales" },
                { key: "enableInventory", label: "Inventory" },
                { key: "enableFinance", label: "Finance" },
                { key: "enableVendors", label: "Vendors" },
                { key: "enableReports", label: "Reports" },
                { key: "enableWorkflows", label: "Workflows" },
                { key: "enableIntegrations", label: "Integrations" },
              ].map((module) => (
                <div key={module.key} className="flex items-center justify-between">
                  <Label htmlFor={module.key}>{module.label}</Label>
                  <Switch
                    id={module.key}
                    checked={features[module.key as keyof PartnerFeatures] as boolean}
                    onCheckedChange={(checked) => setFeatures({ ...features, [module.key]: checked })}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Usage Limits</h3>
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxUsers">Max Users</Label>
                <Input
                  id="maxUsers"
                  type="number"
                  value={features.maxUsers}
                  onChange={(e) => setFeatures({ ...features, maxUsers: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxStorage">Max Storage (GB)</Label>
                <Input
                  id="maxStorage"
                  type="number"
                  value={features.maxStorage}
                  onChange={(e) => setFeatures({ ...features, maxStorage: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="apiRateLimit">API Rate Limit (requests/hour)</Label>
                <Input
                  id="apiRateLimit"
                  type="number"
                  value={features.apiRateLimit}
                  onChange={(e) => setFeatures({ ...features, apiRateLimit: Number(e.target.value) })}
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Advanced Features</h3>
            <div className="grid gap-4">
              {[
                { key: "enableWhitelabel", label: "Whitelabel" },
                { key: "enableCustomDomain", label: "Custom Domain" },
                { key: "enableAdvancedAnalytics", label: "Advanced Analytics" },
                { key: "enableAPIAccess", label: "API Access" },
              ].map((feature) => (
                <div key={feature.key} className="flex items-center justify-between">
                  <Label htmlFor={feature.key}>{feature.label}</Label>
                  <Switch
                    id={feature.key}
                    checked={features[feature.key as keyof PartnerFeatures] as boolean}
                    onCheckedChange={(checked) => setFeatures({ ...features, [feature.key]: checked })}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Button onClick={handleSaveFeatures}>
            <Save className="h-4 w-4 mr-2" />
            Save Features
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  )
}
