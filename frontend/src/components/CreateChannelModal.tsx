import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { messageService } from '../services/messages'
import type { CreateChannelInput, ChannelType } from '@shared/types'

interface Props {
  open: boolean
  onClose: () => void
}

const CHANNEL_TYPES: { value: ChannelType; label: string }[] = [
  { value: 'GENERAL', label: 'General' },
  { value: 'PROJECT', label: 'Project' },
  { value: 'CLIENT', label: 'Client' },
]

export default function CreateChannelModal({ open, onClose }: Props) {
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateChannelInput>({
    defaultValues: {
      type: 'GENERAL',
      memberIds: [],
    },
  })

  const mutation = useMutation({
    mutationFn: messageService.createChannel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels'] })
      toast.success('Channel created successfully')
      reset()
      onClose()
    },
    onError: () => {
      toast.error('Failed to create channel')
    },
  })

  const onSubmit = (data: CreateChannelInput) => {
    mutation.mutate(data)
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
                    Create Channel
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
                    <label className="label">Channel Name</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., marketing-team"
                      {...register('name', { required: 'Channel name is required' })}
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">Channel Type</label>
                    <select className="input" {...register('type')}>
                      {CHANNEL_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label">Description</label>
                    <textarea
                      className="input resize-none"
                      rows={2}
                      placeholder="What's this channel about? (optional)"
                      {...register('description')}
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
                      {mutation.isPending ? 'Creating...' : 'Create Channel'}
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
