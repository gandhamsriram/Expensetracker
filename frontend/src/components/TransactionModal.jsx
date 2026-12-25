import { useEffect, useState } from 'react'
import { Loader2, X } from 'lucide-react'
import { TRANSACTION_TYPES } from '../constants.js'
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency } from '../utils/format.js'

const getToday = () => new Date().toISOString().slice(0, 10)

const createInitialState = () => ({
  title: '',
  amount: '',
  category: '',
  date: getToday(),
  type: 'expense',
  description: '',
})

export default function TransactionModal({ open, onClose, onSubmit, initialData }) {
  const { allExpenseCategories, allIncomeCategories } = useFinance()
  const [form, setForm] = useState(createInitialState())
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setError('')
      if (initialData) {
        setForm({
          title: initialData.title || initialData.category || '',
          amount: initialData.amount ?? '',
          category: initialData.category || '',
          date: initialData.date || getToday(),
          type: initialData.type || 'expense',
          description: initialData.description || initialData.notes || '',
        })
      } else {
        setForm(createInitialState())
      }
    }
  }, [initialData, open])

  const categories = form.type === 'income' ? allIncomeCategories : allExpenseCategories

  function handleChange(event) {
    const { name, value } = event.target
    setError('')
    setForm((prev) => {
      if (name === 'type') {
        const nextCats = value === 'income' ? allIncomeCategories : allExpenseCategories
        const validCat = nextCats.some((c) => c.name === prev.category) ? prev.category : ''
        return { ...prev, type: value, category: validCat }
      }
      return { ...prev, [name]: value }
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const numericAmount = Number(form.amount)
    if (!form.title.trim()) {
      setError('Please enter a transaction title.')
      return
    }
    if (!form.amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than 0.')
      return
    }
    if (!form.category) {
      setError('Please select a category.')
      return
    }
    if (!form.date) {
      setError('Please select a transaction date.')
      return
    }

    setIsSaving(true)
    try {
      await onSubmit({
        ...(initialData || {}),
        title: form.title.trim(),
        amount: numericAmount,
        category: form.category,
        date: form.date,
        type: form.type,
        description: form.description.trim(),
        notes: form.description.trim(),
      })
      onClose()
    } catch (err) {
      console.error('Transaction submit error:', err)
      setError(
        err?.code === 'ERR_NETWORK' || err?.code === 'ECONNREFUSED'
          ? 'Cannot connect to server. Please ensure JSON-Server is running.'
          : 'Failed to save transaction. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              {initialData ? 'Edit Transaction' : 'Add Transaction'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {form.amount && Number(form.amount) > 0
                ? `${form.type === 'income' ? '+' : '-'}${formatCurrency(form.amount)}`
                : 'Fill in the details below to save to your account'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {error}
            </div>
          )}

          {/* Type Toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-950/70 p-1 border border-white/10">
            {TRANSACTION_TYPES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleChange({ target: { name: 'type', value: option.value } })}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  form.type === option.value
                    ? option.value === 'income'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'bg-rose-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="tx-title" className="block text-sm font-medium text-slate-300 mb-1.5">
              Transaction Title *
            </label>
            <input
              id="tx-title"
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Monthly Salary, Grocery Shopping"
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tx-amount" className="block text-sm font-medium text-slate-300 mb-1.5">
                Amount (₹) *
              </label>
              <input
                id="tx-amount"
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                min="1"
                step="any"
                placeholder="0"
                className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="tx-date" className="block text-sm font-medium text-slate-300 mb-1.5">
                Date *
              </label>
              <input
                id="tx-date"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none [color-scheme:dark]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tx-category" className="block text-sm font-medium text-slate-300 mb-1.5">
              Category *
            </label>
            <select
              id="tx-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none bg-slate-900"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.emoji} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tx-desc" className="block text-sm font-medium text-slate-300 mb-1.5">
              Description (optional)
            </label>
            <textarea
              id="tx-desc"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Add any extra notes or details..."
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="glass-button-secondary rounded-xl px-5 py-2.5 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {initialData ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
