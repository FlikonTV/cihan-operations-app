import { Router } from 'express'
import { body } from 'express-validator'
import * as taskController from '../controllers/tasks'
import { authenticate } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()

router.use(authenticate)

router.get('/:id', taskController.getById)

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('projectId').notEmpty().withMessage('Project ID is required'),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    body('labels').optional().isArray(),
    body('dueDate').optional().isISO8601(),
  ],
  validate,
  taskController.create
)

router.patch(
  '/:id',
  [
    body('title').optional().trim().notEmpty(),
    body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED']),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  ],
  validate,
  taskController.update
)

router.delete('/:id', taskController.remove)

router.post('/:id/comments', taskController.addComment)

export default router
