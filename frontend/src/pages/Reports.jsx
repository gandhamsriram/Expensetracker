import { useMemo, useState } from 'react'
import { Download, FileBarChart2, FileText } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext.jsx'
import { useFinance } from '../context/FinanceContext.jsx'
import { formatCurrency } from '../utils/format.js'
import {
  exportFinancialReportPDF,
  exportTransactionsToCSV,
  filterTransactionsByRange,
  getDateRangeBounds,
} from '../utils/export.js'

const REPORT_TYPES = [
  { id: 'monthly_expense', title: 'Monthly Expense Report', desc: 'All expenses recorded during the current month.' },
  { id: 'yearly_financial', title: 'Yearly Financial Report', desc: 'Complete income & expense summary for the current year.' },
  { id: 'category_expense', title: 'Category-wise Expense Report', desc: 'All expenses grouped across categories.' },
  { id: 'income_report', title: 'Income Report', desc: 'Detailed record of all income sources.' },
  { id: 'savings_report', title: 'Savings Report', desc: 'Cash flow comparison and savings goals snapshot.' },
  { id: 'budget_report', title: 'Budget Performance Report', desc: 'Planned limits vs actual spending utilization.' },
]

export default function Reports() {
  const { currentUser } = useAuth()
  const { transactions, budgetProgress, savingsGoals } = useFinance()
  const [selectedReport, setSelectedReport] = useState('monthly_expense')

  const reportData = useMemo(() => {
    switch (selectedReport) {
      case 'monthly_expense': {
        const { from, to } = getDateRangeBounds('current_month')
        return {
          title: 'Monthly Expense Report',
          txns: filterTransactionsByRange(transactions, from, to).filter((t) => t.type === 'expense'),
        }
      }
      case 'yearly_financial': {
        const { from, to } = getDateRangeBounds('current_year')
        return {
          title: 'Yearly Financial Report',
          txns: filterTransactionsByRange(transactions, from, to),
        }
      }
      case 'category_expense':
        return {
          title: 'Category-wise Expense Report',
          txns: transactions.filter((t) => t.type === 'expense'),
        }
      case 'income_report':
        return {
          title: 'Income Report',
          txns: transactions.filter((t) => t.type === 'income'),
        }
      case 'savings_report':
      case 'budget_report':
      default:
        return {
          title: REPORT_TYPES.find((r) => r.id === selectedReport)?.title || 'Financial Report',
          txns: transactions,
        }
    }
  }, [selectedReport, transactions])

  const totals = useMemo(() => {
    const income = reportData.txns.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0)
    const expenses = reportData.txns.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0)
    return { income, expenses, net: income - expenses }
  }, [reportData])

  const handleCSV = () => {
    if (selectedReport === 'budget_report') {
      const headers = 'Category,Month,Limit,Spent,Remaining,Percent Used\n'
      const rows = budgetProgress
        .map((b) => `"${b.category}","${b.month || 'All'}",${b.limit},${b.spent},${b.remaining},${b.percentage.toFixed(1)}%`)
        .join('\n')
      const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'budget-performance-report.csv'
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Budget performance CSV downloaded!')
      return
    }
    if (reportData.txns.length === 0) {
      toast.info('No transactions found for this report.')
      return
    }
    exportTransactionsToCSV(reportData.txns, `${selectedReport}.csv`)
    toast.success(`${reportData.title} downloaded as CSV!`)
  }

  const handlePDF = () => {
    const ok = exportFinancialReportPDF({
      userName: currentUser?.name || currentUser?.email || 'User',
      periodLabel: reportData.title,
      transactions: reportData.txns,
    })
    if (!ok) toast.error('Allow pop-ups to generate the printable PDF report.')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Reports</h1>
          <p className="text-slate-400 text-sm mt-1">
            Generate and export professional PDF &amp; CSV reports from your actual database records.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={handleCSV} className="glass-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold">
            <Download className="h-4 w-4" />
            Download CSV
          </button>
          <button type="button" onClick={handlePDF} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25">
            <FileText className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            type="button"
            onClick={() => setSelectedReport(rt.id)}
            className={`text-left glass-panel rounded-2xl p-5 border transition ${
              selectedReport === rt.id
                ? 'border-indigo-500 bg-indigo-500/15'
                : 'border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <FileBarChart2 className={`h-5 w-5 ${selectedReport === rt.id ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span className="font-bold text-white text-sm">{rt.title}</span>
            </div>
            <p className="text-xs text-slate-400">{rt.desc}</p>
          </button>
        ))}
      </div>

      {/* Live Report Preview */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">{reportData.title}</h2>
            <p className="text-xs text-slate-400">{reportData.txns.length} matching transaction(s)</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="text-emerald-400 font-semibold">Income: {formatCurrency(totals.income)}</span>
            <span className="text-rose-400 font-semibold">Expenses: {formatCurrency(totals.expenses)}</span>
            <span className="text-indigo-300 font-semibold">Net: {formatCurrency(totals.net)}</span>
          </div>
        </div>

        {selectedReport === 'budget_report' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-slate-400 border-b border-white/10">
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Month</th>
                  <th className="py-3 pr-4 text-right">Limit</th>
                  <th className="py-3 pr-4 text-right">Spent</th>
                  <th className="py-3 text-right">Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {budgetProgress.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 text-white font-medium">{b.category}</td>
                    <td className="py-3 pr-4 text-slate-400">{b.month || 'All Months'}</td>
                    <td className="py-3 pr-4 text-right text-white">{formatCurrency(b.limit)}</td>
                    <td className="py-3 pr-4 text-right text-rose-400">{formatCurrency(b.spent)}</td>
                    <td className="py-3 text-right font-semibold text-indigo-300">{b.percentage.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : selectedReport === 'savings_report' ? (
          <div className="space-y-3">
            {savingsGoals.length === 0 ? (
              <p className="text-sm text-slate-400">No savings goals created yet.</p>
            ) : (
              savingsGoals.map((g) => {
                const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0
                return (
                  <div key={g.id} className="flex items-center justify-between rounded-xl bg-white/5 p-4 text-sm">
                    <span className="font-semibold text-white">{g.name}</span>
                    <span className="text-slate-300">
                      {formatCurrency(g.currentAmount)} / {formatCurrency(g.targetAmount)} ({pct.toFixed(1)}%)
                    </span>
                  </div>
                )
              })
            )}
          </div>
        ) : (
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-slate-400 border-b border-white/10">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Title</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {reportData.txns.slice(0, 50).map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 pr-4 text-slate-400">{t.date}</td>
                    <td className="py-2.5 pr-4 text-white font-medium">{t.title || t.category}</td>
                    <td className="py-2.5 pr-4 text-slate-300">{t.category}</td>
                    <td className="py-2.5 pr-4 capitalize text-slate-400">{t.type}</td>
                    <td className={`py-2.5 text-right font-semibold ${t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
