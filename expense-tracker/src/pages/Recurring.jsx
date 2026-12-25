import { useMemo, useState } from 'react'
import { Calendar, Loader2, Pause, Pencil, Play, Plus, Repeat, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency, formatDate } from '../utils/format.js'

const getToday = () => new Date().toISOString().slice(0, 10)

const initialForm = {
  title: '',
  amount: '',
  type: 'expense',
  category: '',
  frequency: 'monthly',
  startDate: getToday(),
  endDate: '',
  notes: '',
}

export default function Recurring() {
  const {
    recurringTransactions,
    allExpenseCategories,
    allIncomeCategories,
    categoryEmojiMap,
    addRecurring,
    updateRecurring,
    deleteRecurring,
    isLoading,
  } = useFinance()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const categories = form.type === 'income' ? allIncomeCategories : allExpenseCategories

  const summary = useMemo(() => {
    const active = recurringTransactions.filter((r) => !r.paused)
    const monthlyExpense = active
      .filter((r) => r.type === 'expense')
      .reduce((s, r) => {
        const amt = Number(r.amount || 0)
        if (r.frequency === 'daily') return s + amt * 30
        if (r.frequency === 'weekly') return s + amt * 4.33
        if (r.frequency === 'yearly') return s + amt / 12
        return s + amt
      }, 0)
    const monthlyIncome = active
      .filter((r) => r.type === 'income')
      .reduce((s, r) => {
        const amt = Number(r.amount || 0)
        if (r.frequency === 'daily') return s + amt * 30
        if (r.frequency === 'weekly') return s + amt * 4.33
        if (r.frequency === 'yearly') return s + amt / 12
        return s + amt
      }, 0)
    return { activeCount: active.length, pausedCount: recurringTransactions.length - active.length, monthlyExpense, monthlyIncome }
  }, [recurringTransactions])

  const openCreate = () => {
    setEditing(null)
    setForm(initialForm)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (rule) => {
    setEditing(rule)
    setForm({
      title: rule.title || '',
      amount: rule.amount ?? '',
      type: rule.type || 'expense',
      category: rule.category || '',
      frequency: rule.frequency || 'monthly',
      startDate: rule.startDate || getToday(),
      endDate: rule.endDate || '',
      notes: rule.notes || '',
    })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const amt = Number(form.amount)
    if (!form.title.trim()) return setError('Please enter a title.')
    if (!form.amount || Number.isNaN(amt) || amt <= 0) return setError('Enter an amount greater than 0.')
    if (!form.category) return setError('Please select a category.')
    if (!form.startDate) return setError('Please select a start date.')
    if (form.endDate && form.endDate < form.startDate) return setError('End date cannot be before start date.')

    setSaving(true)
    try {
      if (editing) {
        await updateRecurring({ ...editing, ...form, amount: amt })
        toast.success('Recurring rule updated!')
      } else {
        await addRecurring({ ...form, amount: amt })
        toast.success('Recurring transaction created!')
      }
      setModalOpen(false)
    } catch {
      setError('Failed to save recurring transaction.')
    } finally {
      setSaving(false)
    }
  }

  const togglePause = async (rule) => {
    try {
      await updateRecurring({ ...rule, paused: !rule.paused })
      toast.success(rule.paused ? 'Recurring rule resumed.' : 'Recurring rule paused.')
    } catch {
      toast.error('Failed to update status.')
    }
  }

  const handleDelete = async (rule) => {
    if (!window.confirm(`Delete recurring transaction "${rule.title}"?`)) return
    try {
      await deleteRecurring(rule.id)
      toast.success('Recurring transaction deleted.')
    } catch {
      toast.error('Failed to delete.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Recurring Transactions</h1>
          <p className="text-slate-400 text-sm mt-1">
            Automate rent, bills, salary, and scheduled entries with duplicate protection.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25"
        >
          <Plus className="h-4 w-4" />
          Add Recurring
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Active Rules</p>
          <p className="mt-1.5 text-2xl font-bold text-white">
            {summary.activeCount} <span className="text-sm font-normal text-slate-400">({summary.pausedCount} paused)</span>
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Est. Monthly Income</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-400">{formatCurrency(summary.monthlyIncome)}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Est. Monthly Expenses</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-400">{formatCurrency(summary.monthlyExpense)}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">Loading...</div>
      ) : recurringTransactions.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-dashed border-white/15 p-12 text-center">
          <Repeat className="mx-auto h-10 w-10 text-indigo-400/70 mb-3" />
          <h3 className="text-lg font-semibold text-white">No recurring transactions yet</h3>
          <p className="text-sm text-slate-400 mt-1">Schedule monthly rent, electricity bills, internet, or salary.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {recurringTransactions.map((rule) => (
            <div key={rule.id} className={`glass-panel rounded-2xl p-5 border ${rule.paused ? 'opacity-70 border-white/5' : 'border-white/10'}`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{categoryEmojiMap[rule.category] || '🔁'}</span>
                    <h3 className="font-bold text-white truncate">{rule.title}</h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 capitalize">
                    {rule.frequency} · {rule.category}
                  </p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${rule.paused ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                  {rule.paused ? 'Paused' : 'Active'}
                </span>
              </div>

              <p className={`text-2xl font-bold mb-3 ${rule.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {rule.type === 'income' ? '+' : '-'}{formatCurrency(rule.amount)}
              </p>

              <div className="space-y-1 text-xs text-slate-400 mb-4">
                <p className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Next run: <span className="text-slate-200 font-medium">{formatDate(rule.nextRunDate || rule.startDate)}</span>
                </p>
                {rule.lastGeneratedDate && <p>Last generated: {formatDate(rule.lastGeneratedDate)}</p>}
                {rule.endDate && <p>Ends: {formatDate(rule.endDate)}</p>}
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => togglePause(rule)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 py-2 text-xs font-medium text-slate-200"
                >
                  {rule.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  {rule.paused ? 'Resume' : 'Pause'}
                </button>
                <button type="button" onClick={() => openEdit(rule)} className="p-2 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => handleDelete(rule)} className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Recurring Transaction' : 'New Recurring Transaction'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-2 text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div>}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-950/70 p-1 border border-white/10">
                {['expense', 'income'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, type: t, category: '' }))}
                    className={`rounded-lg py-2 text-sm font-semibold capitalize ${form.type === t ? (t === 'income' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white') : 'text-slate-400'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input type="text" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Title (e.g., Monthly Rent)" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" min="1" step="any" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} placeholder="Amount" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
                <select value={form.frequency} onChange={(e) => setForm((p) => ({ ...p, frequency: e.target.value }))} className="w-full glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900">
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="w-full glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900">
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.name} value={c.name}>{c.emoji} {c.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-4">
                <label className="text-xs text-slate-400">Start Date *<input type="date" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} className="mt-1 w-full glass-input rounded-xl px-3 py-2 text-sm [color-scheme:dark]" /></label>
                <label className="text-xs text-slate-400">End Date (optional)<input type="date" value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} className="mt-1 w-full glass-input rounded-xl px-3 py-2 text-sm [color-scheme:dark]" /></label>
              </div>
              <textarea rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} placeholder="Optional notes" className="w-full glass-input rounded-xl px-4 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="glass-button-secondary rounded-xl px-4 py-2 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Create Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
