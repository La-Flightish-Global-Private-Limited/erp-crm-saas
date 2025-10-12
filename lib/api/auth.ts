// Auth API Service
import { apiClient } from '../api-client'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
}

export interface AuthResponse {
  token: string
  user: {
    id: number
    email: string
    firstName: string
    lastName: string
  }
}

export const authApi = {
  login: async (credentials: LoginRequest) => {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials)
    if (response.error) throw new Error(response.error)
    if (response.data?.token) {
      apiClient.setToken(response.data.token)
    }
    return response.data!
  },

  register: async (data: RegisterRequest) => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data)
    if (response.error) throw new Error(response.error)
    if (response.data?.token) {
      apiClient.setToken(response.data.token)
    }
    return response.data!
  },

  logout: () => {
    apiClient.clearToken()
  },
}
