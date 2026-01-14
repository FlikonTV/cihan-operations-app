import { Router } from 'express'
import { body } from 'express-validator'
import * as projectController from '../controllers/projects'
import { authenticate, authorize } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()

router.use(authenticate)

router.get('/', projectController.getAll)

router.get('/:id', projectController.getById)

router.post(
  '/',
  authorize('ADMIN', 'MANAGER'),
  [
    body('name').trim().notEmpty().withMessage('Project name is required'),
    body('clientName').trim().notEmpty().withMessage('Client name is required'),
    body('description').optional().trim(),
    body('budget').optional().isNumeric(),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
  ],
  validate,
  projectController.create
)

router.patch(
  '/:id',
  authorize('ADMIN', 'MANAGER'),
  [
    body('name').optional().trim().notEmpty(),
    body('clientName').optional().trim().notEmpty(),
    body('status').optional().isIn(['ACTIVE', 'COMPLETED', 'ON_HOLD', 'CANCELLED']),
    body('paymentStatus').optional().isIn(['PENDING', 'MOBILIZATION', 'BALANCE', 'PAID']),
    body('deliveryStatus').optional().isIn(['NOT_STARTED', 'ONGOING', 'DELIVERED']),
  ],
  validate,
  projectController.update
)

router.delete('/:id', authorize('ADMIN'), projectController.remove)

router.post('/:id/members', authorize('ADMIN', 'MANAGER'), projectController.addMember)

router.delete('/:id/members/:userId', authorize('ADMIN', 'MANAGER'), projectController.removeMember)

router.get('/:id/tasks', projectController.getTasks)

router.post('/:id/tasks/reorder', projectController.reorderTasks)

router.get('/:id/activities', projectController.getActivities)

export default router
