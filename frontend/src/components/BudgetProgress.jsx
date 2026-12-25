import { AlertTriangle, Calendar, CheckCircle2, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency } from '../utils/format.js'
import { getMonthLabel } from '../utils/export.js'
import { CATEGORY_EMOJI } from '../constants.js'

export default function BudgetProgress({ onEdit, compact = false, budgetsOverride }) {
  const { budgetProgress, deleteBudget } = useFinance()
  const list = budgetsOverride ?? budgetProgress

  const sorted = [...list].sort((a, b) => b.percentage - a.percentage)

  const handleDelete = async (budget) => {
    const label = budget.month ? `${budget.category} (${getMonthLabel(budget.month)})` : budget.category
    if (!window.confirm(`Are you sure you want to delete the budget for ${label}?`)) return
    try {
      await deleteBudget(budget.id)
      toast.success('Budget deleted successfully!')
    } catch (error) {
      console.error('Failed to delete budget:', error)
      toast.error('Failed to delete budget. Please try again.')
    }
  }

  if (sorted.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center text-sm text-slate-400">
        No budgets created yet. Create a monthly budget to monitor your spending limits.
      </div>
    )
  }

  return (
    <div className={compact ? 'space-y-4' : 'grid gap-5 md:grid-cols-2 xl:grid-cols-3'}>
      {sorted.map((budget) => {
        const pct = Number(budget.percentage || 0)
        const isExceeded = pct > 100
        const isWarning = !isExceeded && pct >= 80
        const barColor = isExceeded
          ? 'from-rose-500 to-red-600'
          : isWarning
            ? 'from-amber-400 to-orange-500'
            : 'from-emerald-400 to-teal-500'

        const statusBadge = isExceeded
          ? { label: 'Budget Exceeded', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30', icon: AlertTriangle }
          : isWarning
            ? { label: 'Approaching Limit', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30', icon: AlertTriangle }
            : { label: 'On Track', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', icon: CheckCircle2 }

        const StatusIcon = statusBadge.icon
        const remaining = budget.limit - budget.spent

        if (compact) {
          return (
            <div key={budget.id} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span>{CATEGORY_EMOJI[budget.category] || '📊'}</span>
                  <span className="font-medium text-white truncate">{budget.category}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs font-semibold ${
                      isExceeded ? 'text-rose-400' : isWarning ? 'text-amber-300' : 'text-emerald-400'
                    }`}
                  >
                    {pct.toFixed(0)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(budget)}
                    className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/15"
                    title="Delete budget"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-500`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Spent: {formatCurrency(budget.spent)}</span>
                <span>Limit: {formatCurrency(budget.limit)}</span>
              </div>
            </div>
          )
        }

        return (
          <div
            key={budget.id}
            className={`glass-panel rounded-2xl p-6 border transition ${
              isExceeded
                ? 'border-rose-500/35'
                : isWarning
                  ? 'border-amber-500/30'
                  : 'border-white/10'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-xl">
                  {CATEGORY_EMOJI[budget.category] || '📊'}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-white truncate">{budget.category}</h3>
                  <p className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                    <Calendar className="h-3 w-3" />
                    {budget.month ? getMonthLabel(budget.month) : 'All Months'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(budget)}
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15 transition"
                    title="Edit budget"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(budget)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 transition"
                  title="Delete budget"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-white">{formatCurrency(budget.limit)}</span>
              <span
                className={`text-sm font-semibold ${
                  isExceeded ? 'text-rose-400' : isWarning ? 'text-amber-300' : 'text-emerald-400'
                }`}
              >
                {pct.toFixed(1)}% used
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden mb-4">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-500`}
                style={{ width: `${Math.min(pct, 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
                <p className="text-[11px] text-slate-400">Spent</p>
                <p className="font-semibold text-white mt-0.5">{formatCurrency(budget.spent)}</p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
                <p className="text-[11px] text-slate-400">
                  {remaining >= 0 ? 'Remaining' : 'Over by'}
                </p>
                <p
                  className={`font-semibold mt-0.5 ${
                    remaining >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {formatCurrency(Math.abs(remaining))}
                </p>
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusBadge.cls}`}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {statusBadge.label}
            </div>
          </div>
        )
      })}
    </div>
  )
}
