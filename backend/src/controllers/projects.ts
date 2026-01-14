import { Request, Response, NextFunction } from 'express'
import { PrismaClient } from '@prisma/client'
import { AppError } from '../middleware/errorHandler'

const prisma = new PrismaClient()

export const getAll = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { page = '1', limit = '20', status, search } = req.query

    const where: any = {}
    if (status) where.status = status
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { clientName: { contains: search as string, mode: 'insensitive' } },
      ]
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: {
          createdBy: {
            select: { id: true, name: true, email: true, avatar: true },
          },
          members: {
            include: {
              user: {
                select: { id: true, name: true, email: true, avatar: true },
              },
            },
          },
          _count: { select: { tasks: true } },
        },
        skip: (parseInt(page as string) - 1) * parseInt(limit as string),
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.project.count({ where }),
    ])

    const formattedProjects = projects.map((p) => ({
      ...p,
      members: p.members.map((m) => m.user),
      taskCount: p._count.tasks,
    }))

    res.json({
      data: formattedProjects,
      total,
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      totalPages: Math.ceil(total / parseInt(limit as string)),
    })
  } catch (error) {
    next(error)
  }
}

export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    if (!project) {
      throw new AppError('Project not found', 404)
    }

    res.json({
      ...project,
      members: project.members.map((m) => m.user),
    })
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
    const { name, description, clientName, budget, startDate, endDate, memberIds } = req.body

    const project = await prisma.project.create({
      data: {
        name,
        description,
        clientName,
        budget,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        createdById: req.user!.id,
        members: memberIds?.length
          ? {
              create: memberIds.map((userId: string) => ({ userId })),
            }
          : undefined,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    // Log activity
    await prisma.activityLog.create({
      data: {
        type: 'PROJECT_CREATED',
        description: `Created project "${name}"`,
        userId: req.user!.id,
        projectId: project.id,
      },
    })

    res.status(201).json({
      ...project,
      members: project.members.map((m) => m.user),
    })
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
    const { name, description, clientName, status, paymentStatus, deliveryStatus, budget, startDate, endDate } = req.body

    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        clientName,
        status,
        paymentStatus,
        deliveryStatus,
        budget,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    // Log activity
    await prisma.activityLog.create({
      data: {
        type: 'PROJECT_UPDATED',
        description: `Updated project "${project.name}"`,
        userId: req.user!.id,
        projectId: project.id,
      },
    })

    res.json({
      ...project,
      members: project.members.map((m) => m.user),
    })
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
    await prisma.project.delete({ where: { id: req.params.id } })
    res.json({ message: 'Project deleted successfully' })
  } catch (error) {
    next(error)
  }
}

export const addMember = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId } = req.body

    await prisma.projectMember.create({
      data: {
        projectId: req.params.id,
        userId,
      },
    })

    // Log activity
    const user = await prisma.user.findUnique({ where: { id: userId } })
    await prisma.activityLog.create({
      data: {
        type: 'MEMBER_ADDED',
        description: `Added ${user?.name} to the project`,
        userId: req.user!.id,
        projectId: req.params.id,
      },
    })

    res.json({ message: 'Member added successfully' })
  } catch (error) {
    next(error)
  }
}

export const removeMember = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await prisma.projectMember.deleteMany({
      where: {
        projectId: req.params.id,
        userId: req.params.userId,
      },
    })

    // Log activity
    const user = await prisma.user.findUnique({ where: { id: req.params.userId } })
    await prisma.activityLog.create({
      data: {
        type: 'MEMBER_REMOVED',
        description: `Removed ${user?.name} from the project`,
        userId: req.user!.id,
        projectId: req.params.id,
      },
    })

    res.json({ message: 'Member removed successfully' })
  } catch (error) {
    next(error)
  }
}

export const getTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { projectId: req.params.id },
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
      orderBy: [{ status: 'asc' }, { order: 'asc' }],
    })

    res.json(tasks)
  } catch (error) {
    next(error)
  }
}

export const reorderTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { tasks } = req.body

    await Promise.all(
      tasks.map((task: { id: string; status: string; order: number }) =>
        prisma.task.update({
          where: { id: task.id },
          data: { status: task.status as any, order: task.order },
        })
      )
    )

    res.json({ message: 'Tasks reordered successfully' })
  } catch (error) {
    next(error)
  }
}

export const getActivities = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const activities = await prisma.activityLog.findMany({
      where: { projectId: req.params.id },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    res.json(activities)
  } catch (error) {
    next(error)
  }
}
