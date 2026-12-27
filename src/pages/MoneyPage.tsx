import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { format, getDaysInMonth } from 'date-fns';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CalendarCheck2,
  Coins,
  Leaf,
  Pencil,
  PiggyBank,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  useBloomStore,
  type InvestmentHolding,
  type MoneyCategory,
  type MoneyEntryType,
} from '@/store/useBloomStore';
import { cn } from '@/lib/utils';
import { pageTransitionVariants, SPRING_GENTLE, SPRING_TACTILE } from '@/lib/motion';
import { OrganicCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NumberTicker } from '@/components/ui/NumberTicker';
import { ProgressRing } from '@/components/ui/ProgressRing';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { EmptySanctuary, Input, PebbleBadge } from '@/components/ui/Inputs';

const CATEGORY_LABELS: Record<MoneyCategory, { label: string; color: string }> = {
  essentials: { label: 'Home & Essentials', color: '#4B803C' },
  groceries: { label: 'Nourishment & Market', color: '#78A862' },
  joy: { label: 'Joy & Dining', color: '#DF6A62' },
  wellness: { label: 'Health & Wellness', color: '#3D896D' },
  craft: { label: 'Craft & Books', color: '#C28A34' },
  salary: { label: 'Primary Income', color: '#4B803C' },
  freelance: { label: 'Creative / Side Income', color: '#689F52' },
  portfolio: { label: 'Savings & Investments', color: '#904E32' },
};

const TYPE_BADGES: Record<
  MoneyEntryType,
  { label: string; tone: 'sage' | 'peach' | 'amber' | 'sky'; sign: string }
> = {
  income: { label: 'Income', tone: 'sage', sign: '+' },
  savings: { label: 'Savings', tone: 'sky', sign: '+' },
  investment: { label: 'Investment', tone: 'amber', sign: '+' },
  expense: { label: 'Expense', tone: 'peach', sign: '-' },
};

export const MoneyPage: React.FC = () => {
  const monthlyIncome = useBloomStore((s) => s.monthlyIncome);
  const monthlySavingsGoal = useBloomStore((s) => s.monthlySavingsGoal);
  const weeklySavingsGoal = useBloomStore((s) => s.weeklySavingsGoal);
  const noSpendTarget = useBloomStore((s) => s.noSpendTarget);
  const noSpendDays = useBloomStore((s) => s.noSpendDays);
  const investments = useBloomStore((s) => s.investments);
  const transactions = useBloomStore((s) => s.moneyTransactions);

  const updateMoneyTargets = useBloomStore((s) => s.updateMoneyTargets);
  const toggleNoSpendDay = useBloomStore((s) => s.toggleNoSpendDay);
  const addMoneyTransaction = useBloomStore((s) => s.addMoneyTransaction);
  const deleteMoneyTransaction = useBloomStore((s) => s.deleteMoneyTransaction);
  const addInvestment = useBloomStore((s) => s.addInvestment);
  const topUpInvestment = useBloomStore((s) => s.topUpInvestment);
  const deleteInvestment = useBloomStore((s) => s.deleteInvestment);

  // Target editor modal state
  const [targetsModalOpen, setTargetsModalOpen] = React.useState(false);
  const [editIncome, setEditIncome] = React.useState(monthlyIncome);
  const [editMonthlySaveGoal, setEditMonthlySaveGoal] = React.useState(monthlySavingsGoal);
  const [editWeeklySaveGoal, setEditWeeklySaveGoal] = React.useState(weeklySavingsGoal);
  const [editNoSpendTarget, setEditNoSpendTarget] = React.useState(noSpendTarget);

  // Add Investment modal state
  const [invModalOpen, setInvModalOpen] = React.useState(false);
  const [invName, setInvName] = React.useState('');
  const [invClass, setInvClass] =
    React.useState<InvestmentHolding['assetClass']>('ETF / Index');
  const [invBalance, setInvBalance] = React.useState(25000);
  const [invMonthly, setInvMonthly] = React.useState(5000);
  const [invReturn, setInvReturn] = React.useState(11.5);

  // Transaction composer & filter state
  const [txFilter, setTxFilter] = React.useState<'all' | MoneyEntryType>('all');
  const [txTitle, setTxTitle] = React.useState('');
  const [txAmount, setTxAmount] = React.useState('');
  const [txType, setTxType] = React.useState<MoneyEntryType>('expense');
  const [txCategory, setTxCategory] = React.useState<MoneyCategory>('groceries');

  const now = new Date();
  const daysInMonth = getDaysInMonth(now);
  const todayDayNum = now.getDate();
  const currentWeekIdx = Math.min(4, Math.max(1, Math.ceil(todayDayNum / 7))) as 1 | 2 | 3 | 4;

  // Derived Analytics
  const totalExpenses = React.useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0),
    [transactions]
  );

  const explicitSavings = React.useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'savings')
        .reduce((acc, t) => acc + t.amount, 0),
    [transactions]
  );

  const explicitInvestedThisMonth = React.useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'investment')
        .reduce((acc, t) => acc + t.amount, 0),
    [transactions]
  );

  // Monthly savings includes explicit savings deposits (or net unspent buffer if higher)
  const monthlySavedAmount = explicitSavings;
  const monthlySavingsPct =
    monthlySavingsGoal > 0
      ? Math.min(100, Math.round((monthlySavedAmount / monthlySavingsGoal) * 100))
      : 0;
  const savingsRateOfIncome =
    monthlyIncome > 0
      ? Math.round(((monthlySavedAmount + explicitInvestedThisMonth) / monthlyIncome) * 100)
      : 0;

  // Current week savings
  const thisWeekSaved = React.useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'savings' && t.weekIndex === currentWeekIdx)
        .reduce((acc, t) => acc + t.amount, 0),
    [transactions, currentWeekIdx]
  );
  const weeklySavingsPct =
    weeklySavingsGoal > 0
      ? Math.min(100, Math.round((thisWeekSaved / weeklySavingsGoal) * 100))
      : 0;

  // Total investment portfolio metrics
  const totalPortfolioValue = React.useMemo(
    () => investments.reduce((acc, inv) => acc + inv.balance, 0),
    [investments]
  );
  const totalMonthlyInvestPlan = React.useMemo(
    () => investments.reduce((acc, inv) => acc + inv.monthlyContribution, 0),
    [investments]
  );
  const weightedReturn = React.useMemo(() => {
    if (totalPortfolioValue <= 0) return 0;
    const weighted = investments.reduce(
      (acc, inv) => acc + inv.balance * inv.returnPercent,
      0
    );
    return Number((weighted / totalPortfolioValue).toFixed(1));
  }, [investments, totalPortfolioValue]);

  // 4-Week Cashflow Chart Data
  const weeklyComparisonData = React.useMemo(() => {
    return ([1, 2, 3, 4] as const).map((wk) => {
      const wkTxs = transactions.filter((t) => t.weekIndex === wk);
      const saved = wkTxs
        .filter((t) => t.type === 'savings')
        .reduce((s, t) => s + t.amount, 0);
      const invested = wkTxs
        .filter((t) => t.type === 'investment')
        .reduce((s, t) => s + t.amount, 0);
      const spent = wkTxs
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0);
      return {
        week: `Week ${wk}`,
        Saved: saved,
        Invested: invested,
        Spent: spent,
      };
    });
  }, [transactions]);

  // Category Allocation Donut Data
  const allocationDonutData = React.useMemo(() => {
    const map = new Map<string, { name: string; value: number; color: string }>();
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const meta = CATEGORY_LABELS[t.category];
        const curr = map.get(meta.label) ?? {
          name: meta.label,
          value: 0,
          color: meta.color,
        };
        curr.value += t.amount;
        map.set(meta.label, curr);
      });

    if (monthlySavedAmount > 0) {
      map.set('Cash Savings', {
        name: 'Cash Savings',
        value: monthlySavedAmount,
        color: '#3D896D',
      });
    }
    if (explicitInvestedThisMonth > 0) {
      map.set('Invested Wealth', {
        name: 'Invested Wealth',
        value: explicitInvestedThisMonth,
        color: '#904E32',
      });
    }
    return Array.from(map.values());
  }, [transactions, monthlySavedAmount, explicitInvestedThisMonth]);

  const filteredTransactions = React.useMemo(() => {
    if (txFilter === 'all') return transactions;
    return transactions.filter((t) => t.type === txFilter);
  }, [transactions, txFilter]);

  const handleOpenTargetsModal = () => {
    setEditIncome(monthlyIncome);
    setEditMonthlySaveGoal(monthlySavingsGoal);
    setEditWeeklySaveGoal(weeklySavingsGoal);
    setEditNoSpendTarget(noSpendTarget);
    setTargetsModalOpen(true);
  };

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    updateMoneyTargets({
      monthlyIncome: Math.max(0, Number(editIncome) || 0),
      monthlySavingsGoal: Math.max(1, Number(editMonthlySaveGoal) || 100),
      weeklySavingsGoal: Math.max(1, Number(editWeeklySaveGoal) || 50),
      noSpendTarget: Math.max(1, Math.min(31, Number(editNoSpendTarget) || 12)),
    });
    setTargetsModalOpen(false);
  };

  const handleAddTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(txAmount);
    if (!txTitle.trim() || !numericAmount || numericAmount <= 0) return;

    addMoneyTransaction({
      title: txTitle.trim(),
      amount: numericAmount,
      type: txType,
      category:
        txType === 'savings' || txType === 'investment'
          ? 'portfolio'
          : txType === 'income'
          ? 'freelance'
          : txCategory,
      dateLabel: format(now, 'MMM d'),
      weekIndex: currentWeekIdx,
    });
    setTxTitle('');
    setTxAmount('');
  };

  const handleCreateInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim()) return;
    addInvestment({
      name: invName.trim(),
      assetClass: invClass,
      balance: Math.max(0, Number(invBalance) || 0),
      monthlyContribution: Math.max(0, Number(invMonthly) || 0),
      returnPercent: Number(invReturn) || 0,
    });
    setInvName('');
    setInvModalOpen(false);
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-6"
    >
      {/* Sanctuary Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sage-600">
            <Wallet className="h-3.5 w-3.5" />
            <span>Mindful Money & Wealth Grove</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900">
            Calm Abundance, Savings & Investments
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Track monthly income, weekly & monthly savings, No-Spend days, and long-term wealth without stress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="soft" size="sm" onClick={handleOpenTargetsModal}>
            <Pencil className="h-3.5 w-3.5 text-sage-600" /> Edit Income & Goals
          </Button>
          <Button size="sm" onClick={() => setInvModalOpen(true)}>
            <Plus className="h-4 w-4" /> Add Investment
          </Button>
        </div>
      </div>

      {/* TOP 4 METRIC PILLARS: Monthly Income · Monthly Savings · Weekly Savings · Investments */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* 1. Monthly Income & Cashflow */}
        <OrganicCard className="flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-ink-500">
              Monthly Income
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-100 text-sage-600">
              <Coins className="h-4 w-4" />
            </span>
          </div>

          <div>
            <div className="font-serif text-3xl font-semibold text-ink-900">
              <NumberTicker value={monthlyIncome} prefix="₹" className="font-serif" />
            </div>
            <p className="mt-1 text-xs text-ink-500">
              Spent this month:{' '}
              <span className="font-mono font-medium text-ink-800">
                ₹{totalExpenses.toLocaleString('en-IN')}
              </span>
            </p>
          </div>

          <div className="rounded-organic-sm bg-sage-50/80 border border-sage-200/70 px-3 py-2 flex items-center justify-between text-xs">
            <span className="text-ink-700">Wealth & Savings Rate</span>
            <span className="font-mono font-semibold text-sage-700 dark:text-sage-600">
              {savingsRateOfIncome}%
            </span>
          </div>
        </OrganicCard>

        {/* 2. Monthly Savings Tracker */}
        <OrganicCard className="flex items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <span className="text-xs font-mono uppercase tracking-wider text-ink-500">
              Monthly Savings
            </span>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-ink-900">
              <NumberTicker value={monthlySavedAmount} prefix="₹" className="font-serif" />
            </div>
            <p className="text-xs text-ink-500">
              Goal: ₹{monthlySavingsGoal.toLocaleString('en-IN')}/mo
            </p>
            <button
              type="button"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                addMoneyTransaction(
                  {
                    title: 'Quick Mindful Savings Boost',
                    amount: 1000,
                    type: 'savings',
                    category: 'portfolio',
                    dateLabel: format(now, 'MMM d'),
                    weekIndex: currentWeekIdx,
                  },
                  { x: r.left + r.width / 2, y: r.top }
                );
              }}
              className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-medium text-sage-700 hover:bg-sage-200 cursor-pointer bloom-focus"
            >
              <PiggyBank className="h-3 w-3" /> +₹1,000 Save
            </button>
          </div>

          <ProgressRing
            value={monthlySavingsPct}
            size={96}
            strokeWidth={9}
            tone="sage"
            ariaLabel="Monthly savings goal progress"
          >
            <span className="font-mono text-sm font-semibold text-ink-900">
              {monthlySavingsPct}%
            </span>
          </ProgressRing>
        </OrganicCard>

        {/* 3. Weekly Savings Tracker */}
        <OrganicCard className="flex items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <span className="text-xs font-mono uppercase tracking-wider text-ink-500">
              Week {currentWeekIdx} Savings
            </span>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-ink-900">
              <NumberTicker value={thisWeekSaved} prefix="₹" className="font-serif" />
            </div>
            <p className="text-xs text-ink-500">
              Goal: ₹{weeklySavingsGoal.toLocaleString('en-IN')}/wk
            </p>
            <PebbleBadge tone={thisWeekSaved >= weeklySavingsGoal ? 'sage' : 'amber'}>
              {thisWeekSaved >= weeklySavingsGoal ? 'Weekly target met!' : 'Steady pace'}
            </PebbleBadge>
          </div>

          <ProgressRing
            value={weeklySavingsPct}
            size={96}
            strokeWidth={9}
            tone="sky"
            ariaLabel="Weekly savings goal progress"
          >
            <span className="font-mono text-sm font-semibold text-ink-900">
              {weeklySavingsPct}%
            </span>
          </ProgressRing>
        </OrganicCard>

        {/* 4. Total Investments & Portfolio Value */}
        <OrganicCard className="flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-ink-500">
              Investments Grove
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-500">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>

          <div>
            <div className="font-serif text-3xl font-semibold text-ink-900">
              <NumberTicker value={totalPortfolioValue} prefix="₹" className="font-serif" />
            </div>
            <p className="mt-1 text-xs text-ink-500">
              Auto-planting{' '}
              <span className="font-mono font-medium text-ink-800">
                +₹{totalMonthlyInvestPlan.toLocaleString('en-IN')}/mo
              </span>
            </p>
          </div>

          <div className="rounded-organic-sm bg-amber-50/85 border border-amber-400/35 px-3 py-2 flex items-center justify-between text-xs">
            <span className="text-ink-700">Avg Annual Yield</span>
            <span className="font-mono font-semibold text-amber-500">+{weightedReturn}%</span>
          </div>
        </OrganicCard>
      </div>

      {/* NO-SPEND DAYS 30/31-CIRCLE TRACKER + WEEKLY ANALYTICS CHART */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Interactive No-Spend Days Monthly Tracker */}
        <OrganicCard className="lg:col-span-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-sage-600">
                <CalendarCheck2 className="h-3.5 w-3.5" />
                <span>{format(now, 'MMMM')} Challenge</span>
              </div>
              <h2 className="mt-0.5 font-serif text-xl font-medium text-ink-900">
                No-Spend Days Tracker
              </h2>
              <p className="text-xs text-ink-500">
                Tap every day you spent ₹0 on non-essential impulses
              </p>
            </div>

            <PebbleBadge tone="sage">
              <Leaf className="h-3 w-3" /> {noSpendDays.length}/{noSpendTarget} Days
            </PebbleBadge>
          </div>

          {/* 30 or 31 Clickable No-Spend Circles */}
          <div
            role="group"
            aria-label="No-Spend Days monthly circles"
            className="grid grid-cols-7 gap-2 pt-1"
          >
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
              const isNoSpend = noSpendDays.includes(dayNum);
              const isToday = dayNum === todayDayNum;
              return (
                <motion.button
                  key={dayNum}
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.88 }}
                  transition={SPRING_TACTILE}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    toggleNoSpendDay(dayNum, { x: r.left + r.width / 2, y: r.top });
                  }}
                  aria-pressed={isNoSpend}
                  title={`Day ${dayNum}${isNoSpend ? ' · No-Spend Day!' : ''}`}
                  className={cn(
                    'flex h-9 w-full items-center justify-center rounded-full border font-mono text-xs font-medium transition-colors cursor-pointer bloom-focus',
                    isNoSpend
                      ? 'border-sage-600 bg-sage-500 text-white shadow-bloom-xs'
                      : 'border-border-subtle bg-canvas-subtle/60 text-ink-600 hover:border-sage-400 hover:bg-sage-50',
                    isToday && !isNoSpend && 'ring-2 ring-peach-400 text-peach-600 font-semibold',
                    isToday && isNoSpend && 'ring-2 ring-peach-400 ring-offset-2 ring-offset-canvas-card'
                  )}
                >
                  {dayNum}
                </motion.button>
              );
            })}
          </div>

          <div className="rounded-organic-md bg-sage-50/75 border border-sage-200/70 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-ink-700">
              <ShieldCheck className="h-4 w-4 text-sage-600 shrink-0" />
              <span>
                Est. impulse cushion protected:{' '}
                <strong className="font-mono text-ink-900">
                  ~₹{(noSpendDays.length * 650).toLocaleString('en-IN')}
                </strong>
              </span>
            </div>
            <span className="font-mono text-[11px] text-sage-600">
              {Math.round((noSpendDays.length / daysInMonth) * 100)}% of month
            </span>
          </div>
        </OrganicCard>

        {/* Weekly & Monthly Analytics Charts (4-Week Rhythm + Allocation Donut) */}
        <OrganicCard className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink-900">
                Weekly & Monthly Flow Analysis
              </h2>
              <p className="text-xs text-ink-500">
                Compare savings, investments, and spending across Weeks 1–4
              </p>
            </div>
            <PebbleBadge tone="amber">
              <Sparkles className="h-3 w-3" /> Live Cashflow
            </PebbleBadge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* 4-Week Grouped Bar Chart */}
            <div className="md:col-span-7 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyComparisonData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border-subtle) / 0.7)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="week"
                    tick={{ fontSize: 11, fill: 'hsl(var(--ink-500))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: 'hsl(var(--ink-400))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`}
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid hsl(var(--border-subtle))',
                      backgroundColor: 'hsl(var(--bg-card))',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Saved" fill="#3D896D" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="Invested" fill="#904E32" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="Spent" fill="#DF6A62" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Monthly Outflow & Wealth Allocation Donut */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationDonutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {allocationDonutData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`}
                      contentStyle={{
                        borderRadius: '14px',
                        border: '1px solid hsl(var(--border-subtle))',
                        backgroundColor: 'hsl(var(--bg-card))',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-ink-600">
                {allocationDonutData.slice(0, 4).map((d) => (
                  <span key={d.name} className="inline-flex items-center gap-1">
                    <span
                      style={{ backgroundColor: d.color }}
                      className="h-2 w-2 rounded-full"
                    />
                    {d.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </OrganicCard>
      </div>

      {/* INVESTMENTS GROVE PORTFOLIO + MINDFUL CASHFLOW LEDGER */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Investments Portfolio Cards */}
        <OrganicCard className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink-900">
                Investments & Long-Term Seeds
              </h2>
              <p className="text-xs text-ink-500">
                Quietly compounding holdings across index funds, reserves & retirement
              </p>
            </div>
            <Button variant="soft" size="sm" onClick={() => setInvModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Holding
            </Button>
          </div>

          <div className="space-y-3">
            {investments.map((inv) => {
              const sharePct = Math.round(
                (inv.balance / Math.max(1, totalPortfolioValue)) * 100
              );
              return (
                <div
                  key={inv.id}
                  className="group rounded-organic-md border border-border-subtle bg-canvas-subtle/45 p-3.5 transition-all hover:border-sage-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink-900">{inv.name}</h3>
                        <PebbleBadge tone="neutral" className="px-2 py-0.5 text-[10px]">
                          {inv.assetClass}
                        </PebbleBadge>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-500">
                        +₹{inv.monthlyContribution.toLocaleString('en-IN')}/mo SIP ·{' '}
                        <span className="text-sage-600 font-medium">
                          +{inv.returnPercent}% return
                        </span>{' '}
                        · {sharePct}% of grove
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-serif text-lg font-semibold text-ink-900">
                        ₹{inv.balance.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-canvas-card">
                      <motion.div
                        className="h-full rounded-full bg-sage-500"
                        animate={{ width: `${sharePct}%` }}
                        transition={SPRING_GENTLE}
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          const r = e.currentTarget.getBoundingClientRect();
                          topUpInvestment(inv.id, 1000, {
                            x: r.left + r.width / 2,
                            y: r.top,
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-canvas-card border border-border-subtle px-2.5 py-0.5 font-mono text-[11px] font-medium text-sage-700 hover:border-sage-400 hover:bg-sage-50 cursor-pointer bloom-focus"
                      >
                        <ArrowUpRight className="h-3 w-3" /> +₹1,000
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteInvestment(inv.id)}
                        aria-label={`Remove ${inv.name}`}
                        className="rounded-full p-1 text-ink-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-peach-50 hover:text-peach-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </OrganicCard>

        {/* Mindful Cashflow & Savings Log */}
        <OrganicCard className="lg:col-span-6 space-y-4">
          <div>
            <h2 className="font-serif text-xl font-medium text-ink-900">
              Track Income, Savings & Spending
            </h2>
            <p className="text-xs text-ink-500">
              Log any movement—analytics and rings update immediately
            </p>
          </div>

          {/* Quick Add Entry Form */}
          <form
            onSubmit={handleAddTxSubmit}
            className="rounded-organic-md border border-border-subtle bg-canvas-subtle/45 p-3 space-y-2.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <Input
                required
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                placeholder="Description (e.g. Weekly groceries, Bonus, ETF)"
                aria-label="Transaction description"
                className="sm:col-span-6 h-9 text-xs bg-canvas-card"
              />
              <Input
                required
                type="number"
                min={1}
                step="any"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder="₹ Amount"
                aria-label="Amount in Rupees"
                className="sm:col-span-3 h-9 text-xs font-mono bg-canvas-card"
              />
              <select
                value={txType}
                onChange={(e) => setTxType(e.target.value as MoneyEntryType)}
                aria-label="Transaction type"
                className="sm:col-span-3 h-9 rounded-organic-sm border border-border-subtle bg-canvas-card px-2 text-xs font-medium text-ink-800"
              >
                <option value="expense">Expense</option>
                <option value="savings">Savings</option>
                <option value="investment">Investment</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-2">
              {txType === 'expense' ? (
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value as MoneyCategory)}
                  aria-label="Expense category"
                  className="h-8 rounded-organic-sm border border-border-subtle bg-canvas-card px-2.5 text-xs text-ink-700"
                >
                  <option value="essentials">Home & Essentials</option>
                  <option value="groceries">Nourishment & Groceries</option>
                  <option value="wellness">Health & Wellness</option>
                  <option value="craft">Craft & Books</option>
                  <option value="joy">Joy & Dining</option>
                </select>
              ) : (
                <span className="text-[11px] text-sage-600 font-medium">
                  Logs into Week {currentWeekIdx} abundance analytics
                </span>
              )}

              <Button type="submit" size="sm" className="h-8 text-xs">
                <Plus className="h-3.5 w-3.5" /> Log Entry
              </Button>
            </div>
          </form>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(['all', 'savings', 'investment', 'income', 'expense'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTxFilter(tab)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer bloom-focus',
                  txFilter === tab
                    ? 'bg-ink-900 text-canvas-card'
                    : 'bg-canvas-subtle text-ink-500 hover:text-ink-900'
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Entries List */}
          <div className="max-h-[310px] space-y-2 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((tx) => {
                  const meta = TYPE_BADGES[tx.type];
                  return (
                    <motion.div
                      key={tx.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="group flex items-center justify-between gap-3 rounded-organic-sm border border-border-subtle bg-canvas-card px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink-900">
                          {tx.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-400">
                          <PebbleBadge tone={meta.tone} className="px-2 py-0 text-[10px]">
                            {meta.label}
                          </PebbleBadge>
                          <span>
                            {tx.dateLabel} · W{tx.weekIndex}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={cn(
                            'font-mono text-xs font-semibold',
                            tx.type === 'expense' ? 'text-ink-800' : 'text-sage-600'
                          )}
                        >
                          {meta.sign}₹{tx.amount.toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteMoneyTransaction(tx.id)}
                          aria-label={`Delete ${tx.title}`}
                          className="rounded-full p-1 text-ink-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-peach-50 hover:text-peach-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <EmptySanctuary
                  title="No entries in this view"
                  description="Log an income, savings deposit, investment, or expense above."
                />
              )}
            </AnimatePresence>
          </div>
        </OrganicCard>
      </div>

      {/* EDIT MONTHLY INCOME & SAVINGS GOALS DIALOG */}
      <Dialog open={targetsModalOpen} onOpenChange={setTargetsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Monthly Income & Savings Targets</DialogTitle>
            <DialogDescription>
              Set calm, realistic targets that nourish both today’s joy and tomorrow’s freedom.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTargets} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="m-inc" className="block text-xs font-medium text-ink-700 mb-1">
                  Monthly Income (₹)
                </label>
                <Input
                  id="m-inc"
                  type="number"
                  min={0}
                  value={editIncome}
                  onChange={(e) => setEditIncome(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="m-save" className="block text-xs font-medium text-ink-700 mb-1">
                  Monthly Savings Goal (₹)
                </label>
                <Input
                  id="m-save"
                  type="number"
                  min={1}
                  value={editMonthlySaveGoal}
                  onChange={(e) => setEditMonthlySaveGoal(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="w-save" className="block text-xs font-medium text-ink-700 mb-1">
                  Weekly Savings Goal (₹)
                </label>
                <Input
                  id="w-save"
                  type="number"
                  min={1}
                  value={editWeeklySaveGoal}
                  onChange={(e) => setEditWeeklySaveGoal(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="ns-goal" className="block text-xs font-medium text-ink-700 mb-1">
                  Monthly No-Spend Days Goal
                </label>
                <Input
                  id="ns-goal"
                  type="number"
                  min={1}
                  max={31}
                  value={editNoSpendTarget}
                  onChange={(e) => setEditNoSpendTarget(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setTargetsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Targets</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ADD NEW INVESTMENT HOLDING DIALOG */}
      <Dialog open={invModalOpen} onOpenChange={setInvModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Plant a New Investment Holding</DialogTitle>
            <DialogDescription>
              Add an ETF, high-yield savings reserve, retirement account, or asset to your Wealth Grove.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateInvestment} className="space-y-4">
            <div>
              <label htmlFor="inv-name" className="block text-xs font-medium text-ink-700 mb-1">
                Holding Name
              </label>
              <Input
                id="inv-name"
                required
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                placeholder="e.g., Nifty 50 Index Fund, PPF, or Liquid FD"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="inv-class" className="block text-xs font-medium text-ink-700 mb-1">
                  Asset Class
                </label>
                <select
                  id="inv-class"
                  value={invClass}
                  onChange={(e) =>
                    setInvClass(e.target.value as InvestmentHolding['assetClass'])
                  }
                  className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900"
                >
                  <option value="ETF / Index">ETF / Index</option>
                  <option value="High-Yield Cash">High-Yield Cash</option>
                  <option value="Retirement">Retirement</option>
                  <option value="Stocks">Stocks</option>
                  <option value="Gold / Bonds">Gold / Bonds</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="inv-bal" className="block text-xs font-medium text-ink-700 mb-1">
                  Current Balance (₹)
                </label>
                <Input
                  id="inv-bal"
                  type="number"
                  min={0}
                  value={invBalance}
                  onChange={(e) => setInvBalance(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="inv-mo" className="block text-xs font-medium text-ink-700 mb-1">
                  Monthly SIP / Contribution (₹)
                </label>
                <Input
                  id="inv-mo"
                  type="number"
                  min={0}
                  value={invMonthly}
                  onChange={(e) => setInvMonthly(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="inv-ret" className="block text-xs font-medium text-ink-700 mb-1">
                  Expected / Avg Yield (%)
                </label>
                <Input
                  id="inv-ret"
                  type="number"
                  step="0.1"
                  value={invReturn}
                  onChange={(e) => setInvReturn(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setInvModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add to Wealth Grove</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};
