import { apiClient } from '../api-client'

export interface InventoryItem {
  id: number
  productId?: number
  quantity: number
  location?: string
  status?: string
  createdAt?: string
  updatedAt?: string
}

export const inventoryApi = {
  getAll: async () => {
    const response = await apiClient.get<InventoryItem[]>('/inventory')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  create: async (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<InventoryItem>('/inventory', item)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, item: Partial<InventoryItem>) => {
    const response = await apiClient.put<InventoryItem>(`/inventory/${id}`, item)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/inventory/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
