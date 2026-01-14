import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { taskService } from '../services/projects'
import type { CreateTaskInput, TaskPriority, TaskLabel } from '@shared/types'

interface Props {
  open: boolean
  onClose: () => void
  projectId: string
}

const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
const LABELS: TaskLabel[] = ['DESIGN', 'CONTENT', 'SOCIAL_MEDIA', 'VIDEO', 'ANALYTICS', 'OTHER']

export default function CreateTaskModal({ open, onClose, projectId }: Props) {
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTaskInput>({
    defaultValues: {
      priority: 'MEDIUM',
      projectId,
    },
  })

  const mutation = useMutation({
    mutationFn: taskService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
      toast.success('Task created successfully')
      reset()
      onClose()
    },
    onError: () => {
      toast.error('Failed to create task')
    },
  })

  const onSubmit = (data: CreateTaskInput) => {
    mutation.mutate({ ...data, projectId })
  }

  return (
    <Transition appear show={open} as={Fragment}>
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
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
                <div className="flex items-center justify-between mb-6">
                  <Dialog.Title className="text-lg font-semibold">
                    Create New Task
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-gray-100"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="label">Task Title</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="Enter task title"
                      {...register('title', { required: 'Task title is required' })}
                    />
                    {errors.title && (
                      <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">Description</label>
                    <textarea
                      className="input resize-none"
                      rows={3}
                      placeholder="Task description (optional)"
                      {...register('description')}
                    />
                  </div>

                  <div>
                    <label className="label">Priority</label>
                    <select className="input" {...register('priority')}>
                      {PRIORITIES.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label">Labels</label>
                    <div className="flex flex-wrap gap-2">
                      {LABELS.map((label) => (
                        <label
                          key={label}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            value={label}
                            {...register('labels')}
                            className="rounded text-primary-600"
                          />
                          <span className="text-sm">{label.replace('_', ' ')}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="label">Due Date</label>
                    <input
                      type="date"
                      className="input"
                      {...register('dueDate')}
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={mutation.isPending}
                      className="btn-primary"
                    >
                      {mutation.isPending ? 'Creating...' : 'Create Task'}
                    </button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}
