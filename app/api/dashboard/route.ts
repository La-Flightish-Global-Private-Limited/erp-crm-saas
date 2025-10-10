import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const dashboardData = {
      stats: {
        totalCustomers: 1234,
        activeOrders: 89,
        revenue: 45678,
        growth: 23.5
      },
      recentActivity: [
        {
          id: "1",
          type: "contact_added",
          description: "New contact added: John Doe - Acme Corp",
          timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString()
        },
        {
          id: "2", 
          type: "order_completed",
          description: "Order #1234 completed - $2,500",
          timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString()
        }
      ],
      chartData: {
        sales: [
          { month: "Jan", value: 12000 },
          { month: "Feb", value: 15000 },
          { month: "Mar", value: 18000 },
          { month: "Apr", value: 22000 },
          { month: "May", value: 25000 },
          { month: "Jun", value: 28000 }
        ]
      }
    }

    return NextResponse.json({
      success: true,
      data: dashboardData
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch dashboard data" },
      { status: 500 }
    )
  }
}