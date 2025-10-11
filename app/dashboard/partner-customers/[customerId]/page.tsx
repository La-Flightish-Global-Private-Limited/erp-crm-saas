"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ArrowLeft, Building2, Users, Settings, DollarSign, Plus, Trash2 } from "lucide-react"
import { b2b2bService, type PartnerCustomer, type CustomerUser } from "@/lib/b2b2b-service"
import { showToast } from "@/lib/toast"
import Link from "next/link"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function CustomerDetailPage() {
  const params = useParams()
  const router = useRouter()
  const customerId = params.customerId as string

  const [customer, setCustomer] = useState<PartnerCustomer | null>(() => {
    return b2b2bService.getCustomer(customerId)
  })

  const [users, setUsers] = useState<CustomerUser[]>(() => {
    return b2b2bService.getCustomerUsers(customerId)
  })

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false)
  const [userFormData, setUserFormData] = useState({
    name: "",
    email: "",
    role: "customer_user" as "customer_admin" | "customer_manager" | "customer_user" | "customer_viewer",
  })

  if (!customer) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Customer not found</h2>
          <p className="text-muted-foreground mb-4">The customer you're looking for doesn't exist.</p>
          <Link href="/dashboard/partner-customers">
            <Button>Back to Customers</Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleUpdateCustomer = (updates: Partial<PartnerCustomer>) => {
    const updated = b2b2bService.updateCustomer(customerId, updates)
    if (updated) {
      setCustomer(updated)
      showToast("Customer updated successfully", "success")
    }
  }

  const handleAddUser = () => {
    if (!userFormData.name || !userFormData.email) {
      showToast("Please fill in required fields", "error")
      return
    }

    const newUser = b2b2bService.createCustomerUser({
      customerId,
      partnerId: customer.partnerId,
      name: userFormData.name,
      email: userFormData.email,
      role: userFormData.role,
      status: "invited",
      permissions: [],
    })

    setUsers([...users, newUser])
    setIsAddUserModalOpen(false)
    setUserFormData({ name: "", email: "", role: "customer_user" })
    showToast("User invited successfully", "success")
  }

  const handleDeleteUser = (userId: string) => {
    if (confirm("Are you sure you want to remove this user?")) {
      b2b2bService.deleteCustomerUser(userId)
      setUsers(users.filter((u) => u.id !== userId))
      showToast("User removed successfully", "success")
    }
  }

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

  const getRoleDisplayName = (role: string) => {
    const roleNames: Record<string, string> = {
      customer_admin: "Admin",
      customer_manager: "Manager",
      customer_user: "User",
      customer_viewer: "Viewer",
    }
    return roleNames[role] || role
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/partner-customers">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-foreground">{customer.companyName}</h1>
            <Badge variant="outline" className={getStatusColor(customer.status)}>
              {customer.status}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">{customer.primaryContactEmail}</p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">
            <Building2 className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-2" />
            Users ({users.length})
          </TabsTrigger>
          <TabsTrigger value="billing">
            <DollarSign className="h-4 w-4 mr-2" />
            Billing
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Company Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Company Name</Label>
                <Input
                  value={customer.companyName}
                  onChange={(e) => handleUpdateCustomer({ companyName: e.target.value })}
                />
              </div>
              <div>
                <Label>Slug</Label>
                <Input value={customer.slug} onChange={(e) => handleUpdateCustomer({ slug: e.target.value })} />
              </div>
              <div>
                <Label>Industry</Label>
                <Input
                  value={customer.industry || ""}
                  onChange={(e) => handleUpdateCustomer({ industry: e.target.value })}
                  placeholder="Technology"
                />
              </div>
              <div>
                <Label>Company Size</Label>
                <Input
                  value={customer.companySize || ""}
                  onChange={(e) => handleUpdateCustomer({ companySize: e.target.value })}
                  placeholder="10-50 employees"
                />
              </div>
              <div className="col-span-2">
                <Label>Website</Label>
                <Input
                  value={customer.website || ""}
                  onChange={(e) => handleUpdateCustomer({ website: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Primary Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Contact Name</Label>
                <Input
                  value={customer.primaryContactName}
                  onChange={(e) => handleUpdateCustomer({ primaryContactName: e.target.value })}
                />
              </div>
              <div>
                <Label>Contact Email</Label>
                <Input
                  type="email"
                  value={customer.primaryContactEmail}
                  onChange={(e) => handleUpdateCustomer({ primaryContactEmail: e.target.value })}
                />
              </div>
              <div>
                <Label>Contact Phone</Label>
                <Input
                  value={customer.primaryContactPhone || ""}
                  onChange={(e) => handleUpdateCustomer({ primaryContactPhone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Customer Users</h3>
              <p className="text-sm text-muted-foreground">Manage users who can access this customer account</p>
            </div>
            <Dialog open={isAddUserModalOpen} onOpenChange={setIsAddUserModalOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite User</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label>Name *</Label>
                    <Input
                      value={userFormData.name}
                      onChange={(e) => setUserFormData({ ...userFormData, name: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      value={userFormData.email}
                      onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <Label>Role</Label>
                    <Select
                      value={userFormData.role}
                      onValueChange={(value: any) => setUserFormData({ ...userFormData, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="customer_admin">Admin</SelectItem>
                        <SelectItem value="customer_manager">Manager</SelectItem>
                        <SelectItem value="customer_user">User</SelectItem>
                        <SelectItem value="customer_viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setIsAddUserModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddUser}>Invite User</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {users.map((user) => (
              <Card key={user.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-semibold text-foreground">{user.name}</h4>
                      <Badge variant="outline">{getRoleDisplayName(user.role)}</Badge>
                      <Badge
                        variant="outline"
                        className={user.status === "active" ? "bg-green-500/10 text-green-500" : ""}
                      >
                        {user.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
                    {user.lastLoginAt && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Last login: {new Date(user.lastLoginAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteUser(user.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
            {users.length === 0 && (
              <Card className="p-12 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No users yet</h3>
                <p className="text-muted-foreground mb-4">Invite users to access this customer account</p>
                <Button onClick={() => setIsAddUserModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Invite User
                </Button>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Subscription Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Plan</Label>
                <Select value={customer.plan} onValueChange={(value: any) => handleUpdateCustomer({ plan: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={customer.status} onValueChange={(value: any) => handleUpdateCustomer({ status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="trial">Trial</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Monthly Fee ($)</Label>
                <Input
                  type="number"
                  value={customer.monthlyFee}
                  onChange={(e) => handleUpdateCustomer({ monthlyFee: Number.parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label>Billing Cycle</Label>
                <Select
                  value={customer.billingCycle}
                  onValueChange={(value: any) => handleUpdateCustomer({ billingCycle: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="annual">Annual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Next Billing Date</Label>
                <Input
                  type="date"
                  value={new Date(customer.nextBillingDate).toISOString().split("T")[0]}
                  onChange={(e) => handleUpdateCustomer({ nextBillingDate: new Date(e.target.value) })}
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Custom Branding (Optional)</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Override partner branding with customer-specific branding
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Logo URL</Label>
                <Input
                  value={customer.customBranding?.logoUrl || ""}
                  onChange={(e) =>
                    handleUpdateCustomer({
                      customBranding: { ...customer.customBranding, logoUrl: e.target.value },
                    })
                  }
                  placeholder="https://example.com/logo.png"
                />
              </div>
              <div>
                <Label>Primary Color</Label>
                <Input
                  type="color"
                  value={customer.customBranding?.primaryColor || "#3b82f6"}
                  onChange={(e) =>
                    handleUpdateCustomer({
                      customBranding: { ...customer.customBranding, primaryColor: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2-red-500/20">
            <h3 className="text-lg font-semibold text-red-500 mb-2">Danger Zone</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Permanently delete this customer and all associated data
            </p>
            <Button
              variant="outline"
              className="border-2-red-500 text-red-500 hover:bg-red-500/10 bg-transparent"
              onClick={() => {
                if (confirm("Are you sure you want to delete this customer? This action cannot be undone.")) {
                  b2b2bService.deleteCustomer(customerId)
                  router.push("/dashboard/partner-customers")
                  showToast("Customer deleted successfully", "success")
                }
              }}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Customer
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
