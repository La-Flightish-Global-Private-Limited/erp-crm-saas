"use client"

import { useState, useEffect } from "react"
// Using CSS animations
import { TrendingUp, Users, Eye, ShoppingCart, CreditCard } from "lucide-react"

interface FunnelStage {
  name: string
  value: number
  icon: any
  color: string
}

export function SalesFunnel() {
  const [animatedValues, setAnimatedValues] = useState<number[]>([0, 0, 0, 0, 0])
  
  const stages: FunnelStage[] = [
    { name: "Visitors", value: 10000, icon: Eye, color: "#3b82f6" },
    { name: "Leads", value: 2500, icon: Users, color: "#10b981" },
    { name: "Qualified", value: 800, icon: TrendingUp, color: "#f59e0b" },
    { name: "Proposals", value: 300, icon: ShoppingCart, color: "#ef4444" },
    { name: "Customers", value: 120, icon: CreditCard, color: "#8b5cf6" }
  ]

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValues(stages.map(stage => stage.value))
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const maxValue = Math.max(...stages.map(s => s.value))

  return (
    <div className="bg-card p-6 rounded-lg border border-border">
      <h3 className="text-lg font-semibold mb-6 text-foreground">Sales Funnel</h3>
      
      <div className="space-y-4">
        {stages.map((stage, index) => {
          const Icon = stage.icon
          const percentage = ((animatedValues[index] / maxValue) * 100)
          const conversionRate = index > 0 ? ((animatedValues[index] / animatedValues[index - 1]) * 100) : 100
          
          return (
            <div
              key={stage.name}
              className="relative animate-in fade-in slide-in-from-left-4 duration-500"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div 
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: `${stage.color}20` }}
                  >
                    <Icon className="w-4 h-4" style={{ color: stage.color }} />
                  </div>
                  <span className="font-medium text-foreground">{stage.name}</span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-foreground">
                    {animatedValues[index].toLocaleString()}
                  </div>
                  {index > 0 && (
                    <div className="text-xs text-muted-foreground">
                      {conversionRate.toFixed(1)}% conversion
                    </div>
                  )}
                </div>
              </div>
              
              <div className="relative h-8 bg-muted rounded-lg overflow-hidden">
                <div
                  className="h-full rounded-lg transition-all duration-1000 ease-out"
                  style={{ 
                    backgroundColor: stage.color,
                    width: `${percentage}%`,
                    animationDelay: `${index * 200}ms`
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-medium text-white mix-blend-difference">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      
      <div className="mt-6 p-4 bg-muted/50 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Overall Conversion Rate</span>
          <span className="font-bold text-foreground">
            {((animatedValues[4] / animatedValues[0]) * 100).toFixed(2)}%
          </span>
        </div>
      </div>
    </div>
  )
}