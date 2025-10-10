"use client"

import { type Role, type Permission, hasPermission, hasAnyPermission, hasAllPermissions } from "./rbac"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

export interface User {
  id: string
  name: string
  email: string
  password: string
  tenantId: string
  role: Role
  createdAt: string
}

export interface Tenant {
  id: string
  name: string
  type: string
  createdAt: string
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const user = localStorage.getItem("currentUser")
  return user ? JSON.parse(user) : null
}

export function getCurrentTenant(): Tenant | null {
  const user = getCurrentUser()
  if (!user) return null

  const tenants = JSON.parse(localStorage.getItem("tenants") || "[]")
  return tenants.find((t: Tenant) => t.id === user.tenantId) || null
}

export function logout() {
  localStorage.removeItem("currentUser")
}

export function userHasPermission(user: User, permission: Permission): boolean {
  return hasPermission(user.role, permission)
}

export function userHasAnyPermission(user: User, permissions: Permission[]): boolean {
  return hasAnyPermission(user.role, permissions)
}

export function userHasAllPermissions(user: User, permissions: Permission[]): boolean {
  return hasAllPermissions(user.role, permissions)
}

export function getTenantUsers(tenantId: string): User[] {
  if (typeof window === "undefined") return []
  const users = JSON.parse(localStorage.getItem("users") || "[]")
  return users.filter((u: User) => u.tenantId === tenantId)
}

export function updateUserRole(userId: string, newRole: Role): boolean {
  if (typeof window === "undefined") return false

  const users = JSON.parse(localStorage.getItem("users") || "[]")
  const userIndex = users.findIndex((u: User) => u.id === userId)

  if (userIndex === -1) return false

  users[userIndex].role = newRole
  localStorage.setItem("users", JSON.stringify(users))

  // Update current user if it's the same user
  const currentUser = getCurrentUser()
  if (currentUser?.id === userId) {
    currentUser.role = newRole
    localStorage.setItem("currentUser", JSON.stringify(currentUser))
  }

  return true
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()

  useEffect(() => {
    const currentUser = getCurrentUser()
    setUser(currentUser)

    if (!currentUser) {
      router.push("/auth/login")
    }
  }, [router])

  return { user }
}

export function getUsers(): User[] {
  if (typeof window === "undefined") return []
  return JSON.parse(localStorage.getItem("users") || "[]")
}
