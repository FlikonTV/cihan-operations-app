import api from './api'
import type {
  Project,
  CreateProjectInput,
  Task,
  CreateTaskInput,
  UpdateTaskInput,
  PaginatedResponse,
  ActivityLog,
} from '@shared/types'

export const projectService = {
  getAll: async (params?: {
    page?: number
    limit?: number
    status?: string
    search?: string
  }): Promise<PaginatedResponse<Project>> => {
    const response = await api.get<PaginatedResponse<Project>>('/projects', { params })
    return response.data
  },

  getById: async (id: string): Promise<Project> => {
    const response = await api.get<Project>(`/projects/${id}`)
    return response.data
  },

  create: async (data: CreateProjectInput): Promise<Project> => {
    const response = await api.post<Project>('/projects', data)
    return response.data
  },

  update: async (id: string, data: Partial<CreateProjectInput>): Promise<Project> => {
    const response = await api.patch<Project>(`/projects/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`)
  },

  addMember: async (projectId: string, userId: string): Promise<void> => {
    await api.post(`/projects/${projectId}/members`, { userId })
  },

  removeMember: async (projectId: string, userId: string): Promise<void> => {
    await api.delete(`/projects/${projectId}/members/${userId}`)
  },

  getActivities: async (projectId: string): Promise<ActivityLog[]> => {
    const response = await api.get<ActivityLog[]>(`/projects/${projectId}/activities`)
    return response.data
  },
}

export const taskService = {
  getByProject: async (projectId: string): Promise<Task[]> => {
    const response = await api.get<Task[]>(`/projects/${projectId}/tasks`)
    return response.data
  },

  getById: async (id: string): Promise<Task> => {
    const response = await api.get<Task>(`/tasks/${id}`)
    return response.data
  },

  create: async (data: CreateTaskInput): Promise<Task> => {
    const response = await api.post<Task>('/tasks', data)
    return response.data
  },

  update: async (id: string, data: UpdateTaskInput): Promise<Task> => {
    const response = await api.patch<Task>(`/tasks/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`)
  },

  reorder: async (projectId: string, tasks: { id: string; status: string; order: number }[]): Promise<void> => {
    await api.post(`/projects/${projectId}/tasks/reorder`, { tasks })
  },

  addComment: async (taskId: string, content: string): Promise<void> => {
    await api.post(`/tasks/${taskId}/comments`, { content })
  },
}
