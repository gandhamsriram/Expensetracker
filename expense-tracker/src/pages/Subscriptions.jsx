import { useMemo, useState } from 'react'
import { Calendar, CreditCard, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency, formatDate } from '../utils/format.js'

const getToday = () => new Date().toISOString().slice(0, 10)
const initialForm = { name: '', amount: '', billingFrequency: 'monthly', nextRenewalDate: getToday(), category: 'Entertainment', status: 'active', notes: '' }

export default function Subscriptions() {
  const { subscriptions, allExpenseCategories, categoryEmojiMap, addSubscription, updateSubscription, deleteSubscription, isLoading } = useFinance()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const summary = useMemo(() => {
    const active = subscriptions.filter((s) => s.status !== 'paused')
    const monthlyTotal = active.reduce((s, sub) => {
      const a = Number(sub.amount || 0)
      if (sub.billingFrequency === 'yearly') return s + a / 12
      if (sub.billingFrequency === 'weekly') return s + a * 4.33
      return s + a
    }, 0)
    const today = getToday()
    const in14 = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
    const upcomingRenewals = active
      .filter((s) => s.nextRenewalDate && s.nextRenewalDate >= today && s.nextRenewalDate <= in14)
      .sort((a, b) => a.nextRenewalDate.localeCompare(b.nextRenewalDate))
    return { activeCount: active.length, monthlyTotal, yearlyTotal: monthlyTotal * 12, upcomingRenewals }
  }, [subscriptions])

  const openCreate = () => {
    setEditing(null)
    setForm(initialForm)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (sub) => {
    setEditing(sub)
    setForm({
      name: sub.name,
      amount: sub.amount,
      billingFrequency: sub.billingFrequency || 'monthly',
      nextRenewalDate: sub.nextRenewalDate || getToday(),
      category: sub.category || 'Entertainment',
      status: sub.status || 'active',
      notes: sub.notes || '',
    })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const amt = Number(form.amount)
    if (!form.name.trim()) return setError('Please enter a subscription name.')
    if (!form.amount || Number.isNaN(amt) || amt <= 0) return setError('Amount must be greater than 0.')
    if (!form.nextRenewalDate) return setError('Select a next renewal date.')

    setSaving(true)
    try {
      if (editing) {
        await updateSubscription({ ...editing, ...form, amount: amt })
        toast.success('Subscription updated!')
      } else {
        await addSubscription({ ...form, amount: amt })
        toast.success('Subscription added!')
      }
      setModalOpen(false)
    } catch {
      setError('Failed to save subscription.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (sub) => {
    if (!window.confirm(`Delete subscription "${sub.name}"?`)) return
    try {
      await deleteSubscription(sub.id)
      toast.success('Subscription deleted.')
    } catch {
      toast.error('Failed to delete subscription.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Subscription Manager</h1>
          <p className="text-slate-400 text-sm mt-1">Monitor Netflix, Spotify, Prime, and recurring SaaS costs.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25">
          <Plus className="h-4 w-4" />
          Add Subscription
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Active Subscriptions</p>
          <p className="mt-1.5 text-2xl font-bold text-white">{summary.activeCount}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Monthly Cost</p>
          <p className="mt-1.5 text-2xl font-bold text-indigo-300">{formatCurrency(summary.monthlyTotal)}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Yearly Cost</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-400">{formatCurrency(summary.yearlyTotal)}</p>
        </div>
      </div>

      {summary.upcomingRenewals.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 border border-amber-500/30 bg-amber-500/5">
          <h2 className="text-sm font-bold text-amber-300 mb-3">Upcoming Renewals (Next 14 Days)</h2>
          <div className="flex flex-wrap gap-3">
            {summary.upcomingRenewals.map((s) => (
              <div key={s.id} className="rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-xs">
                <span className="font-semibold text-white">{s.name}</span> · {formatCurrency(s.amount)} on <span className="text-amber-300">{formatDate(s.nextRenewalDate)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">Loading...</div>
      ) : subscriptions.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-dashed border-white/15 p-12 text-center">
          <CreditCard className="mx-auto h-10 w-10 text-indigo-400/70 mb-3" />
          <h3 className="text-lg font-semibold text-white">No subscriptions tracked yet</h3>
          <p className="text-sm text-slate-400 mt-1">Add services like Netflix, Spotify, or Amazon Prime.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subscriptions.map((sub) => (
            <div key={sub.id} className="glass-panel rounded-2xl p-5 border border-white/10">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="font-bold text-white flex items-center gap-2">
                    <span>{categoryEmojiMap[sub.category] || '💳'}</span>
                    {sub.name}
                  </h3>
                  <p className="text-xs text-slate-400 capitalize mt-0.5">{sub.billingFrequency} · {sub.category}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${sub.status === 'paused' ? 'bg-slate-600/40 text-slate-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                  {sub.status || 'active'}
                </span>
              </div>
              <p className="text-2xl font-bold text-white mb-2">{formatCurrency(sub.amount)}</p>
              <p className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
                <Calendar className="h-3.5 w-3.5" /> Next renewal: {formatDate(sub.nextRenewalDate)}
              </p>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={async () => {
                    const nextStatus = sub.status === 'paused' ? 'active' : 'paused'
                    try {
                      await updateSubscription({ ...sub, status: nextStatus })
                      toast.success(`"${sub.name}" marked as ${nextStatus}.`)
                    } catch {
                      toast.error('Failed to update subscription status.')
                    }
                  }}
                  className="rounded-lg bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200 transition"
                >
                  {sub.status === 'paused' ? 'Activate' : 'Pause'}
                </button>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openEdit(sub)} className="p-2 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15" title="Edit subscription"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => handleDelete(sub)} className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15" title="Delete subscription"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Subscription' : 'Add Subscription'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-2 text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div>}
              <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Service name (e.g., Netflix)" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" min="1" step="any" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} placeholder="Amount" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
                <select value={form.billingFrequency} onChange={(e) => setForm((p) => ({ ...p, billingFrequency: e.target.value }))} className="w-full glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900">
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <label className="text-xs text-slate-400">Next Renewal<input type="date" value={form.nextRenewalDate} onChange={(e) => setForm((p) => ({ ...p, nextRenewalDate: e.target.value }))} className="mt-1 w-full glass-input rounded-xl px-3 py-2 text-sm [color-scheme:dark]" /></label>
                <label className="text-xs text-slate-400">Status<select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} className="mt-1 w-full glass-input rounded-xl px-3 py-2 text-sm bg-slate-900"><option value="active">Active</option><option value="paused">Paused</option></select></label>
              </div>
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="w-full glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900">
                {allExpenseCategories.map((c) => <option key={c.name} value={c.name}>{c.emoji} {c.name}</option>)}
              </select>
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="glass-button-secondary rounded-xl px-4 py-2 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Add Subscription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
