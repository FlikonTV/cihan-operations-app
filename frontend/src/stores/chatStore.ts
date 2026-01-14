import { create } from 'zustand'
import type { Channel, Message } from '@shared/types'

interface ChatState {
  channels: Channel[]
  activeChannel: Channel | null
  messages: Message[]
  setChannels: (channels: Channel[]) => void
  setActiveChannel: (channel: Channel | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  addChannel: (channel: Channel) => void
  updateChannel: (id: string, updates: Partial<Channel>) => void
}

export const useChatStore = create<ChatState>((set) => ({
  channels: [],
  activeChannel: null,
  messages: [],
  setChannels: (channels) => set({ channels }),
  setActiveChannel: (channel) => set({ activeChannel: channel }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  addChannel: (channel) =>
    set((state) => ({
      channels: [...state.channels, channel],
    })),
  updateChannel: (id, updates) =>
    set((state) => ({
      channels: state.channels.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),
}))
