import { useMemo, useState } from 'react'
import { AlertTriangle, Loader2, Plus, X } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'react-toastify'
import { useFinance } from '../context/FinanceContext.jsx'
import BudgetProgress from '../components/BudgetProgress.jsx'
import { EXPENSE_CATEGORIES } from '../constants.js'
import { formatCurrency } from '../utils/format.js'
import { getMonthKey } from '../utils/export.js'

export default function Budgets() {
  const { budgetProgress, upsertBudget, updateBudget, isLoading } = useFinance()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [form, setForm] = useState({
    category: '',
    limit: '',
    month: getMonthKey(),
  })
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const alerts = useMemo(() => {
    const exceeded = budgetProgress.filter((b) => b.percentage > 100)
    const warning = budgetProgress.filter((b) => b.percentage >= 80 && b.percentage <= 100)
    return { exceeded, warning }
  }, [budgetProgress])

  const totals = useMemo(() => {
    const totalLimit = budgetProgress.reduce((s, b) => s + Number(b.limit || 0), 0)
    const totalSpent = budgetProgress.reduce((s, b) => s + Number(b.spent || 0), 0)
    return {
      totalLimit,
      totalSpent,
      remaining: totalLimit - totalSpent,
    }
  }, [budgetProgress])

  const openCreateModal = () => {
    setEditingBudget(null)
    setForm({ category: '', limit: '', month: getMonthKey() })
    setError('')
    setModalOpen(true)
  }

  const openEditModal = (budget) => {
    setEditingBudget(budget)
    setForm({
      category: budget.category || '',
      limit: budget.limit ?? '',
      month: budget.month || '',
    })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const numericLimit = Number(form.limit)
    if (!form.category) {
      setError('Please select an expense category.')
      return
    }
    if (!form.limit || Number.isNaN(numericLimit) || numericLimit <= 0) {
      setError('Please enter a valid budget amount greater than 0.')
      return
    }

    setIsSaving(true)
    try {
      if (editingBudget) {
        await updateBudget({
          ...editingBudget,
          category: form.category,
          limit: numericLimit,
          month: form.month || '',
        })
        toast.success('Budget updated successfully!')
      } else {
        await upsertBudget(form.category, numericLimit, form.month || '')
        toast.success('Budget saved successfully!')
      }
      setModalOpen(false)
      setEditingBudget(null)
    } catch (err) {
      console.error('Budget save error:', err)
      setError('Failed to save budget. Please check that JSON-Server is running.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Budgets</h1>
          <p className="text-slate-400 text-sm mt-1">
            Set monthly spending limits and track live usage against your actual expenses.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition active:scale-95"
        >
          <Plus className="h-4 w-4" />
          Create Budget
        </button>
      </div>

      {/* Warning / Exceeded Alert Banners */}
      {(alerts.exceeded.length > 0 || alerts.warning.length > 0) && (
        <div className="space-y-3">
          {alerts.exceeded.map((b) => (
            <div
              key={`ex-${b.id}`}
              className="flex items-start gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3.5 text-sm text-rose-200"
            >
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Budget Exceeded: {b.category}</p>
                <p className="text-xs text-rose-300/90 mt-0.5">
                  You have spent {formatCurrency(b.spent)} out of {formatCurrency(b.limit)} ({b.percentage.toFixed(1)}%).
                </p>
              </div>
            </div>
          ))}
          {alerts.warning.map((b) => (
            <div
              key={`warn-${b.id}`}
              className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3.5 text-sm text-amber-100"
            >
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Approaching Budget Limit: {b.category}</p>
                <p className="text-xs text-amber-200/90 mt-0.5">
                  {b.percentage.toFixed(1)}% used — {formatCurrency(Math.max(b.remaining, 0))} remaining.
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Total Budgeted</p>
          <p className="mt-1.5 text-2xl font-bold text-white">{formatCurrency(totals.totalLimit)}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Total Spent</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-300">{formatCurrency(totals.totalSpent)}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {totals.remaining >= 0 ? 'Remaining' : 'Over Budget'}
          </p>
          <p
            className={`mt-1.5 text-2xl font-bold ${
              totals.remaining >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatCurrency(Math.abs(totals.remaining))}
          </p>
        </div>
      </div>

      {/* Budget Cards */}
      {isLoading ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
          Loading budgets...
        </div>
      ) : (
        <BudgetProgress onEdit={openEditModal} />
      )}

      {/* Budget Utilization Chart */}
      {budgetProgress.length > 0 && (
        <div className="glass-panel rounded-2xl p-6 border border-white/10">
          <h2 className="text-lg font-bold text-white mb-1">Budget vs Actual Spending</h2>
          <p className="text-xs text-slate-400 mb-5">
            Compare your planned limits against actual category expenses.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} />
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
                <Legend />
                <Bar dataKey="limit" name="Budget Limit" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="spent" name="Current Spent" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="prevSpent" name="Previous Month" fill="#94a3b8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Create / Edit Budget Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h2 className="text-lg font-bold text-white">
                {editingBudget ? 'Edit Budget' : 'Create Monthly Budget'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="budget-cat" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Expense Category *
                </label>
                <select
                  id="budget-cat"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-sm bg-slate-900 focus:outline-none"
                >
                  <option value="">Select category</option>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="budget-limit" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Budget Limit (₹) *
                </label>
                <input
                  id="budget-limit"
                  type="number"
                  min="1"
                  step="any"
                  value={form.limit}
                  onChange={(e) => setForm((p) => ({ ...p, limit: e.target.value }))}
                  placeholder="e.g., 5000"
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="budget-month" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Budget Month (leave blank for all months)
                </label>
                <input
                  id="budget-month"
                  type="month"
                  value={form.month}
                  onChange={(e) => setForm((p) => ({ ...p, month: e.target.value }))}
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none [color-scheme:dark]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="glass-button-secondary rounded-xl px-4 py-2.5 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingBudget ? 'Save Changes' : 'Create Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
