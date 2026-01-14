import api from './api'
import type { Channel, Message, CreateChannelInput } from '@shared/types'

export const messageService = {
  getChannels: async (): Promise<Channel[]> => {
    const response = await api.get<Channel[]>('/channels')
    return response.data
  },

  getChannel: async (id: string): Promise<Channel> => {
    const response = await api.get<Channel>(`/channels/${id}`)
    return response.data
  },

  createChannel: async (data: CreateChannelInput): Promise<Channel> => {
    const response = await api.post<Channel>('/channels', data)
    return response.data
  },

  updateChannel: async (id: string, data: Partial<CreateChannelInput>): Promise<Channel> => {
    const response = await api.patch<Channel>(`/channels/${id}`, data)
    return response.data
  },

  deleteChannel: async (id: string): Promise<void> => {
    await api.delete(`/channels/${id}`)
  },

  getMessages: async (channelId: string, params?: { before?: string; limit?: number }): Promise<Message[]> => {
    const response = await api.get<Message[]>(`/channels/${channelId}/messages`, { params })
    return response.data
  },

  sendMessage: async (channelId: string, content: string, mentions?: string[]): Promise<Message> => {
    const response = await api.post<Message>(`/channels/${channelId}/messages`, { content, mentions })
    return response.data
  },

  deleteMessage: async (messageId: string): Promise<void> => {
    await api.delete(`/messages/${messageId}`)
  },

  getOrCreateDM: async (userId: string): Promise<Channel> => {
    const response = await api.post<Channel>('/channels/dm', { userId })
    return response.data
  },
}
