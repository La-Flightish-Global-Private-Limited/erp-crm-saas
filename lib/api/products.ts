import { apiClient } from '../api-client'

export interface Product {
  id: number
  name: string
  sku?: string
  description?: string
  price: number
  cost?: number
  category?: string
  stock?: number
  createdAt?: string
  updatedAt?: string
}

export const productsApi = {
  getAll: async () => {
    const response = await apiClient.get<Product[]>('/products')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  getById: async (id: number) => {
    const response = await apiClient.get<Product>(`/products/${id}`)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  create: async (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Product>('/products', product)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, product: Partial<Product>) => {
    const response = await apiClient.put<Product>(`/products/${id}`, product)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/products/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
