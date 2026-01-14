import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  HashtagIcon,
  UserIcon,
  PaperAirplaneIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import { messageService } from '../services/messages'
import { useAuthStore } from '../stores/authStore'
import { useChatStore } from '../stores/chatStore'
import type { Channel, Message } from '@shared/types'
import { format, isToday, isYesterday } from 'date-fns'
import clsx from 'clsx'
import CreateChannelModal from '../components/CreateChannelModal'

export default function Messages() {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const { activeChannel, setActiveChannel, messages, setMessages } = useChatStore()
  const [messageInput, setMessageInput] = useState('')
  const [search, setSearch] = useState('')
  const [showCreateChannel, setShowCreateChannel] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { data: channels = [] } = useQuery({
    queryKey: ['channels'],
    queryFn: messageService.getChannels,
  })

  const { data: channelMessages = [] } = useQuery({
    queryKey: ['messages', activeChannel?.id],
    queryFn: () => messageService.getMessages(activeChannel!.id),
    enabled: !!activeChannel,
  })

  useEffect(() => {
    setMessages(channelMessages)
  }, [channelMessages, setMessages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessageMutation = useMutation({
    mutationFn: () => messageService.sendMessage(activeChannel!.id, messageInput),
    onSuccess: (newMessage) => {
      queryClient.invalidateQueries({ queryKey: ['messages', activeChannel?.id] })
      setMessageInput('')
    },
  })

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (messageInput.trim() && activeChannel) {
      sendMessageMutation.mutate()
    }
  }

  const formatMessageDate = (dateStr: string) => {
    const date = new Date(dateStr)
    if (isToday(date)) return format(date, 'h:mm a')
    if (isYesterday(date)) return `Yesterday at ${format(date, 'h:mm a')}`
    return format(date, 'MMM d, h:mm a')
  }

  const getChannelIcon = (channel: Channel) => {
    if (channel.type === 'DIRECT') return <UserIcon className="w-5 h-5" />
    if (channel.type === 'PROJECT') return <HashtagIcon className="w-5 h-5" />
    return <UserGroupIcon className="w-5 h-5" />
  }

  const filteredChannels = channels.filter((channel) =>
    channel.name.toLowerCase().includes(search.toLowerCase())
  )

  const projectChannels = filteredChannels.filter((c) => c.type === 'PROJECT')
  const generalChannels = filteredChannels.filter((c) => c.type === 'GENERAL' || c.type === 'CLIENT')
  const directMessages = filteredChannels.filter((c) => c.type === 'DIRECT')

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-4 lg:-m-8">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Messages</h2>
            <button
              onClick={() => setShowCreateChannel(true)}
              className="p-1 rounded-lg hover:bg-gray-100"
            >
              <PlusIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9 py-1.5 text-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-4">
          {/* Project Channels */}
          {projectChannels.length > 0 && (
            <div>
              <p className="px-2 text-xs font-semibold text-gray-500 uppercase">
                Project Channels
              </p>
              <div className="mt-1 space-y-0.5">
                {projectChannels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setActiveChannel(channel)}
                    className={clsx(
                      'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm text-left transition-colors',
                      activeChannel?.id === channel.id
                        ? 'bg-primary-50 text-primary-700'
                        : 'hover:bg-gray-100'
                    )}
                  >
                    <HashtagIcon className="w-4 h-4" />
                    <span className="truncate">{channel.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* General Channels */}
          {generalChannels.length > 0 && (
            <div>
              <p className="px-2 text-xs font-semibold text-gray-500 uppercase">
                Channels
              </p>
              <div className="mt-1 space-y-0.5">
                {generalChannels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setActiveChannel(channel)}
                    className={clsx(
                      'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm text-left transition-colors',
                      activeChannel?.id === channel.id
                        ? 'bg-primary-50 text-primary-700'
                        : 'hover:bg-gray-100'
                    )}
                  >
                    <UserGroupIcon className="w-4 h-4" />
                    <span className="truncate">{channel.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Direct Messages */}
          {directMessages.length > 0 && (
            <div>
              <p className="px-2 text-xs font-semibold text-gray-500 uppercase">
                Direct Messages
              </p>
              <div className="mt-1 space-y-0.5">
                {directMessages.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setActiveChannel(channel)}
                    className={clsx(
                      'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm text-left transition-colors',
                      activeChannel?.id === channel.id
                        ? 'bg-primary-50 text-primary-700'
                        : 'hover:bg-gray-100'
                    )}
                  >
                    <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-xs font-medium text-primary-700">
                        {channel.name.charAt(0)}
                      </span>
                    </div>
                    <span className="truncate">{channel.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {activeChannel ? (
          <>
            {/* Channel Header */}
            <div className="p-4 bg-white border-b">
              <div className="flex items-center gap-2">
                {getChannelIcon(activeChannel)}
                <h3 className="font-semibold">{activeChannel.name}</h3>
              </div>
              {activeChannel.description && (
                <p className="text-sm text-gray-500 mt-1">
                  {activeChannel.description}
                </p>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={clsx(
                    'flex gap-3',
                    message.authorId === user?.id && 'flex-row-reverse'
                  )}
                >
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-medium text-primary-700">
                      {message.author.name.charAt(0)}
                    </span>
                  </div>
                  <div
                    className={clsx(
                      'max-w-md',
                      message.authorId === user?.id && 'text-right'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{message.author.name}</span>
                      <span className="text-xs text-gray-500">
                        {formatMessageDate(message.createdAt)}
                      </span>
                    </div>
                    <div
                      className={clsx(
                        'inline-block px-4 py-2 rounded-2xl',
                        message.authorId === user?.id
                          ? 'bg-primary-600 text-white'
                          : 'bg-white'
                      )}
                    >
                      <p className="text-sm">{message.content}</p>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  className="input flex-1"
                />
                <button
                  type="submit"
                  disabled={!messageInput.trim() || sendMessageMutation.isPending}
                  className="btn-primary"
                >
                  <PaperAirplaneIcon className="w-5 h-5" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <UserGroupIcon className="w-12 h-12 text-gray-400 mx-auto" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                Select a channel
              </h3>
              <p className="text-gray-500 mt-1">
                Choose a channel or start a new conversation
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Create Channel Modal */}
      <CreateChannelModal
        open={showCreateChannel}
        onClose={() => setShowCreateChannel(false)}
      />
    </div>
  )
}
