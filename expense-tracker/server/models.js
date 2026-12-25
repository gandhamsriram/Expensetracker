import mongoose from 'mongoose'

const toJSONConfig = {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    return ret
  },
}

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8 },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ['income', 'expense'], required: true },
    category: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    description: { type: String, default: '' },
    notes: { type: String, default: '' },
    recurringId: { type: String, default: '' },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const budgetSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    category: { type: String, required: true, trim: true },
    limit: { type: Number, required: true, min: 0 },
    month: { type: String, default: '' },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const savingsGoalSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    targetAmount: { type: Number, required: true, min: 0 },
    currentAmount: { type: Number, default: 0, min: 0 },
    targetDate: { type: String, default: '' },
    createdAt: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const recurringSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ['income', 'expense'], required: true },
    category: { type: String, required: true, trim: true },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'], default: 'monthly' },
    startDate: { type: String, required: true },
    endDate: { type: String, default: '' },
    nextRunDate: { type: String, required: true },
    lastGeneratedDate: { type: String, default: '' },
    paused: { type: Boolean, default: false },
    notes: { type: String, default: '' },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const billSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    dueDate: { type: String, required: true },
    status: { type: String, enum: ['upcoming', 'paid'], default: 'upcoming' },
    paidAt: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const subscriptionSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    billingFrequency: { type: String, enum: ['weekly', 'monthly', 'yearly'], default: 'monthly' },
    nextRenewalDate: { type: String, required: true },
    category: { type: String, default: 'Entertainment' },
    status: { type: String, enum: ['active', 'paused'], default: 'active' },
    notes: { type: String, default: '' },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const customCategorySchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['income', 'expense'], default: 'expense' },
    emoji: { type: String, default: '🏷️' },
    color: { type: String, default: '#6366f1' },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const notificationStateSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    notificationKey: { type: String, required: true },
    read: { type: Boolean, default: false },
    dismissed: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

const userPreferenceSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    currency: { type: String, enum: ['INR', 'USD', 'EUR', 'GBP'], default: 'INR' },
    overviewMode: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
    budgetAlerts: { type: Boolean, default: true },
    widgets: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, toJSON: toJSONConfig },
)

export const User = mongoose.model('User', userSchema)
export const Transaction = mongoose.model('Transaction', transactionSchema)
export const Budget = mongoose.model('Budget', budgetSchema)
export const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema)
export const RecurringTransaction = mongoose.model('RecurringTransaction', recurringSchema)
export const Bill = mongoose.model('Bill', billSchema)
export const Subscription = mongoose.model('Subscription', subscriptionSchema)
export const CustomCategory = mongoose.model('CustomCategory', customCategorySchema)
export const NotificationState = mongoose.model('NotificationState', notificationStateSchema)
export const UserPreference = mongoose.model('UserPreference', userPreferenceSchema)
