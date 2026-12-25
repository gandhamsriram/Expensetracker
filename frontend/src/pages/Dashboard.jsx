import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Plus,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext.jsx'
import { useFinance } from '../context/FinanceContext.jsx'
import StatCard from '../components/StatCard.jsx'
import TransactionsTable from '../components/TransactionsTable.jsx'
import BudgetProgress from '../components/BudgetProgress.jsx'
import TransactionModal from '../components/TransactionModal.jsx'
import { formatCurrency } from '../utils/format.js'
import { filterTransactionsByRange, getDateRangeBounds, getMonthLabel } from '../utils/export.js'
import { CATEGORY_EMOJI } from '../constants.js'

const CHART_COLORS = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#f43f5e']

export default function Dashboard() {
  const { currentUser } = useAuth()
  const {
    transactions,
    budgetProgress,
    savingsGoals,
    bills,
    financialHealth,
    spendingInsights,
    currentMonthSummary,
    settings,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateBill,
    deleteBill,
    deleteSavingsGoal,
    isLoading,
  } = useFinance()

  const widgets = settings?.widgets || {}
  const showWidget = (key) => widgets[key] !== false

  const [rangeKey, setRangeKey] = useState(
    settings?.overviewMode === 'yearly' ? 'current_year' : 'all',
  )
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTx, setEditingTx] = useState(null)

  const filteredTransactions = useMemo(() => {
    const { from, to } = getDateRangeBounds(rangeKey, customFrom, customTo)
    return filterTransactionsByRange(transactions, from, to)
  }, [transactions, rangeKey, customFrom, customTo])

  const periodTotals = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount || 0), 0)
    const expenses = filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount || 0), 0)
    return { income, expenses, balance: income - expenses }
  }, [filteredTransactions])

  const monthlyChartData = useMemo(() => {
    const grouped = {}
    filteredTransactions.forEach((t) => {
      if (!t.date) return
      const key = t.date.slice(0, 7)
      if (!grouped[key]) {
        grouped[key] = { month: key, label: getMonthLabel(key), income: 0, expenses: 0 }
      }
      if (t.type === 'income') grouped[key].income += Number(t.amount || 0)
      else grouped[key].expenses += Number(t.amount || 0)
    })
    return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month))
  }, [filteredTransactions])

  const categoryChartData = useMemo(() => {
    const map = {}
    filteredTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + Number(t.amount || 0)
      })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [filteredTransactions])

  const recentTransactions = useMemo(() => {
    return [...filteredTransactions]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 5)
  }, [filteredTransactions])

  const handleSaveTransaction = async (data) => {
    if (editingTx) {
      await updateTransaction(data)
      toast.success('Transaction updated!')
    } else {
      await addTransaction(data)
      toast.success('Transaction added!')
    }
    setEditingTx(null)
  }

  const handleDeleteTransaction = async (tx) => {
    const label = tx.title || tx.category
    if (!window.confirm(`Delete transaction "${label}" (${formatCurrency(tx.amount)})?`)) return
    try {
      await deleteTransaction(tx.id)
      toast.success('Transaction deleted!')
    } catch {
      toast.error('Failed to delete transaction.')
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-indigo-500 border-r-transparent" />
          <p className="text-sm text-slate-400">Loading your financial data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Live financial overview for <span className="text-slate-200 font-medium">{currentUser?.name || 'your account'}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <select
              value={rangeKey}
              onChange={(e) => setRangeKey(e.target.value)}
              className="bg-transparent text-sm text-slate-200 focus:outline-none [&>option]:bg-slate-900"
            >
              <option value="all">All Time</option>
              <option value="current_month">Current Month</option>
              <option value="previous_month">Previous Month</option>
              <option value="last_3_months">Last 3 Months</option>
              <option value="last_6_months">Last 6 Months</option>
              <option value="current_year">This Year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingTx(null)
              setModalOpen(true)
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {rangeKey === 'custom' && (
        <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center gap-4 border border-white/10 text-sm">
          <label className="flex items-center gap-2 text-slate-300">
            From
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="glass-input rounded-lg px-3 py-1.5 text-sm [color-scheme:dark]"
            />
          </label>
          <label className="flex items-center gap-2 text-slate-300">
            To
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="glass-input rounded-lg px-3 py-1.5 text-sm [color-scheme:dark]"
            />
          </label>
        </div>
      )}

      {/* 4 Dynamic Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Balance"
          value={formatCurrency(periodTotals.balance)}
          subtitle={rangeKey === 'all' ? 'Income minus expenses' : 'Selected period net'}
          icon={Wallet}
          color="blue"
          delay={0}
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(periodTotals.income)}
          subtitle={`${filteredTransactions.filter((t) => t.type === 'income').length} income entries`}
          icon={DollarSign}
          color="green"
          delay={0.05}
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(periodTotals.expenses)}
          subtitle={`${filteredTransactions.filter((t) => t.type === 'expense').length} expense entries`}
          icon={CreditCard}
          color="red"
          delay={0.1}
        />
        <StatCard
          title="Monthly Savings"
          value={formatCurrency(currentMonthSummary.savings)}
          subtitle={currentMonthSummary.monthLabel}
          icon={TrendingUp}
          trend={
            currentMonthSummary.previousSavings !== 0 || currentMonthSummary.savings !== 0
              ? currentMonthSummary.savingsChange
              : undefined
          }
          color="purple"
          delay={0.15}
        />
      </div>

      {/* Monthly Financial Summary Banner */}
      {showWidget('summary') && (
      <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-white">
            Monthly Summary — {currentMonthSummary.monthLabel}
          </h2>
          <Link
            to="/summary"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Full Analytics
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5">
            <p className="text-xs text-slate-400">Income vs Prev Month</p>
            <p className="mt-1 text-lg font-bold text-emerald-400">
              {formatCurrency(currentMonthSummary.income)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 inline-flex items-center gap-1">
              {currentMonthSummary.incomeChange >= 0 ? (
                <TrendingUp className="h-3 w-3 text-emerald-400" />
              ) : (
                <TrendingDown className="h-3 w-3 text-rose-400" />
              )}
              {currentMonthSummary.incomeChange >= 0 ? '+' : ''}
              {currentMonthSummary.incomeChange}% vs {currentMonthSummary.previousMonthLabel}
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5">
            <p className="text-xs text-slate-400">Expenses vs Prev Month</p>
            <p className="mt-1 text-lg font-bold text-rose-300">
              {formatCurrency(currentMonthSummary.expenses)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 inline-flex items-center gap-1">
              {currentMonthSummary.expensesChange <= 0 ? (
                <TrendingDown className="h-3 w-3 text-emerald-400" />
              ) : (
                <TrendingUp className="h-3 w-3 text-rose-400" />
              )}
              {currentMonthSummary.expensesChange >= 0 ? '+' : ''}
              {currentMonthSummary.expensesChange}% vs {currentMonthSummary.previousMonthLabel}
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5">
            <p className="text-xs text-slate-400">Net Savings</p>
            <p
              className={`mt-1 text-lg font-bold ${
                currentMonthSummary.savings >= 0 ? 'text-indigo-300' : 'text-rose-400'
              }`}
            >
              {formatCurrency(currentMonthSummary.savings)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Prev: {formatCurrency(currentMonthSummary.previousSavings)}
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5">
            <p className="text-xs text-slate-400">Highest Spending Category</p>
            {currentMonthSummary.highestCategory ? (
              <>
                <p className="mt-1 text-lg font-bold text-white truncate">
                  {CATEGORY_EMOJI[currentMonthSummary.highestCategory.category] || ''}{' '}
                  {currentMonthSummary.highestCategory.category}
                </p>
                <p className="mt-0.5 text-[11px] text-amber-300">
                  {formatCurrency(currentMonthSummary.highestCategory.amount)}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-slate-500">No expenses this month yet</p>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Charts Row */}
      {showWidget('charts') && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 border border-white/10">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-white">Income vs Expenses</h2>
            <p className="text-xs text-slate-400">Monthly comparison from your saved transactions</p>
          </div>
          {monthlyChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-slate-500">
              Add transactions to see your monthly Income vs Expense chart.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    formatter={(val) => formatCurrency(val)}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 border border-white/10">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-white">Expense Breakdown</h2>
            <p className="text-xs text-slate-400">Spending distribution by category</p>
          </div>
          {categoryChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-slate-500">
              Add expense transactions to visualize categories.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {categoryChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => formatCurrency(val)}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {categoryChartData.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-300">
              {categoryChartData.slice(0, 5).map((item, idx) => (
                <span key={item.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  {item.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      )}

      {/* Main Content Grid: Recent Transactions + Budgets/Goals Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <TransactionsTable
            title="Recent Transactions"
            transactions={recentTransactions}
            showControls={false}
            onEdit={(tx) => {
              setEditingTx(tx)
              setModalOpen(true)
            }}
            onDelete={handleDeleteTransaction}
            emptyMessage="No transactions yet. Click 'Add Transaction' to record your first income or expense."
            headerAction={
              <Link
                to="/transactions"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
        </div>

        <div className="lg:col-span-4 space-y-6">
          {/* Financial Health Quick Card */}
          {showWidget('insights') && (
            <div className="glass-panel p-5 rounded-2xl border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-white">Financial Health Score</h2>
                <Link to="/insights" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                  Details
                </Link>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-indigo-400">{financialHealth.score}</span>
                <span className="text-xs text-slate-400">/ 100 · {financialHealth.grade}</span>
              </div>
              {spendingInsights.suggestions[0] && (
                <p className="mt-2 text-xs text-slate-400 leading-snug">{spendingInsights.suggestions[0]}</p>
              )}
            </div>
          )}

          {/* Upcoming Bills Quick Preview */}
          {showWidget('bills') && bills.filter((b) => b.status !== 'paid').length > 0 && (
            <div className="glass-panel p-5 rounded-2xl border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-white">Upcoming Bills</h2>
                <Link to="/bills" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                  Manage
                </Link>
              </div>
              <div className="space-y-2">
                {bills
                  .filter((b) => b.status !== 'paid')
                  .slice(0, 3)
                  .map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-200 truncate flex-1">{b.name}</span>
                      <span className="font-semibold text-amber-300">{formatCurrency(b.amount)}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await updateBill({ ...b, status: 'paid', paidAt: new Date().toISOString().slice(0, 10) })
                            toast.success(`"${b.name}" marked as paid!`)
                          } catch {
                            toast.error('Failed to update bill.')
                          }
                        }}
                        className="p-1 rounded text-emerald-400 hover:bg-emerald-500/15"
                        title="Mark as paid"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete bill "${b.name}"?`)) return
                          try {
                            await deleteBill(b.id)
                            toast.success('Bill deleted.')
                          } catch {
                            toast.error('Failed to delete bill.')
                          }
                        }}
                        className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/15"
                        title="Delete bill"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Monthly Budgets */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white">Budgets</h2>
              <Link
                to="/budgets"
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                Manage
              </Link>
            </div>
            <BudgetProgress compact budgetsOverride={budgetProgress.slice(0, 4)} />
          </div>

          {/* Savings Goals Preview */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Target className="h-4 w-4 text-emerald-400" />
                Savings Goals
              </h2>
              <Link
                to="/goals"
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                View All
              </Link>
            </div>

            {savingsGoals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 p-5 text-center">
                <p className="text-xs text-slate-400 mb-3">No savings goals yet.</p>
                <Link
                  to="/goals"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Goal
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {savingsGoals.slice(0, 3).map((goal) => {
                  const pct =
                    goal.targetAmount > 0
                      ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
                      : 0
                  return (
                    <div key={goal.id} className="space-y-1.5">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-medium text-white truncate">{goal.name}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-emerald-400">
                            {pct.toFixed(0)}%
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Delete savings goal "${goal.name}"?`)) return
                              try {
                                await deleteSavingsGoal(goal.id)
                                toast.success('Goal deleted.')
                              } catch {
                                toast.error('Failed to delete goal.')
                              }
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/15"
                            title="Delete goal"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingTx(null)
        }}
        onSubmit={handleSaveTransaction}
        initialData={editingTx}
      />
    </div>
  )
}
