import { Router } from 'express'
import { body, query } from 'express-validator'
import * as userController from '../controllers/users'
import { authenticate, authorize } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()

router.use(authenticate)

router.get('/', userController.getAll)

router.get('/:id', userController.getById)

router.patch(
  '/:id',
  authorize('ADMIN'),
  [
    body('name').optional().trim().notEmpty(),
    body('email').optional().isEmail(),
  ],
  validate,
  userController.update
)

router.patch(
  '/:id/role',
  authorize('ADMIN'),
  [body('role').isIn(['ADMIN', 'MANAGER', 'MEMBER'])],
  validate,
  userController.updateRole
)

router.delete('/:id', authorize('ADMIN'), userController.remove)

router.post(
  '/invite',
  authorize('ADMIN', 'MANAGER'),
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('role').isIn(['ADMIN', 'MANAGER', 'MEMBER']),
  ],
  validate,
  userController.invite
)

export default router
