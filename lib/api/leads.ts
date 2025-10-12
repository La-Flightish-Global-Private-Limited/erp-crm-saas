// Leads API Service
import { apiClient } from '../api-client'

export interface Lead {
  id: number
  name: string
  email: string
  phone?: string
  company?: string
  source?: string
  status: string
  score?: number
  notes?: string
  createdAt?: string
  updatedAt?: string
}

export const leadsApi = {
  getAll: async () => {
    const response = await apiClient.get<Lead[]>('/leads')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Lead>(`/leads/${id}`)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  create: async (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Lead>('/leads', lead)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, lead: Partial<Lead>) => {
    const response = await apiClient.put<Lead>(`/leads/${id}`, lead)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/leads/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
