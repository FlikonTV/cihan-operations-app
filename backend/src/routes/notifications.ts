import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { PrismaClient } from '@prisma/client'

const router = Router()
const prisma = new PrismaClient()

router.use(authenticate)

router.get('/', async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    res.json(notifications)
  } catch (error) {
    next(error)
  }
})

router.patch('/:id/read', async (req, res, next) => {
  try {
    await prisma.notification.update({
      where: { id: req.params.id },
      data: { read: true },
    })

    res.json({ message: 'Notification marked as read' })
  } catch (error) {
    next(error)
  }
})

router.post('/read-all', async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, read: false },
      data: { read: true },
    })

    res.json({ message: 'All notifications marked as read' })
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.notification.delete({ where: { id: req.params.id } })
    res.json({ message: 'Notification deleted' })
  } catch (error) {
    next(error)
  }
})

// Notification settings (stored in memory for simplicity - in production, use DB)
const notificationSettings: Record<string, any> = {}

router.get('/settings', (req, res) => {
  const settings = notificationSettings[req.user!.id] || {
    emailNotifications: true,
    taskAssigned: true,
    taskDueSoon: true,
    mentions: true,
    projectUpdates: true,
  }
  res.json(settings)
})

router.patch('/settings', (req, res) => {
  notificationSettings[req.user!.id] = {
    ...notificationSettings[req.user!.id],
    ...req.body,
  }
  res.json(notificationSettings[req.user!.id])
})

export default router
