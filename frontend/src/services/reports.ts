import api from './api'
import type { ProjectStats, CampaignReport } from '@shared/types'

export const reportService = {
  getDashboardStats: async (): Promise<ProjectStats> => {
    const response = await api.get<ProjectStats>('/reports/dashboard')
    return response.data
  },

  getCampaignReports: async (params?: {
    startDate?: string
    endDate?: string
    projectId?: string
  }): Promise<CampaignReport[]> => {
    const response = await api.get<CampaignReport[]>('/reports/campaigns', { params })
    return response.data
  },

  getTeamPerformance: async (params?: {
    startDate?: string
    endDate?: string
  }): Promise<{
    userId: string
    userName: string
    tasksCompleted: number
    tasksAssigned: number
    completionRate: number
  }[]> => {
    const response = await api.get('/reports/team-performance', { params })
    return response.data
  },

  exportReport: async (type: 'pdf' | 'csv', params?: Record<string, string>): Promise<Blob> => {
    const response = await api.get(`/reports/export/${type}`, {
      params,
      responseType: 'blob',
    })
    return response.data
  },
}
