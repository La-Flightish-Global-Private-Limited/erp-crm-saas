import type { WidgetConfig } from "@/lib/widgets"

interface TableWidgetProps {
  widget: WidgetConfig
}

const sampleData = [
  { key: "1", name: "John Doe", status: "Active", value: "$1,200" },
  { key: "2", name: "Jane Smith", status: "Pending", value: "$800" },
  { key: "3", name: "Bob Johnson", status: "Active", value: "$2,400" },
]

export function TableWidget({ widget }: TableWidgetProps) {
  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{widget.title}</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Name
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Status
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Value
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {sampleData.map((row) => (
              <tr key={row.key}>
                <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{row.name}</td>
                <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{row.status}</td>
                <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
