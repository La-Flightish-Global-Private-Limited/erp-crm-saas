import { apiClient } from '../api-client'

export interface Quote {
  id: number
  customerId?: number
  quoteNumber?: string
  status: string
  totalAmount: number
  validUntil?: string
  items?: any[]
  createdAt?: string
  updatedAt?: string
}

export const quotesApi = {
  getAll: async () => {
    const response = await apiClient.get<Quote[]>('/quotes')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Quote>(`/quotes/${id}`)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  create: async (quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Quote>('/quotes', quote)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, quote: Partial<Quote>) => {
    const response = await apiClient.put<Quote>(`/quotes/${id}`, quote)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/quotes/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
