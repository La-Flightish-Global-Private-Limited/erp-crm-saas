import { NextRequest, NextResponse } from "next/server"
import { sanitizeLog } from "@/lib/sanitize"
import { checkRateLimit } from "@/lib/rate-limit"
import { verifyPassword, hashPassword, validatePassword } from "@/lib/password"

export async function POST(request: NextRequest) {
  try {
    const { email, password, action } = await request.json()
    const ip = request.ip || 'unknown'

    if (action === "login") {
      // Rate limiting
      const rateLimit = checkRateLimit(`login:${ip}:${email}`)
      if (!rateLimit.allowed) {
        return NextResponse.json(
          { success: false, error: "Too many login attempts" },
          { status: 429 }
        )
      }

      if (email && password) {
        const mockUser = {
          id: "user_1",
          email,
          name: email.split("@")[0],
          tenantId: "tenant_1",
          role: "admin"
        }

        return NextResponse.json({
          success: true,
          user: mockUser,
          token: "mock_jwt_token"
        })
      }
    }

    if (action === "signup") {
      // Validate password
      const validation = validatePassword(password)
      if (!validation.valid) {
        return NextResponse.json(
          { success: false, error: validation.errors.join('. ') },
          { status: 400 }
        )
      }

      const hashedPassword = await hashPassword(password)
      const mockUser = {
        id: `user_${Date.now()}`,
        email,
        name: email.split("@")[0],
        tenantId: `tenant_${Date.now()}`,
        role: "admin",
        password: hashedPassword
      }

      return NextResponse.json({
        success: true,
        user: mockUser,
        token: "mock_jwt_token"
      })
    }

    return NextResponse.json(
      { success: false, error: "Invalid action" },
      { status: 400 }
    )
  } catch (error) {
    console.error('[AUTH_ERROR]', sanitizeLog(error instanceof Error ? error.message : String(error)))
    return NextResponse.json(
      { success: false, error: "Authentication failed" },
      { status: 500 }
    )
  }
}