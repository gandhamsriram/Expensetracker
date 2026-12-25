import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import { createResourceControllers } from '../controllers/resourceController.js'

export function createResourceRouter(Model, label) {
  const router = express.Router()
  const ctrl = createResourceControllers(Model, label)

  router.use(requireAuth)
  router.get('/', ctrl.list)
  router.get('/:id', ctrl.getById)
  router.post('/', ctrl.create)
  router.put('/:id', ctrl.update)
  router.patch('/:id', ctrl.update)
  router.delete('/:id', ctrl.remove)

  return router
}
