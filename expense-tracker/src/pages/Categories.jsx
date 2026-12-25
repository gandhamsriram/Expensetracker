import { useMemo, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import { useFinance } from '../context/FinanceContext.jsx'

const EMOJI_CHOICES = ['🏷️', '🍔', '🛒', '✈️', '📚', '🏥', '🎬', '🏠', '🚌', '💡', '📱', '☕', '🎮', '💼', '💰', '🎁', '📈', '🐾']
const COLOR_CHOICES = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#f43f5e', '#3b82f6']

export default function Categories() {
  const {
    transactions,
    allExpenseCategories,
    allIncomeCategories,
    addCustomCategory,
    updateCustomCategory,
    deleteCustomCategory,
    updateTransaction,
  } = useFinance()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', type: 'expense', emoji: '🏷️', color: '#6366f1' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const countMap = useMemo(() => {
    const map = {}
    transactions.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + 1
    })
    return map
  }, [transactions])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', type: 'expense', emoji: '🏷️', color: '#6366f1' })
    setError('')
    setModalOpen(true)
  }

  const openEdit = (cat) => {
    setEditing(cat)
    setForm({ name: cat.name, type: cat.type || 'expense', emoji: cat.emoji || '🏷️', color: cat.color || '#6366f1' })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) return setError('Category name is required.')
    setSaving(true)
    try {
      if (editing) {
        const oldName = editing.name
        const newName = form.name.trim()
        await updateCustomCategory({ id: editing.id, ...form, name: newName })
        if (oldName && oldName !== newName) {
          const affected = transactions.filter((t) => t.category === oldName)
          for (const tx of affected) {
            await updateTransaction({ ...tx, category: newName })
          }
        }
        toast.success('Category updated!')
      } else {
        await addCustomCategory(form)
        toast.success('Custom category created!')
      }
      setModalOpen(false)
    } catch {
      setError('Failed to save category.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cat, type) => {
    const usedCount = countMap[cat.name] || 0
    if (usedCount > 0) {
      const fallback = type === 'income' ? 'Other' : 'Miscellaneous'
      const confirmReassign = window.confirm(
        `"${cat.name}" is used by ${usedCount} transaction(s). Reassign them to "${fallback}" and delete this category?`,
      )
      if (!confirmReassign) return
      const affected = transactions.filter((t) => t.category === cat.name)
      for (const tx of affected) {
        await updateTransaction({ ...tx, category: fallback })
      }
    } else if (!window.confirm(`Delete custom category "${cat.name}"?`)) {
      return
    }
    try {
      await deleteCustomCategory(cat.id)
      toast.success('Category deleted safely.')
    } catch {
      toast.error('Failed to delete category.')
    }
  }

  const renderGroup = (title, list, type) => (
    <div className="space-y-3">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {list.map((cat) => (
          <div key={`${type}-${cat.name}`} className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl border border-white/10"
                style={{ backgroundColor: `${cat.color || '#6366f1'}25` }}
              >
                {cat.emoji}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-white truncate">{cat.name}</p>
                <p className="text-xs text-slate-400">
                  {countMap[cat.name] || 0} transaction(s) {cat.isCustom ? '· Custom' : '· Default'}
                </p>
              </div>
            </div>
            {cat.isCustom && (
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => openEdit({ ...cat, type })} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15"><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => handleDelete(cat, type)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15"><Trash2 className="h-4 w-4" /></button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Categories</h1>
          <p className="text-slate-400 text-sm mt-1">Manage default and custom income/expense categories with transaction counts.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25">
          <Plus className="h-4 w-4" />
          Add Custom Category
        </button>
      </div>

      {renderGroup('Expense Categories', allExpenseCategories, 'expense')}
      {renderGroup('Income Categories', allIncomeCategories, 'income')}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h2 className="text-lg font-bold text-white">{editing ? 'Edit Category' : 'Add Custom Category'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-2 text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div>}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-950/70 p-1 border border-white/10">
                {['expense', 'income'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, type: t }))}
                    className={`rounded-lg py-2 text-sm font-semibold capitalize ${form.type === t ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Category name (e.g., Pets, Coffee)" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
              <div>
                <p className="text-xs text-slate-400 mb-2">Select Icon</p>
                <div className="flex flex-wrap gap-2">
                  {EMOJI_CHOICES.map((em) => (
                    <button key={em} type="button" onClick={() => setForm((p) => ({ ...p, emoji: em }))} className={`h-9 w-9 rounded-lg border text-lg ${form.emoji === em ? 'border-indigo-500 bg-indigo-500/20' : 'border-white/10 bg-white/5'}`}>
                      {em}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-2">Select Color</p>
                <div className="flex flex-wrap gap-2">
                  {COLOR_CHOICES.map((c) => (
                    <button key={c} type="button" onClick={() => setForm((p) => ({ ...p, color: c }))} className={`h-8 w-8 rounded-full border-2 ${form.color === c ? 'border-white scale-110' : 'border-transparent'}`} style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="glass-button-secondary rounded-xl px-4 py-2 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
