import { useMemo, useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, DollarSign, Wallet, ShoppingCart } from 'lucide-react';
import { useSales, useExpenses } from '../lib/hooks';
import { formatCurrency, formatCurrencyPrecise, isToday, isThisWeek, isThisMonth, isThisYear } from '../lib/utils';

type Period = 'daily' | 'weekly' | 'monthly' | 'yearly';

const PERIODS: { id: Period; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

export function Reports() {
  const { sales } = useSales();
  const { expenses } = useExpenses();
  const [period, setPeriod] = useState<Period>('monthly');

  const report = useMemo(() => {
    const filterFn =
      period === 'daily'
        ? isToday
        : period === 'weekly'
          ? isThisWeek
          : period === 'monthly'
            ? isThisMonth
            : isThisYear;

    const periodSales = sales.filter((s) => filterFn(s.created_at));
    const periodExpenses = expenses.filter((e) => filterFn(e.created_at));

    const revenue = periodSales.reduce((sum, s) => sum + s.total_price, 0);
    const grossProfit = periodSales.reduce((sum, s) => sum + s.profit, 0);
    const expenseTotal = periodExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = grossProfit - expenseTotal;
    const orderCount = periodSales.length;
    const avgOrderValue = orderCount > 0 ? revenue / orderCount : 0;

    // Sales by type
    const byType = (['Online', 'Store', 'Referral'] as const).map((type) => {
      const typeSales = periodSales.filter((s) => s.sales_type === type);
      return {
        type,
        revenue: typeSales.reduce((sum, s) => sum + s.total_price, 0),
        count: typeSales.length,
      };
    });

    return {
      revenue,
      grossProfit,
      expenseTotal,
      netProfit,
      orderCount,
      avgOrderValue,
      byType,
    };
  }, [sales, expenses, period]);

  const maxTypeRevenue = Math.max(...report.byType.map((t) => t.revenue), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Reports</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Financial performance overview
        </p>
      </div>

      {/* Period Selector */}
      <div className="flex gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              period === p.id
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ReportCard
          label="Revenue"
          value={formatCurrency(report.revenue)}
          icon={DollarSign}
          accent="gold"
        />
        <ReportCard
          label="Gross Profit"
          value={formatCurrency(report.grossProfit)}
          icon={TrendingUp}
          accent="green"
        />
        <ReportCard
          label="Expenses"
          value={formatCurrency(report.expenseTotal)}
          icon={TrendingDown}
          accent="red"
        />
        <ReportCard
          label="Net Profit"
          value={formatCurrency(report.netProfit)}
          icon={Wallet}
          accent={report.netProfit >= 0 ? 'green' : 'red'}
        />
      </div>

      {/* Detail Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Overview */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 size={18} className="text-gold-400" />
            <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
              {PERIODS.find((p) => p.id === period)?.label} Overview
            </h2>
          </div>
          <div className="space-y-4">
            <ReportRow label="Total Orders" value={String(report.orderCount)} />
            <ReportRow label="Avg. Order Value" value={formatCurrencyPrecise(report.avgOrderValue)} />
            <ReportRow label="Revenue" value={formatCurrencyPrecise(report.revenue)} />
            <ReportRow label="Gross Profit" value={formatCurrencyPrecise(report.grossProfit)} accent="green" />
            <ReportRow label="Expenses" value={formatCurrencyPrecise(report.expenseTotal)} accent="red" />
            <div className="h-px bg-neutral-200 dark:bg-neutral-800" />
            <ReportRow
              label="Net Profit"
              value={formatCurrencyPrecise(report.netProfit)}
              accent={report.netProfit >= 0 ? 'green' : 'red'}
              bold
            />
          </div>
        </div>

        {/* Sales by Type */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <ShoppingCart size={18} className="text-gold-400" />
            <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
              Revenue by Sales Type
            </h2>
          </div>
          <div className="space-y-5">
            {report.byType.map((t) => (
              <div key={t.type}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">{t.type}</span>
                  <span className="text-neutral-500 dark:text-neutral-400">
                    {formatCurrencyPrecise(t.revenue)} · {t.count} orders
                  </span>
                </div>
                <div className="h-3 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      t.type === 'Online'
                        ? 'bg-gradient-to-r from-blue-400 to-blue-500'
                        : t.type === 'Store'
                          ? 'bg-gradient-to-r from-green-400 to-green-500'
                          : 'bg-gradient-to-r from-gold-300 to-gold-500'
                    }`}
                    style={{ width: `${(t.revenue / maxTypeRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Profit Breakdown */}
      <div className="glass-card p-6">
        <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white mb-5">
          Profit Breakdown
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-green-50 dark:bg-green-500/10">
            <p className="text-xs text-green-600 dark:text-green-400 mb-1">Revenue</p>
            <p className="font-display text-xl font-bold text-neutral-900 dark:text-white">
              {formatCurrencyPrecise(report.revenue)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/10">
            <p className="text-xs text-red-500 mb-1">Costs + Expenses</p>
            <p className="font-display text-xl font-bold text-neutral-900 dark:text-white">
              {formatCurrencyPrecise(report.revenue - report.grossProfit + report.expenseTotal)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-gold-50 dark:bg-gold-500/10">
            <p className="text-xs text-gold-500 dark:text-gold-400 mb-1">Net Profit</p>
            <p className="font-display text-xl font-bold text-gold-500 dark:text-gold-400">
              {formatCurrencyPrecise(report.netProfit)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  icon: typeof DollarSign;
  accent: 'gold' | 'green' | 'red' | 'blue';
}) {
  const accentMap = {
    gold: 'text-gold-400 bg-gold-50 dark:bg-gold-500/10',
    green: 'text-green-500 bg-green-50 dark:bg-green-500/10',
    red: 'text-red-500 bg-red-50 dark:bg-red-500/10',
    blue: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10',
  };
  return (
    <div className="glass-card glass-card-hover p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${accentMap[accent]}`}>
        <Icon size={20} />
      </div>
      <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
        {label}
      </p>
      <p className="font-display text-2xl font-bold text-neutral-900 dark:text-white mt-1">
        {value}
      </p>
    </div>
  );
}

function ReportRow({
  label,
  value,
  accent,
  bold,
}: {
  label: string;
  value: string;
  accent?: 'green' | 'red';
  bold?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className={`text-sm ${bold ? 'font-bold text-neutral-900 dark:text-white' : 'text-neutral-500 dark:text-neutral-400'}`}>
        {label}
      </span>
      <span
        className={`text-sm font-semibold ${
          accent === 'green'
            ? 'text-green-600 dark:text-green-400'
            : accent === 'red'
              ? 'text-red-500'
              : bold
                ? 'text-neutral-900 dark:text-white'
                : 'text-neutral-700 dark:text-neutral-300'
        }`}
      >
        {value}
      </span>
    </div>
  );
}
