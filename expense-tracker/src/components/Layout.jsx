import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileBarChart2,
  Info,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Moon,
  PieChart,
  Receipt,
  Repeat,
  Settings,
  Sun,
  Tags,
  Target,
  User,
  Wallet,
  X,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext.jsx'
import { useFinance } from '../context/FinanceContext.jsx'

const navGroups = [
  {
    label: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: Lightbulb, label: 'Financial Insights', path: '/insights' },
      { icon: CalendarDays, label: 'Calendar', path: '/calendar' },
    ],
  },
  {
    label: 'Money Management',
    items: [
      { icon: Receipt, label: 'Transactions', path: '/transactions' },
      { icon: Repeat, label: 'Recurring', path: '/recurring' },
      { icon: Bell, label: 'Upcoming Bills', path: '/bills' },
      { icon: CreditCard, label: 'Subscriptions', path: '/subscriptions' },
    ],
  },
  {
    label: 'Planning & Analysis',
    items: [
      { icon: PieChart, label: 'Budgets', path: '/budgets' },
      { icon: Target, label: 'Savings Goals', path: '/goals' },
      { icon: FileBarChart2, label: 'Reports', path: '/reports' },
      { icon: Tags, label: 'Categories', path: '/categories' },
    ],
  },
  {
    label: 'Account',
    items: [
      { icon: Bell, label: 'Notifications', path: '/notifications' },
      { icon: Settings, label: 'Settings', path: '/settings' },
    ],
  },
]

function getInitials(name = 'U') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
}

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { currentUser, logout } = useAuth()
  const { notifications, unreadCount, settings, setTheme, markNotificationRead, markAllNotificationsRead } =
    useFinance()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const profileRef = useRef(null)
  const notifRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    setProfileOpen(false)
    logout()
    toast.success('Signed out successfully')
    navigate('/login', { replace: true })
  }

  const toggleTheme = () => {
    const next = settings?.theme === 'light' ? 'dark' : 'light'
    setTheme(next)
  }

  const displayName = currentUser?.name || 'User'
  const firstName = displayName.split(/\s+/)[0] || displayName
  const isLight = settings?.theme === 'light'

  const notifIcon = (type) => {
    if (type === 'danger') return <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
    if (type === 'warning') return <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
    if (type === 'success') return <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
    return <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
  }

  const renderNavContent = (onItemClick) => (
    <nav className="flex-1 px-3 py-3 space-y-5 overflow-y-auto">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {group.label}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive =
                location.pathname === item.path ||
                (item.path === '/insights' && location.pathname === '/summary')

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onItemClick}
                  className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.path === '/notifications' && unreadCount > 0 && (
                    <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )

  return (
    <div className="flex min-h-screen">
      {/* Desktop Glass Sidebar */}
      <aside className="hidden lg:flex fixed left-4 top-4 bottom-4 w-64 glass-panel rounded-2xl flex-col z-40">
        <div className="p-5 flex items-center gap-3 border-b border-white/10">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">Expense Tracker</h1>
              <p className="text-[11px] text-slate-400">Personal Finance</p>
            </div>
          </Link>
        </div>

        {renderNavContent()}

        <div className="p-3 border-t border-white/10 space-y-2">
          <Link
            to="/settings"
            className="flex items-center gap-3 rounded-xl bg-white/5 hover:bg-white/10 p-2.5 transition-colors"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
              {getInitials(displayName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{displayName}</p>
              <p className="truncate text-xs text-slate-400">{currentUser?.email || ''}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-slate-900 border-r border-white/10 flex flex-col z-50 lg:hidden"
            >
              <div className="p-5 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                    <Wallet className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold text-white">Expense Tracker</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderNavContent(() => setMobileMenuOpen(false))}
              <div className="p-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 justify-center px-4 py-2.5 rounded-xl bg-rose-500/10 text-rose-400 text-sm font-medium hover:bg-rose-500/20"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:ml-72 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold text-white truncate">
                  Welcome back, <span className="text-indigo-400">{firstName}</span>!
                </p>
                <p className="hidden sm:block text-xs text-slate-400">
                  Currency: {settings?.currency || 'INR'} · Overview: {settings?.overviewMode || 'monthly'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition"
                title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                aria-label="Toggle theme"
              >
                {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>

              {/* Notifications Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev)
                    setProfileOpen(false)
                  }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-white/10 bg-slate-900/95 p-3 shadow-2xl backdrop-blur-xl"
                    >
                      <div className="flex items-center justify-between px-2 py-1.5 border-b border-white/10 mb-2">
                        <span className="text-sm font-semibold text-white">
                          Notifications ({unreadCount} unread)
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={() => markAllNotificationsRead()}
                            className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto space-y-1">
                        {notifications.length === 0 ? (
                          <p className="py-6 text-center text-xs text-slate-400">
                            You&apos;re all caught up!
                          </p>
                        ) : (
                          notifications.slice(0, 6).map((n) => (
                            <Link
                              key={n.id}
                              to={n.link || '/notifications'}
                              onClick={() => {
                                if (!n.read) markNotificationRead(n.id)
                                setNotifOpen(false)
                              }}
                              className={`flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-white/5 ${
                                !n.read ? 'bg-indigo-500/10' : ''
                              }`}
                            >
                              {notifIcon(n.type)}
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-white">{n.title}</p>
                                <p className="text-xs text-slate-400 mt-0.5 leading-snug">{n.message}</p>
                              </div>
                            </Link>
                          ))
                        )}
                      </div>
                      <div className="mt-2 pt-2 border-t border-white/10 text-center">
                        <Link
                          to="/notifications"
                          onClick={() => setNotifOpen(false)}
                          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                        >
                          Open Notifications Center
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((prev) => !prev)
                    setNotifOpen(false)
                  }}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 pl-2 pr-3 py-1.5 hover:bg-white/10 transition"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
                    {getInitials(displayName)}
                  </div>
                  <span className="hidden sm:block max-w-[110px] truncate text-sm font-medium text-white">
                    {displayName}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/10 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-xl"
                    >
                      <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                        <p className="truncate text-sm font-semibold text-white">{displayName}</p>
                        <p className="truncate text-xs text-slate-400">{currentUser?.email}</p>
                      </div>
                      <Link
                        to="/settings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition"
                      >
                        <User className="h-4 w-4" />
                        Profile Settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 transition"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
