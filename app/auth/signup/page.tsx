"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Role } from "@/lib/rbac"
import { validatePassword, hashPassword } from "@/lib/password"

export default function SignupPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    tenantName: "",
    tenantType: "enterprise",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      // Validate password strength
      const passwordValidation = validatePassword(formData.password)
      if (!passwordValidation.valid) {
        setError(passwordValidation.errors.join('. '))
        setLoading(false)
        return
      }

      // Get existing users and tenants
      const users = JSON.parse(localStorage.getItem("users") || "[]")
      const tenants = JSON.parse(localStorage.getItem("tenants") || "[]")

      // Check if user already exists
      if (users.find((u: any) => u.email === formData.email)) {
        setError("User with this email already exists")
        setLoading(false)
        return
      }

      // Hash password
      const hashedPassword = await hashPassword(formData.password)

      // Create new tenant
      const newTenant = {
        id: `tenant_${Date.now()}`,
        name: formData.tenantName,
        type: formData.tenantType,
        createdAt: new Date().toISOString(),
      }

      // Create new user
      const newUser = {
        id: `user_${Date.now()}`,
        name: formData.name,
        email: formData.email,
        password: hashedPassword,
        tenantId: newTenant.id,
        role: Role.ADMIN,
        createdAt: new Date().toISOString(),
      }

      // Save to localStorage
      localStorage.setItem("users", JSON.stringify([...users, newUser]))
      localStorage.setItem("tenants", JSON.stringify([...tenants, newTenant]))
      localStorage.setItem("currentUser", JSON.stringify(newUser))

      router.push("/onboarding")
    } catch (error) {
      setError("Signup failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-black mb-2">Create Account</h1>
            <p className="text-neutral-600">Start your free trial today</p>
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-900">
                💡 Want to try the demo first?{" "}
                <Link href="/auth/login" className="font-semibold underline">
                  Use demo credentials
                </Link>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-2">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                placeholder="Enter your full name"
                suppressHydrationWarning
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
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
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={12}
                className="w-full px-4 py-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                placeholder="Min 12 chars, uppercase, lowercase, number, special char"
                suppressHydrationWarning
              />
              <p className="text-xs text-neutral-500 mt-1">
                Must include: uppercase, lowercase, number, and special character
              </p>
            </div>

            <div>
              <label htmlFor="tenantName" className="block text-sm font-medium text-neutral-700 mb-2">
                Organization Name
              </label>
              <input
                id="tenantName"
                name="tenantName"
                type="text"
                value={formData.tenantName}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                placeholder="Enter organization name"
                suppressHydrationWarning
              />
            </div>

            <div>
              <label htmlFor="tenantType" className="block text-sm font-medium text-neutral-700 mb-2">
                Organization Type
              </label>
              <select
                id="tenantType"
                name="tenantType"
                value={formData.tenantType}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                suppressHydrationWarning
              >
                <option value="enterprise">Enterprise</option>
                <option value="smb">Small & Medium Business</option>
                <option value="startup">Startup</option>
                <option value="individual">Individual</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 px-4 rounded-md hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              suppressHydrationWarning
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>

            <div className="text-center">
              <p className="text-neutral-600">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-black hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
