export interface Product {
  id: string
  tenantId: string
  sku: string
  name: string
  description: string
  category: string
  unitPrice: number
  costPrice: number
  stockQuantity: number
  reorderLevel: number
  warehouse: string
  barcode?: string
  status: "active" | "inactive" | "discontinued"
  createdAt: string
  updatedAt: string
}

export interface StockMovement {
  id: string
  tenantId: string
  productId: string
  productName: string
  type: "in" | "out" | "adjustment"
  quantity: number
  warehouse: string
  reason: string
  reference?: string
  createdBy: string
  createdAt: string
}

export interface Warehouse {
  id: string
  tenantId: string
  name: string
  location: string
  capacity: number
  status: "active" | "inactive"
  createdAt: string
}

export interface ProductLocation {
  id: string
  tenantId: string
  productId: string
  warehouseId: string
  warehouseName: string
  quantity: number
  reorderLevel: number
  lastUpdated: string
}

export interface StockTransfer {
  id: string
  tenantId: string
  productId: string
  productName: string
  fromWarehouseId: string
  fromWarehouseName: string
  toWarehouseId: string
  toWarehouseName: string
  quantity: number
  status: "pending" | "in_transit" | "completed" | "cancelled"
  requestedBy: string
  requestedAt: string
  completedAt?: string
  notes?: string
}

const STORAGE_KEYS = {
  PRODUCTS: "erp_products",
  STOCK_MOVEMENTS: "erp_stock_movements",
  WAREHOUSES: "erp_warehouses",
  PRODUCT_LOCATIONS: "erp_product_locations",
  STOCK_TRANSFERS: "erp_stock_transfers",
}

// Products
export function getProducts(tenantId: string): Product[] {
  const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || "[]")
  return products.filter((p: Product) => p.tenantId === tenantId)
}

export function getProduct(id: string): Product | null {
  const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || "[]")
  return products.find((p: Product) => p.id === id) || null
}

export function createProduct(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Product {
  const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || "[]")
  const newProduct: Product = {
    ...product,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  products.push(newProduct)
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products))
  return newProduct
}

export function updateProduct(id: string, updates: Partial<Product>): Product | null {
  const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || "[]")
  const index = products.findIndex((p: Product) => p.id === id)
  if (index === -1) return null

  products[index] = {
    ...products[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products))
  return products[index]
}

export function deleteProduct(id: string): boolean {
  const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || "[]")
  const filtered = products.filter((p: Product) => p.id !== id)
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered))
  return filtered.length < products.length
}

export function getLowStockProducts(tenantId: string): Product[] {
  const products = getProducts(tenantId)
  return products.filter((p) => p.stockQuantity <= p.reorderLevel && p.status === "active")
}

// Stock Movements
export function getStockMovements(tenantId: string): StockMovement[] {
  const movements = JSON.parse(localStorage.getItem(STORAGE_KEYS.STOCK_MOVEMENTS) || "[]")
  return movements.filter((m: StockMovement) => m.tenantId === tenantId)
}

export function createStockMovement(movement: Omit<StockMovement, "id" | "createdAt">): StockMovement {
  const movements = JSON.parse(localStorage.getItem(STORAGE_KEYS.STOCK_MOVEMENTS) || "[]")
  const newMovement: StockMovement = {
    ...movement,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  movements.push(newMovement)
  localStorage.setItem(STORAGE_KEYS.STOCK_MOVEMENTS, JSON.stringify(movements))

  // Update product stock quantity
  const product = getProduct(movement.productId)
  if (product) {
    let newQuantity = product.stockQuantity
    if (movement.type === "in") {
      newQuantity += movement.quantity
    } else if (movement.type === "out") {
      newQuantity -= movement.quantity
    } else if (movement.type === "adjustment") {
      newQuantity = movement.quantity
    }
    updateProduct(movement.productId, { stockQuantity: Math.max(0, newQuantity) })
  }

  return newMovement
}

// Warehouses
export function getWarehouses(tenantId: string): Warehouse[] {
  const warehouses = JSON.parse(localStorage.getItem(STORAGE_KEYS.WAREHOUSES) || "[]")
  return warehouses.filter((w: Warehouse) => w.tenantId === tenantId)
}

export function createWarehouse(warehouse: Omit<Warehouse, "id" | "createdAt">): Warehouse {
  const warehouses = JSON.parse(localStorage.getItem(STORAGE_KEYS.WAREHOUSES) || "[]")
  const newWarehouse: Warehouse = {
    ...warehouse,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  warehouses.push(newWarehouse)
  localStorage.setItem(STORAGE_KEYS.WAREHOUSES, JSON.stringify(warehouses))
  return newWarehouse
}

export function updateWarehouse(id: string, updates: Partial<Warehouse>): Warehouse | null {
  const warehouses = JSON.parse(localStorage.getItem(STORAGE_KEYS.WAREHOUSES) || "[]")
  const index = warehouses.findIndex((w: Warehouse) => w.id === id)
  if (index === -1) return null

  warehouses[index] = { ...warehouses[index], ...updates }
  localStorage.setItem(STORAGE_KEYS.WAREHOUSES, JSON.stringify(warehouses))
  return warehouses[index]
}

export function deleteWarehouse(id: string): boolean {
  const warehouses = JSON.parse(localStorage.getItem(STORAGE_KEYS.WAREHOUSES) || "[]")
  const filtered = warehouses.filter((w: Warehouse) => w.id !== id)
  localStorage.setItem(STORAGE_KEYS.WAREHOUSES, JSON.stringify(filtered))
  return filtered.length < warehouses.length
}

export function getProductLocations(tenantId: string, productId?: string): ProductLocation[] {
  if (typeof window === "undefined") return []
  const locations = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCT_LOCATIONS) || "[]")
  let filtered = locations.filter((l: ProductLocation) => l.tenantId === tenantId)
  if (productId) {
    filtered = filtered.filter((l: ProductLocation) => l.productId === productId)
  }
  return filtered
}

export function createProductLocation(location: Omit<ProductLocation, "id" | "lastUpdated">): ProductLocation {
  if (typeof window === "undefined") return location as ProductLocation
  const locations = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCT_LOCATIONS) || "[]")
  const newLocation: ProductLocation = {
    ...location,
    id: Date.now().toString(),
    lastUpdated: new Date().toISOString(),
  }
  locations.push(newLocation)
  localStorage.setItem(STORAGE_KEYS.PRODUCT_LOCATIONS, JSON.stringify(locations))
  return newLocation
}

export function updateProductLocation(id: string, updates: Partial<ProductLocation>): ProductLocation | null {
  if (typeof window === "undefined") return null
  const locations = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCT_LOCATIONS) || "[]")
  const index = locations.findIndex((l: ProductLocation) => l.id === id)
  if (index === -1) return null

  locations[index] = {
    ...locations[index],
    ...updates,
    lastUpdated: new Date().toISOString(),
  }
  localStorage.setItem(STORAGE_KEYS.PRODUCT_LOCATIONS, JSON.stringify(locations))
  return locations[index]
}

export function getProductTotalStock(tenantId: string, productId: string): number {
  const locations = getProductLocations(tenantId, productId)
  return locations.reduce((sum, loc) => sum + loc.quantity, 0)
}

export function getLowStockByLocation(tenantId: string): ProductLocation[] {
  const locations = getProductLocations(tenantId)
  return locations.filter((loc) => loc.quantity <= loc.reorderLevel)
}

export function getStockTransfers(tenantId: string, status?: StockTransfer["status"]): StockTransfer[] {
  if (typeof window === "undefined") return []
  const transfers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STOCK_TRANSFERS) || "[]")
  let filtered = transfers.filter((t: StockTransfer) => t.tenantId === tenantId)
  if (status) {
    filtered = filtered.filter((t: StockTransfer) => t.status === status)
  }
  return filtered.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime())
}

export function createStockTransfer(transfer: Omit<StockTransfer, "id" | "requestedAt">): StockTransfer {
  if (typeof window === "undefined") return transfer as StockTransfer
  const transfers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STOCK_TRANSFERS) || "[]")
  const newTransfer: StockTransfer = {
    ...transfer,
    id: Date.now().toString(),
    requestedAt: new Date().toISOString(),
  }
  transfers.push(newTransfer)
  localStorage.setItem(STORAGE_KEYS.STOCK_TRANSFERS, JSON.stringify(transfers))
  return newTransfer
}

export function updateStockTransfer(id: string, updates: Partial<StockTransfer>): StockTransfer | null {
  if (typeof window === "undefined") return null
  const transfers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STOCK_TRANSFERS) || "[]")
  const index = transfers.findIndex((t: StockTransfer) => t.id === id)
  if (index === -1) return null

  const transfer = transfers[index]
  transfers[index] = { ...transfer, ...updates }

  if (updates.status === "completed" && transfer.status !== "completed") {
    transfers[index].completedAt = new Date().toISOString()

    // Decrease quantity at source location
    const fromLocations = getProductLocations(transfer.tenantId, transfer.productId)
    const fromLocation = fromLocations.find((l) => l.warehouseId === transfer.fromWarehouseId)
    if (fromLocation) {
      updateProductLocation(fromLocation.id, {
        quantity: Math.max(0, fromLocation.quantity - transfer.quantity),
      })
    }

    // Increase quantity at destination location
    const toLocation = fromLocations.find((l) => l.warehouseId === transfer.toWarehouseId)
    if (toLocation) {
      updateProductLocation(toLocation.id, {
        quantity: toLocation.quantity + transfer.quantity,
      })
    } else {
      // Create new location if it doesn't exist
      const warehouse = getWarehouses(transfer.tenantId).find((w) => w.id === transfer.toWarehouseId)
      if (warehouse) {
        createProductLocation({
          tenantId: transfer.tenantId,
          productId: transfer.productId,
          warehouseId: transfer.toWarehouseId,
          warehouseName: warehouse.name,
          quantity: transfer.quantity,
          reorderLevel: 10,
        })
      }
    }
  }

  localStorage.setItem(STORAGE_KEYS.STOCK_TRANSFERS, JSON.stringify(transfers))
  return transfers[index]
}

// Initialize with sample data
export function initializeInventoryData(tenantId: string) {
  const products = getProducts(tenantId)
  if (products.length === 0) {
    // Create sample warehouses
    createWarehouse({
      tenantId,
      name: "Main Warehouse",
      location: "New York, NY",
      capacity: 10000,
      status: "active",
    })

    // Create sample products
    const sampleProducts = [
      {
        tenantId,
        sku: "PROD-001",
        name: "Laptop Computer",
        description: "High-performance business laptop",
        category: "Electronics",
        unitPrice: 1200,
        costPrice: 800,
        stockQuantity: 45,
        reorderLevel: 10,
        warehouse: "Main Warehouse",
        status: "active" as const,
      },
      {
        tenantId,
        sku: "PROD-002",
        name: "Office Chair",
        description: "Ergonomic office chair",
        category: "Furniture",
        unitPrice: 350,
        costPrice: 200,
        stockQuantity: 8,
        reorderLevel: 15,
        warehouse: "Main Warehouse",
        status: "active" as const,
      },
      {
        tenantId,
        sku: "PROD-003",
        name: "Wireless Mouse",
        description: "Bluetooth wireless mouse",
        category: "Electronics",
        unitPrice: 45,
        costPrice: 25,
        stockQuantity: 120,
        reorderLevel: 30,
        warehouse: "Main Warehouse",
        status: "active" as const,
      },
    ]

    sampleProducts.forEach((product) => createProduct(product))
  }
}
