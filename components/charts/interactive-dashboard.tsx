"use client"

import { useState, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ComposedChart, Area, AreaChart } from "recharts"
// Using CSS animations
import { TrendingUp, TrendingDown, DollarSign, Users, ShoppingCart, Package } from "lucide-react"
import { PeriodSelector } from "../ui/period-selector"
import { DateRangePicker, type DateRange } from "../ui/date-range-picker"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

export function InteractiveDashboard() {
  const [timeRange, setTimeRange] = useState("7d")
  const [selectedMetric, setSelectedMetric] = useState("revenue")
  const [data, setData] = useState<any[]>([])
  const [dateRange, setDateRange] = useState<DateRange | undefined>()

  useEffect(() => {
    const generateData = () => {
      const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90
      return Array.from({ length: days }, (_, i) => ({
        date: new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
        revenue: Math.floor(Math.random() * 50000) + 10000,
        orders: Math.floor(Math.random() * 200) + 50,
        customers: Math.floor(Math.random() * 100) + 20,
        products: Math.floor(Math.random() * 50) + 10
      }))
    }
    setData(generateData())
  }, [timeRange])

  const pieData = [
    { name: 'Electronics', value: 400, color: '#0088FE' },
    { name: 'Clothing', value: 300, color: '#00C49F' },
    { name: 'Books', value: 200, color: '#FFBB28' },
    { name: 'Home', value: 100, color: '#FF8042' }
  ]

  const metrics = [
    { key: 'revenue', label: 'Revenue', icon: DollarSign, color: '#10b981' },
    { key: 'orders', label: 'Orders', icon: ShoppingCart, color: '#3b82f6' },
    { key: 'customers', label: 'Customers', icon: Users, color: '#8b5cf6' },
    { key: 'products', label: 'Products', icon: Package, color: '#f59e0b' }
  ]

  const currentValue = data.length > 0 ? data[data.length - 1][selectedMetric] : 0
  const previousValue = data.length > 1 ? data[data.length - 2][selectedMetric] : 0
  const change = previousValue > 0 ? ((currentValue - previousValue) / previousValue) * 100 : 0

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Analytics Dashboard</h2>
        </div>
        
        <PeriodSelector
          onPeriodChange={(period) => {
            if (typeof period === 'string') {
              setTimeRange(period)
              setDateRange(undefined)
            } else {
              setDateRange(period)
              setTimeRange('')
            }
          }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon
          const isSelected = selectedMetric === metric.key
          return (
            <div
              key={metric.key}
              className={`p-4 rounded-lg border cursor-pointer transition-all hover:scale-105 active:scale-95 ${
                isSelected 
                  ? "border-primary bg-primary/5" 
                  : "border-border bg-card hover:border-primary/50"
              }`}
              onClick={() => setSelectedMetric(metric.key)}
            >
              <div className="flex items-center gap-3">
                <div 
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${metric.color}20` }}
                >
                  <Icon className="w-5 h-5" style={{ color: metric.color }} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="text-xl font-bold text-foreground">
                    {metric.key === 'revenue' ? `$${currentValue.toLocaleString()}` : currentValue.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-1 text-xs">
                    {change >= 0 ? (
                      <TrendingUp className="w-3 h-3 text-green-500" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-red-500" />
                    )}
                    <span className={change >= 0 ? "text-green-500" : "text-red-500"}>
                      {Math.abs(change).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card p-6 rounded-lg border border-border animate-in fade-in slide-in-from-left-4 duration-500">
          <h3 className="text-lg font-semibold mb-4 text-foreground">
            {metrics.find(m => m.key === selectedMetric)?.label} Trend
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
              <Area
                type="monotone"
                dataKey={selectedMetric}
                fill={metrics.find(m => m.key === selectedMetric)?.color}
                fillOpacity={0.3}
                stroke={metrics.find(m => m.key === selectedMetric)?.color}
                strokeWidth={2}
              />
              <Bar
                dataKey={selectedMetric}
                fill={metrics.find(m => m.key === selectedMetric)?.color}
                fillOpacity={0.6}
                radius={[2, 2, 0, 0]}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border animate-in fade-in slide-in-from-right-4 duration-500 delay-200">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-foreground">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}