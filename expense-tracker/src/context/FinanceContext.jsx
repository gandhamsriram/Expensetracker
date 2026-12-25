import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import {
  transactionsAPI,
  budgetsAPI,
  savingsGoalsAPI,
  recurringAPI,
  billsAPI,
  subscriptionsAPI,
  customCategoriesAPI,
  notificationStatesAPI,
  userPreferencesAPI,
} from '../services/api.js'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants.js'
import { formatCurrency, setActiveCurrency } from '../utils/format.js'
import { getMonthKey, getMonthLabel } from '../utils/export.js'

const DEFAULT_WIDGETS = {
  summary: true,
  charts: true,
  recentTransactions: true,
  budgets: true,
  goals: true,
  bills: true,
  insights: true,
}

const DEFAULT_SETTINGS = {
  theme: 'dark',
  currency: 'INR',
  overviewMode: 'monthly',
  budgetAlerts: true,
  widgets: DEFAULT_WIDGETS,
}

function createDefaultState() {
  return {
    transactions: [],
    budgets: [],
    savingsGoals: [],
    recurringTransactions: [],
    bills: [],
    subscriptions: [],
    customCategories: [],
    notificationStates: [],
    settings: { ...DEFAULT_SETTINGS },
  }
}

const FinanceContext = createContext(null)

const actionTypes = {
  LOAD_STATE: 'LOAD_STATE',
  RESET_ALL: 'RESET_ALL',
  ADD_TRANSACTION: 'ADD_TRANSACTION',
  UPDATE_TRANSACTION: 'UPDATE_TRANSACTION',
  DELETE_TRANSACTION: 'DELETE_TRANSACTION',
  UPSERT_BUDGET: 'UPSERT_BUDGET',
  UPDATE_BUDGET: 'UPDATE_BUDGET',
  DELETE_BUDGET: 'DELETE_BUDGET',
  ADD_GOAL: 'ADD_GOAL',
  UPDATE_GOAL: 'UPDATE_GOAL',
  DELETE_GOAL: 'DELETE_GOAL',
  ADD_RECURRING: 'ADD_RECURRING',
  UPDATE_RECURRING: 'UPDATE_RECURRING',
  DELETE_RECURRING: 'DELETE_RECURRING',
  ADD_BILL: 'ADD_BILL',
  UPDATE_BILL: 'UPDATE_BILL',
  DELETE_BILL: 'DELETE_BILL',
  ADD_SUB: 'ADD_SUB',
  UPDATE_SUB: 'UPDATE_SUB',
  DELETE_SUB: 'DELETE_SUB',
  ADD_CAT: 'ADD_CAT',
  UPDATE_CAT: 'UPDATE_CAT',
  DELETE_CAT: 'DELETE_CAT',
  UPSERT_NOTIF_STATE: 'UPSERT_NOTIF_STATE',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
}

function upsertById(list, item) {
  const idx = list.findIndex((x) => x.id === item.id)
  if (idx >= 0) {
    const copy = [...list]
    copy[idx] = { ...copy[idx], ...item }
    return copy
  }
  return [item, ...list]
}

function financeReducer(state, action) {
  switch (action.type) {
    case actionTypes.LOAD_STATE:
      return action.payload
    case actionTypes.RESET_ALL:
      return { ...createDefaultState(), settings: state.settings }
    case actionTypes.ADD_TRANSACTION:
      return { ...state, transactions: [action.payload, ...state.transactions] }
    case actionTypes.UPDATE_TRANSACTION:
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload } : t,
        ),
      }
    case actionTypes.DELETE_TRANSACTION:
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload.id),
      }
    case actionTypes.UPSERT_BUDGET:
    case actionTypes.UPDATE_BUDGET:
      return { ...state, budgets: upsertById(state.budgets, action.payload) }
    case actionTypes.DELETE_BUDGET:
      return { ...state, budgets: state.budgets.filter((b) => b.id !== action.payload.id) }
    case actionTypes.ADD_GOAL:
      return { ...state, savingsGoals: [action.payload, ...state.savingsGoals] }
    case actionTypes.UPDATE_GOAL:
      return { ...state, savingsGoals: upsertById(state.savingsGoals, action.payload) }
    case actionTypes.DELETE_GOAL:
      return { ...state, savingsGoals: state.savingsGoals.filter((g) => g.id !== action.payload.id) }
    case actionTypes.ADD_RECURRING:
      return { ...state, recurringTransactions: [action.payload, ...state.recurringTransactions] }
    case actionTypes.UPDATE_RECURRING:
      return {
        ...state,
        recurringTransactions: upsertById(state.recurringTransactions, action.payload),
      }
    case actionTypes.DELETE_RECURRING:
      return {
        ...state,
        recurringTransactions: state.recurringTransactions.filter((r) => r.id !== action.payload.id),
      }
    case actionTypes.ADD_BILL:
      return { ...state, bills: [action.payload, ...state.bills] }
    case actionTypes.UPDATE_BILL:
      return { ...state, bills: upsertById(state.bills, action.payload) }
    case actionTypes.DELETE_BILL:
      return { ...state, bills: state.bills.filter((b) => b.id !== action.payload.id) }
    case actionTypes.ADD_SUB:
      return { ...state, subscriptions: [action.payload, ...state.subscriptions] }
    case actionTypes.UPDATE_SUB:
      return { ...state, subscriptions: upsertById(state.subscriptions, action.payload) }
    case actionTypes.DELETE_SUB:
      return { ...state, subscriptions: state.subscriptions.filter((s) => s.id !== action.payload.id) }
    case actionTypes.ADD_CAT:
      return { ...state, customCategories: [...state.customCategories, action.payload] }
    case actionTypes.UPDATE_CAT:
      return { ...state, customCategories: upsertById(state.customCategories, action.payload) }
    case actionTypes.DELETE_CAT:
      return {
        ...state,
        customCategories: state.customCategories.filter((c) => c.id !== action.payload.id),
      }
    case actionTypes.UPSERT_NOTIF_STATE:
      return { ...state, notificationStates: upsertById(state.notificationStates, action.payload) }
    case actionTypes.UPDATE_SETTINGS:
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload,
          widgets: {
            ...state.settings.widgets,
            ...(action.payload.widgets || {}),
          },
        },
      }
    default:
      return state
  }
}

function generateId(prefix) {
  return `${prefix}-${window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`
}

function settingsStorageKey(email) {
  return email ? `finance-tracker-settings:${email}` : 'finance-tracker-settings'
}

function loadSettings(email) {
  try {
    const stored =
      localStorage.getItem(settingsStorageKey(email)) ||
      localStorage.getItem('finance-tracker-settings')
    if (stored) {
      const parsed = JSON.parse(stored)
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        widgets: { ...DEFAULT_WIDGETS, ...(parsed.widgets || {}) },
      }
    }
  } catch (error) {
    console.error('Failed to parse settings', error)
  }
  return { ...DEFAULT_SETTINGS }
}

function saveSettings(email, settings) {
  try {
    localStorage.setItem(settingsStorageKey(email), JSON.stringify(settings))
    localStorage.setItem('finance-tracker-settings', JSON.stringify(settings))
  } catch (error) {
    console.error('Failed to save settings', error)
  }
}

export function advanceDate(dateStr, frequency) {
  const d = new Date(`${dateStr.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  switch (frequency) {
    case 'daily':
      d.setDate(d.getDate() + 1)
      break
    case 'weekly':
      d.setDate(d.getDate() + 7)
      break
    case 'yearly':
      d.setFullYear(d.getFullYear() + 1)
      break
    case 'monthly':
    default:
      d.setMonth(d.getMonth() + 1)
      break
  }
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function FinanceProvider({ children }) {
  const { currentUser } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [state, dispatch] = useReducer(financeReducer, {
    ...createDefaultState(),
    settings: loadSettings(null),
  })
  const autoGenRanForUser = useRef(null)
  const prefRecordIdRef = useRef(null)

  const persistPreferencesToDB = async (userEmail, nextSettings) => {
    if (!userEmail) return
    try {
      const payload = {
        userId: userEmail,
        theme: nextSettings.theme === 'light' ? 'light' : 'dark',
        currency: nextSettings.currency || 'INR',
        overviewMode: nextSettings.overviewMode || 'monthly',
        budgetAlerts: nextSettings.budgetAlerts !== false,
        widgets: { ...DEFAULT_WIDGETS, ...(nextSettings.widgets || {}) },
      }
      if (prefRecordIdRef.current) {
        await userPreferencesAPI.update(prefRecordIdRef.current, {
          ...payload,
          id: prefRecordIdRef.current,
        })
      } else {
        const existingList = await userPreferencesAPI.getAll({ userId: userEmail }).catch(() => [])
        const existing = (existingList || []).find((p) => p.userId === userEmail)
        if (existing) {
          prefRecordIdRef.current = existing.id
          await userPreferencesAPI.update(existing.id, { ...payload, id: existing.id })
        } else {
          const newId = generateId('pref')
          const created = await userPreferencesAPI.create({ ...payload, id: newId })
          prefRecordIdRef.current = created?.id || newId
        }
      }
    } catch (error) {
      if (error.code !== 'ERR_NETWORK' && error.code !== 'ECONNREFUSED') {
        console.error('Failed to persist user preferences to database', error)
      }
    }
  }

  // Apply theme & currency globally whenever settings change
  useEffect(() => {
    const root = document.documentElement
    const theme = state.settings?.theme === 'light' ? 'light' : 'dark'
    root.setAttribute('data-theme', theme)
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    setActiveCurrency(state.settings?.currency || 'INR')
    if (state.settings) {
      saveSettings(currentUser?.email, state.settings)
    }
  }, [state.settings, currentUser?.email])

  // Load all user data from JSON-Server
  useEffect(() => {
    const loadData = async () => {
      if (!currentUser?.email) {
        dispatch({ type: actionTypes.RESET_ALL })
        setIsLoading(false)
        autoGenRanForUser.current = null
        prefRecordIdRef.current = null
        return
      }

      setIsLoading(true)
      const userEmail = currentUser.email
      let userSettings = loadSettings(userEmail)
      setActiveCurrency(userSettings.currency || 'INR')

      try {
        const [
          allTransactions,
          allBudgets,
          allGoals,
          allRecurring,
          allBills,
          allSubs,
          allCats,
          allNotifStates,
          allPrefs,
        ] = await Promise.all([
          transactionsAPI.getAll(),
          budgetsAPI.getAll(),
          savingsGoalsAPI.getAll().catch(() => []),
          recurringAPI.getAll().catch(() => []),
          billsAPI.getAll().catch(() => []),
          subscriptionsAPI.getAll().catch(() => []),
          customCategoriesAPI.getAll().catch(() => []),
          notificationStatesAPI.getAll().catch(() => []),
          userPreferencesAPI.getAll().catch(() => []),
        ])

        const userPrefRecord = (allPrefs || []).find((p) => p.userId === userEmail)
        if (userPrefRecord) {
          prefRecordIdRef.current = userPrefRecord.id
          userSettings = {
            ...DEFAULT_SETTINGS,
            theme: userPrefRecord.theme === 'light' ? 'light' : 'dark',
            currency: userPrefRecord.currency || 'INR',
            overviewMode: userPrefRecord.overviewMode || 'monthly',
            budgetAlerts: userPrefRecord.budgetAlerts !== false,
            widgets: { ...DEFAULT_WIDGETS, ...(userPrefRecord.widgets || {}) },
          }
          setActiveCurrency(userSettings.currency)
          saveSettings(userEmail, userSettings)
        } else {
          prefRecordIdRef.current = null
        }

        let userTransactions = (allTransactions || []).filter((t) => t.userId === userEmail)
        const userBudgets = (allBudgets || []).filter((b) => b.userId === userEmail)
        const userGoals = (allGoals || []).filter((g) => g.userId === userEmail)
        let userRecurring = (allRecurring || []).filter((r) => r.userId === userEmail)
        const userBills = (allBills || []).filter((b) => b.userId === userEmail)
        const userSubs = (allSubs || []).filter((s) => s.userId === userEmail)
        const userCats = (allCats || []).filter((c) => c.userId === userEmail)
        const userNotifStates = (allNotifStates || []).filter((n) => n.userId === userEmail)

        // Auto-generate due recurring transactions (once per session load, duplicate-safe)
        if (autoGenRanForUser.current !== userEmail) {
          autoGenRanForUser.current = userEmail
          const today = new Date().toISOString().slice(0, 10)
          const updatedRecurring = [...userRecurring]
          const generatedTxns = []

          for (let i = 0; i < updatedRecurring.length; i += 1) {
            const rule = updatedRecurring[i]
            if (rule.paused) continue
            let nextDate = rule.nextRunDate || rule.startDate
            let lastGen = rule.lastGeneratedDate || ''
            let safety = 0
            let changed = false

            while (nextDate && nextDate <= today && safety < 24) {
              if (rule.endDate && nextDate > rule.endDate) break
              const alreadyExists = userTransactions.some(
                (t) => t.recurringId === rule.id && t.date === nextDate,
              )
              if (!alreadyExists) {
                const newTxn = {
                  id: generateId('t'),
                  title: rule.title,
                  amount: Number(rule.amount),
                  category: rule.category,
                  date: nextDate,
                  type: rule.type,
                  description: rule.notes || `Auto-generated (${rule.frequency} recurring)`,
                  notes: rule.notes || `Auto-generated (${rule.frequency} recurring)`,
                  recurringId: rule.id,
                  userId: userEmail,
                }
                try {
                  const created = await transactionsAPI.create(newTxn)
                  generatedTxns.push(created || newTxn)
                  userTransactions = [created || newTxn, ...userTransactions]
                } catch {
                  break
                }
              }
              lastGen = nextDate
              nextDate = advanceDate(nextDate, rule.frequency)
              changed = true
              safety += 1
            }

            if (changed) {
              const patched = { ...rule, lastGeneratedDate: lastGen, nextRunDate: nextDate }
              try {
                await recurringAPI.update(rule.id, patched)
                updatedRecurring[i] = patched
              } catch {
                // Keep in-memory state consistent
              }
            }
          }
          userRecurring = updatedRecurring
        }

        dispatch({
          type: actionTypes.LOAD_STATE,
          payload: {
            transactions: userTransactions,
            budgets: userBudgets,
            savingsGoals: userGoals,
            recurringTransactions: userRecurring,
            bills: userBills,
            subscriptions: userSubs,
            customCategories: userCats,
            notificationStates: userNotifStates,
            settings: userSettings,
          },
        })
      } catch (error) {
        if (error.code !== 'ERR_NETWORK' && error.code !== 'ECONNREFUSED') {
          console.error('Failed to load finance data from API', error)
        }
        dispatch({
          type: actionTypes.LOAD_STATE,
          payload: { ...createDefaultState(), settings: userSettings },
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [currentUser?.email])

  // Merged Categories (Defaults + User Custom)
  const allExpenseCategories = useMemo(() => {
    const custom = state.customCategories
      .filter((c) => c.type === 'expense')
      .map((c) => ({ name: c.name, emoji: c.emoji || '🏷️', color: c.color, isCustom: true, id: c.id }))
    const existingNames = new Set(EXPENSE_CATEGORIES.map((c) => c.name.toLowerCase()))
    return [...EXPENSE_CATEGORIES, ...custom.filter((c) => !existingNames.has(c.name.toLowerCase()))]
  }, [state.customCategories])

  const allIncomeCategories = useMemo(() => {
    const custom = state.customCategories
      .filter((c) => c.type === 'income')
      .map((c) => ({ name: c.name, emoji: c.emoji || '💰', color: c.color, isCustom: true, id: c.id }))
    const existingNames = new Set(INCOME_CATEGORIES.map((c) => c.name.toLowerCase()))
    return [...INCOME_CATEGORIES, ...custom.filter((c) => !existingNames.has(c.name.toLowerCase()))]
  }, [state.customCategories])

  const categoryEmojiMap = useMemo(() => {
    const map = {}
    ;[...allExpenseCategories, ...allIncomeCategories].forEach((c) => {
      map[c.name] = c.emoji || '🏷️'
    })
    return map
  }, [allExpenseCategories, allIncomeCategories])

  const totals = useMemo(() => {
    const income = state.transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount || 0), 0)
    const expenses = state.transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount || 0), 0)
    return { income, expenses, balance: income - expenses }
  }, [state.transactions])

  const currentMonthSummary = useMemo(() => {
    const now = new Date()
    const currentMonth = getMonthKey(now)
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const previousMonth = getMonthKey(prevDate)

    const currentTxns = state.transactions.filter((t) => (t.date || '').startsWith(currentMonth))
    const prevTxns = state.transactions.filter((t) => (t.date || '').startsWith(previousMonth))

    const calc = (list) => {
      const income = list.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0)
      const expenses = list.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0)
      return { income, expenses, savings: income - expenses }
    }

    const current = calc(currentTxns)
    const previous = calc(prevTxns)

    const categoryMap = currentTxns
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + Number(t.amount || 0)
        return acc
      }, {})
    const topCategoryEntry = Object.entries(categoryMap).sort(([, a], [, b]) => b - a)[0]

    const pctChange = (cur, prev) => {
      if (prev === 0) return cur > 0 ? 100 : 0
      return Number((((cur - prev) / prev) * 100).toFixed(1))
    }

    return {
      monthKey: currentMonth,
      previousMonthKey: previousMonth,
      monthLabel: getMonthLabel(currentMonth),
      previousMonthLabel: getMonthLabel(previousMonth),
      income: current.income,
      expenses: current.expenses,
      savings: current.savings,
      previousIncome: previous.income,
      previousExpenses: previous.expenses,
      previousSavings: previous.savings,
      incomeChange: pctChange(current.income, previous.income),
      expensesChange: pctChange(current.expenses, previous.expenses),
      savingsChange: pctChange(current.savings, previous.savings),
      highestCategory: topCategoryEntry
        ? { category: topCategoryEntry[0], amount: topCategoryEntry[1] }
        : null,
    }
  }, [state.transactions])

  const spendingByCategory = useMemo(() => {
    return state.transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] ?? 0) + Number(t.amount || 0)
        return acc
      }, {})
  }, [state.transactions])

  const monthlyExpenseTrends = useMemo(() => {
    const grouped = {}
    state.transactions.forEach((t) => {
      if (!t.date) return
      const month = t.date.slice(0, 7)
      if (!grouped[month]) {
        grouped[month] = { month, label: getMonthLabel(month), income: 0, expenses: 0, savings: 0 }
      }
      if (t.type === 'income') grouped[month].income += Number(t.amount || 0)
      else grouped[month].expenses += Number(t.amount || 0)
      grouped[month].savings = grouped[month].income - grouped[month].expenses
    })
    return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month))
  }, [state.transactions])

  const budgetProgress = useMemo(() => {
    const now = new Date()
    const prevMonth = getMonthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1))
    return state.budgets.map((budget) => {
      const matchingExpenses = state.transactions.filter((t) => {
        if (t.type !== 'expense' || t.category !== budget.category) return false
        if (budget.month) return (t.date || '').startsWith(budget.month)
        return true
      })
      const prevExpenses = state.transactions
        .filter((t) => t.type === 'expense' && t.category === budget.category && (t.date || '').startsWith(prevMonth))
        .reduce((s, t) => s + Number(t.amount || 0), 0)
      const spent = matchingExpenses.reduce((s, t) => s + Number(t.amount || 0), 0)
      const limit = Number(budget.limit || 0)
      const remaining = limit - spent
      const percentage = limit > 0 ? (spent / limit) * 100 : 0
      return { ...budget, limit, spent, prevSpent: prevExpenses, remaining, percentage }
    })
  }, [state.budgets, state.transactions])

  // Smart Spending Insights calculated strictly from actual user data
  const spendingInsights = useMemo(() => {
    const curMonth = currentMonthSummary.monthKey
    const prevMonth = currentMonthSummary.previousMonthKey

    const curCat = {}
    const prevCat = {}
    state.transactions.forEach((t) => {
      if (t.type !== 'expense' || !t.date) return
      if (t.date.startsWith(curMonth)) curCat[t.category] = (curCat[t.category] || 0) + Number(t.amount || 0)
      if (t.date.startsWith(prevMonth)) prevCat[t.category] = (prevCat[t.category] || 0) + Number(t.amount || 0)
    })

    const allCats = Array.from(new Set([...Object.keys(curCat), ...Object.keys(prevCat)]))
    const increased = []
    const decreased = []
    allCats.forEach((cat) => {
      const cur = curCat[cat] || 0
      const prev = prevCat[cat] || 0
      if (prev === 0 && cur > 0) {
        increased.push({ category: cat, current: cur, previous: 0, pctChange: 100 })
      } else if (prev > 0 && cur > prev) {
        increased.push({
          category: cat,
          current: cur,
          previous: prev,
          pctChange: Number((((cur - prev) / prev) * 100).toFixed(1)),
        })
      } else if (prev > 0 && cur < prev) {
        decreased.push({
          category: cat,
          current: cur,
          previous: prev,
          pctChange: Number((((prev - cur) / prev) * 100).toFixed(1)),
        })
      }
    })

    increased.sort((a, b) => b.pctChange - a.pctChange)
    decreased.sort((a, b) => b.pctChange - a.pctChange)

    const daysElapsed = Math.max(1, new Date().getDate())
    const avgDailyExpense = currentMonthSummary.expenses / daysElapsed
    const savingsRate =
      currentMonthSummary.income > 0
        ? Number(((currentMonthSummary.savings / currentMonthSummary.income) * 100).toFixed(1))
        : totals.income > 0
          ? Number((((totals.income - totals.expenses) / totals.income) * 100).toFixed(1))
          : 0

    const suggestions = []
    if (increased.length > 0) {
      const top = increased[0]
      if (top.previous > 0) {
        suggestions.push(
          `You spent ${top.pctChange}% more on ${top.category} this month compared to last month.`,
        )
      } else {
        suggestions.push(
          `New spending detected in ${top.category} (${formatCurrency(top.current)}) this month.`,
        )
      }
    }
    if (decreased.length > 0) {
      const best = decreased[0]
      suggestions.push(
        `Great job! Your ${best.category} spending decreased by ${best.pctChange}% compared to last month.`,
      )
    }
    const overBudgets = budgetProgress.filter((b) => b.percentage > 100)
    if (overBudgets.length > 0) {
      suggestions.push(
        `${overBudgets[0].category} is over budget by ${formatCurrency(overBudgets[0].spent - overBudgets[0].limit)}. Review non-essential purchases.`,
      )
    }
    if (currentMonthSummary.income > 0 && savingsRate < 20) {
      suggestions.push(
        `Your current savings rate is ${savingsRate}%. Aiming for at least 20% helps build a stronger safety net.`,
      )
    } else if (currentMonthSummary.income > 0 && savingsRate >= 20) {
      suggestions.push(
        `Strong savings discipline — you are saving ${savingsRate}% of your income.`,
      )
    }
    if (suggestions.length === 0) {
      suggestions.push('Add more income and expense entries across months to unlock personalized comparisons.')
    }

    return {
      highestCategory: currentMonthSummary.highestCategory,
      increased,
      decreased,
      savingsRate,
      avgDailyExpense,
      suggestions,
    }
  }, [state.transactions, currentMonthSummary, totals, budgetProgress])

  // Financial Health Score (0-100, transparent deterministic formula)
  const financialHealth = useMemo(() => {
    const hasData = state.transactions.length > 0
    if (!hasData) {
      return {
        score: 0,
        grade: 'No Data',
        hasData: false,
        breakdown: [
          { label: 'Savings Percentage', score: 0, max: 25, detail: 'Add income & expense entries' },
          { label: 'Budget Management', score: 0, max: 25, detail: 'Create monthly budgets' },
          { label: 'Income-to-Expense Ratio', score: 0, max: 20, detail: 'Track monthly cash flow' },
          { label: 'Spending Consistency', score: 0, max: 15, detail: 'Track across multiple months' },
          { label: 'Financial Goals Progress', score: 0, max: 15, detail: 'Create savings goals' },
        ],
        improvements: ['Record your income and expenses to generate an accurate Financial Health Score.'],
      }
    }

    // 1. Savings Percentage (max 25 pts — 30%+ savings gets full 25)
    const totalIncome = totals.income
    const totalExpenses = totals.expenses
    const savingsPct = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : -10
    const savingsScore = Math.max(0, Math.min(25, Math.round((savingsPct / 30) * 25)))

    // 2. Budget Management (max 25 pts)
    let budgetScore = 10
    if (budgetProgress.length > 0) {
      const onTrack = budgetProgress.filter((b) => b.percentage <= 100).length
      budgetScore = Math.round((onTrack / budgetProgress.length) * 25)
    }

    // 3. Income-to-Expense Ratio (max 20 pts — ratio >= 1.5 gets full 20)
    const ratio = totalExpenses > 0 ? totalIncome / totalExpenses : totalIncome > 0 ? 2 : 0
    const ratioScore = Math.max(0, Math.min(20, Math.round((ratio / 1.5) * 20)))

    // 4. Spending Consistency (max 15 pts based on expense variance across months)
    let consistencyScore = 12
    const expenseMonths = monthlyExpenseTrends.filter((m) => m.expenses > 0).map((m) => m.expenses)
    if (expenseMonths.length >= 2) {
      const avg = expenseMonths.reduce((a, b) => a + b, 0) / expenseMonths.length
      const variance =
        expenseMonths.reduce((s, v) => s + (v - avg) ** 2, 0) / expenseMonths.length
      const cv = avg > 0 ? Math.sqrt(variance) / avg : 0
      consistencyScore = Math.max(3, Math.min(15, Math.round((1 - Math.min(cv, 1)) * 15)))
    }

    // 5. Financial Goals Progress (max 15 pts)
    let goalsScore = 5
    if (state.savingsGoals.length > 0) {
      const avgGoalPct =
        state.savingsGoals.reduce((s, g) => {
          const t = Number(g.targetAmount || 0)
          return s + (t > 0 ? Math.min(Number(g.currentAmount || 0) / t, 1) : 0)
        }, 0) / state.savingsGoals.length
      goalsScore = Math.round(avgGoalPct * 15)
    }

    const total = savingsScore + budgetScore + ratioScore + consistencyScore + goalsScore
    const grade =
      total >= 80 ? 'Excellent' : total >= 65 ? 'Good' : total >= 45 ? 'Fair' : 'Needs Attention'

    const improvements = []
    if (savingsScore < 18) improvements.push('Increase your monthly savings rate toward 20–30%.')
    if (budgetProgress.length === 0) improvements.push('Set monthly budgets for key spending categories.')
    else if (budgetScore < 20) improvements.push('Reduce spending in categories that exceeded their budget limits.')
    if (ratioScore < 14) improvements.push('Keep expenses comfortably below your monthly income.')
    if (state.savingsGoals.length === 0) improvements.push('Create at least one savings goal to boost your planning score.')
    else if (goalsScore < 10) improvements.push('Make regular contributions to your active savings goals.')
    if (improvements.length === 0) improvements.push('Keep up the great habits! Maintain consistent tracking each month.')

    return {
      score: total,
      grade,
      hasData: true,
      breakdown: [
        {
          label: 'Savings Percentage',
          score: savingsScore,
          max: 25,
          detail: `${savingsPct.toFixed(1)}% of income saved`,
        },
        {
          label: 'Budget Management',
          score: budgetScore,
          max: 25,
          detail:
            budgetProgress.length > 0
              ? `${budgetProgress.filter((b) => b.percentage <= 100).length}/${budgetProgress.length} budgets on track`
              : 'No budgets set yet',
        },
        {
          label: 'Income-to-Expense Ratio',
          score: ratioScore,
          max: 20,
          detail: `Ratio: ${ratio.toFixed(2)}x`,
        },
        {
          label: 'Spending Consistency',
          score: consistencyScore,
          max: 15,
          detail: `${expenseMonths.length} active expense month(s)`,
        },
        {
          label: 'Financial Goals Progress',
          score: goalsScore,
          max: 15,
          detail: `${state.savingsGoals.length} active goal(s)`,
        },
      ],
      improvements,
    }
  }, [state.transactions, totals, budgetProgress, monthlyExpenseTrends, state.savingsGoals])

  // Notification Center with persistent read/dismissed states
  const notifications = useMemo(() => {
    const raw = []
    if (state.settings?.budgetAlerts) {
      const today = new Date().toISOString().slice(0, 10)
      const in7Days = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)

      // Bills (Overdue & Upcoming within 7 days)
      state.bills
        .filter((b) => b.status !== 'paid' && b.dueDate)
        .forEach((b) => {
          if (b.dueDate < today) {
            raw.push({
              id: `bill-overdue-${b.id}`,
              category: 'Bills',
              type: 'danger',
              title: `Overdue Bill: ${b.name}`,
              message: `${formatCurrency(b.amount)} was due on ${b.dueDate}.`,
              link: '/bills',
            })
          } else if (b.dueDate <= in7Days) {
            raw.push({
              id: `bill-due-${b.id}`,
              category: 'Bills',
              type: 'warning',
              title: `Upcoming Bill: ${b.name}`,
              message: `${formatCurrency(b.amount)} due on ${b.dueDate}.`,
              link: '/bills',
            })
          }
        })

      // Budgets
      budgetProgress.forEach((b) => {
        if (b.percentage > 100) {
          raw.push({
            id: `budget-over-${b.id}`,
            category: 'Budgets',
            type: 'danger',
            title: `Budget Exceeded: ${b.category}`,
            message: `Spent ${formatCurrency(b.spent)} of ${formatCurrency(b.limit)} (${b.percentage.toFixed(0)}%).`,
            link: '/budgets',
          })
        } else if (b.percentage >= 80) {
          raw.push({
            id: `budget-warn-${b.id}`,
            category: 'Budgets',
            type: 'warning',
            title: `Approaching Limit: ${b.category}`,
            message: `${b.percentage.toFixed(0)}% used (${formatCurrency(Math.max(b.remaining, 0))} left).`,
            link: '/budgets',
          })
        }
      })

      // Subscriptions renewing within 7 days
      state.subscriptions
        .filter((s) => s.status !== 'paused' && s.nextRenewalDate && s.nextRenewalDate >= today && s.nextRenewalDate <= in7Days)
        .forEach((s) => {
          raw.push({
            id: `sub-renew-${s.id}-${s.nextRenewalDate}`,
            category: 'Subscriptions',
            type: 'info',
            title: `Renewal Soon: ${s.name}`,
            message: `${formatCurrency(s.amount)} (${s.billingFrequency}) renews on ${s.nextRenewalDate}.`,
            link: '/subscriptions',
          })
        })

      // Recurring transactions active
      state.recurringTransactions
        .filter((r) => !r.paused && r.lastGeneratedDate)
        .slice(0, 3)
        .forEach((r) => {
          raw.push({
            id: `rec-gen-${r.id}-${r.lastGeneratedDate}`,
            category: 'Recurring',
            type: 'info',
            title: `Recurring Updated: ${r.title}`,
            message: `Last generated on ${r.lastGeneratedDate}. Next run: ${r.nextRunDate}.`,
            link: '/recurring',
          })
        })

      // Savings Goals milestones
      state.savingsGoals.forEach((g) => {
        const target = Number(g.targetAmount || 0)
        const current = Number(g.currentAmount || 0)
        if (target <= 0) return
        const pct = (current / target) * 100
        if (pct >= 100) {
          raw.push({
            id: `goal-done-${g.id}`,
            category: 'Goals',
            type: 'success',
            title: `Goal Reached: ${g.name}`,
            message: `Saved ${formatCurrency(current)} of ${formatCurrency(target)}.`,
            link: '/goals',
          })
        } else if (pct >= 50) {
          raw.push({
            id: `goal-prog-${g.id}`,
            category: 'Goals',
            type: 'info',
            title: `Goal Milestone: ${g.name}`,
            message: `${pct.toFixed(0)}% complete toward ${formatCurrency(target)}.`,
            link: '/goals',
          })
        }
      })

      if (currentMonthSummary.income > 0 || currentMonthSummary.expenses > 0) {
        raw.push({
          id: `summary-${currentMonthSummary.monthKey}`,
          category: 'Summary',
          type: 'info',
          title: `${currentMonthSummary.monthLabel} Summary`,
          message: `Income ${formatCurrency(currentMonthSummary.income)} · Expenses ${formatCurrency(currentMonthSummary.expenses)} · Net ${formatCurrency(currentMonthSummary.savings)}`,
          link: '/insights',
        })
      }
    }

    const stateMap = new Map(state.notificationStates.map((s) => [s.notificationKey, s]))
    return raw
      .filter((n) => !stateMap.get(n.id)?.dismissed)
      .map((n) => ({
        ...n,
        read: Boolean(stateMap.get(n.id)?.read),
      }))
  }, [
    state.settings?.budgetAlerts,
    state.bills,
    budgetProgress,
    state.subscriptions,
    state.recurringTransactions,
    state.savingsGoals,
    currentMonthSummary,
    state.notificationStates,
  ])

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications])

  const value = useMemo(
    () => ({
      transactions: state.transactions,
      budgets: state.budgets,
      savingsGoals: state.savingsGoals,
      recurringTransactions: state.recurringTransactions,
      bills: state.bills,
      subscriptions: state.subscriptions,
      customCategories: state.customCategories,
      allExpenseCategories,
      allIncomeCategories,
      categoryEmojiMap,
      settings: state.settings,
      totals,
      currentMonthSummary,
      spendingByCategory,
      monthlyExpenseTrends,
      budgetProgress,
      spendingInsights,
      financialHealth,
      notifications,
      unreadCount,
      isLoading,

      // Transactions CRUD
      addTransaction: async (transaction) => {
        if (!currentUser?.email) return
        const payload = {
          ...transaction,
          title: (transaction.title || transaction.category || '').trim(),
          amount: Number(transaction.amount),
          description: (transaction.description ?? transaction.notes ?? '').trim(),
          notes: (transaction.notes ?? transaction.description ?? '').trim(),
          id: generateId('t'),
          userId: currentUser.email,
        }
        const created = await transactionsAPI.create(payload)
        dispatch({ type: actionTypes.ADD_TRANSACTION, payload: created || payload })
        return created || payload
      },
      updateTransaction: async (transaction) => {
        if (!currentUser?.email) return
        const payload = {
          ...transaction,
          title: (transaction.title || transaction.category || '').trim(),
          amount: Number(transaction.amount),
          description: (transaction.description ?? transaction.notes ?? '').trim(),
          notes: (transaction.notes ?? transaction.description ?? '').trim(),
          userId: currentUser.email,
        }
        const updated = await transactionsAPI.update(payload.id, payload)
        dispatch({ type: actionTypes.UPDATE_TRANSACTION, payload: updated || payload })
        return updated || payload
      },
      deleteTransaction: async (id) => {
        if (!currentUser?.email) return
        await transactionsAPI.delete(id)
        dispatch({ type: actionTypes.DELETE_TRANSACTION, payload: { id } })
      },

      // Budgets CRUD
      upsertBudget: async (category, limit, month = '') => {
        if (!currentUser?.email) return
        const existing = state.budgets.find(
          (b) => b.category === category && (b.month || '') === (month || ''),
        )
        if (existing) {
          const payload = { ...existing, limit: Number(limit), month: month || '', userId: currentUser.email }
          const res = await budgetsAPI.update(existing.id, payload)
          dispatch({ type: actionTypes.UPSERT_BUDGET, payload: res || payload })
          return res || payload
        }
        const payload = { id: generateId('b'), category, limit: Number(limit), month: month || '', userId: currentUser.email }
        const created = await budgetsAPI.create(payload)
        dispatch({ type: actionTypes.UPSERT_BUDGET, payload: created || payload })
        return created || payload
      },
      updateBudget: async (budget) => {
        if (!currentUser?.email) return
        const payload = { ...budget, limit: Number(budget.limit), userId: currentUser.email }
        const updated = await budgetsAPI.update(payload.id, payload)
        dispatch({ type: actionTypes.UPDATE_BUDGET, payload: updated || payload })
        return updated || payload
      },
      deleteBudget: async (id) => {
        if (!currentUser?.email) return
        await budgetsAPI.delete(id)
        dispatch({ type: actionTypes.DELETE_BUDGET, payload: { id } })
      },

      // Savings Goals CRUD
      addSavingsGoal: async (goal) => {
        if (!currentUser?.email) return
        const payload = {
          id: generateId('g'),
          name: goal.name.trim(),
          targetAmount: Number(goal.targetAmount),
          currentAmount: Number(goal.currentAmount || 0),
          targetDate: goal.targetDate || '',
          createdAt: new Date().toISOString().slice(0, 10),
          userId: currentUser.email,
        }
        const created = await savingsGoalsAPI.create(payload)
        dispatch({ type: actionTypes.ADD_GOAL, payload: created || payload })
        return created || payload
      },
      updateSavingsGoal: async (goal) => {
        if (!currentUser?.email) return
        const payload = {
          ...goal,
          name: goal.name.trim(),
          targetAmount: Number(goal.targetAmount),
          currentAmount: Number(goal.currentAmount || 0),
          userId: currentUser.email,
        }
        const updated = await savingsGoalsAPI.update(payload.id, payload)
        dispatch({ type: actionTypes.UPDATE_GOAL, payload: updated || payload })
        return updated || payload
      },
      deleteSavingsGoal: async (id) => {
        if (!currentUser?.email) return
        await savingsGoalsAPI.delete(id)
        dispatch({ type: actionTypes.DELETE_GOAL, payload: { id } })
      },

      // Recurring Transactions CRUD
      addRecurring: async (rule) => {
        if (!currentUser?.email) return
        const payload = {
          id: generateId('r'),
          title: rule.title.trim(),
          amount: Number(rule.amount),
          type: rule.type,
          category: rule.category,
          frequency: rule.frequency,
          startDate: rule.startDate,
          endDate: rule.endDate || '',
          nextRunDate: rule.startDate,
          lastGeneratedDate: '',
          paused: false,
          notes: (rule.notes || '').trim(),
          userId: currentUser.email,
        }
        const created = await recurringAPI.create(payload)
        dispatch({ type: actionTypes.ADD_RECURRING, payload: created || payload })
        return created || payload
      },
      updateRecurring: async (rule) => {
        if (!currentUser?.email) return
        const payload = { ...rule, amount: Number(rule.amount), userId: currentUser.email }
        const updated = await recurringAPI.update(payload.id, payload)
        dispatch({ type: actionTypes.UPDATE_RECURRING, payload: updated || payload })
        return updated || payload
      },
      deleteRecurring: async (id) => {
        if (!currentUser?.email) return
        await recurringAPI.delete(id)
        dispatch({ type: actionTypes.DELETE_RECURRING, payload: { id } })
      },

      // Bills CRUD
      addBill: async (bill) => {
        if (!currentUser?.email) return
        const payload = {
          id: generateId('bl'),
          name: bill.name.trim(),
          amount: Number(bill.amount),
          category: bill.category,
          dueDate: bill.dueDate,
          status: bill.status || 'upcoming',
          paidAt: '',
          notes: (bill.notes || '').trim(),
          userId: currentUser.email,
        }
        const created = await billsAPI.create(payload)
        dispatch({ type: actionTypes.ADD_BILL, payload: created || payload })
        return created || payload
      },
      updateBill: async (bill) => {
        if (!currentUser?.email) return
        const payload = { ...bill, amount: Number(bill.amount), userId: currentUser.email }
        const updated = await billsAPI.update(payload.id, payload)
        dispatch({ type: actionTypes.UPDATE_BILL, payload: updated || payload })
        return updated || payload
      },
      deleteBill: async (id) => {
        if (!currentUser?.email) return
        await billsAPI.delete(id)
        dispatch({ type: actionTypes.DELETE_BILL, payload: { id } })
      },

      // Subscriptions CRUD
      addSubscription: async (sub) => {
        if (!currentUser?.email) return
        const payload = {
          id: generateId('sub'),
          name: sub.name.trim(),
          amount: Number(sub.amount),
          billingFrequency: sub.billingFrequency || 'monthly',
          nextRenewalDate: sub.nextRenewalDate,
          category: sub.category || 'Entertainment',
          status: sub.status || 'active',
          notes: (sub.notes || '').trim(),
          userId: currentUser.email,
        }
        const created = await subscriptionsAPI.create(payload)
        dispatch({ type: actionTypes.ADD_SUB, payload: created || payload })
        return created || payload
      },
      updateSubscription: async (sub) => {
        if (!currentUser?.email) return
        const payload = { ...sub, amount: Number(sub.amount), userId: currentUser.email }
        const updated = await subscriptionsAPI.update(payload.id, payload)
        dispatch({ type: actionTypes.UPDATE_SUB, payload: updated || payload })
        return updated || payload
      },
      deleteSubscription: async (id) => {
        if (!currentUser?.email) return
        await subscriptionsAPI.delete(id)
        dispatch({ type: actionTypes.DELETE_SUB, payload: { id } })
      },

      // Custom Categories CRUD
      addCustomCategory: async (cat) => {
        if (!currentUser?.email) return
        const payload = {
          id: generateId('cat'),
          name: cat.name.trim(),
          type: cat.type || 'expense',
          emoji: cat.emoji || '🏷️',
          color: cat.color || '#6366f1',
          userId: currentUser.email,
        }
        const created = await customCategoriesAPI.create(payload)
        dispatch({ type: actionTypes.ADD_CAT, payload: created || payload })
        return created || payload
      },
      updateCustomCategory: async (cat) => {
        if (!currentUser?.email) return
        const payload = { ...cat, name: cat.name.trim(), userId: currentUser.email }
        const updated = await customCategoriesAPI.update(payload.id, payload)
        dispatch({ type: actionTypes.UPDATE_CAT, payload: updated || payload })
        return updated || payload
      },
      deleteCustomCategory: async (id) => {
        if (!currentUser?.email) return
        await customCategoriesAPI.delete(id)
        dispatch({ type: actionTypes.DELETE_CAT, payload: { id } })
      },

      // Notifications state persistence
      markNotificationRead: async (notificationKey) => {
        if (!currentUser?.email) return
        const existing = state.notificationStates.find((s) => s.notificationKey === notificationKey)
        if (existing) {
          const updated = { ...existing, read: true }
          await notificationStatesAPI.update(existing.id, updated)
          dispatch({ type: actionTypes.UPSERT_NOTIF_STATE, payload: updated })
        } else {
          const created = {
            id: generateId('ns'),
            notificationKey,
            read: true,
            dismissed: false,
            userId: currentUser.email,
          }
          const res = await notificationStatesAPI.create(created)
          dispatch({ type: actionTypes.UPSERT_NOTIF_STATE, payload: res || created })
        }
      },
      markAllNotificationsRead: async () => {
        if (!currentUser?.email) return
        for (const n of notifications) {
          if (n.read) continue
          const existing = state.notificationStates.find((s) => s.notificationKey === n.id)
          if (existing) {
            const updated = { ...existing, read: true }
            await notificationStatesAPI.update(existing.id, updated)
            dispatch({ type: actionTypes.UPSERT_NOTIF_STATE, payload: updated })
          } else {
            const created = {
              id: generateId('ns'),
              notificationKey: n.id,
              read: true,
              dismissed: false,
              userId: currentUser.email,
            }
            const res = await notificationStatesAPI.create(created)
            dispatch({ type: actionTypes.UPSERT_NOTIF_STATE, payload: res || created })
          }
        }
      },
      dismissNotification: async (notificationKey) => {
        if (!currentUser?.email) return
        const existing = state.notificationStates.find((s) => s.notificationKey === notificationKey)
        if (existing) {
          const updated = { ...existing, read: true, dismissed: true }
          await notificationStatesAPI.update(existing.id, updated)
          dispatch({ type: actionTypes.UPSERT_NOTIF_STATE, payload: updated })
        } else {
          const created = {
            id: generateId('ns'),
            notificationKey,
            read: true,
            dismissed: true,
            userId: currentUser.email,
          }
          const res = await notificationStatesAPI.create(created)
          dispatch({ type: actionTypes.UPSERT_NOTIF_STATE, payload: res || created })
        }
      },
      clearAllNotifications: async () => {
        if (!currentUser?.email) return
        for (const n of notifications) {
          const existing = state.notificationStates.find((s) => s.notificationKey === n.id)
          if (existing) {
            const updated = { ...existing, read: true, dismissed: true }
            await notificationStatesAPI.update(existing.id, updated)
            dispatch({ type: actionTypes.UPSERT_NOTIF_STATE, payload: updated })
          } else {
            const created = {
              id: generateId('ns'),
              notificationKey: n.id,
              read: true,
              dismissed: true,
              userId: currentUser.email,
            }
            const res = await notificationStatesAPI.create(created)
            dispatch({ type: actionTypes.UPSERT_NOTIF_STATE, payload: res || created })
          }
        }
      },

      setTheme: (theme) => {
        const nextSettings = { ...state.settings, theme }
        dispatch({ type: actionTypes.UPDATE_SETTINGS, payload: { theme } })
        persistPreferencesToDB(currentUser?.email, nextSettings)
      },
      updateSettings: (updates) => {
        const nextSettings = {
          ...state.settings,
          ...updates,
          widgets: {
            ...state.settings.widgets,
            ...(updates.widgets || {}),
          },
        }
        dispatch({ type: actionTypes.UPDATE_SETTINGS, payload: updates })
        persistPreferencesToDB(currentUser?.email, nextSettings)
      },
      resetAll: async () => {
        if (!currentUser?.email) return
        await Promise.all([
          ...state.transactions.map((t) => transactionsAPI.delete(t.id)),
          ...state.budgets.map((b) => budgetsAPI.delete(b.id)),
          ...state.savingsGoals.map((g) => savingsGoalsAPI.delete(g.id)),
          ...state.recurringTransactions.map((r) => recurringAPI.delete(r.id)),
          ...state.bills.map((b) => billsAPI.delete(b.id)),
          ...state.subscriptions.map((s) => subscriptionsAPI.delete(s.id)),
        ])
        dispatch({ type: actionTypes.RESET_ALL })
      },
    }),
    [
      state,
      allExpenseCategories,
      allIncomeCategories,
      categoryEmojiMap,
      totals,
      currentMonthSummary,
      spendingByCategory,
      monthlyExpenseTrends,
      budgetProgress,
      spendingInsights,
      financialHealth,
      notifications,
      unreadCount,
      isLoading,
      currentUser?.email,
    ],
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFinance() {
  const context = useContext(FinanceContext)
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider')
  }
  return context
}
