import { useMemo, useState } from 'react'
import {
  ArrowRightLeft,
  Calendar,
  Download,
  FileText,
  PieChart as PieChartIcon,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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
import { formatCurrency } from '../utils/format.js'
import {
  exportFinancialReportPDF,
  exportTransactionsToCSV,
  filterTransactionsByRange,
  getDateRangeBounds,
  getMonthLabel,
} from '../utils/export.js'

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#f43f5e', '#84cc16']

const RANGE_LABELS = {
  all: 'All Time',
  current_month: 'Current Month',
  previous_month: 'Previous Month',
  last_3_months: 'Last 3 Months',
  last_6_months: 'Last 6 Months',
  current_year: 'This Year',
  custom: 'Custom Range',
}

export default function Summary() {
  const { currentUser } = useAuth()
  const { transactions, budgetProgress, isLoading } = useFinance()
  const [rangeKey, setRangeKey] = useState('all')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')

  const filtered = useMemo(() => {
    const { from, to } = getDateRangeBounds(rangeKey, customFrom, customTo)
    return filterTransactionsByRange(transactions, from, to)
  }, [transactions, rangeKey, customFrom, customTo])

  const metrics = useMemo(() => {
    const income = filtered
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount || 0), 0)
    const expenses = filtered
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount || 0), 0)
    const months = new Set(filtered.map((t) => (t.date || '').slice(0, 7)).filter(Boolean)).size || 1
    const categories = new Set(filtered.map((t) => t.category).filter(Boolean)).size
    return {
      income,
      expenses,
      net: income - expenses,
      count: filtered.length,
      avgMonthlyExpense: expenses / months,
      activeCategories: categories,
    }
  }, [filtered])

  const monthlyData = useMemo(() => {
    const grouped = {}
    filtered.forEach((t) => {
      if (!t.date) return
      const key = t.date.slice(0, 7)
      if (!grouped[key]) {
        grouped[key] = { month: key, label: getMonthLabel(key), income: 0, expenses: 0, savings: 0 }
      }
      if (t.type === 'income') grouped[key].income += Number(t.amount || 0)
      else grouped[key].expenses += Number(t.amount || 0)
      grouped[key].savings = grouped[key].income - grouped[key].expenses
    })
    return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month))
  }, [filtered])

  const categoryData = useMemo(() => {
    const map = {}
    filtered
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + Number(t.amount || 0)
      })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [filtered])

  const tooltipStyle = {
    backgroundColor: '#0f172a',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '12px',
    color: '#f8fafc',
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Analytics &amp; Insights
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Visualize income vs expenses, spending trends, category breakdown, and budget usage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <select
              value={rangeKey}
              onChange={(e) => setRangeKey(e.target.value)}
              className="bg-transparent text-sm text-slate-200 focus:outline-none [&>option]:bg-slate-900"
            >
              {Object.entries(RANGE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              if (filtered.length === 0) return toast.info('No data to export.')
              exportTransactionsToCSV(filtered, `analytics-${rangeKey}.csv`)
              toast.success('CSV report downloaded!')
            }}
            className="glass-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium"
          >
            <Download className="h-4 w-4" />
            CSV
          </button>

          <button
            type="button"
            onClick={() => {
              const ok = exportFinancialReportPDF({
                userName: currentUser?.name || currentUser?.email || 'User',
                periodLabel: RANGE_LABELS[rangeKey] || 'All Time',
                transactions: filtered,
              })
              if (!ok) toast.error('Allow pop-ups to export PDF report.')
            }}
            className="glass-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium"
          >
            <FileText className="h-4 w-4" />
            PDF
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

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Net Balance"
          value={formatCurrency(metrics.net)}
          subtitle={`Income ${formatCurrency(metrics.income)}`}
          icon={Wallet}
          color="blue"
        />
        <StatCard
          title="Total Transactions"
          value={String(metrics.count)}
          subtitle="In selected range"
          icon={ArrowRightLeft}
          color="green"
        />
        <StatCard
          title="Avg. Monthly Expense"
          value={formatCurrency(metrics.avgMonthlyExpense)}
          subtitle={`Total ${formatCurrency(metrics.expenses)}`}
          icon={TrendingUp}
          color="red"
        />
        <StatCard
          title="Active Categories"
          value={String(metrics.activeCategories)}
          subtitle="Across income & expenses"
          icon={PieChartIcon}
          color="purple"
        />
      </div>

      {isLoading ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-sm text-slate-400">
          Loading charts...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Income vs Expense */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold text-white mb-1">Income vs Expense</h3>
            <p className="text-slate-400 text-xs mb-5">Compare monthly cash inflows and outflows.</p>
            {monthlyData.length === 0 ? (
              <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-sm text-slate-500">
                No transactions in this period.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Monthly Spending & Savings Trend */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold text-white mb-1">Monthly Spending &amp; Savings Trend</h3>
            <p className="text-slate-400 text-xs mb-5">Track net savings and expense patterns over time.</p>
            {monthlyData.length === 0 ? (
              <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-sm text-slate-500">
                No trend data available yet.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={tooltipStyle} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="savings"
                      name="Net Savings"
                      stroke="#6366f1"
                      fill="url(#savGrad)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="expenses"
                      name="Expenses"
                      stroke="#f43f5e"
                      fill="transparent"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Category Breakdown Pie */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold text-white mb-1">Category-wise Expense Breakdown</h3>
            <p className="text-slate-400 text-xs mb-5">Identify where the majority of your money goes.</p>
            {categoryData.length === 0 ? (
              <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-sm text-slate-500">
                No expense data in this period.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={45}
                      paddingAngle={2}
                    >
                      {categoryData.map((entry, idx) => (
                        <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={tooltipStyle} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Budget Utilization Chart */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold text-white mb-1">Budget Utilization</h3>
            <p className="text-slate-400 text-xs mb-5">Allocated budget limit vs actual spent per category.</p>
            {budgetProgress.length === 0 ? (
              <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-sm text-slate-500">
                Create a budget to view utilization analytics.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetProgress} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={12} />
                    <YAxis type="category" dataKey="category" stroke="#94a3b8" fontSize={12} width={90} />
                    <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="limit" name="Limit" fill="#6366f1" radius={[0, 6, 6, 0]} />
                    <Bar dataKey="spent" name="Spent" fill="#f59e0b" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
