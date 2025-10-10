import { type WidgetConfig, WidgetType } from "@/lib/widgets"
import { StatWidget } from "./stat-widget"
import { ChartWidget } from "./chart-widget"
import { QuickActionsWidget } from "./quick-actions-widget"
import { TableWidget } from "./table-widget"

interface WidgetRendererProps {
  widget: WidgetConfig
}

export function WidgetRenderer({ widget }: WidgetRendererProps) {
  switch (widget.type) {
    case WidgetType.STAT:
      return <StatWidget widget={widget} />
    case WidgetType.CHART:
      return <ChartWidget widget={widget} />
    case WidgetType.QUICK_ACTIONS:
      return <QuickActionsWidget widget={widget} />
    case WidgetType.TABLE:
      return <TableWidget widget={widget} />
    default:
      return null
  }
}
