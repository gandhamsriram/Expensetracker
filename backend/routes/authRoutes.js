import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import { getMe, login, signup, updatePassword, updateProfile } from '../controllers/authController.js'

const router = express.Router()

router.post('/signup', signup)
router.post('/login', login)
router.get('/me', requireAuth, getMe)
router.patch('/profile', requireAuth, updateProfile)
router.patch('/password', requireAuth, updatePassword)

export default router
