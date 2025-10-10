"use client"

import { useState } from "react"
import { workflowEngine } from "@/lib/workflow-engine"
import { getCurrentUser } from "@/lib/auth"
import { showToast } from "@/lib/toast"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const triggerEvents = [
  { 
    id: "lead_created", 
    name: "Lead Created", 
    data: { leadId: "lead_123", name: "John Doe", email: "john@example.com", source: "website", status: "new" }
  },
  { 
    id: "quote_accepted", 
    name: "Quote Accepted", 
    data: { quoteId: "quote_123", customerId: "customer_123", total: 25000, acceptedAt: new Date().toISOString() }
  },
  { 
    id: "invoice_overdue", 
    name: "Invoice Overdue", 
    data: { invoiceId: "invoice_123", customerId: "customer_123", amount: 25000, daysOverdue: 7 }
  },
  { 
    id: "stock_low", 
    name: "Stock Low", 
    data: { productId: "product_123", productName: "Widget Pro", currentStock: 5, reorderPoint: 20 }
  }
]

export function WorkflowTriggerSimulator() {
  const [user] = useState(getCurrentUser())
  const [isTriggering, setIsTriggering] = useState(false)

  const handleTrigger = async (event: any) => {
    if (!user) return
    
    setIsTriggering(true)
    try {
      await workflowEngine.trigger(event.id, event.data, user.tenantId)
      showToast(`Triggered ${event.name} workflows`, "success")
    } catch (error) {
      showToast("Failed to trigger workflows", "error")
    } finally {
      setIsTriggering(false)
    }
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Workflow Trigger Simulator</h3>
      <p className="text-sm text-foreground/60 mb-6">
        Test your workflows by simulating trigger events
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {triggerEvents.map((event) => (
          <div key={event.id} className="p-4 border border-border rounded-lg">
            <h4 className="font-medium text-foreground mb-2">{event.name}</h4>
            <pre className="text-xs text-foreground/60 mb-3 bg-muted/30 p-2 rounded">
              {JSON.stringify(event.data, null, 2)}
            </pre>
            <Button
              onClick={() => handleTrigger(event)}
              disabled={isTriggering}
              size="sm"
              className="w-full"
            >
              {isTriggering ? "Triggering..." : "Trigger Event"}
            </Button>
          </div>
        ))}
      </div>
    </Card>
  )
}