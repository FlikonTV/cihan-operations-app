import { useQuery } from '@tanstack/react-query'
import {
  FolderIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ArrowTrendingUpIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline'
import { reportService } from '../services/reports'
import { projectService } from '../services/projects'
import { calendarService } from '../services/calendar'
import { useAuthStore } from '../stores/authStore'
import { format, isToday, isTomorrow, addDays } from 'date-fns'
import clsx from 'clsx'

export default function Dashboard() {
  const { user } = useAuthStore()

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: reportService.getDashboardStats,
  })

  const { data: projectsData } = useQuery({
    queryKey: ['projects', { limit: 5 }],
    queryFn: () => projectService.getAll({ limit: 5 }),
  })

  const { data: upcomingEvents } = useQuery({
    queryKey: ['upcoming-events'],
    queryFn: () =>
      calendarService.getEvents({
        startDate: new Date().toISOString(),
        endDate: addDays(new Date(), 7).toISOString(),
      }),
  })

  const statCards = [
    {
      title: 'Total Projects',
      value: stats?.totalProjects ?? 0,
      icon: FolderIcon,
      color: 'bg-blue-500',
    },
    {
      title: 'Active Projects',
      value: stats?.activeProjects ?? 0,
      icon: ClockIcon,
      color: 'bg-yellow-500',
    },
    {
      title: 'Completed',
      value: stats?.completedProjects ?? 0,
      icon: CheckCircleIcon,
      color: 'bg-green-500',
    },
    {
      title: 'Total Tasks',
      value: stats?.totalTasks ?? 0,
      icon: ArrowTrendingUpIcon,
      color: 'bg-purple-500',
    },
  ]

  const formatEventDate = (dateStr: string) => {
    const date = new Date(dateStr)
    if (isToday(date)) return 'Today'
    if (isTomorrow(date)) return 'Tomorrow'
    return format(date, 'MMM d')
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0]}!
        </h1>
        <p className="text-gray-500 mt-1">
          Here's what's happening with your campaigns today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={clsx('p-3 rounded-lg', stat.color)}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Projects */}
        <div className="card">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Campaign Overview</h2>
          </div>
          <div className="p-6">
            {!projectsData?.data?.length ? (
              <p className="text-gray-500 text-center py-8">No campaigns yet</p>
            ) : (
              <div className="space-y-4">
                {projectsData.data.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={clsx(
                          'w-3 h-3 rounded-full',
                          project.status === 'ACTIVE' && 'bg-green-500',
                          project.status === 'ON_HOLD' && 'bg-yellow-500',
                          project.status === 'COMPLETED' && 'bg-blue-500',
                          project.status === 'CANCELLED' && 'bg-red-500'
                        )}
                      />
                      <div>
                        <p className="font-medium">{project.name}</p>
                        <p className="text-sm text-gray-500">{project.clientName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={clsx(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          project.deliveryStatus === 'DELIVERED' && 'bg-green-100 text-green-800',
                          project.deliveryStatus === 'ONGOING' && 'bg-blue-100 text-blue-800',
                          project.deliveryStatus === 'NOT_STARTED' && 'bg-gray-100 text-gray-800'
                        )}
                      >
                        {project.deliveryStatus.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Events & Reminders */}
        <div className="card">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Notifications & Reminders</h2>
          </div>
          <div className="p-6">
            {!upcomingEvents?.length ? (
              <p className="text-gray-500 text-center py-8">No upcoming events</p>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.slice(0, 5).map((event) => (
                  <div
                    key={event.id}
                    className="flex items-start gap-4 p-4 rounded-lg bg-gray-50"
                  >
                    <div
                      className={clsx(
                        'p-2 rounded-lg',
                        event.type === 'DEADLINE' && 'bg-red-100',
                        event.type === 'MEETING' && 'bg-blue-100',
                        event.type === 'MILESTONE' && 'bg-green-100',
                        event.type === 'REMINDER' && 'bg-yellow-100',
                        event.type === 'POST_SCHEDULE' && 'bg-purple-100'
                      )}
                    >
                      {event.type === 'DEADLINE' ? (
                        <ExclamationCircleIcon className="w-5 h-5 text-red-600" />
                      ) : (
                        <CalendarDaysIcon
                          className={clsx(
                            'w-5 h-5',
                            event.type === 'MEETING' && 'text-blue-600',
                            event.type === 'MILESTONE' && 'text-green-600',
                            event.type === 'REMINDER' && 'text-yellow-600',
                            event.type === 'POST_SCHEDULE' && 'text-purple-600'
                          )}
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-gray-500">{event.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatEventDate(event.startDate)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {format(new Date(event.startDate), 'h:mm a')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Status Overview */}
      {stats?.tasksByStatus && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-6">Task Status Overview</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(stats.tasksByStatus).map(([status, count]) => (
              <div key={status} className="text-center p-4 rounded-lg bg-gray-50">
                <p className="text-2xl font-bold text-gray-900">{count}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {status.replace('_', ' ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
