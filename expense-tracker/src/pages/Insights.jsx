import {
  Activity,
  Award,
  Lightbulb,
  TrendingDown,
  TrendingUp,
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
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency } from '../utils/format.js'

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#f43f5e']

export default function Insights() {
  const {
    currentMonthSummary,
    monthlyExpenseTrends,
    spendingByCategory,
    budgetProgress,
    spendingInsights,
    financialHealth,
    categoryEmojiMap,
  } = useFinance()

  const categoryChartData = Object.entries(spendingByCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  const tooltipStyle = {
    backgroundColor: '#0f172a',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '12px',
    color: '#f8fafc',
  }

  const scoreColor =
    financialHealth.score >= 80
      ? 'text-emerald-400'
      : financialHealth.score >= 65
        ? 'text-indigo-400'
        : financialHealth.score >= 45
          ? 'text-amber-300'
          : 'text-rose-400'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Financial Insights</h1>
        <p className="text-slate-400 text-sm mt-1">
          Data-driven spending analysis, comparisons, Financial Health Score, and personalized recommendations.
        </p>
      </div>

      {/* 1. Financial Health Score + Methodology */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 glass-panel rounded-2xl p-6 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Award className="h-4 w-4" />
              Financial Health Score
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-6xl font-bold tracking-tight ${scoreColor}`}>
                {financialHealth.score}
              </span>
              <span className="text-lg text-slate-400">/ 100</span>
            </div>
            <span className="mt-2 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
              {financialHealth.grade}
            </span>
          </div>

          <p className="mt-5 text-xs text-slate-400 leading-relaxed">
            Calculated deterministically from Savings % (25 pts), Budget Management (25 pts), Income-to-Expense Ratio (20 pts), Spending Consistency (15 pts), and Goals Progress (15 pts).
          </p>
        </div>

        <div className="lg:col-span-8 glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
          <h2 className="text-lg font-bold text-white">Score Breakdown</h2>
          <div className="space-y-3.5">
            {financialHealth.breakdown.map((item) => {
              const pct = item.max > 0 ? (item.score / item.max) * 100 : 0
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-200">
                      {item.label}{' '}
                      <span className="font-normal text-slate-400">— {item.detail}</span>
                    </span>
                    <span className="font-bold text-white">
                      {item.score} / {item.max}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 2. Monthly Financial Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs text-slate-400">Highest Category ({currentMonthSummary.monthLabel})</p>
          <p className="mt-1.5 text-lg font-bold text-white truncate">
            {spendingInsights.highestCategory
              ? `${categoryEmojiMap[spendingInsights.highestCategory.category] || ''} ${spendingInsights.highestCategory.category}`
              : 'None yet'}
          </p>
          {spendingInsights.highestCategory && (
            <p className="text-xs text-amber-300 mt-0.5">{formatCurrency(spendingInsights.highestCategory.amount)}</p>
          )}
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs text-slate-400">Savings Percentage</p>
          <p className={`mt-1.5 text-2xl font-bold ${spendingInsights.savingsRate >= 20 ? 'text-emerald-400' : 'text-amber-300'}`}>
            {spendingInsights.savingsRate}%
          </p>
          <p className="text-xs text-slate-400 mt-0.5">Target: 20%+</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs text-slate-400">Avg. Daily Expense</p>
          <p className="mt-1.5 text-2xl font-bold text-white">{formatCurrency(spendingInsights.avgDailyExpense)}</p>
          <p className="text-xs text-slate-400 mt-0.5">{currentMonthSummary.monthLabel}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs text-slate-400">Net Savings</p>
          <p className={`mt-1.5 text-2xl font-bold ${currentMonthSummary.savings >= 0 ? 'text-indigo-300' : 'text-rose-400'}`}>
            {formatCurrency(currentMonthSummary.savings)}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">Prev: {formatCurrency(currentMonthSummary.previousSavings)}</p>
        </div>
      </div>

      {/* 3. Smart Spending Suggestions & Increased/Decreased Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-400" />
            Smart Spending Suggestions
          </h2>
          <div className="space-y-2.5">
            {[...spendingInsights.suggestions, ...financialHealth.improvements].slice(0, 6).map((tip, i) => (
              <div key={i} className="rounded-xl bg-white/5 border border-white/10 p-3.5 text-sm text-slate-200 leading-snug">
                {tip}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="glass-panel rounded-2xl p-5 border border-rose-500/20">
            <h3 className="text-sm font-bold text-rose-300 flex items-center gap-1.5 mb-3">
              <TrendingUp className="h-4 w-4" /> Spending Increased
            </h3>
            {spendingInsights.increased.length === 0 ? (
              <p className="text-xs text-slate-400">No category increases vs last month.</p>
            ) : (
              <div className="space-y-2.5">
                {spendingInsights.increased.slice(0, 5).map((item) => (
                  <div key={item.category} className="flex justify-between text-xs">
                    <span className="text-slate-200 font-medium">{item.category}</span>
                    <span className="text-rose-400 font-semibold">+{item.pctChange}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-emerald-500/20">
            <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-1.5 mb-3">
              <TrendingDown className="h-4 w-4" /> Spending Decreased
            </h3>
            {spendingInsights.decreased.length === 0 ? (
              <p className="text-xs text-slate-400">No category decreases vs last month.</p>
            ) : (
              <div className="space-y-2.5">
                {spendingInsights.decreased.slice(0, 5).map((item) => (
                  <div key={item.category} className="flex justify-between text-xs">
                    <span className="text-slate-200 font-medium">{item.category}</span>
                    <span className="text-emerald-400 font-semibold">-{item.pctChange}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-400" /> Income vs Expense Analysis
          </h3>
          <p className="text-xs text-slate-400 mb-4">Monthly inflows and outflows from your records.</p>
          {monthlyExpenseTrends.length === 0 ? (
            <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-sm text-slate-500">No data yet.</div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyExpenseTrends}>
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

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-lg font-bold text-white mb-1">Savings &amp; Spending Trend</h3>
          <p className="text-xs text-slate-400 mb-4">Net savings trajectory across months.</p>
          {monthlyExpenseTrends.length === 0 ? (
            <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-sm text-slate-500">No trend data yet.</div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyExpenseTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={tooltipStyle} />
                  <Legend />
                  <Area type="monotone" dataKey="savings" name="Savings" stroke="#6366f1" fill="#6366f130" strokeWidth={2} />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#f43f5e" fill="transparent" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-lg font-bold text-white mb-1">Highest Spending Categories</h3>
          <p className="text-xs text-slate-400 mb-4">Distribution across all expense categories.</p>
          {categoryChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-sm text-slate-500">No expenses recorded.</div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={88}>
                    {categoryChartData.map((entry, idx) => (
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

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-lg font-bold text-white mb-1">Budget Performance</h3>
          <p className="text-xs text-slate-400 mb-4">Planned limits vs actual spent per category.</p>
          {budgetProgress.length === 0 ? (
            <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-sm text-slate-500">No budgets set yet.</div>
          ) : (
            <div className="h-64">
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
    </div>
  )
}
