import { Fragment, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import {
  XMarkIcon,
  ClockIcon,
  UserIcon,
  PaperClipIcon,
  ChatBubbleLeftIcon,
} from '@heroicons/react/24/outline'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { taskService } from '../services/projects'
import type { Task, TaskStatus, TaskPriority } from '@shared/types'
import { format } from 'date-fns'
import clsx from 'clsx'

interface Props {
  task: Task
  onClose: () => void
}

const STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED']
const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

export default function TaskDetailModal({ task, onClose }: Props) {
  const queryClient = useQueryClient()
  const [comment, setComment] = useState('')

  const updateMutation = useMutation({
    mutationFn: (data: Partial<Task>) => taskService.update(task.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      toast.success('Task updated')
    },
    onError: () => {
      toast.error('Failed to update task')
    },
  })

  const addCommentMutation = useMutation({
    mutationFn: () => taskService.addComment(task.id, comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      setComment('')
      toast.success('Comment added')
    },
    onError: () => {
      toast.error('Failed to add comment')
    },
  })

  const handleStatusChange = (status: TaskStatus) => {
    updateMutation.mutate({ status })
  }

  const handlePriorityChange = (priority: TaskPriority) => {
    updateMutation.mutate({ priority })
  }

  const getPriorityColor = (priority: TaskPriority) => {
    const colors = {
      LOW: 'bg-gray-100 text-gray-600',
      MEDIUM: 'bg-blue-100 text-blue-600',
      HIGH: 'bg-orange-100 text-orange-600',
      URGENT: 'bg-red-100 text-red-600',
    }
    return colors[priority]
  }

  const getStatusColor = (status: TaskStatus) => {
    const colors = {
      TODO: 'bg-gray-100 text-gray-600',
      IN_PROGRESS: 'bg-blue-100 text-blue-600',
      REVIEW: 'bg-yellow-100 text-yellow-600',
      COMPLETED: 'bg-green-100 text-green-600',
    }
    return colors[status]
  }

  return (
    <Transition appear show={true} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all">
                <div className="flex items-center justify-between p-6 border-b">
                  <Dialog.Title className="text-lg font-semibold">
                    Task Details
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-gray-100"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Title */}
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {task.title}
                    </h2>
                    {task.description && (
                      <p className="text-gray-600 mt-2">{task.description}</p>
                    )}
                  </div>

                  {/* Status & Priority */}
                  <div className="flex flex-wrap gap-4">
                    <div>
                      <label className="label">Status</label>
                      <div className="flex gap-2 mt-1">
                        {STATUSES.map((status) => (
                          <button
                            key={status}
                            onClick={() => handleStatusChange(status)}
                            className={clsx(
                              'px-3 py-1 text-sm font-medium rounded-full transition-colors',
                              task.status === status
                                ? getStatusColor(status)
                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                            )}
                          >
                            {status.replace('_', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="label">Priority</label>
                      <div className="flex gap-2 mt-1">
                        {PRIORITIES.map((priority) => (
                          <button
                            key={priority}
                            onClick={() => handlePriorityChange(priority)}
                            className={clsx(
                              'px-3 py-1 text-sm font-medium rounded-full transition-colors',
                              task.priority === priority
                                ? getPriorityColor(priority)
                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                            )}
                          >
                            {priority}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-4">
                    {task.dueDate && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <ClockIcon className="w-5 h-5" />
                        <span>Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                    {task.assignee && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <UserIcon className="w-5 h-5" />
                        <span>Assigned to: {task.assignee.name}</span>
                      </div>
                    )}
                  </div>

                  {/* Labels */}
                  {task.labels && task.labels.length > 0 && (
                    <div>
                      <label className="label">Labels</label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {task.labels.map((label) => (
                          <span
                            key={label}
                            className="px-3 py-1 text-sm font-medium rounded-full bg-purple-100 text-purple-600"
                          >
                            {label.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Attachments */}
                  {task.attachments && task.attachments.length > 0 && (
                    <div>
                      <label className="label flex items-center gap-2">
                        <PaperClipIcon className="w-4 h-4" />
                        Attachments
                      </label>
                      <div className="mt-2 space-y-2">
                        {task.attachments.map((attachment) => (
                          <a
                            key={attachment.id}
                            href={attachment.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 hover:bg-gray-100"
                          >
                            <PaperClipIcon className="w-4 h-4 text-gray-400" />
                            <span className="text-sm">{attachment.name}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Comments */}
                  <div>
                    <label className="label flex items-center gap-2">
                      <ChatBubbleLeftIcon className="w-4 h-4" />
                      Comments ({task.comments?.length ?? 0})
                    </label>
                    <div className="mt-2 space-y-3">
                      {task.comments?.map((comment) => (
                        <div key={comment.id} className="p-3 rounded-lg bg-gray-50">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">
                              {comment.author.name}
                            </span>
                            <span className="text-xs text-gray-500">
                              {format(new Date(comment.createdAt), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{comment.content}</p>
                        </div>
                      ))}
                    </div>

                    {/* Add Comment */}
                    <div className="mt-4 flex gap-2">
                      <input
                        type="text"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Add a comment..."
                        className="input flex-1"
                      />
                      <button
                        onClick={() => addCommentMutation.mutate()}
                        disabled={!comment.trim() || addCommentMutation.isPending}
                        className="btn-primary"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}
