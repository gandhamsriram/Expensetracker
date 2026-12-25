import { useEffect, useState } from 'react'
import { Bell, Eye, EyeOff, Loader2, Shield, Trash2, User } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext.jsx'
import { useFinance } from '../context/FinanceContext.jsx'

export default function Settings() {
  const { currentUser, updateProfile, changePassword } = useAuth()
  const { settings, updateSettings, resetAll } = useFinance()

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
    if (!name.trim()) {
      toast.error('Name cannot be empty.')
      return
    }
    setSavingProfile(true)
    const result = await updateProfile({ name: name.trim() })
    setSavingProfile(false)
    if (result.success) {
      toast.success('Profile updated successfully!')
    } else {
      toast.error(result.error || 'Failed to update profile.')
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPwError('')

    if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) {
      setPwError('Please fill in all password fields.')
      return
    }
    if (pwForm.newPassword.length < 8) {
      setPwError('New password must be at least 8 characters long.')
      return
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New passwords do not match.')
      return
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
    if (
      !window.confirm(
        'This will permanently delete ALL your transactions, budgets, and savings goals. Continue?',
      )
    ) {
      return
    }
    try {
      await resetAll()
      toast.success('All your financial data has been cleared.')
    } catch {
      toast.error('Failed to reset data. Please check JSON-Server.')
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your profile information, security, and alert preferences.
        </p>
      </div>

      {/* Profile Information */}
      <form onSubmit={handleProfileSave} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Profile Information</h2>
            <p className="text-xs text-slate-400">Update how your name appears across the dashboard.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-300 mb-1.5">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={currentUser?.email || ''}
              disabled
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm opacity-60 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 disabled:opacity-60"
          >
            {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Profile
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 rounded-xl text-emerald-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Security &amp; Password</h2>
              <p className="text-xs text-slate-400">Change your password (minimum 8 characters).</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPw((p) => !p)}
            className="text-xs font-medium text-slate-400 hover:text-white inline-flex items-center gap-1"
          >
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showPw ? 'Hide' : 'Show'}
          </button>
        </div>

        {pwError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {pwError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pw-current" className="block text-sm font-medium text-slate-300 mb-1.5">
              Current Password
            </label>
            <input
              id="pw-current"
              type={showPw ? 'text' : 'password'}
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pw-new" className="block text-sm font-medium text-slate-300 mb-1.5">
              New Password
            </label>
            <input
              id="pw-new"
              type={showPw ? 'text' : 'password'}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              placeholder="Min. 8 characters"
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pw-confirm" className="block text-sm font-medium text-slate-300 mb-1.5">
              Confirm Password
            </label>
            <input
              id="pw-confirm"
              type={showPw ? 'text' : 'password'}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              placeholder="Re-enter password"
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPw}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60"
          >
            {savingPw && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </div>
      </form>

      {/* Notifications */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/20 rounded-xl text-purple-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Budget &amp; Goal Notifications</h2>
              <p className="text-xs text-slate-400">
                Show alerts for budgets nearing limits, exceeded budgets, goals, and monthly summaries.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={Boolean(settings?.budgetAlerts)}
            onClick={() => updateSettings({ budgetAlerts: !settings?.budgetAlerts })}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
              settings?.budgetAlerts ? 'bg-indigo-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                settings?.budgetAlerts ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass-panel rounded-2xl p-6 border border-rose-500/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500/15 rounded-xl text-rose-400">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Reset My Financial Data</h2>
              <p className="text-xs text-slate-400">
                Remove all transactions, budgets, and savings goals for {currentUser?.email}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetData}
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2 text-sm font-semibold text-rose-300 transition"
          >
            Reset Data
          </button>
        </div>
      </div>
    </div>
  )
}
