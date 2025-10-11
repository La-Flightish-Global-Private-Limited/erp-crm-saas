"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Role } from "@/lib/rbac"
import { checkRateLimit } from "@/lib/rate-limit"

// Demo users for development only - passwords are hashed in production
const DEMO_USERS = [
  { email: "admin@demo.com", password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "demo123", role: Role.ADMIN, name: "Admin User" },
  { email: "manager@demo.com", password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "demo123", role: Role.MANAGER, name: "Manager User" },
  { email: "user@demo.com", password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "demo123", role: Role.USER, name: "Regular User" },
  { email: "viewer@demo.com", password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "demo123", role: Role.VIEWER, name: "Viewer User" },
]

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    try {
      // Initialize demo users and tenant
      const users = JSON.parse(localStorage.getItem("users") || "[]")
      const tenants = JSON.parse(localStorage.getItem("tenants") || "[]")

      if (users.length === 0) {
        const demoTenant = {
          id: "tenant_demo",
          name: "Demo Organization",
          type: "enterprise",
          createdAt: new Date().toISOString(),
        }

        const demoUsers = DEMO_USERS.map((user, index) => ({
          id: `user_demo_${index}`,
          name: user.name,
          email: user.email,
          password: user.password,
          tenantId: demoTenant.id,
          role: user.role,
          createdAt: new Date().toISOString(),
        }))

        localStorage.setItem("users", JSON.stringify(demoUsers))
        localStorage.setItem("tenants", JSON.stringify([demoTenant]))
      }
    } catch (error) {
      console.error("Failed to initialize demo users:", error)
    }
  }, [])

  const handleDemoLogin = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail)
    setPassword(demoPassword)
    requestAnimationFrame(() => {
      const form = document.querySelector("form") as HTMLFormElement
      if (form) {
        form.requestSubmit()
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      // Rate limiting
      const rateLimitKey = `login:${email}`
      const rateLimit = checkRateLimit(rateLimitKey)
      
      if (!rateLimit.allowed) {
        const minutes = Math.ceil((rateLimit.resetAt - Date.now()) / 60000)
        setError(`Too many login attempts. Try again in ${minutes} minutes.`)
        setLoading(false)
        return
      }

      // Mock authentication - check localStorage for users
      const users = JSON.parse(localStorage.getItem("users") || "[]")
      const user = users.find((u: any) => u.email === email)

      if (user && password === user.password) {
        // Set current user session
        localStorage.setItem("currentUser", JSON.stringify(user))
        router.push("/dashboard")
      } else {
        setError(`Invalid email or password. ${rateLimit.remaining} attempts remaining.`)
      }
    } catch (error) {
      console.error("Login error:", error)
      setError("Login failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-black mb-2">Welcome Back</h1>
            <p className="text-neutral-600">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-blue-900 mb-3">Demo Credentials - Click to Login</h3>
              <div className="space-y-2">
                {DEMO_USERS.map((user) => (
                  <button
                    key={user.email}
                    type="button"
                    onClick={() => handleDemoLogin(user.email, user.password)}
                    className="w-full text-left px-3 py-2 bg-white hover:bg-blue-100 border border-blue-200 rounded text-sm transition-colors"
                    suppressHydrationWarning
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-blue-900">{user.name}</span>
                      <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">{user.role}</span>
                    </div>
                    <div className="text-xs text-blue-600 mt-1">{user.email}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                placeholder="Enter your email"
                suppressHydrationWarning
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                placeholder="Enter your password"
                suppressHydrationWarning
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 px-4 rounded-md hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              suppressHydrationWarning
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <div className="text-center space-y-4">
              <Link href="/auth/reset-password" className="text-black hover:underline text-sm">
                Forgot your password?
              </Link>
              <p className="text-neutral-600">
                Don't have an account?{" "}
                <Link href="/auth/signup" className="text-black hover:underline font-medium">
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
