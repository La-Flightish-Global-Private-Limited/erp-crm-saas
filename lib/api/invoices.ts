import { apiClient } from '../api-client'

export interface Invoice {
  id: number
  customerId?: number
  invoiceNumber?: string
  status: string
  totalAmount: number
  dueDate?: string
  createdAt?: string
  updatedAt?: string
}

export const invoicesApi = {
  getAll: async () => {
    const response = await apiClient.get<Invoice[]>('/invoices')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Invoice>(`/invoices/${id}`)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  create: async (invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Invoice>('/invoices', invoice)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, invoice: Partial<Invoice>) => {
    const response = await apiClient.put<Invoice>(`/invoices/${id}`, invoice)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/invoices/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
