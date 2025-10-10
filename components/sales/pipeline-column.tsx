"use client"

import type React from "react"
import { useState } from "react"
import type { Deal, PipelineStage } from "@/lib/sales"
import { DealCard } from "./deal-card"

interface PipelineColumnProps {
  stage: PipelineStage
  label: string
  color: string
  deals: Deal[]
  onDealClick: (deal: Deal) => void
  onDrop: (dealId: string, newStage: PipelineStage) => void
}

export function PipelineColumn({ stage, label, color, deals, onDealClick, onDrop }: PipelineColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const totalValue = deals.reduce((sum, deal) => sum + deal.value, 0)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const dealId = e.dataTransfer.getData("dealId")
    if (dealId) {
      onDrop(dealId, stage)
    }
  }

  const getStageColorClass = () => {
    switch (stage) {
      case "prospecting":
        return "bg-blue-500"
      case "qualification":
        return "bg-green-500"
      case "proposal":
        return "bg-yellow-500"
      case "negotiation":
        return "bg-purple-500"
      case "closed_won":
        return "bg-green-600"
      case "closed_lost":
        return "bg-red-500"
      default:
        return "bg-primary"
    }
  }

  return (
    <div
      className={`
        flex-1 min-w-[280px] bg-card border border-border rounded-lg p-4
        transition-all duration-200
        ${isDragOver ? "ring-2 ring-primary ring-offset-2 scale-[1.02]" : ""}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-foreground">{label}</h3>
          <span className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${getStageColorClass()}`}>
            {deals.length}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">${totalValue.toLocaleString()}</p>
      </div>

      <div className="space-y-2 min-h-[200px]">
        {deals.length === 0 ? (
          <div className="flex items-center justify-center h-32 border-2 border-dashed border-border rounded-lg">
            <p className="text-sm text-muted-foreground">Drop deals here</p>
          </div>
        ) : (
          deals.map((deal) => (
            <div
              key={deal.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("dealId", deal.id)
                e.dataTransfer.effectAllowed = "move"
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              <DealCard deal={deal} onClick={() => onDealClick(deal)} />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
