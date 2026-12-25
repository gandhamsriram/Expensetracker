import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Lock,
  Menu,
  PieChart,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';

const features = [
  {
    icon: Wallet,
    title: 'Smart Expense Tracking',
    accent: 'from-indigo-500/20 to-blue-500/20 text-indigo-300 border-indigo-400/20',
    badge: 'Daily Tracking',
    points: [
      'Easily record and manage daily expenses.',
      'Organize transactions by categories.',
      'Track income and spending.',
    ],
  },
  {
    icon: PieChart,
    title: 'Intelligent Budget Planning',
    accent: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-400/20',
    badge: 'Smart Limits',
    points: [
      'Set monthly spending limits.',
      'Monitor budget usage.',
      'Manage savings goals.',
    ],
  },
  {
    icon: BarChart3,
    title: 'Financial Analytics',
    accent: 'from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-400/20',
    badge: 'Visual Insights',
    points: [
      'Visualize spending patterns.',
      'Understand monthly expenses.',
      'View income and expense trends.',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Secure Financial Management',
    accent: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-400/20',
    badge: 'Protected Data',
    points: [
      'Secure authentication.',
      'Individual user accounts.',
      'Keep financial information protected.',
    ],
  },
];

const steps = [
  {
    number: '01',
    icon: UserPlus,
    title: 'Create Your Account',
    description: 'Register and access your personal finance dashboard.',
  },
  {
    number: '02',
    icon: CreditCard,
    title: 'Track Your Transactions',
    description: 'Record your income and expenses.',
  },
  {
    number: '03',
    icon: BarChart3,
    title: 'Analyze Your Finances',
    description: 'Understand spending patterns and manage your budget.',
  },
];

const monthlyBars = [
  { month: 'Jul', income: 62, expense: 38 },
  { month: 'Aug', income: 70, expense: 45 },
  { month: 'Sep', income: 66, expense: 40 },
  { month: 'Oct', income: 82, expense: 48 },
  { month: 'Nov', income: 76, expense: 42 },
  { month: 'Dec', income: 92, expense: 50 },
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-950 text-slate-100 relative overflow-x-clip">
      {/* Subtle Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-[32rem] h-[32rem] bg-indigo-600/15 rounded-full blur-3xl animate-pulse-slow" />
        <div
          className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] bg-purple-600/15 rounded-full blur-3xl animate-pulse-slow"
          style={{ animationDelay: '2s' }}
        />
        <div
          className="absolute bottom-0 left-1/3 w-[30rem] h-[30rem] bg-sky-500/10 rounded-full blur-3xl"
        />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
              <Wallet className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <span className="block text-lg font-bold tracking-tight text-white">
                Expense Tracker
              </span>
              <span className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Personal Finance Suite
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#top" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 hover:border-white/25"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-purple-500 active:scale-95"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-200 hover:bg-white/10"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-slate-950/95 px-4 py-4 backdrop-blur-xl">
            <div className="flex flex-col gap-3">
              <a
                href="#top"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white"
              >
                Home
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white"
              >
                How It Works
              </a>
              <div className="mt-2 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300 mb-6">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Personal Finance Platform
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]">
                Master Your{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                  Finances
                </span>
                , One Step at a Time.
              </h1>

              <p className="mt-6 text-lg text-slate-300/90 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Take control of your money with smarter expense tracking, intelligent budgeting, and insightful financial analytics.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  to="/signup"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-purple-500 active:scale-95 group"
                >
                  Get Started
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur transition hover:bg-white/10 hover:border-white/25 active:scale-95"
                >
                  Sign In
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 text-sm text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Income &amp; Expense Tracking
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Monthly Budget Limits
                </span>
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-4 w-4 text-indigo-400" />
                  Private User Accounts
                </span>
              </div>
            </motion.div>

            {/* Hero Visual: Finance Dashboard Mockup */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="lg:col-span-6"
            >
              <div className="relative mx-auto max-w-xl">
                {/* Glow behind mockup */}
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-indigo-500/20 via-purple-500/20 to-emerald-500/10 blur-2xl" />

                <div className="relative rounded-3xl border border-white/15 bg-slate-900/85 p-5 sm:p-6 shadow-2xl backdrop-blur-xl">
                  {/* Mockup Header */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                      <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                      <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] font-medium text-slate-300">
                      Financial Overview
                    </span>
                  </div>

                  {/* Balance + Metrics */}
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-3 rounded-2xl border border-indigo-400/20 bg-gradient-to-r from-indigo-600/20 via-purple-600/15 to-slate-900 p-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-slate-300">Net Monthly Balance</p>
                        <p className="mt-1 text-2xl sm:text-3xl font-bold text-white tracking-tight">
                          ₹48,250
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1 text-xs font-semibold text-emerald-300">
                        <TrendingUp className="h-3.5 w-3.5" />
                        +12.4%
                      </span>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Income</span>
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                      </div>
                      <p className="mt-1.5 text-lg font-bold text-white">₹85,000</p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Expenses</span>
                        <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
                      </div>
                      <p className="mt-1.5 text-lg font-bold text-white">₹36,750</p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Savings</span>
                        <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                      </div>
                      <p className="mt-1.5 text-lg font-bold text-emerald-300">56.8%</p>
                    </div>
                  </div>

                  {/* Monthly Spending Chart */}
                  <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-sm font-semibold text-white">Income vs Expenses</p>
                        <p className="text-[11px] text-slate-400">Last 6 months overview</p>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-indigo-400" />
                          Income
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-purple-400" />
                          Expenses
                        </span>
                      </div>
                    </div>

                    <div className="flex items-end justify-between gap-2 sm:gap-4 h-36 px-1">
                      {monthlyBars.map((bar) => (
                        <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                          <div className="w-full flex items-end justify-center gap-1 h-28">
                            <div
                              className="w-2.5 sm:w-3 rounded-t-md bg-gradient-to-t from-indigo-600 to-indigo-400"
                              style={{ height: `${bar.income}%` }}
                            />
                            <div
                              className="w-2.5 sm:w-3 rounded-t-md bg-gradient-to-t from-purple-600 to-pink-400"
                              style={{ height: `${bar.expense}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-medium text-slate-400">{bar.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Budget Progress & Savings Goal */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-medium text-slate-200">Monthly Budget</span>
                        <span className="text-indigo-300 font-semibold">68% used</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-indigo-500 to-purple-500" />
                      </div>
                      <p className="mt-2 text-[11px] text-slate-400">₹36,750 of ₹54,000 limit</p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-medium text-slate-200">Savings Goal</span>
                        <span className="text-emerald-300 font-semibold">82% reached</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                      </div>
                      <p className="mt-2 text-[11px] text-slate-400">On track for target</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="border-t border-white/10 bg-slate-900/40 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Features
              </span>
              <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Everything You Need to Manage Your Money
              </h2>
              <p className="mt-4 text-base text-slate-400">
                Powerful yet simple tools designed to give you clarity over every transaction, budget, and financial goal.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: index * 0.08 }}
                    className="group rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-slate-800/80"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl border bg-gradient-to-br ${feature.accent}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[10px] font-medium text-slate-300">
                        {feature.badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-4 group-hover:text-indigo-200 transition-colors">
                      {feature.title}
                    </h3>

                    <ul className="space-y-2.5">
                      {feature.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm text-slate-400 leading-snug">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-400 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="border-t border-white/10 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center rounded-full border border-purple-400/20 bg-purple-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-purple-300">
                How It Works
              </span>
              <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Get Started in Three Simple Steps
              </h2>
              <p className="mt-4 text-base text-slate-400">
                Start organizing your personal finances in just a couple of minutes.
              </p>
            </div>

            <div className="relative mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
              {/* Connecting line on desktop */}
              <div
                className="hidden md:block absolute top-14 left-[18%] right-[18%] h-px bg-gradient-to-r from-indigo-500/40 via-purple-500/50 to-emerald-500/40"
                aria-hidden="true"
              />

              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: index * 0.1 }}
                    className="relative rounded-2xl border border-white/10 bg-slate-900/70 p-8 text-center backdrop-blur transition hover:border-white/20"
                  >
                    <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-400/30 bg-slate-950 shadow-lg shadow-indigo-500/15">
                      <Icon className="h-7 w-7 text-indigo-400" />
                      <span className="absolute -top-2.5 -right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-xs font-bold text-white shadow">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white">
                      {step.number} – {step.title}
                    </h3>
                    <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Call To Action Section */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
          <div className="mx-auto max-w-5xl rounded-3xl border border-indigo-400/20 bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-slate-900 p-8 sm:p-12 lg:p-14 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Start Managing Your Money Smarter.
              </h2>
              <p className="mt-4 mx-auto max-w-2xl text-base sm:text-lg text-slate-300">
                Everything you need to understand your spending and build better financial habits in one place.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/signup"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-indigo-500/30 transition hover:from-indigo-500 hover:to-purple-500 active:scale-95 group"
                >
                  Get Started
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-8 py-4 text-base font-semibold text-white transition hover:bg-white/10"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-slate-950/90">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-sm">
              <Link to="/" className="inline-flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/25">
                  <Wallet className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold text-white">Expense Tracker</span>
              </Link>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                A modern personal finance platform to track income, control expenses, plan monthly budgets, and visualize your financial growth.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-300">
              <a href="#top" className="hover:text-white transition-colors">
                Home
              </a>
              <a href="#features" className="hover:text-white transition-colors">
                Features
              </a>
              <Link to="/login" className="hover:text-white transition-colors">
                Login
              </Link>
              <Link to="/signup" className="hover:text-white transition-colors">
                Signup
              </Link>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Expense Tracker. All rights reserved.</p>
            <p>Built with React, Tailwind CSS, and JSON-Server.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
