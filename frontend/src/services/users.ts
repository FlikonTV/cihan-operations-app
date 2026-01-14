import api from './api'
import type { User, UserRole, PaginatedResponse } from '@shared/types'

export const userService = {
  getAll: async (params?: {
    page?: number
    limit?: number
    role?: UserRole
    search?: string
  }): Promise<PaginatedResponse<User>> => {
    const response = await api.get<PaginatedResponse<User>>('/users', { params })
    return response.data
  },

  getById: async (id: string): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`)
    return response.data
  },

  update: async (id: string, data: Partial<User>): Promise<User> => {
    const response = await api.patch<User>(`/users/${id}`, data)
    return response.data
  },

  updateRole: async (id: string, role: UserRole): Promise<User> => {
    const response = await api.patch<User>(`/users/${id}/role`, { role })
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`)
  },

  invite: async (data: { email: string; role: UserRole }): Promise<void> => {
    await api.post('/users/invite', data)
  },
}
