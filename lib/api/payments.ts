import { apiClient } from '../api-client'

export interface Payment {
  id: number
  invoiceId?: number
  amount: number
  method?: string
  status?: string
  transactionId?: string
  createdAt?: string
  updatedAt?: string
}

export const paymentsApi = {
  getAll: async () => {
    const response = await apiClient.get<Payment[]>('/payments')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  create: async (payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Payment>('/payments', payment)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, payment: Partial<Payment>) => {
    const response = await apiClient.put<Payment>(`/payments/${id}`, payment)
    if (response.error) throw new Error(response.error)
    return response.data!
  },
}
