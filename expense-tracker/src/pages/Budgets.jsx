import React from 'react';
import BudgetProgress from '../components/BudgetProgress';

const Budgets = () => {
  // Mock data
  const budgets = [
    { category: 'Entertainment', spent: 450, limit: 1000, color: 'purple' },
    { category: 'Food & Dining', spent: 850, limit: 1200, color: 'orange' },
    { category: 'Shopping', spent: 1200, limit: 2000, color: 'blue' },
    { category: 'Transportation', spent: 300, limit: 500, color: 'green' },
    { category: 'Utilities', spent: 180, limit: 300, color: 'red' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Budgets</h1>
          <p className="text-slate-400 mt-1">Set and monitor your spending limits.</p>
        </div>
        <button className="glass-button px-6 py-2.5 rounded-xl font-medium">
          + Create Budget
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {budgets.map((budget, index) => (
          <div key={index} className="glass-panel p-6 rounded-2xl">
            <BudgetProgress {...budget} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Budgets;
