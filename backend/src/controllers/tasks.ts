import { Request, Response, NextFunction } from 'express'
import { PrismaClient } from '@prisma/client'
import { AppError } from '../middleware/errorHandler'

const prisma = new PrismaClient()

export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const task = await prisma.task.findUnique({
      where: { id: req.params.id },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        attachments: true,
        comments: {
          include: {
            author: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!task) {
      throw new AppError('Task not found', 404)
    }

    res.json(task)
  } catch (error) {
    next(error)
  }
}

export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { title, description, projectId, priority, labels, dueDate, assigneeId } = req.body

    // Get the highest order in the TODO column
    const maxOrder = await prisma.task.aggregate({
      where: { projectId, status: 'TODO' },
      _max: { order: true },
    })

    const task = await prisma.task.create({
      data: {
        title,
        description,
        projectId,
        priority: priority || 'MEDIUM',
        labels: labels || [],
        dueDate: dueDate ? new Date(dueDate) : undefined,
        assigneeId,
        createdById: req.user!.id,
        order: (maxOrder._max.order || 0) + 1,
      },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    })

    // Log activity
    await prisma.activityLog.create({
      data: {
        type: 'TASK_CREATED',
        description: `Created task "${title}"`,
        userId: req.user!.id,
        projectId,
        taskId: task.id,
      },
    })

    // Create notification if assigned
    if (assigneeId && assigneeId !== req.user!.id) {
      await prisma.notification.create({
        data: {
          type: 'TASK_ASSIGNED',
          title: 'New task assigned',
          message: `You have been assigned to "${title}"`,
          userId: assigneeId,
          linkUrl: `/projects/${projectId}`,
        },
      })
    }

    res.status(201).json(task)
  } catch (error) {
    next(error)
  }
}

export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { title, description, status, priority, labels, dueDate, assigneeId, order } = req.body

    const existingTask = await prisma.task.findUnique({
      where: { id: req.params.id },
    })

    if (!existingTask) {
      throw new AppError('Task not found', 404)
    }

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        title,
        description,
        status,
        priority,
        labels,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        assigneeId,
        order,
      },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    })

    // Log activity
    let activityType = 'TASK_UPDATED'
    let description_log = `Updated task "${task.title}"`

    if (status && status !== existingTask.status) {
      activityType = 'TASK_MOVED'
      description_log = `Moved task "${task.title}" to ${status}`
    }

    if (assigneeId && assigneeId !== existingTask.assigneeId) {
      activityType = 'TASK_ASSIGNED'
      const assignee = await prisma.user.findUnique({ where: { id: assigneeId } })
      description_log = `Assigned "${task.title}" to ${assignee?.name}`

      // Notify new assignee
      if (assigneeId !== req.user!.id) {
        await prisma.notification.create({
          data: {
            type: 'TASK_ASSIGNED',
            title: 'Task assigned to you',
            message: `You have been assigned to "${task.title}"`,
            userId: assigneeId,
            linkUrl: `/projects/${task.projectId}`,
          },
        })
      }
    }

    await prisma.activityLog.create({
      data: {
        type: activityType as any,
        description: description_log,
        userId: req.user!.id,
        projectId: task.projectId,
        taskId: task.id,
      },
    })

    res.json(task)
  } catch (error) {
    next(error)
  }
}

export const remove = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const task = await prisma.task.findUnique({
      where: { id: req.params.id },
    })

    if (!task) {
      throw new AppError('Task not found', 404)
    }

    await prisma.task.delete({ where: { id: req.params.id } })

    // Log activity
    await prisma.activityLog.create({
      data: {
        type: 'TASK_DELETED',
        description: `Deleted task "${task.title}"`,
        userId: req.user!.id,
        projectId: task.projectId,
      },
    })

    res.json({ message: 'Task deleted successfully' })
  } catch (error) {
    next(error)
  }
}

export const addComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { content } = req.body

    const task = await prisma.task.findUnique({
      where: { id: req.params.id },
    })

    if (!task) {
      throw new AppError('Task not found', 404)
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        taskId: req.params.id,
        authorId: req.user!.id,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    })

    // Log activity
    await prisma.activityLog.create({
      data: {
        type: 'COMMENT_ADDED',
        description: `Added a comment on "${task.title}"`,
        userId: req.user!.id,
        projectId: task.projectId,
        taskId: task.id,
      },
    })

    // Notify task creator/assignee
    const notifyUsers = [task.createdById, task.assigneeId].filter(
      (id) => id && id !== req.user!.id
    )

    await Promise.all(
      notifyUsers.map((userId) =>
        prisma.notification.create({
          data: {
            type: 'COMMENT',
            title: 'New comment on your task',
            message: `${req.user!.name} commented on "${task.title}"`,
            userId: userId!,
            linkUrl: `/projects/${task.projectId}`,
          },
        })
      )
    )

    res.status(201).json(comment)
  } catch (error) {
    next(error)
  }
}
