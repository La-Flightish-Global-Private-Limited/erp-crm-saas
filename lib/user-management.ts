/**
 * Advanced User Management System
 * Profile management, MFA, password reset, and activity tracking
 */

import { auditLogin, logAuditEvent } from "./audit-trail"
import { sanitizeInput, sanitizeLog } from "./sanitize"

interface UserProfile {
  id: string
  email: string
  name: string
  avatar?: string
  phone?: string
  department?: string
  jobTitle?: string
  timezone: string
  language: string
  preferences: {
    theme: "light" | "dark" | "system"
    notifications: {
      email: boolean
      sms: boolean
      push: boolean
    }
    dashboard: {
      layout: string
      widgets: string[]
    }
  }
  security: {
    mfaEnabled: boolean
    mfaSecret?: string
    lastPasswordChange: string
    loginAttempts: number
    lockedUntil?: string
  }
  tenantId: string
  createdAt: string
  updatedAt: string
}

interface PasswordResetToken {
  token: string
  userId: string
  expiresAt: string
  used: boolean
}

interface UserActivity {
  id: string
  userId: string
  action: string
  resource: string
  ipAddress: string
  userAgent: string
  timestamp: string
  success: boolean
}

const PROFILES_KEY = "erp_user_profiles"
const RESET_TOKENS_KEY = "erp_reset_tokens"
const ACTIVITIES_KEY = "erp_user_activities"

export function getUserProfile(userId: string): UserProfile | null {
  if (typeof window === "undefined") return null
  
  const profiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]")
  return profiles.find((p: UserProfile) => p.id === userId) || null
}

export function updateUserProfile(userId: string, updates: Partial<UserProfile>): void {
  if (typeof window === "undefined") return
  
  const profiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]")
  const index = profiles.findIndex((p: UserProfile) => p.id === userId)
  
  if (index !== -1) {
    profiles[index] = {
      ...profiles[index],
      ...updates,
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles))
    
    // Log profile update
    logAuditEvent({
      userId,
      userName: profiles[index].name,
      action: "UPDATE_PROFILE",
      resource: "USER_PROFILE",
      resourceId: userId,
      changes: { profile: { old: {}, new: updates } },
      tenantId: profiles[index].tenantId
    })
  }
}

export function changePassword(
  userId: string, 
  currentPassword: string, 
  newPassword: string
): { success: boolean; error?: string } {
  // In production, verify current password against hash
  if (newPassword.length < 8) {
    return { success: false, error: "Password must be at least 8 characters" }
  }
  
  const profile = getUserProfile(userId)
  if (!profile) {
    return { success: false, error: "User not found" }
  }
  
  // Update password change timestamp
  updateUserProfile(userId, {
    security: {
      ...profile.security,
      lastPasswordChange: new Date().toISOString()
    }
  })
  
  // Log password change
  logAuditEvent({
    userId,
    userName: profile.name,
    action: "CHANGE_PASSWORD",
    resource: "USER_SECURITY",
    resourceId: userId,
    tenantId: profile.tenantId
  })
  
  return { success: true }
}

export function generatePasswordResetToken(email: string): string | null {
  if (typeof window === "undefined") return null
  
  const profiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]")
  const user = profiles.find((p: UserProfile) => p.email === email)
  
  if (!user) return null
  
  const token = Math.random().toString(36).substring(2) + Date.now().toString(36)
  const resetToken: PasswordResetToken = {
    token,
    userId: user.id,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    used: false
  }
  
  const tokens = JSON.parse(localStorage.getItem(RESET_TOKENS_KEY) || "[]")
  tokens.push(resetToken)
  localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(tokens))
  
  return token
}

export function resetPassword(
  token: string, 
  newPassword: string
): { success: boolean; error?: string } {
  if (typeof window === "undefined") return { success: false, error: "Not available" }
  
  const tokens = JSON.parse(localStorage.getItem(RESET_TOKENS_KEY) || "[]")
  const resetToken = tokens.find((t: PasswordResetToken) => t.token === token && !t.used)
  
  if (!resetToken) {
    return { success: false, error: "Invalid or expired token" }
  }
  
  if (new Date(resetToken.expiresAt) < new Date()) {
    return { success: false, error: "Token has expired" }
  }
  
  if (newPassword.length < 8) {
    return { success: false, error: "Password must be at least 8 characters" }
  }
  
  // Mark token as used
  resetToken.used = true
  localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(tokens))
  
  // Update user profile
  const profile = getUserProfile(resetToken.userId)
  if (profile) {
    updateUserProfile(resetToken.userId, {
      security: {
        ...profile.security,
        lastPasswordChange: new Date().toISOString(),
        loginAttempts: 0,
        lockedUntil: undefined
      }
    })
  }
  
  return { success: true }
}

export function enableMFA(userId: string): { secret: string; qrCode: string } {
  const secret = Math.random().toString(36).substring(2, 18)
  const profile = getUserProfile(userId)
  
  if (profile) {
    updateUserProfile(userId, {
      security: {
        ...profile.security,
        mfaEnabled: true,
        mfaSecret: secret
      }
    })
  }
  
  // In production, generate actual QR code
  const qrCode = `data:image/svg+xml;base64,${btoa(`<svg>QR Code for ${secret}</svg>`)}`
  
  return { secret, qrCode }
}

export function verifyMFA(userId: string, token: string): boolean {
  const profile = getUserProfile(userId)
  if (!profile?.security.mfaEnabled || !profile.security.mfaSecret) {
    return false
  }
  
  // In production, use actual TOTP verification
  const validTokens = [
    "123456", // Mock valid token
    Math.floor(Date.now() / 30000).toString().slice(-6) // Time-based mock
  ]
  
  // Constant-time comparison to prevent timing attacks
  for (const validToken of validTokens) {
    if (validToken.length !== token.length) continue
    
    let result = 0
    for (let i = 0; i < validToken.length; i++) {
      result |= validToken.charCodeAt(i) ^ token.charCodeAt(i)
    }
    
    if (result === 0) return true
  }
  
  return false
}

export function recordUserActivity(
  userId: string,
  action: string,
  resource: string,
  success: boolean = true
): void {
  if (typeof window === "undefined") return
  
  const activity: UserActivity = {
    id: Date.now().toString(),
    userId,
    action,
    resource,
    ipAddress: "127.0.0.1", // In production, get real IP
    userAgent: sanitizeLog(navigator.userAgent),
    timestamp: new Date().toISOString(),
    success
  }
  
  const activities = JSON.parse(localStorage.getItem(ACTIVITIES_KEY) || "[]")
  activities.unshift(activity)
  
  // Keep only last 1000 activities
  if (activities.length > 1000) {
    activities.splice(1000)
  }
  
  localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities))
}

export function getUserActivities(
  userId: string,
  limit: number = 50
): UserActivity[] {
  if (typeof window === "undefined") return []
  
  const activities = JSON.parse(localStorage.getItem(ACTIVITIES_KEY) || "[]")
  return activities
    .filter((a: UserActivity) => a.userId === userId)
    .slice(0, limit)
}

export function handleFailedLogin(email: string): void {
  if (typeof window === "undefined") return
  
  const profiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]")
  const userIndex = profiles.findIndex((p: UserProfile) => p.email === email)
  
  if (userIndex !== -1) {
    const user = profiles[userIndex]
    const attempts = (user.security.loginAttempts || 0) + 1
    
    profiles[userIndex] = {
      ...user,
      security: {
        ...user.security,
        loginAttempts: attempts,
        lockedUntil: attempts >= 5 
          ? new Date(Date.now() + 30 * 60 * 1000).toISOString() // Lock for 30 minutes
          : undefined
      }
    }
    
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles))
    recordUserActivity(user.id, "FAILED_LOGIN", "AUTH", false)
  }
}

export function isUserLocked(email: string): boolean {
  const profiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]")
  const user = profiles.find((p: UserProfile) => p.email === email)
  
  if (!user?.security.lockedUntil) return false
  
  return new Date(user.security.lockedUntil) > new Date()
}

export function unlockUser(userId: string): void {
  const profile = getUserProfile(userId)
  if (profile) {
    updateUserProfile(userId, {
      security: {
        ...profile.security,
        loginAttempts: 0,
        lockedUntil: undefined
      }
    })
  }
}