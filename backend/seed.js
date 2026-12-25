import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from './config/db.js'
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
} from './models/index.js'

async function seed() {
  const candidates = [
    path.resolve(process.cwd(), 'db.json'),
    path.resolve(process.cwd(), '../frontend/db.json'),
  ]
  const dbPath = candidates.find((p) => fs.existsSync(p))
  if (!dbPath) {
    console.log('No db.json file found to migrate. Exiting safely.')
    return
  }

  const raw = JSON.parse(fs.readFileSync(dbPath, 'utf-8'))
  await connectDB()

  for (const u of raw.users || []) {
    const email = u.email.toLowerCase().trim()
    const exists = await User.findOne({ email })
    if (!exists) {
      const hashedPassword = await bcrypt.hash(u.password, 10)
      await User.create({ name: u.name, email, password: hashedPassword })
      console.log(`Migrated user: ${email}`)
    }
  }

  const migrateTransactions = async (items = []) => {
    let added = 0
    for (const item of items) {
      const doc = { ...item, title: item.title || item.category || 'Transaction' }
      delete doc.id
      const exists = await Transaction.findOne({
        userId: doc.userId,
        date: doc.date,
        category: doc.category,
        amount: doc.amount,
        type: doc.type,
      })
      if (!exists) {
        await Transaction.create(doc)
        added += 1
      }
    }
    console.log(`Migrated ${added} transactions`)
  }

  const migrateBudgets = async (items = []) => {
    let added = 0
    for (const item of items) {
      const doc = { ...item }
      delete doc.id
      const exists = await Budget.findOne({
        userId: doc.userId,
        category: doc.category,
        month: doc.month || '',
      })
      if (!exists) {
        await Budget.create(doc)
        added += 1
      }
    }
    console.log(`Migrated ${added} budgets`)
  }

  const migrate = async (Model, items = [], label) => {
    let added = 0
    for (const item of items) {
      const doc = { ...item }
      delete doc.id
      await Model.create(doc)
      added += 1
    }
    console.log(`Migrated ${added} ${label}`)
  }

  await migrateTransactions(raw.transactions)
  await migrateBudgets(raw.budgets)
  await migrate(SavingsGoal, raw.savingsGoals, 'savingsGoals')
  await migrate(RecurringTransaction, raw.recurringTransactions, 'recurringTransactions')
  await migrate(Bill, raw.bills, 'bills')
  await migrate(Subscription, raw.subscriptions, 'subscriptions')
  await migrate(CustomCategory, raw.customCategories, 'customCategories')
  await migrate(NotificationState, raw.notificationStates, 'notificationStates')
  await migrate(UserPreference, raw.userPreferences, 'userPreferences')

  await mongoose.disconnect()
  console.log('Seed migration complete.')
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
