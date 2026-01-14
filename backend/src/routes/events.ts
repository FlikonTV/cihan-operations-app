import { Router } from 'express'
import { body } from 'express-validator'
import * as eventController from '../controllers/events'
import { authenticate } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()

router.use(authenticate)

router.get('/', eventController.getAll)

router.get('/:id', eventController.getById)

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Event title is required'),
    body('type').isIn(['DEADLINE', 'MEETING', 'MILESTONE', 'REMINDER', 'POST_SCHEDULE']),
    body('startDate').isISO8601().withMessage('Start date is required'),
  ],
  validate,
  eventController.create
)

router.patch('/:id', eventController.update)

router.delete('/:id', eventController.remove)

export default router
