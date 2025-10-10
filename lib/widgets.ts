export enum WidgetType {
  STAT = "stat",
  CHART = "chart",
  TABLE = "table",
  LIST = "list",
  QUICK_ACTIONS = "quick_actions",
}

export interface WidgetConfig {
  id: string
  type: WidgetType
  title: string
  position: { x: number; y: number }
  size: { w: number; h: number }
  config?: Record<string, any>
}

export interface DashboardLayout {
  id: string
  userId: string
  widgets: WidgetConfig[]
  createdAt: string
  updatedAt: string
}

// Default dashboard layouts
export const defaultWidgets: WidgetConfig[] = [
  {
    id: "widget_customers",
    type: WidgetType.STAT,
    title: "Total Customers",
    position: { x: 0, y: 0 },
    size: { w: 6, h: 4 },
    config: {
      icon: "user",
      value: 0,
      color: "#000",
    },
  },
  {
    id: "widget_orders",
    type: WidgetType.STAT,
    title: "Active Orders",
    position: { x: 6, y: 0 },
    size: { w: 6, h: 4 },
    config: {
      icon: "shopping",
      value: 0,
      color: "#000",
    },
  },
  {
    id: "widget_revenue",
    type: WidgetType.STAT,
    title: "Revenue",
    position: { x: 12, y: 0 },
    size: { w: 6, h: 4 },
    config: {
      icon: "dollar",
      value: 0,
      prefix: "$",
      precision: 2,
      color: "#000",
    },
  },
  {
    id: "widget_growth",
    type: WidgetType.STAT,
    title: "Growth",
    position: { x: 18, y: 0 },
    size: { w: 6, h: 4 },
    config: {
      icon: "rise",
      value: 0,
      suffix: "%",
      color: "#000",
    },
  },
  {
    id: "widget_chart",
    type: WidgetType.CHART,
    title: "Sales Overview",
    position: { x: 0, y: 4 },
    size: { w: 16, h: 8 },
    config: {
      chartType: "line",
    },
  },
  {
    id: "widget_quick_actions",
    type: WidgetType.QUICK_ACTIONS,
    title: "Quick Actions",
    position: { x: 16, y: 4 },
    size: { w: 8, h: 8 },
    config: {},
  },
]

export function getDashboardLayout(userId: string): DashboardLayout | null {
  if (typeof window === "undefined") return null
  const layouts = JSON.parse(localStorage.getItem("dashboardLayouts") || "[]")
  return layouts.find((l: DashboardLayout) => l.userId === userId) || null
}

export function saveDashboardLayout(layout: DashboardLayout): void {
  if (typeof window === "undefined") return
  const layouts = JSON.parse(localStorage.getItem("dashboardLayouts") || "[]")
  const existingIndex = layouts.findIndex((l: DashboardLayout) => l.userId === layout.userId)

  if (existingIndex >= 0) {
    layouts[existingIndex] = { ...layout, updatedAt: new Date().toISOString() }
  } else {
    layouts.push(layout)
  }

  localStorage.setItem("dashboardLayouts", JSON.stringify(layouts))
}

export function createDefaultLayout(userId: string): DashboardLayout {
  return {
    id: `layout_${Date.now()}`,
    userId,
    widgets: defaultWidgets,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}
