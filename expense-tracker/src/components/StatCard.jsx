import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

const colorMap = {
  blue: 'from-blue-500 to-indigo-600 shadow-blue-500/20',
  green: 'from-emerald-500 to-teal-600 shadow-emerald-500/20',
  red: 'from-rose-500 to-pink-600 shadow-rose-500/20',
  purple: 'from-violet-500 to-purple-600 shadow-violet-500/20',
  amber: 'from-amber-500 to-orange-600 shadow-amber-500/20',
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'blue',
  delay = 0,
}) {
  const hasTrend = typeof trend === 'number' && !Number.isNaN(trend)
  const isPositive = trend >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      className="glass-card p-6 rounded-2xl relative overflow-hidden group border border-white/10"
    >
      <div className="absolute -top-2 -right-2 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none">
        {Icon && <Icon className="w-24 h-24" />}
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-xl bg-gradient-to-br shadow-lg ${colorMap[color] || colorMap.blue}`}>
            {Icon && <Icon className="w-5 h-5 text-white" />}
          </div>
          {hasTrend && (
            <div
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                isPositive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>

        <h3 className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{title}</h3>
        <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>
    </motion.div>
  )
}
