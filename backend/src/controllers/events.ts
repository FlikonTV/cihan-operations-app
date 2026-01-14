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
    const { startDate, endDate, projectId, type } = req.query

    const where: any = {}

    if (startDate || endDate) {
      where.startDate = {}
      if (startDate) where.startDate.gte = new Date(startDate as string)
      if (endDate) where.startDate.lte = new Date(endDate as string)
    }

    if (projectId) where.projectId = projectId
    if (type) where.type = type

    const events = await prisma.calendarEvent.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        attendees: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
        project: {
          select: { id: true, name: true },
        },
      },
      orderBy: { startDate: 'asc' },
    })

    const formattedEvents = events.map((e) => ({
      ...e,
      attendees: e.attendees.map((a) => a.user),
    }))

    res.json(formattedEvents)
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
    const event = await prisma.calendarEvent.findUnique({
      where: { id: req.params.id },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        attendees: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
        project: {
          select: { id: true, name: true },
        },
      },
    })

    if (!event) {
      throw new AppError('Event not found', 404)
    }

    res.json({
      ...event,
      attendees: event.attendees.map((a) => a.user),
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
    const { title, description, type, startDate, endDate, allDay, projectId, taskId, attendeeIds = [] } = req.body

    const event = await prisma.calendarEvent.create({
      data: {
        title,
        description,
        type,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        allDay: allDay || false,
        projectId,
        taskId,
        createdById: req.user!.id,
        attendees: attendeeIds.length
          ? { create: attendeeIds.map((userId: string) => ({ userId })) }
          : undefined,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        attendees: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    res.status(201).json({
      ...event,
      attendees: event.attendees.map((a) => a.user),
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
    const { title, description, type, startDate, endDate, allDay } = req.body

    const event = await prisma.calendarEvent.update({
      where: { id: req.params.id },
      data: {
        title,
        description,
        type,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        allDay,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        attendees: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    res.json({
      ...event,
      attendees: event.attendees.map((a) => a.user),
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
    await prisma.calendarEvent.delete({ where: { id: req.params.id } })
    res.json({ message: 'Event deleted successfully' })
  } catch (error) {
    next(error)
  }
}
