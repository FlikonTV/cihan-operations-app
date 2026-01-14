import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { PrismaClient } from '@prisma/client'
import { AppError } from '../middleware/errorHandler'

const router = Router()
const prisma = new PrismaClient()

router.use(authenticate)

router.delete('/:id', async (req, res, next) => {
  try {
    const message = await prisma.message.findUnique({
      where: { id: req.params.id },
    })

    if (!message) {
      throw new AppError('Message not found', 404)
    }

    if (message.authorId !== req.user!.id) {
      throw new AppError('Not authorized to delete this message', 403)
    }

    await prisma.message.delete({ where: { id: req.params.id } })
    res.json({ message: 'Message deleted successfully' })
  } catch (error) {
    next(error)
  }
})

export default router
