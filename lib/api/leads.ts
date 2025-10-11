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
    return apiClient.get<Lead[]>('/leads')
  },

  getById: async (id: number) => {
    return apiClient.get<Lead>(`/leads/${id}`)
  },

  create: async (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    return apiClient.post<Lead>('/leads', lead)
  },

  update: async (id: number, lead: Partial<Lead>) => {
    return apiClient.put<Lead>(`/leads/${id}`, lead)
  },

  delete: async (id: number) => {
    return apiClient.delete(`/leads/${id}`)
  },
}
