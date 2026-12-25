export const CURRENCY_OPTIONS = [
  { code: 'INR', symbol: '₹', label: 'INR (₹) - Indian Rupee', locale: 'en-IN' },
  { code: 'USD', symbol: '$', label: 'USD ($) - US Dollar', locale: 'en-US' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Euro', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - British Pound', locale: 'en-GB' },
]

let activeCurrencyCode = 'INR'

export function setActiveCurrency(code) {
  if (CURRENCY_OPTIONS.some((c) => c.code === code)) {
    activeCurrencyCode = code
  }
}

export function getActiveCurrency() {
  return CURRENCY_OPTIONS.find((c) => c.code === activeCurrencyCode) || CURRENCY_OPTIONS[0]
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

export function formatCurrency(amount, currencyOverride) {
  const code = currencyOverride || activeCurrencyCode
  const cfg = CURRENCY_OPTIONS.find((c) => c.code === code) || CURRENCY_OPTIONS[0]
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    maximumFractionDigits: code === 'INR' ? 0 : 2,
  }).format(Number(amount || 0))
}

export function formatDate(dateString) {
  if (!dateString) return 'Unknown'
  const date = new Date(`${dateString.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateString
  return dateFormatter.format(date)
}
