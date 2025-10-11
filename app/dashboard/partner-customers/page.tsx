"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Building2, Plus, Search, Users, DollarSign, ExternalLink } from "lucide-react"
import { b2b2bService, type PartnerCustomer } from "@/lib/b2b2b-service"
import { showToast } from "@/lib/toast"
import Link from "next/link"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


export default function PartnerCustomersPage() {
  const [customers, setCustomers] = useState<PartnerCustomer[]>(() => {
    // TODO: Get current partner ID from auth context
    const partnerId = "default"
    return b2b2bService.getCustomersByPartner(partnerId)
  })
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Form state for creating customer
  const [formData, setFormData] = useState({
    companyName: "",
    slug: "",
    primaryContactName: "",
    primaryContactEmail: "",
    primaryContactPhone: "",
    plan: "starter" as "starter" | "business" | "enterprise",
    monthlyFee: 0,
    billingCycle: "monthly" as "monthly" | "quarterly" | "annual",
    industry: "",
    companySize: "",
    website: "",
  })

  const handleCreateCustomer = () => {
    if (!formData.companyName || !formData.primaryContactEmail) {
      showToast("Please fill in required fields", "error")
      return
    }

    const partnerId = "default" // TODO: Get from auth context
    const nextBillingDate = new Date()
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1)

    const newCustomer = b2b2bService.createCustomer({
      partnerId,
      companyName: formData.companyName,
      slug: formData.slug || formData.companyName.toLowerCase().replace(/\s+/g, "-"),
      status: "trial",
      plan: formData.plan,
      primaryContactName: formData.primaryContactName,
      primaryContactEmail: formData.primaryContactEmail,
      primaryContactPhone: formData.primaryContactPhone,
      monthlyFee: formData.monthlyFee,
      billingCycle: formData.billingCycle,
      nextBillingDate,
      industry: formData.industry,
      companySize: formData.companySize,
      website: formData.website,
    })

    setCustomers([...customers, newCustomer])
    setIsCreateModalOpen(false)
    setFormData({
      companyName: "",
      slug: "",
      primaryContactName: "",
      primaryContactEmail: "",
      primaryContactPhone: "",
      plan: "starter",
      monthlyFee: 0,
      billingCycle: "monthly",
      industry: "",
      companySize: "",
      website: "",
    })
    showToast("Customer created successfully", "success")
  }

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.primaryContactEmail.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || customer.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "trial":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "suspended":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "inactive":
        return "bg-muted text-muted-foreground border-border"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case "enterprise":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20"
      case "business":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "starter":
        return "bg-muted text-muted-foreground border-border"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  const totalRevenue = customers.filter((c) => c.status === "active").reduce((sum, c) => sum + c.monthlyFee, 0)
  const activeCustomers = customers.filter((c) => c.status === "active").length
  const trialCustomers = customers.filter((c) => c.status === "trial").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Customers</h1>
          <p className="text-muted-foreground mt-1">Manage your customer accounts and subscriptions</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Company Name *</Label>
                  <Input
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="Acme Corporation"
                  />
                </div>
                <div className="col-span-2">
                  <Label>Slug (URL identifier)</Label>
                  <Input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="acme-corp"
                  />
                </div>
                <div>
                  <Label>Primary Contact Name</Label>
                  <Input
                    value={formData.primaryContactName}
                    onChange={(e) => setFormData({ ...formData, primaryContactName: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <Label>Primary Contact Email *</Label>
                  <Input
                    type="email"
                    value={formData.primaryContactEmail}
                    onChange={(e) => setFormData({ ...formData, primaryContactEmail: e.target.value })}
                    placeholder="john@acme.com"
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    value={formData.primaryContactPhone}
                    onChange={(e) => setFormData({ ...formData, primaryContactPhone: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div>
                  <Label>Plan</Label>
                  <Select
                    value={formData.plan}
                    onChange={(e) => setFormData({ ...formData, plan: e.target.value as any })}
                  >
                    <option value="starter">Starter</option>
                    <option value="business">Business</option>
                    <option value="enterprise">Enterprise</option>
                  </Select>
                </div>
                <div>
                  <Label>Monthly Fee ($)</Label>
                  <Input
                    type="number"
                    value={formData.monthlyFee}
                    onChange={(e) => setFormData({ ...formData, monthlyFee: Number.parseFloat(e.target.value) || 0 })}
                    placeholder="99.00"
                  />
                </div>
                <div>
                  <Label>Billing Cycle</Label>
                  <Select
                    value={formData.billingCycle}
                    onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value as any })}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="annual">Annual</option>
                  </Select>
                </div>
                <div>
                  <Label>Industry</Label>
                  <Input
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    placeholder="Technology"
                  />
                </div>
                <div>
                  <Label>Company Size</Label>
                  <Input
                    value={formData.companySize}
                    onChange={(e) => setFormData({ ...formData, companySize: e.target.value })}
                    placeholder="10-50 employees"
                  />
                </div>
                <div className="col-span-2">
                  <Label>Website</Label>
                  <Input
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://acme.com"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateCustomer}>Create Customer</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Customers</p>
              <p className="text-2xl font-bold text-foreground">{activeCustomers}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-lg">
              <Users className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Trial Customers</p>
              <p className="text-2xl font-bold text-foreground">{trialCustomers}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Monthly Revenue</p>
              <p className="text-2xl font-bold text-foreground">${totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-[180px]"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="suspended">Suspended</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
      </Card>

      {/* Customer List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredCustomers.map((customer) => (
          <Card key={customer.id} className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-foreground">{customer.companyName}</h3>
                  <Badge variant="outline" className={getStatusColor(customer.status)}>
                    {customer.status}
                  </Badge>
                  <Badge variant="outline" className={getPlanColor(customer.plan)}>
                    {customer.plan}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Primary Contact</p>
                    <p className="text-sm font-medium text-foreground">{customer.primaryContactName}</p>
                    <p className="text-sm text-muted-foreground">{customer.primaryContactEmail}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Fee</p>
                    <p className="text-sm font-medium text-foreground">${customer.monthlyFee.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground capitalize">{customer.billingCycle}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Next Billing</p>
                    <p className="text-sm font-medium text-foreground">
                      {new Date(customer.nextBillingDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-muted-foreground">{customer.industry || "No industry set"}</p>
                  </div>
                </div>
              </div>
              <Link href={`/dashboard/partner-customers/${customer.id}`}>
                <Button variant="outline" size="sm">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Manage
                </Button>
              </Link>
            </div>
          </Card>
        ))}
        {filteredCustomers.length === 0 && (
          <Card className="p-12 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No customers found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "Get started by adding your first customer"}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Customer
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  )
}
