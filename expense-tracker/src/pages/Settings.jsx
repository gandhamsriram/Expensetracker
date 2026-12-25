import { useEffect, useState } from 'react'
import { Bell, Eye, EyeOff, Globe, LayoutGrid, Loader2, Moon, Shield, Sun, Trash2, User } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext.jsx'
import { useFinance } from '../context/FinanceContext.jsx'
import { CURRENCY_OPTIONS } from '../utils/format.js'

const WIDGET_LABELS = [
  { key: 'summary', label: 'Monthly Financial Summary' },
  { key: 'charts', label: 'Dashboard Charts' },
  { key: 'recentTransactions', label: 'Recent Transactions' },
  { key: 'budgets', label: 'Monthly Budgets Preview' },
  { key: 'goals', label: 'Savings Goals Preview' },
  { key: 'bills', label: 'Upcoming Bills Preview' },
  { key: 'insights', label: 'Financial Health & Insights' },
]

export default function Settings() {
  const { currentUser, updateProfile, changePassword } = useAuth()
  const { settings, updateSettings, setTheme, resetAll } = useFinance()

  const [name, setName] = useState(currentUser?.name || '')
  const [savingProfile, setSavingProfile] = useState(false)

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPw, setShowPw] = useState(false)
  const [savingPw, setSavingPw] = useState(false)
  const [pwError, setPwError] = useState('')

  useEffect(() => {
    setName(currentUser?.name || '')
  }, [currentUser?.name])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    if (!name.trim()) return toast.error('Name cannot be empty.')
    setSavingProfile(true)
    const result = await updateProfile({ name: name.trim() })
    setSavingProfile(false)
    if (result.success) toast.success('Profile updated successfully!')
    else toast.error(result.error || 'Failed to update profile.')
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPwError('')
    if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) {
      return setPwError('Please fill in all password fields.')
    }
    if (pwForm.newPassword.length < 8) {
      return setPwError('New password must be at least 8 characters long.')
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return setPwError('New passwords do not match.')
    }

    setSavingPw(true)
    const result = await changePassword({
      currentPassword: pwForm.currentPassword,
      newPassword: pwForm.newPassword,
    })
    setSavingPw(false)

    if (result.success) {
      toast.success('Password changed successfully!')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } else {
      setPwError(result.error || 'Failed to change password.')
    }
  }

  const handleResetData = async () => {
    if (!window.confirm('This will permanently delete ALL your transactions, budgets, goals, bills, recurring items, and subscriptions. Continue?')) return
    try {
      await resetAll()
      toast.success('All your financial data has been cleared.')
    } catch {
      toast.error('Failed to reset data. Please check JSON-Server.')
    }
  }

  const toggleWidget = (key) => {
    const current = settings?.widgets?.[key] !== false
    updateSettings({ widgets: { [key]: !current } })
    toast.success('Dashboard preference saved!')
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Settings &amp; Personalization</h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your profile, currency, theme, dashboard widgets, security, and alerts.
        </p>
      </div>

      {/* Profile Information */}
      <form onSubmit={handleProfileSave} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-400"><User className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg font-bold text-white">Profile Information</h2>
            <p className="text-xs text-slate-400">Update how your name appears across the application.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
            <input id="profile-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none" />
          </div>
          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
            <input id="profile-email" type="email" value={currentUser?.email || ''} disabled className="w-full glass-input rounded-xl px-4 py-2.5 text-sm opacity-60 cursor-not-allowed" />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={savingProfile} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white">
            {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Profile
          </button>
        </div>
      </form>

      {/* Preferences: Theme, Currency, Overview Mode */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="p-2.5 bg-purple-500/20 rounded-xl text-purple-400"><Globe className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg font-bold text-white">Display Preferences</h2>
            <p className="text-xs text-slate-400">Currency updates display formatting without altering stored transaction amounts.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Theme</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                  settings?.theme !== 'light' ? 'bg-indigo-600 text-white border-indigo-500' : 'glass-button-secondary'
                }`}
              >
                <Moon className="h-3.5 w-3.5" /> Dark
              </button>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                  settings?.theme === 'light' ? 'bg-indigo-600 text-white border-indigo-500' : 'glass-button-secondary'
                }`}
              >
                <Sun className="h-3.5 w-3.5" /> Light
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="pref-currency" className="block text-sm font-medium text-slate-300 mb-1.5">Preferred Currency</label>
            <select
              id="pref-currency"
              value={settings?.currency || 'INR'}
              onChange={(e) => {
                updateSettings({ currency: e.target.value })
                toast.success(`Currency switched to ${e.target.value}`)
              }}
              className="w-full glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900 focus:outline-none"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pref-overview" className="block text-sm font-medium text-slate-300 mb-1.5">Default Overview</label>
            <select
              id="pref-overview"
              value={settings?.overviewMode || 'monthly'}
              onChange={(e) => {
                updateSettings({ overviewMode: e.target.value })
                toast.success(`Default overview set to ${e.target.value}`)
              }}
              className="w-full glass-input rounded-xl px-3 py-2.5 text-sm bg-slate-900 focus:outline-none"
            >
              <option value="monthly">Monthly Overview</option>
              <option value="yearly">Yearly Overview</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dashboard Widget Customization */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-400"><LayoutGrid className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg font-bold text-white">Customize Dashboard Widgets</h2>
            <p className="text-xs text-slate-400">Choose which sections appear on your Dashboard.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {WIDGET_LABELS.map((w) => {
            const enabled = settings?.widgets?.[w.key] !== false
            return (
              <button
                key={w.key}
                type="button"
                onClick={() => toggleWidget(w.key)}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 transition"
              >
                <span className="font-medium text-white">{w.label}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-600/30 text-slate-400'}`}>
                  {enabled ? 'Shown' : 'Hidden'}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 rounded-xl text-emerald-400"><Shield className="w-5 h-5" /></div>
            <div>
              <h2 className="text-lg font-bold text-white">Security &amp; Password</h2>
              <p className="text-xs text-slate-400">Minimum 8 characters required.</p>
            </div>
          </div>
          <button type="button" onClick={() => setShowPw((p) => !p)} className="text-xs font-medium text-slate-400 hover:text-white inline-flex items-center gap-1">
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showPw ? 'Hide' : 'Show'}
          </button>
        </div>
        {pwError && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{pwError}</div>}
        <div className="grid gap-4 sm:grid-cols-3">
          <input type={showPw ? 'text' : 'password'} value={pwForm.currentPassword} onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))} placeholder="Current password" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
          <input type={showPw ? 'text' : 'password'} value={pwForm.newPassword} onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))} placeholder="New password (min 8)" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
          <input type={showPw ? 'text' : 'password'} value={pwForm.confirmPassword} onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))} placeholder="Confirm password" className="w-full glass-input rounded-xl px-4 py-2.5 text-sm" />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={savingPw} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white">
            {savingPw && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </div>
      </form>

      {/* Alerts Toggle */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/20 rounded-xl text-purple-400"><Bell className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-white">Smart Notifications &amp; Alerts</h2>
            <p className="text-xs text-slate-400">Receive reminders for bills, budgets, subscriptions, recurring entries, and goals.</p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(settings?.budgetAlerts)}
          onClick={() => updateSettings({ budgetAlerts: !settings?.budgetAlerts })}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${settings?.budgetAlerts ? 'bg-indigo-600' : 'bg-slate-600'}`}
        >
          <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${settings?.budgetAlerts ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
      </div>

      {/* Danger Zone */}
      <div className="glass-panel rounded-2xl p-6 border border-rose-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-500/15 rounded-xl text-rose-400"><Trash2 className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-white">Reset My Financial Data</h2>
            <p className="text-xs text-slate-400">Clears all records for {currentUser?.email}.</p>
          </div>
        </div>
        <button type="button" onClick={handleResetData} className="rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2 text-sm font-semibold text-rose-400">
          Reset Data
        </button>
      </div>
    </div>
  )
}
