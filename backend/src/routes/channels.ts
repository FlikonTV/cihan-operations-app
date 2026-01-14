import { Router } from 'express'
import { body } from 'express-validator'
import * as channelController from '../controllers/channels'
import { authenticate } from '../middleware/auth'
import { validate } from '../middleware/validate'

const router = Router()

router.use(authenticate)

router.get('/', channelController.getAll)

router.get('/:id', channelController.getById)

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Channel name is required'),
    body('type').isIn(['PROJECT', 'CLIENT', 'GENERAL', 'DIRECT']),
  ],
  validate,
  channelController.create
)

router.patch('/:id', channelController.update)

router.delete('/:id', channelController.remove)

router.get('/:id/messages', channelController.getMessages)

router.post('/:id/messages', channelController.sendMessage)

router.post('/dm', channelController.getOrCreateDM)

export default router
