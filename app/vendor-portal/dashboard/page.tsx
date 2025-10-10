/**
 * VENDOR PORTAL DASHBOARD
 *
 * Purpose: Main dashboard for vendor self-service portal
 *
 * Features:
 * - Overview of vendor's business with the company
 * - Quick access to POs, invoices, and RFQs
 * - Recent activity feed
 * - Key metrics and statistics
 *
 * Backend Integration:
 * - GET /api/vendor-portal/dashboard - Fetch dashboard data
 * - Requires authenticated vendor session
 */

"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  getCurrentVendorSession,
  getVendorDashboard,
  vendorLogout,
  type VendorDashboardData,
} from "@/lib/vendor-portal"

export default function VendorPortalDashboard() {
  const router = useRouter()
  const [session, setSession] = useState(getCurrentVendorSession())
  const [dashboardData, setDashboardData] = useState<VendorDashboardData | null>(null)

  useEffect(() => {
    const currentSession = getCurrentVendorSession()
    if (!currentSession) {
      router.push("/vendor-portal/login")
      return
    }

    setSession(currentSession)
    setDashboardData(getVendorDashboard(currentSession.vendorId))
  }, [router])

  const handleLogout = () => {
    vendorLogout()
    router.push("/vendor-portal/login")
  }

  if (!session || !dashboardData) {
    return <div className="p-6">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Vendor Portal</h1>
              <p className="text-foreground/70">{session.vendorName}</p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Message */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground">Welcome back!</h2>
          <p className="text-foreground/70 mt-1">Here's what's happening with your account</p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="text-sm font-medium text-foreground/70">Active Purchase Orders</div>
            <div className="text-3xl font-bold text-foreground mt-2">{dashboardData.activePOs}</div>
            <Link href="/vendor-portal/purchase-orders" className="text-sm text-blue-600 hover:underline mt-2 block">
              View all →
            </Link>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="text-sm font-medium text-foreground/70">Pending Invoices</div>
            <div className="text-3xl font-bold text-foreground mt-2">{dashboardData.pendingInvoices}</div>
            <Link href="/vendor-portal/invoices" className="text-sm text-blue-600 hover:underline mt-2 block">
              View all →
            </Link>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="text-sm font-medium text-foreground/70">Open RFQs</div>
            <div className="text-3xl font-bold text-foreground mt-2">{dashboardData.openRFQs}</div>
            <Link href="/vendor-portal/rfq-rfp" className="text-sm text-blue-600 hover:underline mt-2 block">
              View all →
            </Link>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="text-sm font-medium text-foreground/70">Total Spend (YTD)</div>
            <div className="text-3xl font-bold text-foreground mt-2">${dashboardData.totalSpend.toLocaleString()}</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card border border-border rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/vendor-portal/invoices/new">
              <Button className="w-full">Submit Invoice</Button>
            </Link>
            <Link href="/vendor-portal/purchase-orders">
              <Button variant="outline" className="w-full bg-transparent">
                View Purchase Orders
              </Button>
            </Link>
            <Link href="/vendor-portal/profile">
              <Button variant="outline" className="w-full bg-transparent">
                Update Profile
              </Button>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {dashboardData.recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4 pb-4 border-b border-border last:border-0">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                <div className="flex-1">
                  <p className="text-foreground">{activity.description}</p>
                  <p className="text-sm text-foreground/70 mt-1">{new Date(activity.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
