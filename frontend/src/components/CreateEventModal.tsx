import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { calendarService } from '../services/calendar'
import type { CreateEventInput, EventType } from '@shared/types'
import { format } from 'date-fns'

interface Props {
  open: boolean
  onClose: () => void
  initialDate?: Date | null
}

const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: 'DEADLINE', label: 'Deadline' },
  { value: 'MEETING', label: 'Meeting' },
  { value: 'MILESTONE', label: 'Milestone' },
  { value: 'REMINDER', label: 'Reminder' },
  { value: 'POST_SCHEDULE', label: 'Post Schedule' },
]

export default function CreateEventModal({ open, onClose, initialDate }: Props) {
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateEventInput>({
    defaultValues: {
      type: 'REMINDER',
      startDate: initialDate ? format(initialDate, "yyyy-MM-dd'T'HH:mm") : '',
      allDay: false,
    },
  })

  const mutation = useMutation({
    mutationFn: calendarService.createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
      toast.success('Event created successfully')
      reset()
      onClose()
    },
    onError: () => {
      toast.error('Failed to create event')
    },
  })

  const onSubmit = (data: CreateEventInput) => {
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
                    Create Event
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
                    <label className="label">Event Title</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="Enter event title"
                      {...register('title', { required: 'Event title is required' })}
                    />
                    {errors.title && (
                      <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">Event Type</label>
                    <select className="input" {...register('type')}>
                      {EVENT_TYPES.map((type) => (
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
                      placeholder="Event description (optional)"
                      {...register('description')}
                    />
                  </div>

                  <div>
                    <label className="label">Start Date & Time</label>
                    <input
                      type="datetime-local"
                      className="input"
                      {...register('startDate', { required: 'Start date is required' })}
                    />
                    {errors.startDate && (
                      <p className="mt-1 text-sm text-red-500">{errors.startDate.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">End Date & Time (optional)</label>
                    <input
                      type="datetime-local"
                      className="input"
                      {...register('endDate')}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="allDay"
                      className="rounded text-primary-600"
                      {...register('allDay')}
                    />
                    <label htmlFor="allDay" className="text-sm text-gray-600">
                      All day event
                    </label>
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
                      {mutation.isPending ? 'Creating...' : 'Create Event'}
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
