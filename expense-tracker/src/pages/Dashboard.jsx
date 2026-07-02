import React from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Wallet, CreditCard, TrendingUp } from 'lucide-react';
import StatCard from '../components/StatCard';
import TransactionsTable from '../components/TransactionsTable';
import BudgetProgress from '../components/BudgetProgress';

const Dashboard = () => {
  // Mock data - replace with real data from context
  const stats = [
    { title: 'Total Balance', value: '$24,562.00', icon: Wallet, trend: 12.5, color: 'blue' },
    { title: 'Income', value: '$8,240.00', icon: DollarSign, trend: 5.2, color: 'green' },
    { title: 'Expenses', value: '$3,450.00', icon: CreditCard, trend: -2.4, color: 'red' },
    { title: 'Savings', value: '$4,790.00', icon: TrendingUp, trend: 8.1, color: 'purple' },
  ];

  const recentTransactions = [
    { id: 1, title: 'Apple Store', description: 'iPhone 15 Pro', amount: 999.00, type: 'expense', category: 'Gadgets', date: '2024-03-15' },
    { id: 2, title: 'Freelance Work', description: 'Website Design', amount: 2500.00, type: 'income', category: 'Freelance', date: '2024-03-14' },
    { id: 3, title: 'Netflix', description: 'Monthly Subscription', amount: 15.99, type: 'expense', category: 'Entertainment', date: '2024-03-13' },
    { id: 4, title: 'Grocery Store', description: 'Weekly Groceries', amount: 120.50, type: 'expense', category: 'Food', date: '2024-03-12' },
  ];

  const budgets = [
    { category: 'Entertainment', spent: 450, limit: 1000, color: 'purple' },
    { category: 'Food & Dining', spent: 850, limit: 1200, color: 'orange' },
    { category: 'Shopping', spent: 1200, limit: 2000, color: 'blue' },
    { category: 'Transportation', spent: 300, limit: 500, color: 'green' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Welcome back, here's your financial overview.</p>
        </div>
        <button className="glass-button px-6 py-2.5 rounded-xl font-medium">
          + Add Transaction
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} delay={index * 0.1} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Transactions Section */}
        <div className="lg:col-span-2">
          <TransactionsTable transactions={recentTransactions} />
        </div>

        {/* Right Sidebar */}
        <div className="space-y-8">
          {/* Budget Progress */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-panel p-6 rounded-2xl"
          >
            <h2 className="text-xl font-bold text-white mb-6">Monthly Budgets</h2>
            <div className="space-y-6">
              {budgets.map((budget, index) => (
                <BudgetProgress key={index} {...budget} />
              ))}
            </div>
          </motion.div>

          {/* Quick Transfer or other widgets could go here */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-6 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 border-none"
          >
            <h3 className="text-lg font-bold text-white mb-2">Pro Plan</h3>
            <p className="text-indigo-100 text-sm mb-4">Unlock advanced analytics and unlimited budgets.</p>
            <button className="w-full bg-white text-indigo-600 py-2 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors">
              Upgrade Now
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
