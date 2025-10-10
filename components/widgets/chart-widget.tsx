import type { WidgetConfig } from "@/lib/widgets"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ChartWidgetProps {
  widget: WidgetConfig
}

const sampleData = [
  { name: "Jan", value: 400 },
  { name: "Feb", value: 300 },
  { name: "Mar", value: 600 },
  { name: "Apr", value: 800 },
  { name: "May", value: 500 },
  { name: "Jun", value: 700 },
]

export function ChartWidget({ widget }: ChartWidgetProps) {
  const { config } = widget
  const chartType = config?.chartType || "line"

  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{widget.title}</h3>
      <ResponsiveContainer width="100%" height="90%">
        {chartType === "line" ? (
          <LineChart data={sampleData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
            <XAxis dataKey="name" stroke="#737373" />
            <YAxis stroke="#737373" />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#000" strokeWidth={2} />
          </LineChart>
        ) : (
          <BarChart data={sampleData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
            <XAxis dataKey="name" stroke="#737373" />
            <YAxis stroke="#737373" />
            <Tooltip />
            <Bar dataKey="value" fill="#000" />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
