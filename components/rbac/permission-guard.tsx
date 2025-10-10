"use client"

import type { ReactNode } from "react"
import type { Permission } from "@/lib/rbac"
import { type User, userHasPermission, userHasAnyPermission } from "@/lib/auth"

interface PermissionGuardProps {
  user: User | null
  permission?: Permission
  permissions?: Permission[]
  requireAll?: boolean
  fallback?: ReactNode
  children: ReactNode
}

export function PermissionGuard({
  user,
  permission,
  permissions,
  requireAll = false,
  fallback = null,
  children,
}: PermissionGuardProps) {
  if (!user) return <>{fallback}</>

  // Single permission check
  if (permission && !userHasPermission(user, permission)) {
    return <>{fallback}</>
  }

  // Multiple permissions check
  if (permissions) {
    const hasAccess = requireAll
      ? permissions.every((p) => userHasPermission(user, p))
      : userHasAnyPermission(user, permissions)

    if (!hasAccess) return <>{fallback}</>
  }

  return <>{children}</>
}
