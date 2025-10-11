"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {

  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select } from "@/components/ui/select"
import { whitelabelService, type Partner } from "@/lib/whitelabel-service"
import { showToast } from "@/lib/toast"
import { Plus, Search, Building2, Mail, Phone, Calendar, DollarSign } from "lucide-react"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

/**
 * Whitelabel Admin Panel - Partner List
 *
 * Manages all whitelabel partners with their branding, domains, and features.
 * Allows creating new partners and navigating to detailed configuration.
 */

export default function WhitelabelPage() {
  const [partners, setPartners] = useState<Partner[]>(whitelabelService.getAllPartners())
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newPartner, setNewPartner] = useState({
    name: "",
    slug: "",
    tier: "professional" as "basic" | "professional" | "enterprise",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    revenueShare: 20,
    monthlyFee: 0,
  })

  const filteredPartners = partners.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.contactEmail.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleCreatePartner = () => {
    if (!newPartner.name || !newPartner.slug || !newPartner.contactName || !newPartner.contactEmail) {
      showToast("Please fill in all required fields", "error")
      return
    }

    const partner = whitelabelService.createPartner({
      ...newPartner,
      status: "trial",
    })

    setPartners(whitelabelService.getAllPartners())
    setShowCreateModal(false)
    setNewPartner({
      name: "",
      slug: "",
      tier: "professional",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      revenueShare: 20,
      monthlyFee: 0,
    })
    showToast(`Partner "${partner.name}" created successfully`, "success")
  }

  const getStatusColor = (status: Partner["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "trial":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "inactive":
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
      case "suspended":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const getTierColor = (tier: Partner["tier"]) => {
    switch (tier) {
      case "basic":
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
      case "professional":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "enterprise":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Whitelabel Partners</h1>
          <p className="text-muted-foreground mt-1">Manage partner branding, domains, and feature access</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Partner
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search partners..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredPartners.map((partner) => (
          <Link key={partner.id} href={`/dashboard/whitelabel/${partner.id}`}>
            <Card className="p-6 hover:border-2-primary transition-colors cursor-pointer">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{partner.name}</h3>
                      <p className="text-sm text-muted-foreground">@{partner.slug}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={getStatusColor(partner.status)}>
                    {partner.status}
                  </Badge>
                  <Badge variant="outline" className={getTierColor(partner.tier)}>
                    {partner.tier}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{partner.contactEmail}</span>
                  </div>
                  {partner.contactPhone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{partner.contactPhone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Created {partner.createdAt.toLocaleDateString()}</span>
                  </div>
                  {partner.revenueShare && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="h-4 w-4" />
                      <span>{partner.revenueShare}% revenue share</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {filteredPartners.length === 0 && (
        <Card className="p-12 text-center">
          <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No partners found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery ? "Try adjusting your search" : "Get started by creating your first partner"}
          </p>
          {!searchQuery && (
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Partner
            </Button>
          )}
        </Card>
      )}

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Partner</DialogTitle>
            <DialogDescription>Add a new whitelabel partner to the platform</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Partner Name *</Label>
                <Input
                  id="name"
                  placeholder="Acme Corporation"
                  value={newPartner.name}
                  onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  placeholder="acme"
                  value={newPartner.slug}
                  onChange={(e) => setNewPartner({ ...newPartner, slug: e.target.value.toLowerCase() })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier">Tier</Label>
              <Select
                value={newPartner.tier}
                onChange={(e) => setNewPartner({ ...newPartner, tier: e.target.value as any })}
              >
                <option value="basic">Basic</option>
                <option value="professional">Professional</option>
                <option value="enterprise">Enterprise</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactName">Contact Name *</Label>
                <Input
                  id="contactName"
                  placeholder="John Doe"
                  value={newPartner.contactName}
                  onChange={(e) => setNewPartner({ ...newPartner, contactName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email *</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  placeholder="john@acme.com"
                  value={newPartner.contactEmail}
                  onChange={(e) => setNewPartner({ ...newPartner, contactEmail: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPhone">Contact Phone</Label>
              <Input
                id="contactPhone"
                placeholder="+1 (555) 123-4567"
                value={newPartner.contactPhone}
                onChange={(e) => setNewPartner({ ...newPartner, contactPhone: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="revenueShare">Revenue Share (%)</Label>
                <Input
                  id="revenueShare"
                  type="number"
                  min="0"
                  max="100"
                  value={newPartner.revenueShare}
                  onChange={(e) => setNewPartner({ ...newPartner, revenueShare: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthlyFee">Monthly Fee ($)</Label>
                <Input
                  id="monthlyFee"
                  type="number"
                  min="0"
                  value={newPartner.monthlyFee}
                  onChange={(e) => setNewPartner({ ...newPartner, monthlyFee: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreatePartner}>Create Partner</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
