"use client"

import { useState, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts"
// Using CSS animations
import { Package, TrendingDown, AlertTriangle } from "lucide-react"

export function InventoryAnalytics() {
  const [stockData, setStockData] = useState<any[]>([])
  const [turnoverData, setTurnoverData] = useState<any[]>([])

  useEffect(() => {
    setStockData([
      { category: "Electronics", current: 450, optimal: 500, reorder: 100 },
      { category: "Clothing", current: 320, optimal: 400, reorder: 80 },
      { category: "Books", current: 180, optimal: 250, reorder: 50 },
      { category: "Home", current: 90, optimal: 150, reorder: 30 },
      { category: "Sports", current: 60, optimal: 120, reorder: 25 }
    ])

    setTurnoverData([
      { month: "Jan", turnover: 4.2, velocity: 85 },
      { month: "Feb", turnover: 3.8, velocity: 78 },
      { month: "Mar", turnover: 4.5, velocity: 92 },
      { month: "Apr", turnover: 3.9, velocity: 81 },
      { month: "May", turnover: 4.8, velocity: 96 },
      { month: "Jun", turnover: 4.1, velocity: 88 }
    ])
  }, [])

  const radarData = [
    { metric: "Stock Level", value: 85 },
    { metric: "Turnover Rate", value: 72 },
    { metric: "Order Accuracy", value: 94 },
    { metric: "Lead Time", value: 68 },
    { metric: "Cost Efficiency", value: 81 },
    { metric: "Demand Forecast", value: 76 }
  ]

  const lowStockItems = stockData.filter(item => item.current <= item.reorder).length
  const overStockItems = stockData.filter(item => item.current > item.optimal * 1.2).length

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card p-6 rounded-lg border border-border animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-500/10 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Low Stock Alert</p>
              <p className="text-2xl font-bold text-red-500">{lowStockItems}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Items below reorder level</p>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <Package className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Overstock Items</p>
              <p className="text-2xl font-bold text-orange-500">{overStockItems}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Items above optimal level</p>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <TrendingDown className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Turnover</p>
              <p className="text-2xl font-bold text-green-500">4.2x</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Times per year</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card p-6 rounded-lg border border-border animate-in fade-in slide-in-from-left-4 duration-500 delay-300">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Stock Levels by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stockData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
              <Bar dataKey="current" fill="#3b82f6" name="Current Stock" radius={[2, 2, 0, 0]} />
              <Bar dataKey="optimal" fill="#10b981" name="Optimal Level" radius={[2, 2, 0, 0]} />
              <Bar dataKey="reorder" fill="#ef4444" name="Reorder Point" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border animate-in fade-in slide-in-from-right-4 duration-500 delay-400">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Inventory Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              />
              <Radar
                name="Performance"
                dataKey="value"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-card p-6 rounded-lg border border-border animate-in fade-in slide-in-from-bottom-4 duration-500 delay-500">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Inventory Turnover Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={turnoverData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <Tooltip 
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px"
              }}
            />
            <Line
              type="monotone"
              dataKey="turnover"
              stroke="#f59e0b"
              strokeWidth={3}
              dot={{ fill: "#f59e0b", r: 4 }}
              name="Turnover Rate"
            />
            <Line
              type="monotone"
              dataKey="velocity"
              stroke="#06b6d4"
              strokeWidth={3}
              dot={{ fill: "#06b6d4", r: 4 }}
              name="Velocity %"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}