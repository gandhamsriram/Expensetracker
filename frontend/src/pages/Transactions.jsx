import { useMemo, useState } from 'react'
import { Download, FileText, Plus } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext.jsx'
import { useFinance } from '../context/FinanceContext.jsx'
import TransactionsTable from '../components/TransactionsTable.jsx'
import TransactionModal from '../components/TransactionModal.jsx'
import { formatCurrency } from '../utils/format.js'
import {
  exportFinancialReportPDF,
  exportTransactionsToCSV,
  filterTransactionsByRange,
  getDateRangeBounds,
} from '../utils/export.js'

const PERIOD_LABELS = {
  all: 'All Time',
  current_month: 'Current Month',
  previous_month: 'Previous Month',
  last_3_months: 'Last 3 Months',
  last_6_months: 'Last 6 Months',
  current_year: 'Current Year',
}

export default function Transactions() {
  const { currentUser } = useAuth()
  const { transactions, addTransaction, updateTransaction, deleteTransaction, isLoading } = useFinance()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTx, setEditingTx] = useState(null)
  const [exportPeriod, setExportPeriod] = useState('all')

  const periodTransactions = useMemo(() => {
    const { from, to } = getDateRangeBounds(exportPeriod)
    return filterTransactionsByRange(transactions, from, to)
  }, [transactions, exportPeriod])

  const handleSave = async (data) => {
    if (editingTx) {
      await updateTransaction(data)
      toast.success('Transaction updated successfully!')
    } else {
      await addTransaction(data)
      toast.success('Transaction added successfully!')
    }
    setEditingTx(null)
  }

  const handleDelete = async (tx) => {
    const label = tx.title || tx.category
    if (!window.confirm(`Are you sure you want to delete "${label}" (${formatCurrency(tx.amount)})?`)) {
      return
    }
    try {
      await deleteTransaction(tx.id)
      toast.success('Transaction deleted successfully!')
    } catch {
      toast.error('Failed to delete transaction. Please try again.')
    }
  }

  const handleExportCSV = () => {
    if (periodTransactions.length === 0) {
      toast.info('No transactions to export for the selected period.')
      return
    }
    exportTransactionsToCSV(
      periodTransactions,
      `expense-tracker-${exportPeriod}.csv`,
    )
    toast.success(`Exported ${periodTransactions.length} transactions to CSV.`)
  }

  const handleExportPDF = () => {
    const ok = exportFinancialReportPDF({
      userName: currentUser?.name || currentUser?.email || 'User',
      periodLabel: PERIOD_LABELS[exportPeriod] || 'All Time',
      transactions: periodTransactions,
    })
    if (!ok) {
      toast.error('Please allow pop-ups to generate the printable PDF report.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Transactions</h1>
          <p className="text-slate-400 text-sm mt-1">
            Add, edit, search, filter, sort, and export your complete transaction history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={exportPeriod}
            onChange={(e) => setExportPeriod(e.target.value)}
            className="glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900 focus:outline-none"
            title="Report period"
          >
            <option value="all">All Time</option>
            <option value="current_month">Monthly (Current)</option>
            <option value="previous_month">Previous Month</option>
            <option value="last_3_months">Last 3 Months</option>
            <option value="last_6_months">Last 6 Months</option>
            <option value="current_year">Yearly Report</option>
          </select>

          <button
            type="button"
            onClick={handleExportCSV}
            className="glass-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <Download className="h-4 w-4" />
            CSV
          </button>

          <button
            type="button"
            onClick={handleExportPDF}
            className="glass-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <FileText className="h-4 w-4" />
            PDF
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingTx(null)
              setModalOpen(true)
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-sm text-slate-400">
          Loading transactions...
        </div>
      ) : (
        <TransactionsTable
          title="All Transactions"
          transactions={periodTransactions}
          pageSize={10}
          onEdit={(tx) => {
            setEditingTx(tx)
            setModalOpen(true)
          }}
          onDelete={handleDelete}
        />
      )}

      <TransactionModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingTx(null)
        }}
        onSubmit={handleSave}
        initialData={editingTx}
      />
    </div>
  )
}
