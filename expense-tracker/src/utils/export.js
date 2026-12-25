import { formatCurrency, formatDate } from './format.js'

export function getMonthKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function getMonthLabel(monthKey) {
  if (!monthKey || monthKey.length < 7) return monthKey || 'All Time'
  const [year, month] = monthKey.split('-').map(Number)
  const d = new Date(year, (month || 1) - 1, 1)
  if (Number.isNaN(d.getTime())) return monthKey
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
}

export function getDateRangeBounds(rangeKey, customFrom, customTo) {
  const now = new Date()
  const startOfMonth = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}-01`
  const endOfMonth = (y, m) => {
    const lastDay = new Date(y, m + 1, 0).getDate()
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  }

  switch (rangeKey) {
    case 'current_month':
      return {
        from: startOfMonth(now.getFullYear(), now.getMonth()),
        to: endOfMonth(now.getFullYear(), now.getMonth()),
      }
    case 'previous_month': {
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      return {
        from: startOfMonth(prev.getFullYear(), prev.getMonth()),
        to: endOfMonth(prev.getFullYear(), prev.getMonth()),
      }
    }
    case 'last_3_months': {
      const start = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      return {
        from: startOfMonth(start.getFullYear(), start.getMonth()),
        to: endOfMonth(now.getFullYear(), now.getMonth()),
      }
    }
    case 'last_6_months': {
      const start = new Date(now.getFullYear(), now.getMonth() - 5, 1)
      return {
        from: startOfMonth(start.getFullYear(), start.getMonth()),
        to: endOfMonth(now.getFullYear(), now.getMonth()),
      }
    }
    case 'current_year':
      return {
        from: `${now.getFullYear()}-01-01`,
        to: `${now.getFullYear()}-12-31`,
      }
    case 'custom':
      return {
        from: customFrom || '',
        to: customTo || '',
      }
    case 'all':
    default:
      return { from: '', to: '' }
  }
}

export function filterTransactionsByRange(transactions, from, to) {
  return transactions.filter((txn) => {
    if (!txn.date) return false
    if (from && txn.date < from) return false
    if (to && txn.date > to) return false
    return true
  })
}

export function exportTransactionsToCSV(transactions, filename = 'expense-tracker-transactions.csv') {
  const headers = ['Date', 'Title', 'Type', 'Category', 'Amount (INR)', 'Description']
  const escape = (val) => {
    const str = String(val ?? '').replace(/"/g, '""')
    return `"${str}"`
  }

  const rows = transactions.map((t) => [
    t.date || '',
    t.title || t.category || '',
    t.type || '',
    t.category || '',
    Number(t.amount || 0).toFixed(2),
    t.description || t.notes || '',
  ])

  const csvContent = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportFinancialReportPDF({
  userName,
  periodLabel,
  transactions,
}) {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  const expenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  const net = income - expenses

  const byCategory = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount || 0)
      return acc
    }, {})

  const categoryRows = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .map(
      ([cat, amt]) => `
        <tr>
          <td>${cat}</td>
          <td style="text-align:right;font-weight:600;">${formatCurrency(amt)}</td>
          <td style="text-align:right;">${expenses > 0 ? ((amt / expenses) * 100).toFixed(1) : '0.0'}%</td>
        </tr>`,
    )
    .join('')

  const txRows = [...transactions]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .map(
      (t) => `
        <tr>
          <td>${formatDate(t.date)}</td>
          <td>${(t.title || t.category || '').replace(/</g, '&lt;')}</td>
          <td>${t.category || ''}</td>
          <td style="text-transform:capitalize;">${t.type || ''}</td>
          <td style="text-align:right;font-weight:600;color:${t.type === 'income' ? '#059669' : '#e11d48'};">
            ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
          </td>
        </tr>`,
    )
    .join('')

  const printWindow = window.open('', '_blank', 'width=960,height=720')
  if (!printWindow) return false

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Financial Report - ${periodLabel}</title>
        <style>
          body { font-family: 'Segoe UI', system-ui, sans-serif; color: #0f172a; margin: 32px; }
          h1 { margin: 0 0 4px; font-size: 26px; }
          .meta { color: #64748b; font-size: 13px; margin-bottom: 24px; }
          .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 28px; }
          .kpi { border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; background: #f8fafc; }
          .kpi-label { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; }
          .kpi-value { font-size: 22px; font-weight: 700; margin-top: 6px; }
          h2 { font-size: 16px; margin: 24px 0 10px; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
          th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; text-align: left; }
          th { background: #f1f5f9; font-weight: 600; color: #334155; }
          .footer { margin-top: 32px; font-size: 11px; color: #94a3b8; text-align: center; }
          @media print { body { margin: 16px; } }
        </style>
      </head>
      <body>
        <h1>Expense Tracker — Financial Report</h1>
        <div class="meta">Account: ${userName || 'User'} &bull; Period: ${periodLabel} &bull; Generated: ${new Date().toLocaleString('en-IN')}</div>
        <div class="kpis">
          <div class="kpi">
            <div class="kpi-label">Total Income</div>
            <div class="kpi-value" style="color:#059669;">${formatCurrency(income)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Total Expenses</div>
            <div class="kpi-value" style="color:#e11d48;">${formatCurrency(expenses)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Net Savings</div>
            <div class="kpi-value" style="color:${net >= 0 ? '#4f46e5' : '#e11d48'};">${formatCurrency(net)}</div>
          </div>
        </div>
        <h2>Expense Breakdown by Category</h2>
        <table>
          <thead><tr><th>Category</th><th style="text-align:right;">Amount</th><th style="text-align:right;">Share</th></tr></thead>
          <tbody>${categoryRows || '<tr><td colspan="3" style="color:#64748b;">No expense transactions in this period.</td></tr>'}</tbody>
        </table>
        <h2>Transactions (${transactions.length})</h2>
        <table>
          <thead><tr><th>Date</th><th>Title</th><th>Category</th><th>Type</th><th style="text-align:right;">Amount</th></tr></thead>
          <tbody>${txRows || '<tr><td colspan="5" style="color:#64748b;">No transactions in this period.</td></tr>'}</tbody>
        </table>
        <div class="footer">Generated by Expense Tracker Personal Finance Suite</div>
        <script>window.onload = () => { window.print(); }</script>
      </body>
    </html>
  `)
  printWindow.document.close()
  return true
}
