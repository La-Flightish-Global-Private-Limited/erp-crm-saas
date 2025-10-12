import { apiClient } from '../api-client'

export interface Subscription {
  id: number
  customerId?: number
  planName?: string
  status: string
  amount: number
  billingCycle?: string
  nextBillingDate?: string
  createdAt?: string
  updatedAt?: string
}

export const subscriptionsApi = {
  getAll: async () => {
    const response = await apiClient.get<Subscription[]>('/subscriptions')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  create: async (subscription: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Subscription>('/subscriptions', subscription)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, subscription: Partial<Subscription>) => {
    const response = await apiClient.put<Subscription>(`/subscriptions/${id}`, subscription)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  cancel: async (id: number) => {
    const response = await apiClient.post(`/subscriptions/${id}/cancel`, {})
    if (response.error) throw new Error(response.error)
  },
}
