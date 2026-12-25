import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.email.trim() || !form.password) {
      setError('Please fill in all fields.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await login(form.email.trim(), form.password)
      if (result.success) {
        toast.success('Welcome back! Redirecting to dashboard...')
        navigate('/dashboard', { replace: true })
      } else {
        setError(result.error || 'Invalid email or password.')
        toast.error(result.error || 'Failed to login.')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('Failed to login. Please check your credentials.')
      toast.error('Failed to login. Please check your credentials.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 left-1/4 w-[28rem] h-[28rem] bg-indigo-600/15 rounded-full blur-3xl animate-pulse-slow" />
        <div
          className="absolute -bottom-24 right-1/4 w-[28rem] h-[28rem] bg-purple-600/15 rounded-full blur-3xl animate-pulse-slow"
          style={{ animationDelay: '2s' }}
        />
      </div>

      {/* Top Navigation */}
      <header className="relative z-10 mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
            <Wallet className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">Expense Tracker</span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-white/10 bg-slate-900/75 shadow-2xl backdrop-blur-xl overflow-hidden"
        >
          {/* Left Finance Visual Panel */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-9 bg-gradient-to-br from-indigo-600/20 via-purple-600/15 to-slate-950 border-r border-white/10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure Sign In
              </span>
              <h2 className="mt-6 text-3xl font-bold tracking-tight text-white leading-snug">
                Your Financial Overview Awaits.
              </h2>
              <p className="mt-3 text-sm text-slate-300/90 leading-relaxed">
                Pick up right where you left off. Track daily spending, monitor budgets, and analyze your monthly trends.
              </p>
            </div>

            {/* Subtle Dashboard Preview Card */}
            <div className="my-8 rounded-2xl border border-white/10 bg-slate-950/70 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Monthly Summary</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <TrendingUp className="h-3 w-3" />
                  On Track
                </span>
              </div>
              <div className="flex items-end justify-between gap-2 h-20 pt-2">
                {[38, 56, 44, 72, 62, 86, 74].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-indigo-600/80 to-purple-400/90"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <BarChart3 className="h-4 w-4 text-indigo-400" />
                  Smart Analytics
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Lock className="h-4 w-4 text-emerald-400" />
                  Private Data
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400">
              Individual accounts keep your budgets and transactions organized separately.
            </p>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back</h1>
              <p className="mt-2 text-sm text-slate-400">
                Sign in with your account credentials to access your dashboard.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300"
              >
                {error}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-200 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full glass-input rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none disabled:opacity-60"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-slate-200 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full glass-input rounded-xl pl-11 pr-12 py-3 text-sm focus:outline-none disabled:opacity-60"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3.5 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-purple-500 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Clear Navigation to Signup */}
            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <p className="text-sm text-slate-300">
                Don&apos;t have an account?{' '}
                <Link
                  to="/signup"
                  className="font-semibold text-indigo-400 hover:text-indigo-300 underline underline-offset-4 transition-colors"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
