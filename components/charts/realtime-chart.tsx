"use client"

import { useState, useEffect } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts"
// Using CSS animations instead of framer-motion

interface RealtimeChartProps {
  title: string
  dataKey: string
  color?: string
  type?: "line" | "area"
  interval?: number
}

export function RealtimeChart({ 
  title, 
  dataKey, 
  color = "#3b82f6", 
  type = "line",
  interval = 3000 
}: RealtimeChartProps) {
  const [data, setData] = useState<any[]>([])
  const [isLive, setIsLive] = useState(true)

  useEffect(() => {
    const initialData = Array.from({ length: 20 }, (_, i) => ({
      time: new Date(Date.now() - (19 - i) * 30000).toLocaleTimeString(),
      [dataKey]: Math.floor(Math.random() * 100) + 50
    }))
    setData(initialData)

    if (!isLive) return

    const intervalId = setInterval(() => {
      setData(prev => {
        const newData = [...prev.slice(1)]
        newData.push({
          time: new Date().toLocaleTimeString(),
          [dataKey]: Math.floor(Math.random() * 100) + 50
        })
        return newData
      })
    }, interval)

    return () => clearInterval(intervalId)
  }, [dataKey, interval, isLive])

  const Chart = type === "area" ? AreaChart : LineChart

  return (
    <div className="bg-card p-6 rounded-lg border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
          <button
            onClick={() => setIsLive(!isLive)}
            className="text-xs px-2 py-1 rounded bg-muted hover:bg-muted/80 transition-colors"
          >
            {isLive ? 'LIVE' : 'PAUSED'}
          </button>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <Chart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="time" 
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
          {type === "area" ? (
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              fill={color}
              fillOpacity={0.3}
              strokeWidth={2}
            />
          ) : (
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: color }}
            />
          )}
        </Chart>
      </ResponsiveContainer>
    </div>
  )
}