"use client"

/**
 * VENDOR PORTAL - PROFILE PAGE
 *
 * Purpose: Allows vendors to view and update their profile information
 *
 * Features:
 * - View company information
 * - Update contact details
 * - Manage banking information
 * - Upload compliance documents
 * - Update certifications
 *
 * Backend Integration:
 * - GET /api/vendor-portal/profile - Fetch vendor profile
 * - PUT /api/vendor-portal/profile - Update profile
 * - POST /api/vendor-portal/profile/documents - Upload documents
 */

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { showToast } from "@/lib/toast"
import { getVendorProfile, type VendorProfile } from "@/lib/vendor-portal"
import { Building2, CreditCard, FileText, Save } from "lucide-react"

export default function VendorProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<VendorProfile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    taxId: "",
    bankName: "",
    accountNumber: "",
    routingNumber: "",
  })

  useEffect(() => {
    const vendorId = localStorage.getItem("vendorId")
    if (!vendorId) {
      router.push("/vendor-portal/login")
      return
    }

    // Fetch vendor profile
    const vendorProfile = getVendorProfile(vendorId)
    if (vendorProfile) {
      setProfile(vendorProfile)
      setFormData({
        companyName: vendorProfile.companyName,
        contactPerson: vendorProfile.contactPerson,
        email: vendorProfile.email,
        phone: vendorProfile.phone,
        address: vendorProfile.address,
        city: vendorProfile.city,
        state: vendorProfile.state,
        zipCode: vendorProfile.zipCode,
        country: vendorProfile.country,
        taxId: vendorProfile.taxId,
        bankName: vendorProfile.bankName || "",
        accountNumber: vendorProfile.accountNumber || "",
        routingNumber: vendorProfile.routingNumber || "",
      })
    }
  }, [router])

  const handleSave = async () => {
    try {
      const response = await fetch("/api/vendor-portal/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to update profile")
      }

      showToast("Profile updated successfully", "success")
      setIsEditing(false)

      // Update local profile state
      if (profile) {
        setProfile({
          ...profile,
          ...formData,
        })
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      showToast(error instanceof Error ? error.message : "Failed to update profile", "error")
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-foreground/70">Loading profile...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vendor Profile</h1>
            <p className="text-foreground/70 mt-1">Manage your company information</p>
          </div>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button onClick={handleSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                <Button variant="outline" onClick={() => router.push("/vendor-portal/dashboard")}>
                  Back to Dashboard
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Company Information */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Company Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Company Name</label>
              <Input
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Contact Person</label>
              <Input
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Email</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-2">Address</label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">City</label>
              <Input
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">State</label>
              <Input
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">ZIP Code</label>
              <Input
                value={formData.zipCode}
                onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Country</label>
              <Input
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Tax ID</label>
              <Input
                value={formData.taxId}
                onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                disabled={!isEditing}
              />
            </div>
          </div>
        </Card>

        {/* Banking Information */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CreditCard className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Banking Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Bank Name</label>
              <Input
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Account Number</label>
              <Input
                value={formData.accountNumber}
                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                disabled={!isEditing}
                type="password"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Routing Number</label>
              <Input
                value={formData.routingNumber}
                onChange={(e) => setFormData({ ...formData, routingNumber: e.target.value })}
                disabled={!isEditing}
              />
            </div>
          </div>
        </Card>

        {/* Documents */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Compliance Documents</h2>
          </div>

          <div className="space-y-3">
            {profile.documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-foreground/70" />
                  <div>
                    <p className="font-medium text-foreground">{doc.name}</p>
                    <p className="text-sm text-foreground/70">
                      Expires: {new Date(doc.expiryDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  View
                </Button>
              </div>
            ))}
          </div>

          {isEditing && (
            <Button variant="outline" className="w-full mt-4 bg-transparent">
              Upload New Document
            </Button>
          )}
        </Card>
      </div>
    </div>
  )
}
