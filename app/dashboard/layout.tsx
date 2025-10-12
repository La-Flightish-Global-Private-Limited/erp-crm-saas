"use client"

import type { ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import type { User } from "@/lib/auth"
import { Permission } from "@/lib/rbac"
import { PermissionGuard } from "@/components/rbac/permission-guard"
import { ThemeToggle } from "@/components/theme-toggle"
import { NotificationCenter } from "@/components/ui/notification-center"
import { GlobalSearch } from "@/components/ui/global-search"
import {
  Home,
  Users,
  UserPlus,
  TrendingUp,
  Package,
  ShoppingCart,
  Building2,
  DollarSign,
  Inbox,
  LifeBuoy,
  Workflow,
  Calendar,
  BarChart3,
  Puzzle,
  Settings,
  Menu,
  LogOut,
  Zap,
  Store,
  Handshake,
  Grid3x3,
  FileText,
  Award,
  UserPlusIcon,
  Shield,
  Key,
  Warehouse,
  Target,
  Mail,
  Flag,
  Activity,
  CreditCard,
  Bell,
  Search,
  Palette,
  Truck,
  BarChart2,
  Layers,
} from "lucide-react"

export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const currentUser = localStorage.getItem("currentUser")
      if (currentUser) {
        setUser(JSON.parse(currentUser))
      } else {
        router.push("/auth/login")
      }
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/auth/login")
  }

  const isActive = (path: string) => pathname === path

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-accent rounded-lg"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-foreground">ERP/CRM Platform</h1>
        </div>
        <div className="flex items-center gap-3">
          <GlobalSearch />
          <NotificationCenter />
          <ThemeToggle />
          <div className="h-6 w-px bg-border" />
          <div className="text-right">
            <p className="text-sm font-medium text-foreground">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-accent rounded-lg"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex">
        <aside
          className={`${
            sidebarOpen ? "w-64" : "w-0"
          } bg-card border-r border-border transition-all duration-300 overflow-hidden h-[calc(100vh-73px)] sticky top-[73px]`}
        >
          <nav className="p-4 space-y-1 overflow-y-auto h-full">
            <button
              onClick={() => router.push("/dashboard")}
              className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                isActive("/dashboard")
                  ? "bg-accent text-accent-foreground font-semibold border-2 border-primary"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground font-medium"
              }`}
            >
              <Home className="w-5 h-5 shrink-0" />
              <span>Dashboard</span>
            </button>

            <div className="pt-4">
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">CRM</div>
              <button
                onClick={() => router.push("/dashboard/contacts")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/contacts")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Users className="w-5 h-5 shrink-0" />
                Contacts
              </button>
              <button
                onClick={() => router.push("/dashboard/leads")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/leads")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <UserPlus className="w-5 h-5 shrink-0" />
                Leads
              </button>
              <button
                onClick={() => router.push("/dashboard/lead-scoring")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/lead-scoring")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Award className="w-5 h-5 shrink-0" />
                Lead Scoring
              </button>
              <button
                onClick={() => router.push("/dashboard/quotes")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/quotes")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <FileText className="w-5 h-5 shrink-0" />
                Quotes
              </button>
              <button
                onClick={() => router.push("/dashboard/sales")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/sales")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <TrendingUp className="w-5 h-5 shrink-0" />
                Sales Pipeline
              </button>
            </div>

            <div className="pt-4">
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">ERP</div>
              <button
                onClick={() => router.push("/dashboard/inventory")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/inventory")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Package className="w-5 h-5 shrink-0" />
                Inventory
              </button>
              <button
                onClick={() => router.push("/dashboard/orders")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/orders")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <ShoppingCart className="w-5 h-5 shrink-0" />
                Orders
              </button>
              <button
                onClick={() => router.push("/dashboard/purchase-orders")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/purchase-orders")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <FileText className="w-5 h-5 shrink-0" />
                Purchase Orders
              </button>
              <button
                onClick={() => router.push("/dashboard/vendors")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/vendors")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Building2 className="w-5 h-5 shrink-0" />
                Vendors
              </button>
              <button
                onClick={() => router.push("/dashboard/vendor-onboarding")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/vendor-onboarding")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <UserPlusIcon className="w-5 h-5 shrink-0" />
                Vendor Onboarding
              </button>
              <button
                onClick={() => router.push("/dashboard/vendor-performance")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/vendor-performance")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <BarChart2 className="w-5 h-5 shrink-0" />
                Vendor Performance
              </button>
              <button
                onClick={() => router.push("/dashboard/sourcing")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/sourcing")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Search className="w-5 h-5 shrink-0" />
                Sourcing
              </button>
              <button
                onClick={() => router.push("/dashboard/spend-analysis")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/spend-analysis")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <BarChart3 className="w-5 h-5 shrink-0" />
                Spend Analysis
              </button>
              <button
                onClick={() => router.push("/dashboard/finance")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/finance")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <DollarSign className="w-5 h-5 shrink-0" />
                Finance
              </button>
            </div>

            <div className="pt-4">
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Features
              </div>
              <button
                onClick={() => router.push("/dashboard/inbox")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/inbox")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Inbox className="w-5 h-5 shrink-0" />
                Inbox
              </button>
              <button
                onClick={() => router.push("/dashboard/support")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/support")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <LifeBuoy className="w-5 h-5 shrink-0" />
                Support
              </button>
              <button
                onClick={() => router.push("/dashboard/subscriptions")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/subscriptions")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Zap className="w-5 h-5 shrink-0" />
                Subscriptions
              </button>
              <button
                onClick={() => router.push("/dashboard/workflows")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/workflows")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Workflow className="w-5 h-5 shrink-0" />
                Workflows
              </button>
              <button
                onClick={() => router.push("/dashboard/bookings")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/bookings")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Calendar className="w-5 h-5 shrink-0" />
                Bookings
              </button>
              <button
                onClick={() => router.push("/dashboard/marketplace")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/marketplace")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Store className="w-5 h-5 shrink-0" />
                Marketplace
              </button>
              <button
                onClick={() => router.push("/dashboard/partners")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/partners")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Handshake className="w-5 h-5 shrink-0" />
                Partners
              </button>
              <button
                onClick={() => router.push("/dashboard/partner-customers")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/partner-customers")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Users className="w-5 h-5 shrink-0" />
                Partner Customers
              </button>
              <button
                onClick={() => router.push("/dashboard/resource-planning")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/resource-planning")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Calendar className="w-5 h-5 shrink-0" />
                Resource Planning
              </button>
              <button
                onClick={() => router.push("/dashboard/workflow-analytics")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/workflow-analytics")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Activity className="w-5 h-5 shrink-0" />
                Workflow Analytics
              </button>
            </div>

            <div className="pt-4">
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                System
              </div>
              <button
                onClick={() => router.push("/dashboard/reports")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/reports")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <BarChart3 className="w-5 h-5 shrink-0" />
                Reports
              </button>
              <button
                onClick={() => router.push("/dashboard/integrations")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/integrations")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Puzzle className="w-5 h-5 shrink-0" />
                Integrations
              </button>
              <button
                onClick={() => router.push("/dashboard/modules")}
                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isActive("/dashboard/modules")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <Grid3x3 className="w-5 h-5 shrink-0" />
                Modules
              </button>
            </div>

            <PermissionGuard user={user} permission={Permission.MANAGE_USERS}>
              <div className="pt-4 border-t border-border mt-4">
                <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Admin
                </div>
                <button
                  onClick={() => router.push("/dashboard/users")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/users")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Users className="w-5 h-5 shrink-0" />
                  Users
                </button>
                <button
                  onClick={() => router.push("/dashboard/roles")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/roles")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Shield className="w-5 h-5 shrink-0" />
                  Roles
                </button>
                <button
                  onClick={() => router.push("/dashboard/api-management")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/api-management")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Key className="w-5 h-5 shrink-0" />
                  API Keys
                </button>
                <button
                  onClick={() => router.push("/dashboard/audit-logs")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/audit-logs")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <FileText className="w-5 h-5 shrink-0" />
                  Audit Logs
                </button>
                <button
                  onClick={() => router.push("/dashboard/compliance")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/compliance")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Shield className="w-5 h-5 shrink-0" />
                  Compliance
                </button>
                <button
                  onClick={() => router.push("/dashboard/security-compliance")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/security-compliance")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Shield className="w-5 h-5 shrink-0" />
                  Security
                </button>
                <button
                  onClick={() => router.push("/dashboard/feature-flags")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/feature-flags")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Flag className="w-5 h-5 shrink-0" />
                  Feature Flags
                </button>
                <button
                  onClick={() => router.push("/dashboard/email-templates")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/email-templates")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Mail className="w-5 h-5 shrink-0" />
                  Email Templates
                </button>
                <button
                  onClick={() => router.push("/dashboard/notification-preferences")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/notification-preferences")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Bell className="w-5 h-5 shrink-0" />
                  Notifications
                </button>
                <button
                  onClick={() => router.push("/dashboard/whitelabel")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/whitelabel")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Palette className="w-5 h-5 shrink-0" />
                  White Label
                </button>
                <button
                  onClick={() => router.push("/dashboard/settings")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/settings")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Settings className="w-5 h-5 shrink-0" />
                  Settings
                </button>
                <button
                  onClick={() => router.push("/dashboard/advanced-settings")}
                  className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isActive("/dashboard/advanced-settings")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Settings className="w-5 h-5 shrink-0" />
                  Advanced Settings
                </button>
              </div>
            </PermissionGuard>
          </nav>
        </aside>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
