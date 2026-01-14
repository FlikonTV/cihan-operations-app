import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowDownTrayIcon,
  ChartBarIcon,
  UserGroupIcon,
  FolderIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import { reportService } from '../services/reports'
import { format, subDays } from 'date-fns'
import clsx from 'clsx'

export default function Reports() {
  const [dateRange, setDateRange] = useState({
    startDate: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  })

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: reportService.getDashboardStats,
  })

  const { data: campaignReports } = useQuery({
    queryKey: ['campaign-reports', dateRange],
    queryFn: () => reportService.getCampaignReports(dateRange),
  })

  const { data: teamPerformance } = useQuery({
    queryKey: ['team-performance', dateRange],
    queryFn: () => reportService.getTeamPerformance(dateRange),
  })

  const handleExport = async (type: 'pdf' | 'csv') => {
    try {
      const blob = await reportService.exportReport(type, dateRange)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `report-${format(new Date(), 'yyyy-MM-dd')}.${type}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-500 mt-1">Campaign progress and analytics</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) =>
                setDateRange({ ...dateRange, startDate: e.target.value })
              }
              className="input text-sm py-1.5"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) =>
                setDateRange({ ...dateRange, endDate: e.target.value })
              }
              className="input text-sm py-1.5"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('csv')}
              className="btn-secondary text-sm"
            >
              <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
              CSV
            </button>
            <button
              onClick={() => handleExport('pdf')}
              className="btn-primary text-sm"
            >
              <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
              PDF
            </button>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Projects</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats?.totalProjects ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500">
              <FolderIcon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Projects</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats?.activeProjects ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-yellow-500">
              <ChartBarIcon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Tasks</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats?.totalTasks ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-purple-500">
              <CheckCircleIcon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Team Members</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {teamPerformance?.length ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-500">
              <UserGroupIcon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Campaign Progress */}
        <div className="card">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Campaign Progress</h2>
          </div>
          <div className="p-6">
            {!campaignReports?.length ? (
              <p className="text-gray-500 text-center py-8">No campaign data</p>
            ) : (
              <div className="space-y-4">
                {campaignReports.map((report) => (
                  <div key={report.projectId} className="p-4 rounded-lg bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{report.projectName}</h4>
                      <span className="text-sm text-gray-500">
                        {report.taskStats.completionRate}% complete
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${report.taskStats.completionRate}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-gray-500">
                      <span>{report.taskStats.completed} completed</span>
                      <span>{report.taskStats.total} total tasks</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Team Performance */}
        <div className="card">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Team Performance</h2>
          </div>
          <div className="p-6">
            {!teamPerformance?.length ? (
              <p className="text-gray-500 text-center py-8">No team data</p>
            ) : (
              <div className="space-y-4">
                {teamPerformance.map((member) => (
                  <div
                    key={member.userId}
                    className="flex items-center justify-between p-4 rounded-lg bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-700">
                          {member.userName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{member.userName}</p>
                        <p className="text-sm text-gray-500">
                          {member.tasksCompleted} / {member.tasksAssigned} tasks
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-primary-600">
                        {member.completionRate}%
                      </p>
                      <p className="text-xs text-gray-500">completion rate</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Status Breakdown */}
      {stats?.tasksByStatus && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-6">Task Status Breakdown</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(stats.tasksByStatus).map(([status, count]) => {
              const colors: Record<string, string> = {
                TODO: 'bg-gray-100 border-gray-300',
                IN_PROGRESS: 'bg-blue-50 border-blue-300',
                REVIEW: 'bg-yellow-50 border-yellow-300',
                COMPLETED: 'bg-green-50 border-green-300',
              }
              return (
                <div
                  key={status}
                  className={clsx(
                    'p-4 rounded-lg border-2 text-center',
                    colors[status] || 'bg-gray-50 border-gray-200'
                  )}
                >
                  <p className="text-3xl font-bold text-gray-900">{count}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {status.replace('_', ' ')}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
