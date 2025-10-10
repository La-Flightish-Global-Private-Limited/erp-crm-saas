"use client"

import type React from "react"

import { useState } from "react"
import { Responsive, WidthProvider, type Layout } from "react-grid-layout"
import { type WidgetConfig, WidgetType, saveDashboardLayout, type DashboardLayout } from "@/lib/widgets"
import { WidgetRenderer } from "@/components/widgets/widget-renderer"
import "react-grid-layout/css/styles.css"
import "react-resizable/css/styles.css"

const ResponsiveGridLayout = WidthProvider(Responsive)

interface DashboardGridProps {
  layout: DashboardLayout
  onLayoutChange: (layout: DashboardLayout) => void
}

export function DashboardGrid({ layout, onLayoutChange }: DashboardGridProps) {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(layout.widgets)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingWidget, setEditingWidget] = useState<WidgetConfig | null>(null)
  const [formData, setFormData] = useState({ title: "", type: WidgetType.STAT })

  const handleLayoutChange = (newLayout: Layout[]) => {
    const updatedWidgets = widgets.map((widget) => {
      const layoutItem = newLayout.find((l) => l.i === widget.id)
      if (layoutItem) {
        return {
          ...widget,
          position: { x: layoutItem.x, y: layoutItem.y },
          size: { w: layoutItem.w, h: layoutItem.h },
        }
      }
      return widget
    })
    setWidgets(updatedWidgets)
  }

  const handleSaveLayout = () => {
    const updatedLayout = {
      ...layout,
      widgets,
      updatedAt: new Date().toISOString(),
    }
    saveDashboardLayout(updatedLayout)
    onLayoutChange(updatedLayout)
    alert("Dashboard layout saved")
  }

  const handleAddWidget = () => {
    setEditingWidget(null)
    setFormData({ title: "", type: WidgetType.STAT })
    setModalVisible(true)
  }

  const handleEditWidget = (widget: WidgetConfig) => {
    setEditingWidget(widget)
    setFormData({ title: widget.title, type: widget.type })
    setModalVisible(true)
  }

  const handleDeleteWidget = (widgetId: string) => {
    if (confirm("Are you sure you want to remove this widget?")) {
      const updatedWidgets = widgets.filter((w) => w.id !== widgetId)
      setWidgets(updatedWidgets)
    }
  }

  const handleSubmitWidget = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingWidget) {
      const updatedWidgets = widgets.map((w) =>
        w.id === editingWidget.id ? { ...w, title: formData.title, type: formData.type } : w,
      )
      setWidgets(updatedWidgets)
    } else {
      const newWidget: WidgetConfig = {
        id: `widget_${Date.now()}`,
        type: formData.type,
        title: formData.title,
        position: { x: 0, y: Number.POSITIVE_INFINITY },
        size: { w: 6, h: 4 },
        config: {},
      }
      setWidgets([...widgets, newWidget])
    }
    setModalVisible(false)
  }

  const gridLayout: Layout[] = widgets.map((widget) => ({
    i: widget.id,
    x: widget.position.x,
    y: widget.position.y,
    w: widget.size.w,
    h: widget.size.h,
    minW: 4,
    minH: 3,
  }))

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <button
          onClick={handleAddWidget}
          className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded hover:bg-gray-800 dark:hover:bg-gray-200"
        >
          + Add Widget
        </button>
        <button
          onClick={handleSaveLayout}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          💾 Save Layout
        </button>
      </div>

      <ResponsiveGridLayout
        className="layout"
        layouts={{ lg: gridLayout }}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        cols={{ lg: 24, md: 20, sm: 12, xs: 8, xxs: 4 }}
        rowHeight={30}
        onLayoutChange={handleLayoutChange}
        draggableHandle=".drag-handle"
      >
        {widgets.map((widget) => (
          <div key={widget.id} className="relative group">
            <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <button
                onClick={() => handleEditWidget(widget)}
                className="drag-handle cursor-move px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded text-xs hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                ✏️
              </button>
              <button
                onClick={() => handleDeleteWidget(widget.id)}
                className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded text-xs hover:bg-red-50 dark:hover:bg-red-900 text-red-600"
              >
                🗑️
              </button>
            </div>
            <div className="h-full drag-handle cursor-move">
              <WidgetRenderer widget={widget} />
            </div>
          </div>
        ))}
      </ResponsiveGridLayout>

      {modalVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingWidget ? "Edit Widget" : "Add Widget"}
            </h2>
            <form onSubmit={handleSubmitWidget} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Widget Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Widget Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as WidgetType })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value={WidgetType.STAT}>Statistic</option>
                  <option value={WidgetType.CHART}>Chart</option>
                  <option value={WidgetType.TABLE}>Table</option>
                  <option value={WidgetType.QUICK_ACTIONS}>Quick Actions</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded hover:bg-gray-800 dark:hover:bg-gray-200"
                >
                  {editingWidget ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
