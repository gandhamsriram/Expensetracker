import { useMemo, useState } from 'react'
import { Calendar, CheckCircle2, Loader2, Pencil, Plus, Target, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency, formatDate } from '../utils/format.js'

const initialForm = {
  name: '',
  targetAmount: '',
  currentAmount: '',
  targetDate: '',
}

export default function Goals() {
  const { savingsGoals, addSavingsGoal, updateSavingsGoal, deleteSavingsGoal, isLoading } = useFinance()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const summary = useMemo(() => {
    const totalTarget = savingsGoals.reduce((s, g) => s + Number(g.targetAmount || 0), 0)
    const totalSaved = savingsGoals.reduce((s, g) => s + Number(g.currentAmount || 0), 0)
    const completed = savingsGoals.filter(
      (g) => Number(g.targetAmount) > 0 && Number(g.currentAmount) >= Number(g.targetAmount),
    ).length
    return { totalTarget, totalSaved, completed }
  }, [savingsGoals])

  const openCreate = () => {
    setEditingGoal(null)
    setForm(initialForm)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (goal) => {
    setEditingGoal(goal)
    setForm({
      name: goal.name || '',
      targetAmount: goal.targetAmount ?? '',
      currentAmount: goal.currentAmount ?? '',
      targetDate: goal.targetDate || '',
    })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const target = Number(form.targetAmount)
    const current = Number(form.currentAmount || 0)

    if (!form.name.trim()) {
      setError('Please enter a goal name.')
      return
    }
    if (!form.targetAmount || Number.isNaN(target) || target <= 0) {
      setError('Target amount must be greater than 0.')
      return
    }
    if (Number.isNaN(current) || current < 0) {
      setError('Current saved amount cannot be negative.')
      return
    }

    setIsSaving(true)
    try {
      if (editingGoal) {
        await updateSavingsGoal({
          ...editingGoal,
          name: form.name.trim(),
          targetAmount: target,
          currentAmount: current,
          targetDate: form.targetDate,
        })
        toast.success('Savings goal updated!')
      } else {
        await addSavingsGoal({
          name: form.name.trim(),
          targetAmount: target,
          currentAmount: current,
          targetDate: form.targetDate,
        })
        toast.success('Savings goal created!')
      }
      setModalOpen(false)
      setEditingGoal(null)
    } catch (err) {
      console.error('Goal save error:', err)
      setError('Failed to save goal. Please ensure JSON-Server is running.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleQuickAdd = async (goal) => {
    const input = window.prompt(`Add funds to "${goal.name}" (₹):`, '500')
    if (input === null) return
    const amount = Number(input)
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid positive amount.')
      return
    }
    try {
      await updateSavingsGoal({
        ...goal,
        currentAmount: Number(goal.currentAmount || 0) + amount,
      })
      toast.success(`Added ${formatCurrency(amount)} to ${goal.name}!`)
    } catch {
      toast.error('Failed to update goal.')
    }
  }

  const handleDelete = async (goal) => {
    if (!window.confirm(`Delete savings goal "${goal.name}"?`)) return
    try {
      await deleteSavingsGoal(goal.id)
      toast.success('Savings goal deleted!')
    } catch {
      toast.error('Failed to delete savings goal.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Savings Goals</h1>
          <p className="text-slate-400 text-sm mt-1">
            Plan targets, track progress, and celebrate milestones along the way.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition active:scale-95"
        >
          <Plus className="h-4 w-4" />
          New Goal
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Total Saved</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-400">{formatCurrency(summary.totalSaved)}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Total Target</p>
          <p className="mt-1.5 text-2xl font-bold text-white">{formatCurrency(summary.totalTarget)}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Completed Goals</p>
          <p className="mt-1.5 text-2xl font-bold text-indigo-300">
            {summary.completed} / {savingsGoals.length}
          </p>
        </div>
      </div>

      {/* Goals Grid */}
      {isLoading ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
          Loading savings goals...
        </div>
      ) : savingsGoals.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-dashed border-white/15 p-12 text-center">
          <Target className="mx-auto h-10 w-10 text-indigo-400/70 mb-3" />
          <h3 className="text-lg font-semibold text-white">No savings goals yet</h3>
          <p className="text-sm text-slate-400 mt-1 mb-5">
            Create your first goal such as an Emergency Fund, Laptop, or Vacation.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {savingsGoals.map((goal) => {
            const target = Number(goal.targetAmount || 0)
            const saved = Number(goal.currentAmount || 0)
            const pct = target > 0 ? Math.min((saved / target) * 100, 100) : 0
            const remaining = Math.max(target - saved, 0)
            const done = target > 0 && saved >= target

            return (
              <div
                key={goal.id}
                className={`glass-panel rounded-2xl p-6 border transition ${
                  done ? 'border-emerald-500/35' : 'border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                        done
                          ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-400'
                          : 'bg-indigo-500/15 border-indigo-400/30 text-indigo-300'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-5 w-5" /> : <Target className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white truncate">{goal.name}</h3>
                      {goal.targetDate && (
                        <p className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                          <Calendar className="h-3 w-3" />
                          Target: {formatDate(goal.targetDate)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      className="p-2 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15 transition"
                      title="Edit goal"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(goal)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 transition"
                      title="Delete goal"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-xl font-bold text-white">{formatCurrency(saved)}</span>
                  <span className="text-xs font-semibold text-emerald-400">{pct.toFixed(1)}%</span>
                </div>

                <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${
                      done ? 'from-emerald-400 to-teal-400' : 'from-indigo-500 to-purple-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex justify-between text-xs text-slate-400 mb-4">
                  <span>Target: {formatCurrency(target)}</span>
                  <span>{done ? 'Goal Completed!' : `${formatCurrency(remaining)} to go`}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuickAdd(goal)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 py-2 text-xs font-semibold text-white transition"
                >
                  + Add Funds
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Goal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h2 className="text-lg font-bold text-white">
                {editingGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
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
                <label htmlFor="goal-name" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Goal Name *
                </label>
                <input
                  id="goal-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g., Emergency Fund, New Laptop"
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="goal-target" className="block text-sm font-medium text-slate-300 mb-1.5">
                    Target Amount (₹) *
                  </label>
                  <input
                    id="goal-target"
                    type="number"
                    min="1"
                    step="any"
                    value={form.targetAmount}
                    onChange={(e) => setForm((p) => ({ ...p, targetAmount: e.target.value }))}
                    placeholder="50000"
                    className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="goal-current" className="block text-sm font-medium text-slate-300 mb-1.5">
                    Saved So Far (₹)
                  </label>
                  <input
                    id="goal-current"
                    type="number"
                    min="0"
                    step="any"
                    value={form.currentAmount}
                    onChange={(e) => setForm((p) => ({ ...p, currentAmount: e.target.value }))}
                    placeholder="0"
                    className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="goal-date" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Target Date
                </label>
                <input
                  id="goal-date"
                  type="date"
                  value={form.targetDate}
                  onChange={(e) => setForm((p) => ({ ...p, targetDate: e.target.value }))}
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
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingGoal ? 'Save Changes' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
