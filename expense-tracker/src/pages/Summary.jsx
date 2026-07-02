import React from 'react';
import { Wallet, ArrowRightLeft, TrendingUp, PieChart } from 'lucide-react';
import StatCard from '../components/StatCard';
import { motion } from 'framer-motion';

const Summary = () => {
  // Mock data
  const stats = [
    { title: 'Net Balance', value: '$12,450.00', icon: Wallet, trend: 12.5, color: 'blue' },
    { title: 'Total Transactions', value: '1,234', icon: ArrowRightLeft, trend: 5.2, color: 'green' },
    { title: 'Avg. Monthly Expense', value: '$2,450.00', icon: TrendingUp, trend: -2.4, color: 'red' },
    { title: 'Active Categories', value: '8', icon: PieChart, trend: 0, color: 'purple' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Summary & Insights</h1>
          <p className="text-slate-400 mt-1">Understand patterns, savings, and focus areas.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} delay={index * 0.1} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Savings Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel p-6 rounded-2xl"
        >
          <h3 className="text-xl font-bold text-white mb-2">Savings Trend</h3>
          <p className="text-slate-400 text-sm mb-6">Compare your monthly income versus expenses.</p>

          <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl bg-white/5">
            <p className="text-slate-500">Chart Placeholder</p>
          </div>
        </motion.div>

        {/* Top Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-panel p-6 rounded-2xl"
        >
          <h3 className="text-xl font-bold text-white mb-2">Top Spending Categories</h3>
          <p className="text-slate-400 text-sm mb-6">Identify where you spend the most.</p>

          <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl bg-white/5">
            <p className="text-slate-500">Chart Placeholder</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Summary;
