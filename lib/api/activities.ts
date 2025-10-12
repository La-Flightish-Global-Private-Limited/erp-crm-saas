// Contact & Lead Activities API Service
import { apiClient } from '../api-client'

export interface ContactActivity {
  id: string
  contactId: string
  tenantId: string
  type: 'email' | 'call' | 'meeting' | 'note' | 'task' | 'whatsapp' | 'social' | 'status_change'
  title: string
  description: string
  direction?: 'inbound' | 'outbound'
  duration?: number
  metadata?: Record<string, any>
  createdBy: string
  createdAt: string
}

export interface LeadActivity {
  id: string
  leadId: string
  tenantId: string
  type: 'email' | 'call' | 'meeting' | 'note' | 'status_change' | 'score_change' | 'assignment'
  title: string
  description: string
  metadata?: Record<string, any>
  createdBy: string
  createdAt: string
}

export const activitiesApi = {
  // Contact Activities
  getContactActivities: async (contactId: string) => {
    const response = await apiClient.get<ContactActivity[]>(`/contacts/${contactId}/activities`)
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  createContactActivity: async (contactId: string, activity: Omit<ContactActivity, 'id' | 'createdAt' | 'tenantId' | 'contactId'>) => {
    const response = await apiClient.post<ContactActivity>(`/contacts/${contactId}/activities`, activity)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  // Lead Activities
  getLeadActivities: async (leadId: string) => {
    const response = await apiClient.get<LeadActivity[]>(`/leads/${leadId}/activities`)
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  createLeadActivity: async (leadId: string, activity: Omit<LeadActivity, 'id' | 'createdAt' | 'tenantId' | 'leadId'>) => {
    const response = await apiClient.post<LeadActivity>(`/leads/${leadId}/activities`, activity)
    if (response.error) throw new Error(response.error)
    return response.data!
  },
}
