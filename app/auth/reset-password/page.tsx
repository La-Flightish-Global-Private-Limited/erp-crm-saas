"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Mail, Check } from "lucide-react"

export default function ResetPasswordPage() {
  const router = useRouter()
  const [step, setStep] = useState<"email" | "sent">("email")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      // Check if user exists
      const users = JSON.parse(localStorage.getItem("users") || "[]")
      const userExists = users.find((u: any) => u.email === email)

      if (!userExists) {
        setError("No account found with this email address")
        setLoading(false)
        return
      }

      // Mock sending reset email
      setTimeout(() => {
        setStep("sent")
        setLoading(false)
      }, 1000)
    } catch (error) {
      setError("Failed to send reset email. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="mb-6">
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 text-neutral-600 hover:text-black transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to login
            </Link>
          </div>

          {step === "email" ? (
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-8 h-8 text-blue-600" />
                </div>
                <h1 className="text-2xl font-bold text-black mb-2">Reset Password</h1>
                <p className="text-neutral-600">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="Enter your email"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-black text-white py-3 px-4 rounded-md hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h1 className="text-2xl font-bold text-black mb-2">Check Your Email</h1>
                <p className="text-neutral-600 mb-4">
                  We've sent a password reset link to:
                </p>
                <p className="font-medium text-black mb-6">{email}</p>
                <p className="text-sm text-neutral-600">
                  Didn't receive the email? Check your spam folder or try again.
                </p>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => setStep("email")}
                  className="w-full border border-neutral-300 text-black py-3 px-4 rounded-md hover:bg-neutral-50 transition-colors font-medium"
                >
                  Try Different Email
                </button>
                <Link
                  href="/auth/login"
                  className="block w-full text-center bg-black text-white py-3 px-4 rounded-md hover:bg-neutral-800 transition-colors font-medium"
                >
                  Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}