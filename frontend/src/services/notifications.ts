import api from './api'
import type { Notification } from '@shared/types'

export const notificationService = {
  getAll: async (): Promise<Notification[]> => {
    const response = await api.get<Notification[]>('/notifications')
    return response.data
  },

  markAsRead: async (id: string): Promise<void> => {
    await api.patch(`/notifications/${id}/read`)
  },

  markAllAsRead: async (): Promise<void> => {
    await api.post('/notifications/read-all')
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/notifications/${id}`)
  },

  getSettings: async (): Promise<{
    emailNotifications: boolean
    taskAssigned: boolean
    taskDueSoon: boolean
    mentions: boolean
    projectUpdates: boolean
  }> => {
    const response = await api.get('/notifications/settings')
    return response.data
  },

  updateSettings: async (data: {
    emailNotifications?: boolean
    taskAssigned?: boolean
    taskDueSoon?: boolean
    mentions?: boolean
    projectUpdates?: boolean
  }): Promise<void> => {
    await api.patch('/notifications/settings', data)
  },
}
