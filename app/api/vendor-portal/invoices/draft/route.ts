/**
 * VENDOR PORTAL API - SAVE INVOICE DRAFT
 *
 * Purpose: Allows vendors to save invoice drafts for later completion
 *
 * Developer Notes:
 * - Saves incomplete invoices without validation
 * - Allows vendors to resume work later
 * - Auto-saves can be implemented on frontend
 * - Drafts are not visible to buyers
 */

import { type NextRequest, NextResponse } from "next/server"
import { getVendorSession } from "@/lib/vendor-portal"
import { sanitizeLog } from "@/lib/sanitize"

export async function POST(request: NextRequest) {
  try {
    // Verify vendor session
    const session = getVendorSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    // TODO: Replace with actual database operation
    // Save or update draft
    // const draft = await db.invoiceDraft.upsert({
    //   where: {
    //     vendorId_draftId: {
    //       vendorId: session.vendorId,
    //       draftId: body.draftId || `draft-${Date.now()}`
    //     }
    //   },
    //   create: {
    //     vendorId: session.vendorId,
    //     draftId: body.draftId || `draft-${Date.now()}`,
    //     data: body,
    //     createdAt: new Date(),
    //     updatedAt: new Date()
    //   },
    //   update: {
    //     data: body,
    //     updatedAt: new Date()
    //   }
    // })

    // Mock response for now
    const mockDraft = {
      id: body.draftId || `draft-${Date.now()}`,
      vendorId: session.vendorId,
      data: body,
      savedAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      message: "Draft saved successfully",
      data: mockDraft,
    })
  } catch (error) {
    console.error("[VENDOR_PORTAL_SAVE_DRAFT]", sanitizeLog(error instanceof Error ? error.message : String(error)))
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
