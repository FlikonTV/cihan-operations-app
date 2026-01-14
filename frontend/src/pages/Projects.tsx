import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EllipsisVerticalIcon,
} from '@heroicons/react/24/outline'
import { Menu } from '@headlessui/react'
import toast from 'react-hot-toast'
import { projectService } from '../services/projects'
import type { ProjectStatus, PaymentStatus, DeliveryStatus } from '@shared/types'
import clsx from 'clsx'
import CreateProjectModal from '../components/CreateProjectModal'

export default function Projects() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)

  const { data: projectsData, isLoading } = useQuery({
    queryKey: ['projects', { search, status: statusFilter }],
    queryFn: () =>
      projectService.getAll({
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      }),
  })

  const deleteProjectMutation = useMutation({
    mutationFn: projectService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted')
    },
    onError: () => {
      toast.error('Failed to delete project')
    },
  })

  const getStatusColor = (status: ProjectStatus) => {
    const colors = {
      ACTIVE: 'bg-green-100 text-green-800',
      COMPLETED: 'bg-blue-100 text-blue-800',
      ON_HOLD: 'bg-yellow-100 text-yellow-800',
      CANCELLED: 'bg-red-100 text-red-800',
    }
    return colors[status]
  }

  const getPaymentStatusColor = (status: PaymentStatus) => {
    const colors = {
      PENDING: 'bg-gray-100 text-gray-800',
      MOBILIZATION: 'bg-yellow-100 text-yellow-800',
      BALANCE: 'bg-blue-100 text-blue-800',
      PAID: 'bg-green-100 text-green-800',
    }
    return colors[status]
  }

  const getDeliveryStatusColor = (status: DeliveryStatus) => {
    const colors = {
      NOT_STARTED: 'bg-gray-100 text-gray-800',
      ONGOING: 'bg-blue-100 text-blue-800',
      DELIVERED: 'bg-green-100 text-green-800',
    }
    return colors[status]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects & Campaigns</h1>
          <p className="text-gray-500 mt-1">Manage your client campaigns and projects</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-5 h-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-40"
          >
            <option value="all">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : !projectsData?.data?.length ? (
        <div className="card p-12 text-center">
          <h3 className="text-lg font-medium text-gray-900">No projects found</h3>
          <p className="text-gray-500 mt-2">
            Get started by creating your first project
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary mt-4"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectsData.data.map((project) => (
            <div key={project.id} className="card hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Link
                      to={`/projects/${project.id}`}
                      className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                    >
                      {project.name}
                    </Link>
                    <p className="text-sm text-gray-500 mt-1">{project.clientName}</p>
                  </div>
                  <Menu as="div" className="relative">
                    <Menu.Button className="p-1 rounded-lg hover:bg-gray-100">
                      <EllipsisVerticalIcon className="w-5 h-5 text-gray-400" />
                    </Menu.Button>
                    <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-10">
                      <Menu.Item>
                        {({ active }) => (
                          <Link
                            to={`/projects/${project.id}`}
                            className={clsx(
                              'block px-4 py-2 text-sm',
                              active ? 'bg-gray-50' : ''
                            )}
                          >
                            View Details
                          </Link>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={() => deleteProjectMutation.mutate(project.id)}
                            className={clsx(
                              'block w-full text-left px-4 py-2 text-sm text-red-600',
                              active ? 'bg-red-50' : ''
                            )}
                          >
                            Delete
                          </button>
                        )}
                      </Menu.Item>
                    </Menu.Items>
                  </Menu>
                </div>

                {project.description && (
                  <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                    {project.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 mt-4">
                  <span className={clsx('px-2 py-1 text-xs font-medium rounded-full', getStatusColor(project.status))}>
                    {project.status}
                  </span>
                  <span className={clsx('px-2 py-1 text-xs font-medium rounded-full', getPaymentStatusColor(project.paymentStatus))}>
                    {project.paymentStatus}
                  </span>
                  <span className={clsx('px-2 py-1 text-xs font-medium rounded-full', getDeliveryStatusColor(project.deliveryStatus))}>
                    {project.deliveryStatus.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="flex -space-x-2">
                    {project.members?.slice(0, 3).map((member) => (
                      <div
                        key={member.id}
                        className="w-8 h-8 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center"
                        title={member.name}
                      >
                        <span className="text-xs font-medium text-primary-700">
                          {member.name.charAt(0)}
                        </span>
                      </div>
                    ))}
                    {project.members?.length > 3 && (
                      <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                        <span className="text-xs font-medium text-gray-600">
                          +{project.members.length - 3}
                        </span>
                      </div>
                    )}
                  </div>
                  {project.budget && (
                    <span className="text-sm font-medium text-gray-900">
                      ${project.budget.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      <CreateProjectModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  )
}
