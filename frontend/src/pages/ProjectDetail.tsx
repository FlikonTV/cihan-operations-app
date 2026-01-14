import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd'
import {
  ArrowLeftIcon,
  PlusIcon,
  EllipsisVerticalIcon,
  ClockIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
import { Menu } from '@headlessui/react'
import toast from 'react-hot-toast'
import { projectService, taskService } from '../services/projects'
import type { Task, TaskStatus, TaskPriority } from '@shared/types'
import clsx from 'clsx'
import { format } from 'date-fns'
import CreateTaskModal from '../components/CreateTaskModal'
import TaskDetailModal from '../components/TaskDetailModal'

const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'TODO', title: 'To Do', color: 'bg-gray-500' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-500' },
  { id: 'REVIEW', title: 'Review', color: 'bg-yellow-500' },
  { id: 'COMPLETED', title: 'Completed', color: 'bg-green-500' },
]

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [showCreateTask, setShowCreateTask] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getById(id!),
    enabled: !!id,
  })

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks', id],
    queryFn: () => taskService.getByProject(id!),
    enabled: !!id,
  })

  const reorderMutation = useMutation({
    mutationFn: (data: { tasks: { id: string; status: string; order: number }[] }) =>
      taskService.reorder(id!, data.tasks),
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] })
      toast.error('Failed to update task')
    },
  })

  const deleteTaskMutation = useMutation({
    mutationFn: taskService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] })
      toast.success('Task deleted')
    },
  })

  const getTasksByStatus = (status: TaskStatus) =>
    tasks.filter((task) => task.status === status).sort((a, b) => a.order - b.order)

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result

    if (!destination) return
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    const task = tasks.find((t) => t.id === draggableId)
    if (!task) return

    const newStatus = destination.droppableId as TaskStatus
    const tasksInNewColumn = getTasksByStatus(newStatus).filter(
      (t) => t.id !== draggableId
    )

    // Calculate new order
    let newOrder: number
    if (destination.index === 0) {
      newOrder = tasksInNewColumn.length > 0 ? tasksInNewColumn[0].order - 1 : 0
    } else if (destination.index >= tasksInNewColumn.length) {
      newOrder =
        tasksInNewColumn.length > 0
          ? tasksInNewColumn[tasksInNewColumn.length - 1].order + 1
          : 0
    } else {
      const prevTask = tasksInNewColumn[destination.index - 1]
      const nextTask = tasksInNewColumn[destination.index]
      newOrder = (prevTask.order + nextTask.order) / 2
    }

    // Optimistic update
    queryClient.setQueryData<Task[]>(['tasks', id], (old) =>
      old?.map((t) =>
        t.id === draggableId ? { ...t, status: newStatus, order: newOrder } : t
      )
    )

    reorderMutation.mutate({
      tasks: [{ id: draggableId, status: newStatus, order: newOrder }],
    })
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

  if (projectLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900">Project not found</h2>
        <Link to="/projects" className="text-primary-600 hover:underline mt-2 inline-block">
          Back to Projects
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/projects"
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            <p className="text-gray-500">{project.clientName}</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreateTask(true)}
          className="btn-primary"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Task
        </button>
      </div>

      {/* Task Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {COLUMNS.map((column) => (
            <div key={column.id} className="card bg-gray-50">
              <div className="p-4 border-b bg-white rounded-t-xl">
                <div className="flex items-center gap-2">
                  <div className={clsx('w-3 h-3 rounded-full', column.color)} />
                  <h3 className="font-semibold">{column.title}</h3>
                  <span className="ml-auto text-sm text-gray-500">
                    {getTasksByStatus(column.id).length}
                  </span>
                </div>
              </div>
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={clsx(
                      'p-2 min-h-[200px] transition-colors',
                      snapshot.isDraggingOver && 'bg-gray-100'
                    )}
                  >
                    {getTasksByStatus(column.id).map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={clsx(
                              'bg-white rounded-lg p-4 mb-2 shadow-sm border cursor-pointer hover:shadow-md transition-shadow',
                              snapshot.isDragging && 'shadow-lg'
                            )}
                            onClick={() => setSelectedTask(task)}
                          >
                            <div className="flex items-start justify-between">
                              <h4 className="font-medium text-gray-900 text-sm">
                                {task.title}
                              </h4>
                              <Menu as="div" className="relative">
                                <Menu.Button
                                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                                  className="p-1 rounded hover:bg-gray-100"
                                >
                                  <EllipsisVerticalIcon className="w-4 h-4 text-gray-400" />
                                </Menu.Button>
                                <Menu.Items className="absolute right-0 mt-1 w-36 bg-white rounded-lg shadow-lg border z-10">
                                  <Menu.Item>
                                    {({ active }) => (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          deleteTaskMutation.mutate(task.id)
                                        }}
                                        className={clsx(
                                          'block w-full text-left px-3 py-2 text-sm text-red-600',
                                          active && 'bg-red-50'
                                        )}
                                      >
                                        Delete
                                      </button>
                                    )}
                                  </Menu.Item>
                                </Menu.Items>
                              </Menu>
                            </div>

                            {task.description && (
                              <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                                {task.description}
                              </p>
                            )}

                            <div className="flex flex-wrap gap-1 mt-3">
                              <span
                                className={clsx(
                                  'px-2 py-0.5 text-xs font-medium rounded',
                                  getPriorityColor(task.priority)
                                )}
                              >
                                {task.priority}
                              </span>
                              {task.labels?.map((label) => (
                                <span
                                  key={label}
                                  className="px-2 py-0.5 text-xs font-medium rounded bg-purple-100 text-purple-600"
                                >
                                  {label}
                                </span>
                              ))}
                            </div>

                            <div className="flex items-center justify-between mt-3 pt-3 border-t">
                              {task.dueDate && (
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                  <ClockIcon className="w-3 h-3" />
                                  {format(new Date(task.dueDate), 'MMM d')}
                                </div>
                              )}
                              {task.assignee && (
                                <div className="flex items-center gap-1">
                                  <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                                    <span className="text-xs font-medium text-primary-700">
                                      {task.assignee.name.charAt(0)}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {/* Create Task Modal */}
      <CreateTaskModal
        open={showCreateTask}
        onClose={() => setShowCreateTask(false)}
        projectId={id!}
      />

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  )
}
