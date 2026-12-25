import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {
  User,
  Transaction,
  Budget,
  SavingsGoal,
  RecurringTransaction,
  Bill,
  Subscription,
  CustomCategory,
  NotificationState,
  UserPreference,
} from './models.js'

const app = express()
const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI
const JWT_SECRET = process.env.JWT_SECRET

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return cb(null, true)
      }
      return cb(new Error('Not allowed by CORS'))
    },
    credentials: true,
  }),
)
app.use(express.json())

// Auth Middleware
function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' })
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.userId = decoded.email
    req.userObjectId = decoded.id
    return next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
}

// Health Check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

// Auth Endpoints
app.post('/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' })
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' })
    }
    const normalizedEmail = email.trim().toLowerCase()
    const exists = await User.findOne({ email: normalizedEmail })
    if (exists) {
      return res.status(409).json({ message: 'Email already registered.' })
    }
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    })
    const safeUser = { id: user.id, name: user.name, email: user.email }
    return res.status(201).json({ token: signToken(safeUser), user: safeUser })
  } catch (err) {
    console.error('Signup error:', err)
    return res.status(500).json({ message: 'Failed to create account.' })
  }
})

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    const safeUser = { id: user.id, name: user.name, email: user.email }
    return res.json({ token: signToken(safeUser), user: safeUser })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ message: 'Login failed.' })
  }
})

app.get('/auth/me', requireAuth, async (req, res) => {
  const user = await User.findOne({ email: req.userId }).select('-password')
  if (!user) return res.status(404).json({ message: 'User not found.' })
  return res.json(user)
})

app.patch('/auth/profile', requireAuth, async (req, res) => {
  try {
    const { name } = req.body
    if (!name?.trim()) return res.status(400).json({ message: 'Name cannot be empty.' })
    const updated = await User.findOneAndUpdate(
      { email: req.userId },
      { name: name.trim() },
      { new: true },
    ).select('-password')
    return res.json(updated)
  } catch (err) {
    console.error('Profile update error:', err)
    return res.status(500).json({ message: 'Failed to update profile.' })
  }
})

app.patch('/auth/password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters.' })
    }
    const user = await User.findOne({ email: req.userId })
    if (!user) return res.status(404).json({ message: 'User not found.' })
    const valid = await bcrypt.compare(currentPassword, user.password)
    if (!valid) return res.status(400).json({ message: 'Current password is incorrect.' })
    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()
    return res.json({ message: 'Password updated successfully.' })
  } catch (err) {
    console.error('Password change error:', err)
    return res.status(500).json({ message: 'Failed to update password.' })
  }
})

// Helper to mount user-isolated CRUD routes for any Mongoose model
function mountProtectedCRUD(path, Model) {
  app.get(path, requireAuth, async (req, res) => {
    try {
      const items = await Model.find({ userId: req.userId }).sort({ createdAt: -1 })
      return res.json(items)
    } catch (err) {
      console.error(`GET ${path} error:`, err)
      return res.status(500).json({ message: `Failed to fetch ${path}` })
    }
  })

  app.get(`${path}/:id`, requireAuth, async (req, res) => {
    try {
      const item = await Model.findOne({ _id: req.params.id, userId: req.userId })
      if (!item) return res.status(404).json({ message: 'Record not found' })
      return res.json(item)
    } catch {
      return res.status(400).json({ message: 'Invalid ID' })
    }
  })

  app.post(path, requireAuth, async (req, res) => {
    try {
      const payload = { ...req.body, userId: req.userId }
      delete payload.id
      delete payload._id
      const created = await Model.create(payload)
      return res.status(201).json(created)
    } catch (err) {
      console.error(`POST ${path} error:`, err)
      return res.status(400).json({ message: err.message || 'Invalid data' })
    }
  })

  const updateHandler = async (req, res) => {
    try {
      const updates = { ...req.body, userId: req.userId }
      delete updates.id
      delete updates._id
      const updated = await Model.findOneAndUpdate(
        { _id: req.params.id, userId: req.userId },
        updates,
        { new: true, runValidators: true },
      )
      if (!updated) return res.status(404).json({ message: 'Record not found' })
      return res.json(updated)
    } catch (err) {
      console.error(`UPDATE ${path} error:`, err)
      return res.status(400).json({ message: err.message || 'Update failed' })
    }
  }

  app.put(`${path}/:id`, requireAuth, updateHandler)
  app.patch(`${path}/:id`, requireAuth, updateHandler)

  app.delete(`${path}/:id`, requireAuth, async (req, res) => {
    try {
      const deleted = await Model.findOneAndDelete({ _id: req.params.id, userId: req.userId })
      if (!deleted) return res.status(404).json({ message: 'Record not found' })
      return res.json({ deletedId: req.params.id })
    } catch {
      return res.status(400).json({ message: 'Delete failed' })
    }
  })
}

mountProtectedCRUD('/transactions', Transaction)
mountProtectedCRUD('/budgets', Budget)
mountProtectedCRUD('/savingsGoals', SavingsGoal)
mountProtectedCRUD('/recurringTransactions', RecurringTransaction)
mountProtectedCRUD('/bills', Bill)
mountProtectedCRUD('/subscriptions', Subscription)
mountProtectedCRUD('/customCategories', CustomCategory)
mountProtectedCRUD('/notificationStates', NotificationState)
mountProtectedCRUD('/userPreferences', UserPreference)

async function start() {
  if (!MONGO_URI) {
    console.error('Missing MONGO_URI in server/.env')
    process.exit(1)
  }
  if (!JWT_SECRET) {
    console.error('Missing JWT_SECRET in server/.env')
    process.exit(1)
  }
  await mongoose.connect(MONGO_URI)
  console.log('Connected to MongoDB Atlas')
  app.listen(PORT, () => {
    console.log(`Expense Tracker API listening on port ${PORT}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
