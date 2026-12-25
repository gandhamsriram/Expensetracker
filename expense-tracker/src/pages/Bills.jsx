import { useMemo, useState } from 'react'
import { AlertTriangle, Bell, Calendar, CheckCircle2, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency, formatDate } from '../utils/format.js'

const getToday = () => new Date().toISOString().slice(0, 10)
const initialForm = { name: '', amount: '', category: '', dueDate: getToday(), notes: '' }

export default function Bills() {
  const { bills, allExpenseCategories, categoryEmojiMap, addBill, updateBill, deleteBill, isLoading } = useFinance()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('all')

  const today = getToday()

  const enriched = useMemo(() => {
    return bills
      .map((b) => {
        const isPaid = b.status === 'paid'
        const isOverdue = !isPaid && b.dueDate && b.dueDate < today
        return { ...b, isPaid, isOverdue }
      })
      .filter((b) => {
        if (filter === 'upcoming') return !b.isPaid && !b.isOverdue
        if (filter === 'overdue') return b.isOverdue
        if (filter === 'paid') return b.isPaid
        return true
      })
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
  }, [bills, filter, today])

  const stats = useMemo(() => {
    const overdue = bills.filter((b) => b.status !== 'paid' && b.dueDate && b.dueDate < today)
    const upcoming = bills.filter((b) => b.status !== 'paid' && b.dueDate && b.dueDate >= today)
    const paid = bills.filter((b) => b.status === 'paid')
    const dueTotal = [...overdue, ...upcoming].reduce((s, b) => s + Number(b.amount || 0), 0)
    return { overdue: overdue.length, upcoming: upcoming.length, paid: paid.length, dueTotal }
  }, [bills, today])

  const openCreate = () => {
    setEditing(null)
    setForm(initialForm)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (bill) => {
    setEditing(bill)
    setForm({ name: bill.name, amount: bill.amount, category: bill.category, dueDate: bill.dueDate, notes: bill.notes || '' })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const amt = Number(form.amount)
    if (!form.name.trim()) return setError('Please enter a bill name.')
    if (!form.amount || Number.isNaN(amt) || amt <= 0) return setError('Amount must be greater than 0.')
    if (!form.category) return setError('Please select a category.')
    if (!form.dueDate) return setError('Please choose a due date.')

    setSaving(true)
    try {
      if (editing) {
        await updateBill({ ...editing, ...form, amount: amt })
        toast.success('Bill updated!')
      } else {
        await addBill({ ...form, amount: amt })
        toast.success('Bill added!')
      }
      setModalOpen(false)
    } catch {
      setError('Failed to save bill.')
    } finally {
      setSaving(false)
    }
  }

  const markPaid = async (bill) => {
    try {
      const nextStatus = bill.status === 'paid' ? 'upcoming' : 'paid'
      await updateBill({
        ...bill,
        status: nextStatus,
        paidAt: nextStatus === 'paid' ? getToday() : '',
      })
      toast.success(nextStatus === 'paid' ? `"${bill.name}" marked as paid!` : `"${bill.name}" reopened.`)
    } catch {
      toast.error('Failed to update bill status.')
    }
  }

  const handleDelete = async (bill) => {
    if (!window.confirm(`Delete bill "${bill.name}"?`)) return
    try {
      await deleteBill(bill.id)
      toast.success('Bill deleted.')
    } catch {
      toast.error('Failed to delete bill.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Upcoming Bills</h1>
          <p className="text-slate-400 text-sm mt-1">Track due dates, catch overdue payments, and mark bills as paid.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25">
          <Plus className="h-4 w-4" />
          Add Bill
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Total Unpaid</p>
          <p className="mt-1.5 text-2xl font-bold text-white">{formatCurrency(stats.dueTotal)}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-rose-500/25">
          <p className="text-xs uppercase tracking-wider text-rose-400">Overdue</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-400">{stats.overdue}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-amber-500/25">
          <p className="text-xs uppercase tracking-wider text-amber-300">Upcoming</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-300">{stats.upcoming}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-emerald-500/25">
          <p className="text-xs uppercase tracking-wider text-emerald-400">Paid</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-400">{stats.paid}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'overdue', 'upcoming', 'paid'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition ${
              filter === tab ? 'bg-indigo-600 text-white' : 'glass-button-secondary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">Loading bills...</div>
      ) : enriched.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-dashed border-white/15 p-12 text-center">
          <Bell className="mx-auto h-10 w-10 text-indigo-400/70 mb-3" />
          <h3 className="text-lg font-semibold text-white">No bills in this view</h3>
          <p className="text-sm text-slate-400 mt-1">Add upcoming bills to receive due-date alerts in your Notifications Center.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {enriched.map((bill) => (
            <div key={bill.id} className={`glass-panel rounded-2xl p-5 border ${bill.isOverdue ? 'border-rose-500/40' : bill.isPaid ? 'border-emerald-500/30' : 'border-white/10'}`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-white flex items-center gap-2 truncate">
                    <span>{categoryEmojiMap[bill.category] || '🧾'}</span>
                    {bill.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{bill.category}</p>
                </div>
                {bill.isPaid ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Paid
                  </span>
                ) : bill.isOverdue ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                    <AlertTriangle className="h-3 w-3" /> Overdue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    Upcoming
                  </span>
                )}
              </div>

              <p className="text-2xl font-bold text-white mb-2">{formatCurrency(bill.amount)}</p>
              <p className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
                <Calendar className="h-3.5 w-3.5" /> Due: {formatDate(bill.dueDate)}
              </p>

              <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => markPaid(bill)}
                  className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                    bill.isPaid ? 'bg-white/5 text-slate-300 hover:bg-white/10' : 'bg-emerald-600/90 text-white hover:bg-emerald-500'
                  }`}
                >
                  {bill.isPaid ? 'Mark Unpaid' : 'Mark as Paid'}
                </button>
                <button type="button" onClick={() => openEdit(bill)} className="p-2 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15"><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => handleDelete(bill)} className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Bill' : 'Add Upcoming Bill'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-2 text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div>}
              <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Bill name (e.g., Electricity Bill)" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" min="1" step="any" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} placeholder="Amount" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
                <input type="date" value={form.dueDate} onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))} className="w-full glass-input rounded-xl px-3 py-2.5 text-sm [color-scheme:dark]" />
              </div>
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="w-full glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900">
                <option value="">Select category</option>
                {allExpenseCategories.map((c) => <option key={c.name} value={c.name}>{c.emoji} {c.name}</option>)}
              </select>
              <textarea rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} placeholder="Optional notes" className="w-full glass-input rounded-xl px-4 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="glass-button-secondary rounded-xl px-4 py-2 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Add Bill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
