// Contacts API Service
import { apiClient } from '../api-client'

export interface Contact {
  id: number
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
    return apiClient.get<Contact[]>('/contacts')
  },

  getById: async (id: number) => {
    return apiClient.get<Contact>(`/contacts/${id}`)
  },

  create: async (contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>) => {
    return apiClient.post<Contact>('/contacts', contact)
  },

  update: async (id: number, contact: Partial<Contact>) => {
    return apiClient.put<Contact>(`/contacts/${id}`, contact)
  },

  delete: async (id: number) => {
    return apiClient.delete(`/contacts/${id}`)
  },
}
