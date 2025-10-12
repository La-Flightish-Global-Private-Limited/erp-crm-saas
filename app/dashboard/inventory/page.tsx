"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { inventoryApi } from "@/lib/api"
import type { Product, Warehouse, StockMovement } from "@/lib/inventory"
import { EnhancedDataTable, type Column } from "@/components/ui/enhanced-data-table"
import type { FilterField } from "@/components/ui/advanced-filter"
import type { QuickFilter } from "@/components/ui/quick-filters"
import { BulkActions } from "@/components/ui/bulk-actions"
import { InventoryAnalytics } from "@/components/charts/inventory-analytics"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function InventoryPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [activeTab, setActiveTab] = useState("products")
  const [isProductModalOpen, setIsProductModalOpen] = useState(false)
  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false)
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [formData, setFormData] = useState<any>({})

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/auth/login")
      return
    }
    setUser(currentUser)
    loadData()
  }, [router])

  const loadData = async () => {
    try {
      const [productsData, warehousesData, movementsData] = await Promise.all([
        inventoryApi.getProducts(),
        inventoryApi.getWarehouses(),
        inventoryApi.getMovements()
      ])
      setProducts(productsData)
      setWarehouses(warehousesData)
      setMovements(movementsData)
    } catch (error) {
      console.error("Failed to load inventory data:", error)
    }
  }



  const handleAddProduct = () => {
    setEditingProduct(null)
    setFormData({
      status: "active",
      stockQuantity: 0,
      reorderLevel: 10,
      unitPrice: 0,
      costPrice: 0,
    })
    setIsProductModalOpen(true)
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setFormData(product)
    setIsProductModalOpen(true)
  }

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        await inventoryApi.deleteProduct(id)
        await loadData()
      } catch (error) {
        console.error("Failed to delete product:", error)
      }
    }
  }

  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedItems.length} product(s)?`)) {
      try {
        await Promise.all(selectedItems.map(id => inventoryApi.deleteProduct(id)))
        setSelectedItems([])
        await loadData()
      } catch (error) {
        console.error("Failed to delete products:", error)
      }
    }
  }

  const handleExport = () => {
    const dataToExport = selectedItems.length > 0 ? products.filter((p) => selectedItems.includes(p.id)) : products

    const csv = [
      ["SKU", "Name", "Category", "Stock", "Unit Price", "Cost Price", "Warehouse", "Status"],
      ...dataToExport.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.stockQuantity.toString(),
        p.unitPrice.toString(),
        p.costPrice.toString(),
        p.warehouse,
        p.status,
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `inventory-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingProduct) {
        await inventoryApi.updateProduct(editingProduct.id, formData)
      } else {
        await inventoryApi.createProduct({ ...formData, tenantId: user.tenantId })
      }
      setIsProductModalOpen(false)
      await loadData()
    } catch (error) {
      console.error("Failed to save product:", error)
    }
  }

  const handleStockMovement = (product: Product) => {
    setSelectedProduct(product)
    setFormData({ warehouse: product.warehouse, quantity: 1 })
    setIsMovementModalOpen(true)
  }

  const handleMovementSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProduct) return

    try {
      await inventoryApi.createMovement({
        tenantId: user.tenantId,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        createdBy: user.name,
        ...formData,
      })
      setIsMovementModalOpen(false)
      await loadData()
    } catch (error) {
      console.error("Failed to create movement:", error)
    }
  }

  const handleWarehouseSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await inventoryApi.createWarehouse({ ...formData, tenantId: user.tenantId, status: "active" })
      setIsWarehouseModalOpen(false)
      await loadData()
    } catch (error) {
      console.error("Failed to create warehouse:", error)
    }
  }

  if (!user) return null

  const lowStockProducts = products.filter(p => p.stockQuantity <= p.reorderLevel)
  const totalInventoryValue = products.reduce((sum, p) => sum + p.stockQuantity * p.unitPrice, 0)

  const productColumns: Column<Product>[] = [
    {
      key: "sku",
      label: "SKU",
      sortable: true,
    },
    {
      key: "name",
      label: "Name",
      sortable: true,
    },
    {
      key: "category",
      label: "Category",
      sortable: true,
    },
    {
      key: "stockQuantity",
      label: "Stock",
      sortable: true,
      render: (product) => (
        <span
          className={
            product.stockQuantity <= product.reorderLevel ? "font-semibold text-red-600 dark:text-red-400" : ""
          }
        >
          {product.stockQuantity}
          {product.stockQuantity <= product.reorderLevel && " ⚠️"}
        </span>
      ),
    },
    {
      key: "unitPrice",
      label: "Unit Price",
      sortable: true,
      render: (product) => `$${product.unitPrice.toFixed(2)}`,
    },
    {
      key: "warehouse",
      label: "Warehouse",
      sortable: true,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (product) => (
        <span
          className={`px-2 py-1 rounded text-xs ${
            product.status === "active"
              ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {product.status.toUpperCase()}
        </span>
      ),
    },
  ]

  const productFilterFields: FilterField[] = [
    {
      key: "category",
      label: "Category",
      type: "text",
    },
    {
      key: "warehouse",
      label: "Warehouse",
      type: "select",
      options: warehouses.map((w) => ({ label: w.name, value: w.name })),
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
        { label: "Discontinued", value: "discontinued" },
      ],
    },
    {
      key: "unitPrice",
      label: "Unit Price",
      type: "number",
    },
    {
      key: "stockQuantity",
      label: "Stock Quantity",
      type: "number",
    },
  ]

  const productQuickFilters: QuickFilter[] = [
    {
      key: "active",
      label: "Active",
      count: products.filter(p => p.status === "active").length,
    },
    {
      key: "low_stock",
      label: "Low Stock",
      count: lowStockProducts.length,
    },
    {
      key: "inactive",
      label: "Inactive",
      count: products.filter(p => p.status === "inactive").length,
    },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">Inventory Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card p-6 rounded-lg border border-border-2">
          <div className="text-sm text-foreground/70">Total Products</div>
          <div className="text-3xl font-bold text-foreground mt-2">{products.length}</div>
        </div>
        <div className="bg-card p-6 rounded-lg border border-border-2">
          <div className="text-sm text-foreground/70">Low Stock Items</div>
          <div className="text-3xl font-bold text-red-600 dark:text-red-400 mt-2">{lowStockProducts.length}</div>
        </div>
        <div className="bg-card p-6 rounded-lg border border-border-2">
          <div className="text-sm text-foreground/70">Total Inventory Value</div>
          <div className="text-3xl font-bold text-foreground mt-2">${totalInventoryValue.toFixed(2)}</div>
        </div>
      </div>

      <div className="bg-card rounded-lg border border-border-2">
        <div className="border-b border-border-2">
          <div className="flex space-x-8 px-6">
            {["products", "warehouses", "movements", "analytics"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? "border-primary text-primary"
                    : "border-transparent text-foreground/70 hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === "products" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={handleAddProduct}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Add Product
                </button>
              </div>

              <EnhancedDataTable
                data={products}
                columns={productColumns}
                searchKeys={["sku", "name", "category"]}
                filterFields={productFilterFields}
                quickFilters={productQuickFilters}
                onEdit={handleEditProduct}
                onDelete={handleDeleteProduct}
                selectable
                selectedItems={selectedItems}
                onSelectionChange={setSelectedItems}
                customActions={(product) => (
                  <button
                    onClick={() => handleStockMovement(product)}
                    className="text-blue-600 dark:text-blue-400 hover:underline mr-2"
                  >
                    Stock
                  </button>
                )}
              />

              {selectedItems.length > 0 && (
                <BulkActions
                  selectedCount={selectedItems.length}
                  onDelete={handleBulkDelete}
                  onExport={handleExport}
                  onClearSelection={() => setSelectedItems([])}
                />
              )}
            </div>
          )}

          {activeTab === "warehouses" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setFormData({})
                    setIsWarehouseModalOpen(true)
                  }}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                >
                  Add Warehouse
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                        Location
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                        Capacity
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-2">
                    {warehouses.map((warehouse) => (
                      <tr key={warehouse.id} className="hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm text-foreground">{warehouse.name}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{warehouse.location}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{warehouse.capacity.toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm">
                          <span
                            className={`px-2 py-1 rounded text-xs ${
                              warehouse.status === "active"
                                ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                : "bg-muted text-foreground"
                            }`}
                          >
                            {warehouse.status.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "movements" && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Quantity</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                      Warehouse
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">Reason</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground/70 uppercase">
                      Created By
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-2">
                  {movements.map((movement) => (
                    <tr key={movement.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm text-foreground">
                        {new Date(movement.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{movement.productName}</td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            movement.type === "in"
                              ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                              : movement.type === "out"
                                ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                : "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                          }`}
                        >
                          {movement.type.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{movement.quantity}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{movement.warehouse}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{movement.reason}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{movement.createdBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="bg-card p-6 rounded-lg border border-border-2">
              <h3 className="text-lg font-semibold mb-4">Inventory Analytics</h3>
              <p className="text-muted-foreground">Analytics charts will load here...</p>
            </div>
          )}
        </div>
      </div>

      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">
                {editingProduct ? "Edit Product" : "Add Product"}
              </h2>
            </div>
            <form onSubmit={handleProductSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku || ""}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ""}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={formData.category || ""}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Warehouse *</label>
                  <select
                    required
                    value={formData.warehouse || ""}
                    onChange={(e) => setFormData({ ...formData, warehouse: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select warehouse</option>
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.name}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Unit Price *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={formData.unitPrice || ""}
                    onChange={(e) => setFormData({ ...formData, unitPrice: Number.parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Cost Price *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={formData.costPrice || ""}
                    onChange={(e) => setFormData({ ...formData, costPrice: Number.parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={formData.stockQuantity || ""}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: Number.parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Reorder Level *</label>
                  <input
                    type="number"
                    required
                    value={formData.reorderLevel || ""}
                    onChange={(e) => setFormData({ ...formData, reorderLevel: Number.parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Status *</label>
                <select
                  required
                  value={formData.status || "active"}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="discontinued">Discontinued</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingProduct ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isWarehouseModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">Add Warehouse</h2>
            </div>
            <form onSubmit={handleWarehouseSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Warehouse Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Location *</label>
                <input
                  type="text"
                  required
                  value={formData.location || ""}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Capacity *</label>
                <input
                  type="number"
                  required
                  value={formData.capacity || ""}
                  onChange={(e) => setFormData({ ...formData, capacity: Number.parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsWarehouseModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isMovementModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-border-2">
              <h2 className="text-xl font-semibold text-foreground">Stock Movement - {selectedProduct.name}</h2>
            </div>
            <form onSubmit={handleMovementSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Movement Type *</label>
                <select
                  required
                  value={formData.type || ""}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                >
                  <option value="">Select type</option>
                  <option value="in">Stock In</option>
                  <option value="out">Stock Out</option>
                  <option value="adjustment">Adjustment</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Quantity *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.quantity || ""}
                  onChange={(e) => setFormData({ ...formData, quantity: Number.parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Warehouse *</label>
                <select
                  required
                  value={formData.warehouse || ""}
                  onChange={(e) => setFormData({ ...formData, warehouse: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.name}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Reason *</label>
                <textarea
                  required
                  value={formData.reason || ""}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsMovementModalOpen(false)}
                  className="px-4 py-2 border border-2-input rounded-lg text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  Record Movement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}