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
    const channels = await prisma.channel.findMany({
      where: {
        OR: [
          { members: { some: { userId: req.user!.id } } },
          { type: 'GENERAL' },
        ],
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
        _count: { select: { messages: true } },
      },
      orderBy: { updatedAt: 'desc' },
    })

    const formattedChannels = channels.map((c) => ({
      ...c,
      members: c.members.map((m) => m.user),
      messageCount: c._count.messages,
    }))

    res.json(formattedChannels)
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
    const channel = await prisma.channel.findUnique({
      where: { id: req.params.id },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    if (!channel) {
      throw new AppError('Channel not found', 404)
    }

    res.json({
      ...channel,
      members: channel.members.map((m) => m.user),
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
    const { name, type, description, projectId, memberIds = [] } = req.body

    const channel = await prisma.channel.create({
      data: {
        name,
        type,
        description,
        projectId,
        createdById: req.user!.id,
        members: {
          create: [
            { userId: req.user!.id },
            ...memberIds.filter((id: string) => id !== req.user!.id).map((userId: string) => ({ userId })),
          ],
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    res.status(201).json({
      ...channel,
      members: channel.members.map((m) => m.user),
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
    const { name, description } = req.body

    const channel = await prisma.channel.update({
      where: { id: req.params.id },
      data: { name, description },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    res.json({
      ...channel,
      members: channel.members.map((m) => m.user),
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
    await prisma.channel.delete({ where: { id: req.params.id } })
    res.json({ message: 'Channel deleted successfully' })
  } catch (error) {
    next(error)
  }
}

export const getMessages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { before, limit = '50' } = req.query

    const where: any = { channelId: req.params.id }
    if (before) {
      where.createdAt = { lt: new Date(before as string) }
    }

    const messages = await prisma.message.findMany({
      where,
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
    })

    res.json(messages.reverse())
  } catch (error) {
    next(error)
  }
}

export const sendMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { content, mentions = [] } = req.body

    const message = await prisma.message.create({
      data: {
        content,
        channelId: req.params.id,
        authorId: req.user!.id,
        mentions,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    })

    // Update channel's updatedAt
    await prisma.channel.update({
      where: { id: req.params.id },
      data: { updatedAt: new Date() },
    })

    // Create notifications for mentions
    if (mentions.length > 0) {
      await Promise.all(
        mentions.map((userId: string) =>
          prisma.notification.create({
            data: {
              type: 'MENTION',
              title: 'You were mentioned',
              message: `${req.user!.name} mentioned you in a message`,
              userId,
              linkUrl: `/messages`,
            },
          })
        )
      )
    }

    res.status(201).json(message)
  } catch (error) {
    next(error)
  }
}

export const getOrCreateDM = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId } = req.body

    // Check for existing DM channel
    const existingChannel = await prisma.channel.findFirst({
      where: {
        type: 'DIRECT',
        AND: [
          { members: { some: { userId: req.user!.id } } },
          { members: { some: { userId } } },
        ],
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    if (existingChannel) {
      return res.json({
        ...existingChannel,
        members: existingChannel.members.map((m) => m.user),
      })
    }

    // Create new DM channel
    const otherUser = await prisma.user.findUnique({ where: { id: userId } })
    if (!otherUser) {
      throw new AppError('User not found', 404)
    }

    const channel = await prisma.channel.create({
      data: {
        name: otherUser.name,
        type: 'DIRECT',
        createdById: req.user!.id,
        members: {
          create: [{ userId: req.user!.id }, { userId }],
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
      },
    })

    res.status(201).json({
      ...channel,
      members: channel.members.map((m) => m.user),
    })
  } catch (error) {
    next(error)
  }
}
