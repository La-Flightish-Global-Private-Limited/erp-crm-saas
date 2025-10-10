"use client"

import { useRouter } from "next/navigation"
import type { WidgetConfig } from "@/lib/widgets"

interface QuickActionsWidgetProps {
  widget: WidgetConfig
}

export function QuickActionsWidget({ widget }: QuickActionsWidgetProps) {
  const router = useRouter()

  const actions = [
    { label: "Add Customer", path: "/dashboard/contacts" },
    { label: "Create Order", path: "/dashboard/orders" },
    { label: "Generate Report", path: "/dashboard/reports" },
    { label: "Manage Inventory", path: "/dashboard/inventory" },
  ]

  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{widget.title}</h3>
      <div className="flex flex-col gap-2">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => router.push(action.path)}
            className="w-full px-4 py-2 text-left bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded transition-colors"
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  )
}
