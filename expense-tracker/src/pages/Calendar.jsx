import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, ArrowDownLeft, ArrowUpRight, Bell, Repeat } from 'lucide-react'
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency, formatDate } from '../utils/format.js'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Calendar() {
  const { transactions, bills, recurringTransactions } = useFinance()
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [selectedDay, setSelectedDay] = useState(() => new Date().toISOString().slice(0, 10))

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const monthLabel = viewDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const list = []
    for (let i = 0; i < firstDay; i += 1) list.push(null)
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      list.push({ day, dateStr })
    }
    return list
  }, [year, month])

  const dayMap = useMemo(() => {
    const map = {}
    const ensure = (d) => {
      if (!map[d]) map[d] = { income: 0, expense: 0, txns: [], bills: [], recurring: [] }
      return map[d]
    }
    transactions.forEach((t) => {
      if (!t.date) return
      const e = ensure(t.date)
      if (t.type === 'income') e.income += Number(t.amount || 0)
      else e.expense += Number(t.amount || 0)
      e.txns.push(t)
    })
    bills.forEach((b) => {
      if (!b.dueDate) return
      ensure(b.dueDate).bills.push(b)
    })
    recurringTransactions.forEach((r) => {
      if (!r.paused && r.nextRunDate) ensure(r.nextRunDate).recurring.push(r)
    })
    return map
  }, [transactions, bills, recurringTransactions])

  const selectedData = dayMap[selectedDay] || { income: 0, expense: 0, txns: [], bills: [], recurring: [] }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Financial Calendar</h1>
          <p className="text-slate-400 text-sm mt-1">Visualize daily income, expenses, upcoming bills, and recurring entries.</p>
        </div>

        <div className="flex items-center gap-2 glass-panel rounded-xl p-1.5 border border-white/10">
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-3 text-sm font-semibold text-white min-w-[140px] text-center">{monthLabel}</span>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-slate-300">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Income</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-400" /> Expense</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Upcoming Bill</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-indigo-400" /> Recurring Scheduled</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 glass-panel rounded-2xl p-4 sm:p-6 border border-white/10">
          <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-slate-400">
            {WEEKDAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {cells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="h-16 sm:h-20" />
              const data = dayMap[cell.dateStr]
              const isSelected = cell.dateStr === selectedDay
              const isToday = cell.dateStr === new Date().toISOString().slice(0, 10)
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDay(cell.dateStr)}
                  className={`h-16 sm:h-20 rounded-xl p-1.5 sm:p-2 border text-left flex flex-col justify-between transition ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/20'
                      : isToday
                        ? 'border-white/25 bg-white/10'
                        : 'border-white/5 bg-white/[0.02] hover:bg-white/5'
                  }`}
                >
                  <span className="text-xs font-semibold text-white">{cell.day}</span>
                  {data && (
                    <div className="flex flex-wrap gap-1">
                      {data.income > 0 && <span className="h-2 w-2 rounded-full bg-emerald-400" title={`Income: ${formatCurrency(data.income)}`} />}
                      {data.expense > 0 && <span className="h-2 w-2 rounded-full bg-rose-400" title={`Expense: ${formatCurrency(data.expense)}`} />}
                      {data.bills.length > 0 && <span className="h-2 w-2 rounded-full bg-amber-400" title={`${data.bills.length} bill(s)`} />}
                      {data.recurring.length > 0 && <span className="h-2 w-2 rounded-full bg-indigo-400" title={`${data.recurring.length} recurring`} />}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Selected Date Details */}
        <div className="xl:col-span-4 glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">{formatDate(selectedDay)}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Daily activity breakdown</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3">
              <p className="text-[11px] text-emerald-300">Income</p>
              <p className="font-bold text-white mt-0.5">{formatCurrency(selectedData.income)}</p>
            </div>
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3">
              <p className="text-[11px] text-rose-300">Expenses</p>
              <p className="font-bold text-white mt-0.5">{formatCurrency(selectedData.expense)}</p>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {selectedData.txns.length === 0 && selectedData.bills.length === 0 && selectedData.recurring.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-400">No transactions, bills, or recurring events on this date.</p>
            )}

            {selectedData.txns.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 p-3 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  {t.type === 'income' ? <ArrowDownLeft className="h-4 w-4 text-emerald-400 shrink-0" /> : <ArrowUpRight className="h-4 w-4 text-rose-400 shrink-0" />}
                  <div className="min-w-0">
                    <p className="font-medium text-white truncate">{t.title || t.category}</p>
                    <p className="text-[11px] text-slate-400">{t.category}</p>
                  </div>
                </div>
                <span className={`font-semibold whitespace-nowrap ${t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              </div>
            ))}

            {selectedData.bills.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Bell className="h-4 w-4 text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-white truncate">{b.name}</p>
                    <p className="text-[11px] text-amber-300 capitalize">Bill · {b.status}</p>
                  </div>
                </div>
                <span className="font-semibold text-white">{formatCurrency(b.amount)}</span>
              </div>
            ))}

            {selectedData.recurring.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-3 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Repeat className="h-4 w-4 text-indigo-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-white truncate">{r.title}</p>
                    <p className="text-[11px] text-indigo-300 capitalize">Recurring · {r.frequency}</p>
                  </div>
                </div>
                <span className="font-semibold text-white">{formatCurrency(r.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
