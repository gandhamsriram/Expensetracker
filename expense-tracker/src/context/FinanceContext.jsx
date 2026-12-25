import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { transactionsAPI, budgetsAPI, savingsGoalsAPI } from '../services/api.js'
import { formatCurrency } from '../utils/format.js'
import { getMonthKey, getMonthLabel } from '../utils/export.js'

function createDefaultState() {
  return {
    transactions: [],
    budgets: [],
    savingsGoals: [],
    settings: {
      theme: 'dark',
      budgetAlerts: true,
    },
  }
}

const FinanceContext = createContext(null)

const actionTypes = {
  ADD_TRANSACTION: 'ADD_TRANSACTION',
  UPDATE_TRANSACTION: 'UPDATE_TRANSACTION',
  DELETE_TRANSACTION: 'DELETE_TRANSACTION',
  UPSERT_BUDGET: 'UPSERT_BUDGET',
  UPDATE_BUDGET: 'UPDATE_BUDGET',
  DELETE_BUDGET: 'DELETE_BUDGET',
  ADD_GOAL: 'ADD_GOAL',
  UPDATE_GOAL: 'UPDATE_GOAL',
  DELETE_GOAL: 'DELETE_GOAL',
  SET_THEME: 'SET_THEME',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  RESET_ALL: 'RESET_ALL',
  LOAD_STATE: 'LOAD_STATE',
}

function financeReducer(state, action) {
  switch (action.type) {
    case actionTypes.ADD_TRANSACTION:
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      }
    case actionTypes.UPDATE_TRANSACTION:
      return {
        ...state,
        transactions: state.transactions.map((txn) =>
          txn.id === action.payload.id ? { ...txn, ...action.payload } : txn,
        ),
      }
    case actionTypes.DELETE_TRANSACTION:
      return {
        ...state,
        transactions: state.transactions.filter((txn) => txn.id !== action.payload.id),
      }
    case actionTypes.UPSERT_BUDGET: {
      const existing = state.budgets.find((b) => b.id === action.payload.id)
      if (existing) {
        return {
          ...state,
          budgets: state.budgets.map((b) => (b.id === action.payload.id ? action.payload : b)),
        }
      }
      return {
        ...state,
        budgets: [...state.budgets, action.payload],
      }
    }
    case actionTypes.UPDATE_BUDGET:
      return {
        ...state,
        budgets: state.budgets.map((b) => (b.id === action.payload.id ? action.payload : b)),
      }
    case actionTypes.DELETE_BUDGET:
      return {
        ...state,
        budgets: state.budgets.filter((b) => b.id !== action.payload.id),
      }
    case actionTypes.ADD_GOAL:
      return {
        ...state,
        savingsGoals: [action.payload, ...state.savingsGoals],
      }
    case actionTypes.UPDATE_GOAL:
      return {
        ...state,
        savingsGoals: state.savingsGoals.map((g) =>
          g.id === action.payload.id ? { ...g, ...action.payload } : g,
        ),
      }
    case actionTypes.DELETE_GOAL:
      return {
        ...state,
        savingsGoals: state.savingsGoals.filter((g) => g.id !== action.payload.id),
      }
    case actionTypes.SET_THEME:
      return {
        ...state,
        settings: {
          ...state.settings,
          theme: action.payload.theme,
        },
      }
    case actionTypes.UPDATE_SETTINGS:
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload,
        },
      }
    case actionTypes.RESET_ALL:
      return {
        ...createDefaultState(),
        settings: state.settings,
      }
    case actionTypes.LOAD_STATE:
      return action.payload
    default:
      return state
  }
}

function generateId(prefix) {
  return `${prefix}-${window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`
}

function loadSettings() {
  try {
    const stored = localStorage.getItem('finance-tracker-settings')
    if (stored) {
      return { theme: 'dark', budgetAlerts: true, ...JSON.parse(stored) }
    }
  } catch (error) {
    console.error('Failed to parse settings from storage', error)
  }
  return { theme: 'dark', budgetAlerts: true }
}

function saveSettings(settings) {
  try {
    localStorage.setItem('finance-tracker-settings', JSON.stringify(settings))
  } catch (error) {
    console.error('Failed to save settings', error)
  }
}

export function FinanceProvider({ children }) {
  const { currentUser } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [state, dispatch] = useReducer(financeReducer, {
    ...createDefaultState(),
    settings: loadSettings(),
  })

  useEffect(() => {
    const loadData = async () => {
      if (!currentUser?.email) {
        dispatch({ type: actionTypes.RESET_ALL })
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      try {
        const [allTransactions, allBudgets, allGoals] = await Promise.all([
          transactionsAPI.getAll(),
          budgetsAPI.getAll(),
          savingsGoalsAPI.getAll().catch(() => []),
        ])

        const userTransactions = (allTransactions || []).filter((t) => t.userId === currentUser.email)
        const userBudgets = (allBudgets || []).filter((b) => b.userId === currentUser.email)
        const userGoals = (allGoals || []).filter((g) => g.userId === currentUser.email)

        dispatch({
          type: actionTypes.LOAD_STATE,
          payload: {
            transactions: userTransactions,
            budgets: userBudgets,
            savingsGoals: userGoals,
            settings: loadSettings(),
          },
        })
      } catch (error) {
        if (error.code !== 'ERR_NETWORK' && error.code !== 'ECONNREFUSED') {
          console.error('Failed to load finance data from API', error)
        }
        dispatch({
          type: actionTypes.LOAD_STATE,
          payload: {
            transactions: [],
            budgets: [],
            savingsGoals: [],
            settings: loadSettings(),
          },
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [currentUser?.email])

  useEffect(() => {
    if (state.settings) {
      saveSettings(state.settings)
    }
  }, [state.settings])

  const totals = useMemo(() => {
    const income = state.transactions
      .filter((txn) => txn.type === 'income')
      .reduce((sum, txn) => sum + Number(txn.amount || 0), 0)
    const expenses = state.transactions
      .filter((txn) => txn.type === 'expense')
      .reduce((sum, txn) => sum + Number(txn.amount || 0), 0)
    return {
      income,
      expenses,
      balance: income - expenses,
    }
  }, [state.transactions])

  const currentMonthSummary = useMemo(() => {
    const now = new Date()
    const currentMonth = getMonthKey(now)
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const previousMonth = getMonthKey(prevDate)

    const currentTxns = state.transactions.filter((t) => (t.date || '').startsWith(currentMonth))
    const prevTxns = state.transactions.filter((t) => (t.date || '').startsWith(previousMonth))

    const calc = (list) => {
      const income = list
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + Number(t.amount || 0), 0)
      const expenses = list
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + Number(t.amount || 0), 0)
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
      .filter((txn) => txn.type === 'expense')
      .reduce((acc, txn) => {
        acc[txn.category] = (acc[txn.category] ?? 0) + Number(txn.amount || 0)
        return acc
      }, {})
  }, [state.transactions])

  const monthlyExpenseTrends = useMemo(() => {
    const grouped = {}
    state.transactions.forEach((txn) => {
      if (!txn.date) return
      const month = txn.date.slice(0, 7)
      if (!grouped[month]) {
        grouped[month] = { month, label: getMonthLabel(month), income: 0, expenses: 0, savings: 0 }
      }
      if (txn.type === 'income') {
        grouped[month].income += Number(txn.amount || 0)
      } else {
        grouped[month].expenses += Number(txn.amount || 0)
      }
      grouped[month].savings = grouped[month].income - grouped[month].expenses
    })

    return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month))
  }, [state.transactions])

  const budgetProgress = useMemo(() => {
    return state.budgets.map((budget) => {
      const matchingExpenses = state.transactions.filter((txn) => {
        if (txn.type !== 'expense') return false
        if (txn.category !== budget.category) return false
        if (budget.month) {
          return (txn.date || '').startsWith(budget.month)
        }
        return true
      })
      const spent = matchingExpenses.reduce((sum, txn) => sum + Number(txn.amount || 0), 0)
      const limit = Number(budget.limit || 0)
      const remaining = limit - spent
      const percentage = limit > 0 ? (spent / limit) * 100 : 0
      return {
        ...budget,
        limit,
        spent,
        remaining,
        percentage,
      }
    })
  }, [state.budgets, state.transactions])

  const notifications = useMemo(() => {
    const alerts = []
    if (!state.settings?.budgetAlerts) return alerts

    budgetProgress.forEach((b) => {
      if (b.percentage > 100) {
        alerts.push({
          id: `budget-over-${b.id}`,
          type: 'danger',
          title: `Budget Exceeded: ${b.category}`,
          message: `Spent ${formatCurrency(b.spent)} of ${formatCurrency(b.limit)} (${b.percentage.toFixed(0)}%).`,
          link: '/budgets',
        })
      } else if (b.percentage >= 80) {
        alerts.push({
          id: `budget-warn-${b.id}`,
          type: 'warning',
          title: `Approaching Limit: ${b.category}`,
          message: `${b.percentage.toFixed(0)}% used (${formatCurrency(b.remaining)} left).`,
          link: '/budgets',
        })
      }
    })

    state.savingsGoals.forEach((g) => {
      const target = Number(g.targetAmount || 0)
      const current = Number(g.currentAmount || 0)
      if (target <= 0) return
      const pct = (current / target) * 100
      if (pct >= 100) {
        alerts.push({
          id: `goal-done-${g.id}`,
          type: 'success',
          title: `Goal Reached: ${g.name}`,
          message: `Congratulations! Saved ${formatCurrency(current)} of ${formatCurrency(target)}.`,
          link: '/goals',
        })
      } else if (pct >= 50) {
        alerts.push({
          id: `goal-prog-${g.id}`,
          type: 'info',
          title: `Goal Milestone: ${g.name}`,
          message: `You are ${pct.toFixed(0)}% of the way to ${formatCurrency(target)}.`,
          link: '/goals',
        })
      }
    })

    if (currentMonthSummary.income > 0 || currentMonthSummary.expenses > 0) {
      alerts.push({
        id: `summary-${currentMonthSummary.monthKey}`,
        type: 'info',
        title: `${currentMonthSummary.monthLabel} Summary`,
        message: `Income: ${formatCurrency(currentMonthSummary.income)} · Expenses: ${formatCurrency(currentMonthSummary.expenses)} · Net: ${formatCurrency(currentMonthSummary.savings)}`,
        link: '/summary',
      })
    }

    return alerts
  }, [budgetProgress, state.savingsGoals, currentMonthSummary, state.settings?.budgetAlerts])

  const value = useMemo(
    () => ({
      transactions: state.transactions,
      budgets: state.budgets,
      savingsGoals: state.savingsGoals,
      settings: state.settings,
      totals,
      currentMonthSummary,
      spendingByCategory,
      monthlyExpenseTrends,
      budgetProgress,
      notifications,
      isLoading,
      addTransaction: async (transaction) => {
        if (!currentUser?.email) return
        const newTransaction = {
          ...transaction,
          title: (transaction.title || transaction.category || '').trim(),
          amount: Number(transaction.amount),
          description: (transaction.description ?? transaction.notes ?? '').trim(),
          notes: (transaction.notes ?? transaction.description ?? '').trim(),
          id: generateId('t'),
          userId: currentUser.email,
        }
        const created = await transactionsAPI.create(newTransaction)
        dispatch({ type: actionTypes.ADD_TRANSACTION, payload: created || newTransaction })
        return created || newTransaction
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
      upsertBudget: async (category, limit, month = '') => {
        if (!currentUser?.email) return
        const numericLimit = Number(limit)
        const existing = state.budgets.find(
          (b) => b.category === category && (b.month || '') === (month || ''),
        )
        if (existing) {
          const updatedBudget = {
            ...existing,
            limit: numericLimit,
            month: month || '',
            userId: currentUser.email,
          }
          const res = await budgetsAPI.update(existing.id, updatedBudget)
          dispatch({ type: actionTypes.UPSERT_BUDGET, payload: res || updatedBudget })
          return res || updatedBudget
        }
        const newBudget = {
          id: generateId('b'),
          category,
          limit: numericLimit,
          month: month || '',
          userId: currentUser.email,
        }
        const created = await budgetsAPI.create(newBudget)
        dispatch({ type: actionTypes.UPSERT_BUDGET, payload: created || newBudget })
        return created || newBudget
      },
      updateBudget: async (budget) => {
        if (!currentUser?.email) return
        const payload = {
          ...budget,
          limit: Number(budget.limit),
          userId: currentUser.email,
        }
        const updated = await budgetsAPI.update(payload.id, payload)
        dispatch({ type: actionTypes.UPDATE_BUDGET, payload: updated || payload })
        return updated || payload
      },
      deleteBudget: async (id) => {
        if (!currentUser?.email) return
        await budgetsAPI.delete(id)
        dispatch({ type: actionTypes.DELETE_BUDGET, payload: { id } })
      },
      addSavingsGoal: async (goal) => {
        if (!currentUser?.email) return
        const newGoal = {
          id: generateId('g'),
          name: goal.name.trim(),
          targetAmount: Number(goal.targetAmount),
          currentAmount: Number(goal.currentAmount || 0),
          targetDate: goal.targetDate || '',
          createdAt: new Date().toISOString().slice(0, 10),
          userId: currentUser.email,
        }
        const created = await savingsGoalsAPI.create(newGoal)
        dispatch({ type: actionTypes.ADD_GOAL, payload: created || newGoal })
        return created || newGoal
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
      setTheme: (theme) => {
        dispatch({ type: actionTypes.SET_THEME, payload: { theme } })
      },
      updateSettings: (updates) => {
        dispatch({ type: actionTypes.UPDATE_SETTINGS, payload: updates })
      },
      resetAll: async () => {
        if (!currentUser?.email) return
        await Promise.all([
          ...state.transactions.map((t) => transactionsAPI.delete(t.id)),
          ...state.budgets.map((b) => budgetsAPI.delete(b.id)),
          ...state.savingsGoals.map((g) => savingsGoalsAPI.delete(g.id)),
        ])
        dispatch({ type: actionTypes.RESET_ALL })
      },
    }),
    [
      state.transactions,
      state.budgets,
      state.savingsGoals,
      state.settings,
      totals,
      currentMonthSummary,
      spendingByCategory,
      monthlyExpenseTrends,
      budgetProgress,
      notifications,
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
