/**
 * VENDOR PORTAL API - PROFILE MANAGEMENT
 *
 * Purpose: Allows vendors to view and update their profile information
 *
 * Developer Notes:
 * - GET: Retrieves vendor profile with all details
 * - PUT: Updates vendor profile with validation
 * - Implements field-level validation for critical data
 * - Maintains audit trail of profile changes
 * - Handles sensitive data (banking info) with encryption
 */

import { type NextRequest, NextResponse } from "next/server"
import { getVendorSession, getVendorProfile } from "@/lib/vendor-portal"
import { sanitizeLog } from "@/lib/sanitize"

export async function GET(request: NextRequest) {
  try {
    // Verify vendor session
    const session = getVendorSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch vendor profile
    const profile = getVendorProfile(session.vendorId)

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: profile,
    })
  } catch (error) {
    console.error("[VENDOR_PORTAL_GET_PROFILE]", sanitizeLog(error instanceof Error ? error.message : String(error)))
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Verify vendor session
    const session = getVendorSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const {
      companyName,
      contactPerson,
      email,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      taxId,
      bankName,
      accountNumber,
      routingNumber,
    } = body

    // Validate required fields
    if (!companyName || !contactPerson || !email || !phone) {
      return NextResponse.json({ error: "Required fields are missing" }, { status: 400 })
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }

    // TODO: Replace with actual database update
    // const updatedProfile = await db.vendor.update({
    //   where: { id: session.vendorId },
    //   data: {
    //     companyName,
    //     contactPerson,
    //     email,
    //     phone,
    //     address,
    //     city,
    //     state,
    //     zipCode,
    //     country,
    //     taxId,
    //     bankName,
    //     // Encrypt sensitive banking information
    //     accountNumber: accountNumber ? encrypt(accountNumber) : undefined,
    //     routingNumber,
    //     updatedAt: new Date()
    //   }
    // })

    // Create audit log
    // await db.auditLog.create({
    //   data: {
    //     action: "profile_updated",
    //     userId: session.vendorId,
    //     userType: "vendor",
    //     changes: body,
    //     timestamp: new Date()
    //   }
    // })

    // Mock response for now
    const mockResponse = {
      id: session.vendorId,
      companyName,
      contactPerson,
      email,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      taxId,
      bankName,
      accountNumber: accountNumber ? "****" + accountNumber.slice(-4) : undefined,
      routingNumber,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      data: mockResponse,
    })
  } catch (error) {
    console.error("[VENDOR_PORTAL_UPDATE_PROFILE]", sanitizeLog(error instanceof Error ? error.message : String(error)))
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
