import { apiClient } from '../api-client'

export interface Order {
  id: number
  customerId?: number
  orderNumber?: string
  status: string
  totalAmount: number
  items?: any[]
  createdAt?: string
  updatedAt?: string
}

// Demo data fallback
function getDemoOrders(): Order[] {
  return [
    {
      id: 1,
      customerId: 1,
      orderNumber: 'ORD-001',
      status: 'delivered',
      totalAmount: 2642,
      items: [{
        id: '1',
        productId: '1',
        productName: 'Laptop Computer',
        sku: 'PROD-001',
        quantity: 2,
        unitPrice: 1200,
        discount: 0,
        total: 2400
      }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 2,
      customerId: 2,
      orderNumber: 'ORD-002',
      status: 'processing',
      totalAmount: 1965,
      items: [{
        id: '2',
        productId: '2',
        productName: 'Office Chair',
        sku: 'PROD-002',
        quantity: 5,
        unitPrice: 350,
        discount: 0,
        total: 1750
      }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]
}

export const ordersApi = {
  getAll: async () => {
    const response = await apiClient.get<Order[]>('/orders')
    if (response.error) {
      // Fallback to demo data when backend is not available
      if (response.error.includes('Failed to fetch') || response.error.includes('Network error')) {
        return getDemoOrders()
      }
      throw new Error(response.error)
    }
    return response.data || []
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Order>(`/orders/${id}`)
    if (response.error) {
      if (response.error.includes('Failed to fetch') || response.error.includes('Network error')) {
        const demoOrders = getDemoOrders()
        const order = demoOrders.find(o => o.id === id)
        if (order) return order
      }
      throw new Error(response.error)
    }
    return response.data!
  },

  create: async (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Order>('/orders', order)
    if (response.error) {
      if (response.error.includes('Failed to fetch') || response.error.includes('Network error')) {
        // Return mock created order for demo
        return {
          ...order,
          id: Date.now(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        } as Order
      }
      throw new Error(response.error)
    }
    return response.data!
  },

  update: async (id: number, order: Partial<Order>) => {
    const response = await apiClient.put<Order>(`/orders/${id}`, order)
    if (response.error) {
      if (response.error.includes('Failed to fetch') || response.error.includes('Network error')) {
        // Return mock updated order for demo
        return { ...order, id, updatedAt: new Date().toISOString() } as Order
      }
      throw new Error(response.error)
    }
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/orders/${id}`)
    if (response.error) {
      if (response.error.includes('Failed to fetch') || response.error.includes('Network error')) {
        // Return success for demo
        return
      }
      throw new Error(response.error)
    }
  },
}
