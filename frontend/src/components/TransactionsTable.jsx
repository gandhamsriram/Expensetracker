import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { CATEGORY_EMOJI, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants.js'
import { formatCurrency, formatDate } from '../utils/format.js'

const ALL_CATEGORIES = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((c) => c.name)),
)

export default function TransactionsTable({
  transactions = [],
  onEdit,
  onDelete,
  showControls = true,
  title = 'Transactions',
  pageSize = 10,
  emptyMessage = 'No transactions found. Click "+ Add Transaction" to get started.',
  headerAction,
}) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date_desc')
  const [page, setPage] = useState(1)
  const [detailTx, setDetailTx] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false
      if (dateFrom && (tx.date || '') < dateFrom) return false
      if (dateTo && (tx.date || '') > dateTo) return false
      if (q) {
        const hay = `${tx.title || ''} ${tx.amount ?? ''} ${tx.date || ''} ${tx.category || ''} ${tx.description || ''} ${tx.notes || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return (a.date || '').localeCompare(b.date || '')
        case 'amount_desc':
          return Number(b.amount || 0) - Number(a.amount || 0)
        case 'amount_asc':
          return Number(a.amount || 0) - Number(b.amount || 0)
        case 'date_desc':
        default:
          return (b.date || '').localeCompare(a.date || '')
      }
    })
  }, [transactions, search, typeFilter, categoryFilter, dateFrom, dateTo, sortBy])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = showControls
    ? filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
    : filtered

  const hasActiveFilters =
    search || typeFilter !== 'all' || categoryFilter !== 'all' || dateFrom || dateTo

  const clearFilters = () => {
    setSearch('')
    setTypeFilter('all')
    setCategoryFilter('all')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  return (
    <>
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
        <div className="p-5 sm:p-6 border-b border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white">{title}</h2>
              {showControls && (
                <p className="text-xs text-slate-400 mt-0.5">
                  Showing {filtered.length} of {transactions.length} transactions
                </p>
              )}
            </div>
            {headerAction}
          </div>

          {showControls && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              {/* Search */}
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Search by title, note, category..."
                  className="glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none"
                />
              </div>

              {/* Type filter */}
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value)
                  setPage(1)
                }}
                className="glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900 focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              {/* Category filter */}
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setPage(1)
                }}
                className="glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900 focus:outline-none"
              >
                <option value="all">All Categories</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_EMOJI[cat] ? `${CATEGORY_EMOJI[cat]} ` : ''}
                    {cat}
                  </option>
                ))}
              </select>

              {/* Sort */}
              <div className="relative">
                <ArrowUpDown className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="glass-input w-full rounded-xl pl-8 pr-3 py-2.5 text-sm bg-slate-900 focus:outline-none"
                >
                  <option value="date_desc">Newest First</option>
                  <option value="date_asc">Oldest First</option>
                  <option value="amount_desc">Highest Amount</option>
                  <option value="amount_asc">Lowest Amount</option>
                </select>
              </div>

              {/* Clear or Date hint */}
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-300 px-3 py-2.5 transition"
                >
                  Clear Filters
                </button>
              ) : (
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value)
                    setPage(1)
                  }}
                  title="Filter from date"
                  className="glass-input rounded-xl px-3 py-2.5 text-sm focus:outline-none [color-scheme:dark]"
                />
              )}
            </div>
          )}

          {showControls && (dateFrom || dateTo) && (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-2 text-slate-400">
                From:
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value)
                    setPage(1)
                  }}
                  className="glass-input rounded-lg px-2.5 py-1 text-xs [color-scheme:dark]"
                />
              </label>
              <label className="flex items-center gap-2 text-slate-400">
                To:
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value)
                    setPage(1)
                  }}
                  className="glass-input rounded-lg px-2.5 py-1 text-xs [color-scheme:dark]"
                />
              </label>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-white/10 bg-white/[0.03]">
                <th className="px-6 py-3.5">Transaction</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5 text-right">Amount</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-400">
                    {hasActiveFilters ? 'No transactions match your filters.' : emptyMessage}
                  </td>
                </tr>
              ) : (
                paginated.map((tx) => {
                  const isIncome = tx.type === 'income'
                  const displayTitle = tx.title || tx.category || 'Transaction'
                  const displayDesc = tx.description || tx.notes || ''
                  return (
                    <tr
                      key={tx.id}
                      className="group hover:bg-white/[0.04] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-2 rounded-xl shrink-0 ${
                              isIncome
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-rose-500/15 text-rose-400'
                            }`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="w-4 h-4" />
                            ) : (
                              <ArrowUpRight className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-100 text-sm truncate max-w-[220px]">
                              {displayTitle}
                            </p>
                            {displayDesc && (
                              <p className="text-xs text-slate-400 truncate max-w-[220px]">
                                {displayDesc}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-200 border border-white/10">
                          {CATEGORY_EMOJI[tx.category] && <span>{CATEGORY_EMOJI[tx.category]}</span>}
                          {tx.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400 whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>
                      <td
                        className={`px-6 py-4 text-right font-semibold text-sm whitespace-nowrap ${
                          isIncome ? 'text-emerald-400' : 'text-rose-300'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(Math.abs(tx.amount))}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailTx(tx)}
                            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(tx)}
                              className="p-2 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15 transition"
                              title="Edit transaction"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => onDelete(tx)}
                              className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 transition"
                              title="Delete transaction"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {showControls && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 text-sm">
            <p className="text-xs text-slate-400">
              Page {safePage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Details Modal */}
      {detailTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {detailTx.title || detailTx.category}
                </h3>
                <p className="text-xs text-slate-400 capitalize mt-0.5">{detailTx.type} Transaction</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTx(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 rounded-xl bg-white/5 border border-white/10 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Amount</span>
                <span
                  className={`font-bold ${
                    detailTx.type === 'income' ? 'text-emerald-400' : 'text-rose-300'
                  }`}
                >
                  {detailTx.type === 'income' ? '+' : '-'}
                  {formatCurrency(detailTx.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Category</span>
                <span className="text-white">
                  {CATEGORY_EMOJI[detailTx.category]} {detailTx.category}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date</span>
                <span className="text-white">{formatDate(detailTx.date)}</span>
              </div>
              {(detailTx.description || detailTx.notes) && (
                <div className="pt-2 border-t border-white/10">
                  <span className="block text-slate-400 text-xs mb-1">Description</span>
                  <p className="text-slate-200">{detailTx.description || detailTx.notes}</p>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    const tx = detailTx
                    setDetailTx(null)
                    onEdit(tx)
                  }}
                  className="glass-button-secondary rounded-xl px-4 py-2 text-sm font-medium"
                >
                  Edit
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailTx(null)}
                className="glass-button rounded-xl px-4 py-2 text-sm font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
