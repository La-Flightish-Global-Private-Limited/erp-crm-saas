import { apiClient } from '../api-client'

export interface PurchaseOrder {
  id: number
  vendorId?: number
  poNumber?: string
  status: string
  totalAmount: number
  items?: any[]
  createdAt?: string
  updatedAt?: string
}

export const purchaseOrdersApi = {
  getAll: async () => {
    const response = await apiClient.get<PurchaseOrder[]>('/purchase-orders')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  create: async (po: Omit<PurchaseOrder, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<PurchaseOrder>('/purchase-orders', po)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, po: Partial<PurchaseOrder>) => {
    const response = await apiClient.put<PurchaseOrder>(`/purchase-orders/${id}`, po)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/purchase-orders/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
