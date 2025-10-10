/**
 * VENDOR PORTAL LOGIN PAGE
 *
 * Purpose: Authentication page for vendor self-service portal
 *
 * Features:
 * - Vendor login with email/password
 * - Session management
 * - Redirect to dashboard after login
 *
 * Backend Integration:
 * - POST /api/vendor-portal/auth/login - Authenticate vendor
 * - Creates session token for authenticated access
 */

"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { showToast } from "@/lib/toast"
import { vendorLogin } from "@/lib/vendor-portal"

export default function VendorPortalLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password) {
      showToast("Please enter email and password", "error")
      return
    }

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      const session = vendorLogin(email, password)

      if (session) {
        showToast("Login successful", "success")
        router.push("/vendor-portal/dashboard")
      } else {
        showToast("Invalid credentials", "error")
      }

      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-lg p-8 shadow-lg">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground">Vendor Portal</h1>
            <p className="text-foreground/70 mt-2">Sign in to access your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vendor@company.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-foreground/70">
            <p>Need help? Contact your account manager</p>
          </div>
        </div>
      </div>
    </div>
  )
}
