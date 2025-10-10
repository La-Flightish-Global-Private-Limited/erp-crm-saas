import type { WidgetConfig } from "@/lib/widgets"

interface StatWidgetProps {
  widget: WidgetConfig
}

const iconMap: Record<string, string> = {
  user: "👤",
  shopping: "🛒",
  dollar: "💵",
  rise: "📈",
  team: "👥",
  file: "📄",
}

export function StatWidget({ widget }: StatWidgetProps) {
  const { config } = widget
  const icon = iconMap[config?.icon || "user"]

  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{widget.title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {config?.prefix}
            {config?.value || 0}
            {config?.suffix}
          </p>
        </div>
        <div className="text-4xl">{icon}</div>
      </div>
    </div>
  )
}
