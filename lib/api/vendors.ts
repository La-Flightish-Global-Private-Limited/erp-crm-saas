import { apiClient } from '../api-client'

export interface Vendor {
  id: number
  name: string
  email?: string
  phone?: string
  address?: string
  status?: string
  rating?: number
  createdAt?: string
  updatedAt?: string
}

export const vendorsApi = {
  getAll: async () => {
    const response = await apiClient.get<Vendor[]>('/vendors')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Vendor>(`/vendors/${id}`)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  create: async (vendor: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Vendor>('/vendors', vendor)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, vendor: Partial<Vendor>) => {
    const response = await apiClient.put<Vendor>(`/vendors/${id}`, vendor)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/vendors/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
