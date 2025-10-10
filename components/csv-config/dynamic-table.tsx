"use client"

import type { ModuleConfig } from "@/lib/csv-config"
import dayjs from "dayjs"

interface DynamicTableProps {
  config: ModuleConfig
  data: any[]
  onEdit: (record: any) => void
  onDelete: (record: any) => void
}

export function DynamicTable({ config, data, onEdit, onDelete }: DynamicTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>
            {config.fields.map((field) => (
              <th
                key={field.name}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                {field.label}
              </th>
            ))}
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {data.map((record, index) => (
            <tr key={record.id || index}>
              {config.fields.map((field) => (
                <td key={field.name} className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                  {field.type === "date" && record[field.name]
                    ? dayjs(record[field.name]).format("YYYY-MM-DD")
                    : field.type === "checkbox"
                      ? record[field.name]
                        ? "Yes"
                        : "No"
                      : record[field.name] || "-"}
                </td>
              ))}
              <td className="px-4 py-3 text-sm">
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(record)}
                    className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Are you sure you want to delete this record?")) {
                        onDelete(record)
                      }
                    }}
                    className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
