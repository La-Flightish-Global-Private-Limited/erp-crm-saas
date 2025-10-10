// Layer 3: End Customer (businesses that partners serve)
export interface PartnerCustomer {
  id: string
  partnerId: string // Which partner owns this customer

  // Company information
  companyName: string
  slug: string // URL-friendly identifier
  status: "active" | "inactive" | "trial" | "suspended"
  plan: "starter" | "business" | "enterprise"

  // Contact information
  primaryContactName: string
  primaryContactEmail: string
  primaryContactPhone?: string

  // Business details
  industry?: string
  companySize?: string
  website?: string

  // Billing
  monthlyFee: number
  billingCycle: "monthly" | "quarterly" | "annual"
  nextBillingDate: Date

  // Metadata
  createdAt: Date
  activatedAt?: Date
  suspendedAt?: Date

  // Custom branding (optional, inherits from partner if not set)
  customBranding?: {
    logoUrl?: string
    primaryColor?: string
  }
}

// Users within a customer organization
export interface CustomerUser {
  id: string
  customerId: string // Which customer this user belongs to
  partnerId: string // Which partner owns this customer

  // User information
  email: string
  name: string
  role: "customer_admin" | "customer_manager" | "customer_user" | "customer_viewer"
  status: "active" | "inactive" | "invited"

  // Permissions (customer-level)
  permissions: string[]

  // Metadata
  createdAt: Date
  lastLoginAt?: Date
  invitedBy?: string
}

// User types in B2B2B model
export enum UserType {
  PLATFORM_ADMIN = "platform_admin", // Layer 1: Your team
  PARTNER_ADMIN = "partner_admin", // Layer 2: Partner/reseller admin
  PARTNER_USER = "partner_user", // Layer 2: Partner/reseller user
  CUSTOMER_ADMIN = "customer_admin", // Layer 3: End customer admin
  CUSTOMER_MANAGER = "customer_manager", // Layer 3: End customer manager
  CUSTOMER_USER = "customer_user", // Layer 3: End customer user
  CUSTOMER_VIEWER = "customer_viewer", // Layer 3: End customer viewer
}

// Permission matrix for B2B2B
export const b2b2bPermissions: Record<UserType, string[]> = {
  // Layer 1: Platform Admins (your team)
  [UserType.PLATFORM_ADMIN]: [
    "manage_all_partners",
    "manage_all_customers",
    "view_all_data",
    "manage_platform_settings",
    "view_platform_analytics",
    "manage_billing",
  ],

  // Layer 2: Partner Admins
  [UserType.PARTNER_ADMIN]: [
    "manage_own_customers",
    "view_own_customers",
    "manage_partner_branding",
    "view_partner_analytics",
    "manage_customer_billing",
    "invite_partner_users",
  ],

  // Layer 2: Partner Users
  [UserType.PARTNER_USER]: ["view_own_customers", "view_partner_analytics"],

  // Layer 3: Customer Admins
  [UserType.CUSTOMER_ADMIN]: [
    "manage_customer_users",
    "manage_customer_settings",
    "view_customer_data",
    "manage_customer_modules",
    "export_customer_data",
  ],

  // Layer 3: Customer Managers
  [UserType.CUSTOMER_MANAGER]: ["view_customer_data", "manage_customer_modules", "export_customer_data"],

  // Layer 3: Customer Users
  [UserType.CUSTOMER_USER]: ["view_customer_data", "use_customer_modules"],

  // Layer 3: Customer Viewers
  [UserType.CUSTOMER_VIEWER]: ["view_customer_data"],
}

class B2B2BService {
  private static instance: B2B2BService
  private customers: Map<string, PartnerCustomer> = new Map()
  private customerUsers: Map<string, CustomerUser[]> = new Map()

  private constructor() {
    this.loadFromStorage()
  }

  static getInstance(): B2B2BService {
    if (!B2B2BService.instance) {
      B2B2BService.instance = new B2B2BService()
    }
    return B2B2BService.instance
  }

  private loadFromStorage(): void {
    if (typeof window === "undefined") return

    try {
      const customersData = localStorage.getItem("b2b2b_customers")
      const usersData = localStorage.getItem("b2b2b_customer_users")

      if (customersData) {
        const customers = JSON.parse(customersData)
        customers.forEach((c: PartnerCustomer) => {
          this.customers.set(c.id, {
            ...c,
            createdAt: new Date(c.createdAt),
            nextBillingDate: new Date(c.nextBillingDate),
            activatedAt: c.activatedAt ? new Date(c.activatedAt) : undefined,
            suspendedAt: c.suspendedAt ? new Date(c.suspendedAt) : undefined,
          })
        })
      }

      if (usersData) {
        const users = JSON.parse(usersData)
        Object.entries(users).forEach(([customerId, userList]) => {
          this.customerUsers.set(
            customerId,
            (userList as any[]).map((u) => ({
              ...u,
              createdAt: new Date(u.createdAt),
              lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt) : undefined,
            })),
          )
        })
      }
    } catch (error) {
      console.error("Error loading B2B2B data:", error)
    }
  }

  private saveToStorage(): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem("b2b2b_customers", JSON.stringify(Array.from(this.customers.values())))

      const usersObj: Record<string, CustomerUser[]> = {}
      this.customerUsers.forEach((value, key) => {
        usersObj[key] = value
      })
      localStorage.setItem("b2b2b_customer_users", JSON.stringify(usersObj))
    } catch (error) {
      console.error("Error saving B2B2B data:", error)
    }
  }

  // Customer Management (Layer 3)
  createCustomer(customer: Omit<PartnerCustomer, "id" | "createdAt">): PartnerCustomer {
    const newCustomer: PartnerCustomer = {
      ...customer,
      id: `customer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
    }

    this.customers.set(newCustomer.id, newCustomer)
    this.saveToStorage()
    return newCustomer
  }

  updateCustomer(id: string, updates: Partial<PartnerCustomer>): PartnerCustomer | null {
    const customer = this.customers.get(id)
    if (!customer) return null

    const updated = { ...customer, ...updates }
    this.customers.set(id, updated)
    this.saveToStorage()
    return updated
  }

  deleteCustomer(id: string): boolean {
    const deleted = this.customers.delete(id)
    if (deleted) {
      this.customerUsers.delete(id)
      this.saveToStorage()
    }
    return deleted
  }

  getCustomer(id: string): PartnerCustomer | null {
    return this.customers.get(id) || null
  }

  getCustomersByPartner(partnerId: string): PartnerCustomer[] {
    return Array.from(this.customers.values()).filter((c) => c.partnerId === partnerId)
  }

  getAllCustomers(): PartnerCustomer[] {
    return Array.from(this.customers.values())
  }

  // Customer User Management
  createCustomerUser(user: Omit<CustomerUser, "id" | "createdAt">): CustomerUser {
    const newUser: CustomerUser = {
      ...user,
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
    }

    const users = this.customerUsers.get(user.customerId) || []
    users.push(newUser)
    this.customerUsers.set(user.customerId, users)
    this.saveToStorage()
    return newUser
  }

  updateCustomerUser(id: string, updates: Partial<CustomerUser>): CustomerUser | null {
    for (const [customerId, userList] of this.customerUsers.entries()) {
      const index = userList.findIndex((u) => u.id === id)
      if (index !== -1) {
        const updated = { ...userList[index], ...updates }
        userList[index] = updated
        this.customerUsers.set(customerId, userList)
        this.saveToStorage()
        return updated
      }
    }
    return null
  }

  deleteCustomerUser(id: string): boolean {
    for (const [customerId, userList] of this.customerUsers.entries()) {
      const filtered = userList.filter((u) => u.id !== id)
      if (filtered.length !== userList.length) {
        this.customerUsers.set(customerId, filtered)
        this.saveToStorage()
        return true
      }
    }
    return false
  }

  getCustomerUser(id: string): CustomerUser | null {
    for (const userList of this.customerUsers.values()) {
      const user = userList.find((u) => u.id === id)
      if (user) return user
    }
    return null
  }

  getCustomerUsers(customerId: string): CustomerUser[] {
    return this.customerUsers.get(customerId) || []
  }

  getCustomerUserByEmail(customerId: string, email: string): CustomerUser | null {
    const users = this.customerUsers.get(customerId) || []
    return users.find((u) => u.email === email) || null
  }

  // Permission Checking
  hasPermission(userType: UserType, permission: string): boolean {
    return b2b2bPermissions[userType]?.includes(permission) || false
  }

  canAccessPartner(userType: UserType, userId: string, partnerId: string): boolean {
    // Platform admins can access all partners
    if (userType === UserType.PLATFORM_ADMIN) return true

    // Partner admins/users can only access their own partner
    if (userType === UserType.PARTNER_ADMIN || userType === UserType.PARTNER_USER) {
      // TODO: Check if userId belongs to this partner
      return true
    }

    return false
  }

  canAccessCustomer(userType: UserType, userId: string, customerId: string): boolean {
    // Platform admins can access all customers
    if (userType === UserType.PLATFORM_ADMIN) return true

    const customer = this.getCustomer(customerId)
    if (!customer) return false

    // Partner admins/users can access their own customers
    if (userType === UserType.PARTNER_ADMIN || userType === UserType.PARTNER_USER) {
      // TODO: Check if userId belongs to this partner
      return true
    }

    // Customer users can only access their own customer
    if (
      userType === UserType.CUSTOMER_ADMIN ||
      userType === UserType.CUSTOMER_MANAGER ||
      userType === UserType.CUSTOMER_USER ||
      userType === UserType.CUSTOMER_VIEWER
    ) {
      const user = this.getCustomerUser(userId)
      return user?.customerId === customerId
    }

    return false
  }

  // Analytics
  getPartnerRevenue(partnerId: string): number {
    const customers = this.getCustomersByPartner(partnerId)
    return customers.reduce((total, customer) => {
      if (customer.status === "active") {
        return total + customer.monthlyFee
      }
      return total
    }, 0)
  }

  getPartnerCustomerCount(partnerId: string): number {
    return this.getCustomersByPartner(partnerId).filter((c) => c.status === "active").length
  }

  getCustomerUserCount(customerId: string): number {
    return this.getCustomerUsers(customerId).filter((u) => u.status === "active").length
  }

  // Platform-wide analytics
  getTotalRevenue(): number {
    return Array.from(this.customers.values()).reduce((total, customer) => {
      if (customer.status === "active") {
        return total + customer.monthlyFee
      }
      return total
    }, 0)
  }

  getTotalCustomers(): number {
    return Array.from(this.customers.values()).filter((c) => c.status === "active").length
  }

  getTotalUsers(): number {
    let total = 0
    for (const userList of this.customerUsers.values()) {
      total += userList.filter((u) => u.status === "active").length
    }
    return total
  }
}

export const b2b2bService = B2B2BService.getInstance()

// Helper functions
export function getUserType(role: string): UserType | null {
  const roleMap: Record<string, UserType> = {
    platform_admin: UserType.PLATFORM_ADMIN,
    partner_admin: UserType.PARTNER_ADMIN,
    partner_user: UserType.PARTNER_USER,
    customer_admin: UserType.CUSTOMER_ADMIN,
    customer_manager: UserType.CUSTOMER_MANAGER,
    customer_user: UserType.CUSTOMER_USER,
    customer_viewer: UserType.CUSTOMER_VIEWER,
  }
  return roleMap[role] || null
}

export function canUserPerformAction(userType: UserType, action: string): boolean {
  return b2b2bService.hasPermission(userType, action)
}
