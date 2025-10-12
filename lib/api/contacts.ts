// Contacts API Service
import { apiClient } from '../api-client'

export interface Contact {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  company?: string
  position?: string
  address?: string
  city?: string
  country?: string
  notes?: string
  createdAt?: string
  updatedAt?: string
}

export const contactsApi = {
  getAll: async () => {
    const response = await apiClient.get<Contact[]>('/contacts')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  getById: async (id: string) => {
    const response = await apiClient.get<Contact>(`/contacts/${id}`)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  create: async (contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Contact>('/contacts', contact)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: string, contact: Partial<Contact>) => {
    const response = await apiClient.put<Contact>(`/contacts/${id}`, contact)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/contacts/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
