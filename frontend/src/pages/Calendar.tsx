import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from '@heroicons/react/24/outline'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns'
import { calendarService } from '../services/calendar'
import type { CalendarEvent, EventType } from '@shared/types'
import clsx from 'clsx'
import CreateEventModal from '../components/CreateEventModal'

export default function Calendar() {
  const queryClient = useQueryClient()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showCreateEvent, setShowCreateEvent] = useState(false)

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const startDate = startOfWeek(monthStart)
  const endDate = endOfWeek(monthEnd)

  const { data: events = [] } = useQuery({
    queryKey: ['events', format(monthStart, 'yyyy-MM'), format(monthEnd, 'yyyy-MM')],
    queryFn: () =>
      calendarService.getEvents({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      }),
  })

  const getEventsForDate = (date: Date) =>
    events.filter((event) => isSameDay(new Date(event.startDate), date))

  const getEventColor = (type: EventType) => {
    const colors = {
      DEADLINE: 'bg-red-500',
      MEETING: 'bg-blue-500',
      MILESTONE: 'bg-green-500',
      REMINDER: 'bg-yellow-500',
      POST_SCHEDULE: 'bg-purple-500',
    }
    return colors[type]
  }

  const renderDays = () => {
    const days = []
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

    for (let i = 0; i < 7; i++) {
      days.push(
        <div
          key={weekDays[i]}
          className="text-center text-sm font-medium text-gray-500 py-2"
        >
          {weekDays[i]}
        </div>
      )
    }
    return days
  }

  const renderCells = () => {
    const rows = []
    let days = []
    let day = startDate

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day
        const dayEvents = getEventsForDate(currentDay)

        days.push(
          <div
            key={day.toString()}
            onClick={() => setSelectedDate(currentDay)}
            className={clsx(
              'min-h-[100px] p-2 border-b border-r cursor-pointer transition-colors',
              !isSameMonth(currentDay, currentMonth) && 'bg-gray-50 text-gray-400',
              isSameDay(currentDay, selectedDate ?? new Date(0)) && 'bg-primary-50',
              'hover:bg-gray-50'
            )}
          >
            <div className="flex items-center justify-between">
              <span
                className={clsx(
                  'inline-flex items-center justify-center w-7 h-7 text-sm rounded-full',
                  isToday(currentDay) && 'bg-primary-600 text-white font-semibold'
                )}
              >
                {format(currentDay, 'd')}
              </span>
            </div>
            <div className="mt-1 space-y-1">
              {dayEvents.slice(0, 3).map((event) => (
                <div
                  key={event.id}
                  className={clsx(
                    'text-xs px-2 py-0.5 rounded text-white truncate',
                    getEventColor(event.type)
                  )}
                  title={event.title}
                >
                  {event.title}
                </div>
              ))}
              {dayEvents.length > 3 && (
                <div className="text-xs text-gray-500 px-2">
                  +{dayEvents.length - 3} more
                </div>
              )}
            </div>
          </div>
        )
        day = addDays(day, 1)
      }
      rows.push(
        <div key={day.toString()} className="grid grid-cols-7">
          {days}
        </div>
      )
      days = []
    }
    return rows
  }

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-500 mt-1">Post schedules and deadlines</p>
        </div>
        <button
          onClick={() => setShowCreateEvent(true)}
          className="btn-primary"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Event
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-3 card">
          {/* Month Navigation */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setCurrentMonth(new Date())}
                className="btn-secondary text-sm py-1"
              >
                Today
              </button>
              <button
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Calendar */}
          <div>
            <div className="grid grid-cols-7 border-b">{renderDays()}</div>
            {renderCells()}
          </div>
        </div>

        {/* Selected Date Events */}
        <div className="card h-fit">
          <div className="p-4 border-b">
            <h3 className="font-semibold">
              {selectedDate
                ? format(selectedDate, 'MMMM d, yyyy')
                : 'Select a date'}
            </h3>
          </div>
          <div className="p-4">
            {!selectedDate ? (
              <p className="text-sm text-gray-500 text-center py-4">
                Click on a date to see events
              </p>
            ) : selectedDateEvents.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No events on this day
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDateEvents.map((event) => (
                  <div
                    key={event.id}
                    className="p-3 rounded-lg bg-gray-50"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={clsx(
                          'w-2 h-2 rounded-full',
                          getEventColor(event.type)
                        )}
                      />
                      <span className="text-xs font-medium text-gray-500 uppercase">
                        {event.type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="font-medium mt-1">{event.title}</p>
                    {event.description && (
                      <p className="text-sm text-gray-500 mt-1">
                        {event.description}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      {event.allDay
                        ? 'All day'
                        : format(new Date(event.startDate), 'h:mm a')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-4">
          {[
            { type: 'DEADLINE', label: 'Deadline', color: 'bg-red-500' },
            { type: 'MEETING', label: 'Meeting', color: 'bg-blue-500' },
            { type: 'MILESTONE', label: 'Milestone', color: 'bg-green-500' },
            { type: 'REMINDER', label: 'Reminder', color: 'bg-yellow-500' },
            { type: 'POST_SCHEDULE', label: 'Post Schedule', color: 'bg-purple-500' },
          ].map((item) => (
            <div key={item.type} className="flex items-center gap-2">
              <div className={clsx('w-3 h-3 rounded', item.color)} />
              <span className="text-sm text-gray-600">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Create Event Modal */}
      <CreateEventModal
        open={showCreateEvent}
        onClose={() => setShowCreateEvent(false)}
        initialDate={selectedDate}
      />
    </div>
  )
}
