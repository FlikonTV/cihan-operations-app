import { Server, Socket } from 'socket.io'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface AuthenticatedSocket extends Socket {
  userId?: string
}

export const setupSocketHandlers = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token
      if (!token) {
        return next(new Error('Authentication required'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as {
        userId: string
      }

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      })

      if (!user) {
        return next(new Error('User not found'))
      }

      socket.userId = user.id
      next()
    } catch (error) {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.userId} connected`)

    // Join user's personal room
    socket.join(`user:${socket.userId}`)

    // Join channel room
    socket.on('join:channel', (channelId: string) => {
      socket.join(`channel:${channelId}`)
      console.log(`User ${socket.userId} joined channel ${channelId}`)
    })

    // Leave channel room
    socket.on('leave:channel', (channelId: string) => {
      socket.leave(`channel:${channelId}`)
      console.log(`User ${socket.userId} left channel ${channelId}`)
    })

    // Join project room
    socket.on('join:project', (projectId: string) => {
      socket.join(`project:${projectId}`)
      console.log(`User ${socket.userId} joined project ${projectId}`)
    })

    // Leave project room
    socket.on('leave:project', (projectId: string) => {
      socket.leave(`project:${projectId}`)
      console.log(`User ${socket.userId} left project ${projectId}`)
    })

    // Handle new message
    socket.on('message:send', async (data: { channelId: string; content: string }) => {
      try {
        const message = await prisma.message.create({
          data: {
            content: data.content,
            channelId: data.channelId,
            authorId: socket.userId!,
          },
          include: {
            author: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        })

        io.to(`channel:${data.channelId}`).emit('message:new', message)
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // Handle typing indicator
    socket.on('typing:start', (channelId: string) => {
      socket.to(`channel:${channelId}`).emit('typing:update', {
        userId: socket.userId,
        channelId,
        isTyping: true,
      })
    })

    socket.on('typing:stop', (channelId: string) => {
      socket.to(`channel:${channelId}`).emit('typing:update', {
        userId: socket.userId,
        channelId,
        isTyping: false,
      })
    })

    // Handle task updates
    socket.on('task:update', (data: { projectId: string; task: any }) => {
      socket.to(`project:${data.projectId}`).emit('task:updated', data.task)
    })

    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`)
    })
  })
}

// Helper functions to emit events from controllers
export const emitToUser = (io: Server, userId: string, event: string, data: any) => {
  io.to(`user:${userId}`).emit(event, data)
}

export const emitToChannel = (io: Server, channelId: string, event: string, data: any) => {
  io.to(`channel:${channelId}`).emit(event, data)
}

export const emitToProject = (io: Server, projectId: string, event: string, data: any) => {
  io.to(`project:${projectId}`).emit(event, data)
}
