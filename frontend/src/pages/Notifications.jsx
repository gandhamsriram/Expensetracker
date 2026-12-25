import { Link } from 'react-router-dom'
import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Info, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { useFinance } from '../context/FinanceContext.jsx'

export default function Notifications() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    clearAllNotifications,
  } = useFinance()

  const iconFor = (type) => {
    if (type === 'danger') return <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
    if (type === 'warning') return <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
    if (type === 'success') return <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
    return <Info className="h-5 w-5 text-indigo-400 shrink-0" />
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Notifications Center</h1>
          <p className="text-slate-400 text-sm mt-1">
            {unreadCount} unread alert(s) across bills, budgets, subscriptions, recurring entries, and goals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={async () => {
                await markAllNotificationsRead()
                toast.success('All notifications marked as read.')
              }}
              className="glass-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              <CheckCheck className="h-4 w-4" />
              Mark All as Read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm('Clear all notifications?')) return
                await clearAllNotifications()
                toast.success('All notifications cleared.')
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2.5 text-sm font-medium text-rose-400 transition"
            >
              <Trash2 className="h-4 w-4" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-dashed border-white/15 p-12 text-center">
          <Bell className="mx-auto h-10 w-10 text-indigo-400/60 mb-3" />
          <h3 className="text-lg font-semibold text-white">You&apos;re all caught up!</h3>
          <p className="text-sm text-slate-400 mt-1">Alerts for overdue bills, budget limits, renewals, and goals appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`glass-panel rounded-2xl p-5 border flex items-start justify-between gap-4 transition ${
                n.read ? 'border-white/10 opacity-75' : 'border-indigo-500/40 bg-indigo-500/5'
              }`}
            >
              <Link
                to={n.link || '/dashboard'}
                onClick={() => !n.read && markNotificationRead(n.id)}
                className="flex items-start gap-3.5 min-w-0 flex-1"
              >
                {iconFor(n.type)}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-white text-sm">{n.title}</p>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                      {n.category || 'Alert'}
                    </span>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-indigo-400" />}
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{n.message}</p>
                </div>
              </Link>

              <div className="flex items-center gap-1 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-400 hover:bg-indigo-500/15"
                  >
                    Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await dismissNotification(n.id)
                    toast.success('Notification deleted.')
                  }}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15"
                  title="Delete notification"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
