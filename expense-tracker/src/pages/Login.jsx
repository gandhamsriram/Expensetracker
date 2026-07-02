import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
    const navigate = useNavigate()
    const { login } = useAuth()
    const [form, setForm] = useState({
        email: '',
        password: '',
    })
    const [error, setError] = useState('')

    const handleChange = (event) => {
        const { name, value } = event.target
        setForm((prev) => ({ ...prev, [name]: value }))
        setError('')
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        if (!form.email || !form.password) {
            setError('Please fill in all fields')
            return
        }
        try {
            const result = await login(form.email, form.password)
            if (result.success) {
                toast.success('Welcome back!', {
                    icon: '👋',
                })
                navigate('/dashboard', { replace: true })
            } else {
                setError(result.error || 'Failed to login')
                toast.error(result.error || 'Failed to login', {
                    icon: '✕',
                })
            }
        } catch (error) {
            console.error('Login error:', error)
            setError('Failed to login. Please check your credentials.')
            toast.error('Failed to login. Please check your credentials.', {
                icon: '✕',
            })
        }
    }

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center relative overflow-hidden">
            {/* Background Elements matching Home.jsx */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
            </div>

            <div className="w-full max-w-md p-8 relative z-10">
                <div className="glass-panel rounded-3xl p-8 shadow-2xl">
                    <div className="mb-8 text-center">
                        <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-400 border border-indigo-500/20">
                            FinanceFlow
                        </span>
                        <h1 className="mt-6 text-3xl font-bold text-white">Welcome back</h1>
                        <p className="mt-2 text-sm text-slate-400">
                            Sign in to access your dashboard.
                        </p>
                    </div>

                    {error ? (
                        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">
                            {error}
                        </div>
                    ) : null}

                    <form className="space-y-5" onSubmit={handleSubmit}>
                        <label className="block text-sm font-medium text-slate-300">
                            Email Address
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                className="mt-2 w-full glass-input rounded-xl px-4 py-3 text-sm focus:outline-none"
                                placeholder="you@example.com"
                            />
                        </label>
                        <label className="block text-sm font-medium text-slate-300">
                            Password
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                className="mt-2 w-full glass-input rounded-xl px-4 py-3 text-sm focus:outline-none"
                                placeholder="••••••••"
                            />
                        </label>

                        <button
                            type="submit"
                            className="w-full glass-button py-3 rounded-xl font-semibold text-sm mt-2"
                        >
                            Sign In
                        </button>
                    </form>

                    <p className="mt-6 text-center text-xs text-slate-500">
                        Don't have an account?{' '}
                        <Link to="/signup" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
                            Create account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
