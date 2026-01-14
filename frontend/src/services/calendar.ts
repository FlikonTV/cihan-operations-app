import api from './api'
import type { CalendarEvent, CreateEventInput } from '@shared/types'

export const calendarService = {
  getEvents: async (params?: {
    startDate?: string
    endDate?: string
    projectId?: string
    type?: string
  }): Promise<CalendarEvent[]> => {
    const response = await api.get<CalendarEvent[]>('/events', { params })
    return response.data
  },

  getEvent: async (id: string): Promise<CalendarEvent> => {
    const response = await api.get<CalendarEvent>(`/events/${id}`)
    return response.data
  },

  createEvent: async (data: CreateEventInput): Promise<CalendarEvent> => {
    const response = await api.post<CalendarEvent>('/events', data)
    return response.data
  },

  updateEvent: async (id: string, data: Partial<CreateEventInput>): Promise<CalendarEvent> => {
    const response = await api.patch<CalendarEvent>(`/events/${id}`, data)
    return response.data
  },

  deleteEvent: async (id: string): Promise<void> => {
    await api.delete(`/events/${id}`)
  },
}
