// Role definitions
export enum Role {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
  MANAGER = "manager",
  USER = "user",
  VIEWER = "viewer",
}

// Permission definitions
export enum Permission {
  // User Management
  MANAGE_USERS = "manage_users",
  VIEW_USERS = "view_users",

  // Role Management
  MANAGE_ROLES = "manage_roles",
  ASSIGN_ROLES = "assign_roles",

  // CRM Permissions
  MANAGE_CONTACTS = "manage_contacts",
  VIEW_CONTACTS = "view_contacts",
  MANAGE_LEADS = "manage_leads",
  VIEW_LEADS = "view_leads",
  MANAGE_SALES = "manage_sales",
  VIEW_SALES = "view_sales",

  // ERP Permissions
  MANAGE_INVENTORY = "manage_inventory",
  VIEW_INVENTORY = "view_inventory",
  MANAGE_ORDERS = "manage_orders",
  VIEW_ORDERS = "view_orders",
  MANAGE_FINANCE = "manage_finance",
  VIEW_FINANCE = "view_finance",

  // Reporting
  VIEW_REPORTS = "view_reports",
  EXPORT_REPORTS = "export_reports",

  // Configuration
  MANAGE_SETTINGS = "manage_settings",
  VIEW_SETTINGS = "view_settings",

  MANAGE_INTEGRATIONS = "manage_integrations",
  VIEW_INTEGRATIONS = "view_integrations",

  // Export Permissions (granular control)
  EXPORT_CONTACTS = "export_contacts",
  EXPORT_LEADS = "export_leads",
  EXPORT_SALES = "export_sales",
  EXPORT_INVENTORY = "export_inventory",
  EXPORT_ORDERS = "export_orders",
  EXPORT_FINANCE = "export_finance",
  EXPORT_VENDORS = "export_vendors",
  EXPORT_USERS = "export_users",

  // Security & Compliance
  MANAGE_SECURITY = "manage_security",
  VIEW_AUDIT_LOGS = "view_audit_logs",
  MANAGE_COMPLIANCE = "manage_compliance",
}

// Role-Permission mapping
export const rolePermissions: Record<Role, Permission[]> = {
  [Role.SUPER_ADMIN]: Object.values(Permission), // All permissions

  [Role.ADMIN]: [
    Permission.MANAGE_USERS,
    Permission.VIEW_USERS,
    Permission.ASSIGN_ROLES,
    Permission.MANAGE_CONTACTS,
    Permission.VIEW_CONTACTS,
    Permission.MANAGE_LEADS,
    Permission.VIEW_LEADS,
    Permission.MANAGE_SALES,
    Permission.VIEW_SALES,
    Permission.MANAGE_INVENTORY,
    Permission.VIEW_INVENTORY,
    Permission.MANAGE_ORDERS,
    Permission.VIEW_ORDERS,
    Permission.MANAGE_FINANCE,
    Permission.VIEW_FINANCE,
    Permission.VIEW_REPORTS,
    Permission.EXPORT_CONTACTS,
    Permission.EXPORT_LEADS,
    Permission.EXPORT_SALES,
    Permission.EXPORT_INVENTORY,
    Permission.EXPORT_ORDERS,
    Permission.EXPORT_FINANCE,
    Permission.EXPORT_VENDORS,
    Permission.EXPORT_USERS,
    Permission.EXPORT_REPORTS,
    Permission.MANAGE_SETTINGS,
    Permission.VIEW_SETTINGS,
    Permission.MANAGE_INTEGRATIONS,
    Permission.VIEW_INTEGRATIONS,
    Permission.VIEW_AUDIT_LOGS,
    Permission.MANAGE_SECURITY,
    Permission.MANAGE_COMPLIANCE,
  ],

  [Role.MANAGER]: [
    Permission.VIEW_USERS,
    Permission.MANAGE_CONTACTS,
    Permission.VIEW_CONTACTS,
    Permission.MANAGE_LEADS,
    Permission.VIEW_LEADS,
    Permission.MANAGE_SALES,
    Permission.VIEW_SALES,
    Permission.VIEW_INVENTORY,
    Permission.MANAGE_ORDERS,
    Permission.VIEW_ORDERS,
    Permission.VIEW_FINANCE,
    Permission.VIEW_REPORTS,
    Permission.EXPORT_CONTACTS,
    Permission.EXPORT_LEADS,
    Permission.EXPORT_SALES,
    Permission.EXPORT_INVENTORY,
    Permission.EXPORT_ORDERS,
    Permission.EXPORT_REPORTS,
    Permission.VIEW_SETTINGS,
    Permission.VIEW_INTEGRATIONS,
  ],

  [Role.USER]: [
    Permission.VIEW_CONTACTS,
    Permission.VIEW_LEADS,
    Permission.VIEW_SALES,
    Permission.VIEW_INVENTORY,
    Permission.VIEW_ORDERS,
    Permission.VIEW_REPORTS,
    Permission.VIEW_INTEGRATIONS,
    Permission.EXPORT_CONTACTS,
    Permission.EXPORT_LEADS,
  ],

  [Role.VIEWER]: [
    Permission.VIEW_CONTACTS,
    Permission.VIEW_LEADS,
    Permission.VIEW_SALES,
    Permission.VIEW_INVENTORY,
    Permission.VIEW_ORDERS,
    Permission.VIEW_REPORTS,
    Permission.VIEW_INTEGRATIONS,
  ],
}

// Check if a role has a specific permission
export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) || false
}

// Check if a role has any of the specified permissions
export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission))
}

// Check if a role has all of the specified permissions
export function hasAllPermissions(role: Role, permissions: Permission[]): boolean {
  return permissions.every((permission) => hasPermission(role, permission))
}

// Get all permissions for a role
export function getRolePermissions(role: Role): Permission[] {
  return rolePermissions[role] || []
}

// Role hierarchy (for comparison)
const roleHierarchy: Record<Role, number> = {
  [Role.SUPER_ADMIN]: 5,
  [Role.ADMIN]: 4,
  [Role.MANAGER]: 3,
  [Role.USER]: 2,
  [Role.VIEWER]: 1,
}

// Check if one role is higher than another
export function isRoleHigherThan(role1: Role, role2: Role): boolean {
  return roleHierarchy[role1] > roleHierarchy[role2]
}

// Get role display name
export function getRoleDisplayName(role: Role): string {
  const displayNames: Record<Role, string> = {
    [Role.SUPER_ADMIN]: "Super Admin",
    [Role.ADMIN]: "Admin",
    [Role.MANAGER]: "Manager",
    [Role.USER]: "User",
    [Role.VIEWER]: "Viewer",
  }
  return displayNames[role] || role
}

import type { User } from "./auth"

// Check if a user has a specific permission
export function userHasPermission(user: User | null, permission: Permission): boolean {
  if (!user) return false
  return hasPermission(user.role, permission)
}

export function canUserPerform(user: User | null, permissionName: string): boolean {
  if (!user) return false

  // Convert string permission name to Permission enum
  const permission = Object.values(Permission).find((p) => p === permissionName) as Permission | undefined

  if (!permission) return false

  return hasPermission(user.role, permission)
}
