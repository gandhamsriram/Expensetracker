import React from 'react';
import TransactionsTable from '../components/TransactionsTable';

const Transactions = () => {
  // Mock data
  const transactions = [
    { id: 1, title: 'Apple Store', description: 'iPhone 15 Pro', amount: 999.00, type: 'expense', category: 'Gadgets', date: '2024-03-15' },
    { id: 2, title: 'Freelance Work', description: 'Website Design', amount: 2500.00, type: 'income', category: 'Freelance', date: '2024-03-14' },
    { id: 3, title: 'Netflix', description: 'Monthly Subscription', amount: 15.99, type: 'expense', category: 'Entertainment', date: '2024-03-13' },
    { id: 4, title: 'Grocery Store', description: 'Weekly Groceries', amount: 120.50, type: 'expense', category: 'Food', date: '2024-03-12' },
    { id: 5, title: 'Uber', description: 'Ride to Airport', amount: 45.00, type: 'expense', category: 'Transportation', date: '2024-03-11' },
    { id: 6, title: 'Spotify', description: 'Music Subscription', amount: 9.99, type: 'expense', category: 'Entertainment', date: '2024-03-10' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Transactions</h1>
          <p className="text-slate-400 mt-1">Manage and track all your financial transactions.</p>
        </div>
        <button className="glass-button px-6 py-2.5 rounded-xl font-medium">
          + Add Transaction
        </button>
      </div>

      <TransactionsTable transactions={transactions} />
    </div>
  );
};

export default Transactions;
