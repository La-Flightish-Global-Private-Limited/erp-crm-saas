import { apiClient } from '../api-client'

export interface Customer {
  id: number
  name: string
  email?: string
  phone?: string
  company?: string
  address?: string
  status?: string
  createdAt?: string
  updatedAt?: string
}

export const customersApi = {
  getAll: async () => {
    const response = await apiClient.get<Customer[]>('/customers')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Customer>(`/customers/${id}`)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  create: async (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Customer>('/customers', customer)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, customer: Partial<Customer>) => {
    const response = await apiClient.put<Customer>(`/customers/${id}`, customer)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/customers/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
