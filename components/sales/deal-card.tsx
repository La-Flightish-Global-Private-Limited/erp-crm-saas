"use client"

import type { Deal } from "@/lib/sales"
import { DragHandle } from "@/components/dnd/drag-handle"
import { DollarSign, TrendingUp, Calendar } from "lucide-react"

interface DealCardProps {
  deal: Deal
  onClick: () => void
}

export function DealCard({ deal, onClick }: DealCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-background border border-border rounded-lg p-4 hover:shadow-md hover:border-primary/50 transition-all duration-200 group"
    >
      <div className="flex items-start gap-3">
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <DragHandle />
        </div>

        <div className="flex-1 space-y-2">
          <p className="font-semibold text-foreground">{deal.title}</p>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{deal.company}</p>
            <span className="px-2 py-1 text-xs bg-accent text-accent-foreground rounded">{deal.contactName}</span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="font-semibold text-foreground">${deal.value.toLocaleString()}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span>{deal.probability}% probability</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{new Date(deal.expectedCloseDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
