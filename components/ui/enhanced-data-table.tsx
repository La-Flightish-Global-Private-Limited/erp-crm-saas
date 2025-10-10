"use client"

import { useState, useMemo } from "react"
import { ChevronUp, ChevronDown, Edit, Trash2, MoreHorizontal } from "lucide-react"
import { AdvancedFilter, type FilterField, type FilterRule } from "./advanced-filter"
import { SortMenu, type SortOption, type SortRule } from "./sort-menu"
import { QuickFilters, type QuickFilter } from "./quick-filters"
import { SearchBar } from "./search-bar"
import { Pagination } from "./pagination"

export interface Column<T> {
  key: string
  label: string
  sortable?: boolean
  render?: (item: T) => React.ReactNode
  width?: string
}

interface EnhancedDataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  searchKeys?: string[]
  filterFields?: FilterField[]
  quickFilters?: QuickFilter[]
  itemsPerPage?: number
  onEdit?: (item: T) => void
  onDelete?: (id: string) => void
  customActions?: (item: T) => React.ReactNode
  selectable?: boolean
  selectedItems?: string[]
  onSelectionChange?: (items: string[]) => void
  emptyMessage?: string
}

export function EnhancedDataTable<T extends Record<string, any>>({
  data,
  columns,
  searchKeys = [],
  filterFields = [],
  quickFilters = [],
  itemsPerPage = 10,
  onEdit,
  onDelete,
  customActions,
  selectable = false,
  selectedItems = [],
  onSelectionChange,
  emptyMessage = "No data available"
}: EnhancedDataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterRules, setFilterRules] = useState<FilterRule[]>([])
  const [sortRules, setSortRules] = useState<SortRule[]>([])
  const [activeQuickFilters, setActiveQuickFilters] = useState<string[]>([])

  // Apply search filter
  const searchFiltered = useMemo(() => {
    if (!searchQuery) return data
    return data.filter(item =>
      searchKeys.some(key => 
        item[key]?.toString().toLowerCase().includes(searchQuery.toLowerCase())
      )
    )
  }, [data, searchQuery, searchKeys])

  // Apply advanced filters
  const advancedFiltered = useMemo(() => {
    if (filterRules.length === 0) return searchFiltered
    
    return searchFiltered.filter(item => {
      return filterRules.every(rule => {
        const value = item[rule.field]
        const ruleValue = rule.value

        switch (rule.operator) {
          case "contains":
            return value?.toString().toLowerCase().includes(ruleValue.toLowerCase())
          case "equals":
            return value === ruleValue
          case "not_equals":
            return value !== ruleValue
          case "greater_than":
            return Number(value) > Number(ruleValue)
          case "less_than":
            return Number(value) < Number(ruleValue)
          case "starts_with":
            return value?.toString().toLowerCase().startsWith(ruleValue.toLowerCase())
          case "ends_with":
            return value?.toString().toLowerCase().endsWith(ruleValue.toLowerCase())
          case "before":
            return new Date(value) < new Date(ruleValue)
          case "after":
            return new Date(value) > new Date(ruleValue)
          default:
            return true
        }
      })
    })
  }, [searchFiltered, filterRules])

  // Apply quick filters
  const quickFiltered = useMemo(() => {
    if (activeQuickFilters.length === 0) return advancedFiltered
    
    return advancedFiltered.filter(item => {
      return activeQuickFilters.every(filterKey => {
        // Custom logic based on filter key
        switch (filterKey) {
          case "active":
            return item.status === "active"
          case "inactive":
            return item.status === "inactive"
          case "low_stock":
            return item.stockQuantity <= item.reorderLevel
          case "overstock":
            return item.stockQuantity > (item.optimalLevel || item.stockQuantity) * 1.2
          default:
            return true
        }
      })
    })
  }, [advancedFiltered, activeQuickFilters])

  // Apply sorting
  const sortedData = useMemo(() => {
    if (sortRules.length === 0) return quickFiltered

    return [...quickFiltered].sort((a, b) => {
      for (const rule of sortRules) {
        const aVal = a[rule.field]
        const bVal = b[rule.field]
        
        if (aVal === bVal) continue
        
        const comparison = aVal > bVal ? 1 : -1
        return rule.direction === "asc" ? comparison : -comparison
      }
      return 0
    })
  }, [quickFiltered, sortRules])

  // Paginate data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return sortedData.slice(startIndex, startIndex + itemsPerPage)
  }, [sortedData, currentPage, itemsPerPage])

  const totalPages = Math.ceil(sortedData.length / itemsPerPage)

  const handleSelectAll = () => {
    if (selectedItems.length === paginatedData.length) {
      onSelectionChange?.([])
    } else {
      onSelectionChange?.(paginatedData.map(item => item.id))
    }
  }

  const handleSelectItem = (id: string) => {
    const newSelection = selectedItems.includes(id)
      ? selectedItems.filter(item => item !== id)
      : [...selectedItems, id]
    onSelectionChange?.(newSelection)
  }

  const sortOptions: SortOption[] = columns
    .filter(col => col.sortable)
    .map(col => ({ key: col.key, label: col.label }))

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <SearchBar
            placeholder="Search records..."
            onSearch={setSearchQuery}
            onClear={() => setSearchQuery("")}
          />
          
          <div className="flex items-center gap-2">
            {filterFields.length > 0 && (
              <AdvancedFilter
                fields={filterFields}
                onApply={setFilterRules}
                onClear={() => setFilterRules([])}
              />
            )}
            
            {sortOptions.length > 0 && (
              <SortMenu
                options={sortOptions}
                onSort={setSortRules}
                onClear={() => setSortRules([])}
              />
            )}
          </div>

          <div className="text-sm text-muted-foreground">
            {sortedData.length} {sortedData.length === 1 ? "result" : "results"}
          </div>
        </div>

        {quickFilters.length > 0 && (
          <QuickFilters
            filters={quickFilters}
            activeFilters={activeQuickFilters}
            onFilterChange={setActiveQuickFilters}
          />
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-border rounded-lg">
        <table className="w-full">
          <thead className="bg-muted border-b border-border">
            <tr>
              {selectable && (
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedItems.length === paginatedData.length && paginatedData.length > 0}
                    onChange={handleSelectAll}
                    className="rounded"
                  />
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  style={{ width: column.width }}
                >
                  <div className="flex items-center gap-2">
                    {column.label}
                    {column.sortable && (
                      <div className="flex flex-col">
                        <ChevronUp className="w-3 h-3 text-muted-foreground" />
                        <ChevronDown className="w-3 h-3 text-muted-foreground -mt-1" />
                      </div>
                    )}
                  </div>
                </th>
              ))}
              {(onEdit || onDelete || customActions) && (
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-background divide-y divide-border">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0) + ((onEdit || onDelete || customActions) ? 1 : 0)}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => (
                <tr key={item.id || index} className="hover:bg-muted/50">
                  {selectable && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => handleSelectItem(item.id)}
                        className="rounded"
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 text-sm text-foreground">
                      {column.render ? column.render(item) : item[column.key]}
                    </td>
                  ))}
                  {(onEdit || onDelete || customActions) && (
                    <td className="px-4 py-3 text-right text-sm">
                      <div className="flex items-center justify-end gap-2">
                        {customActions?.(item)}
                        {onEdit && (
                          <button
                            onClick={() => onEdit(item)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(item.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  )
}