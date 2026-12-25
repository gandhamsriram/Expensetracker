import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import { connectDB } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import { createResourceRouter } from './routes/resourceRoutes.js'
import {
  Transaction,
  Budget,
  SavingsGoal,
  RecurringTransaction,
  Bill,
  Subscription,
  CustomCategory,
  NotificationState,
  UserPreference,
} from './models/index.js'

const app = express()
const PORT = process.env.PORT || 5000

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

// Health Check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

// Auth Routes
app.use('/auth', authRoutes)

// Protected User-Scoped Resource Routes
app.use('/transactions', createResourceRouter(Transaction, 'transactions'))
app.use('/budgets', createResourceRouter(Budget, 'budgets'))
app.use('/savingsGoals', createResourceRouter(SavingsGoal, 'savingsGoals'))
app.use('/recurringTransactions', createResourceRouter(RecurringTransaction, 'recurringTransactions'))
app.use('/bills', createResourceRouter(Bill, 'bills'))
app.use('/subscriptions', createResourceRouter(Subscription, 'subscriptions'))
app.use('/customCategories', createResourceRouter(CustomCategory, 'customCategories'))
app.use('/notificationStates', createResourceRouter(NotificationState, 'notificationStates'))
app.use('/userPreferences', createResourceRouter(UserPreference, 'userPreferences'))

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('Missing JWT_SECRET environment variable')
  }
  await connectDB()
  app.listen(PORT, () => {
    console.log(`Expense Tracker API listening on port ${PORT}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
