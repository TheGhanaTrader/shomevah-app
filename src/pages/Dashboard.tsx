import { useMemo, useState } from 'react';
import { Search, TrendingUp, DollarSign, ShoppingBag, Wallet, ArrowUpRight, Sparkles, X } from 'lucide-react';
import { useProducts, useSales, useExpenses, useCustomers } from '../lib/hooks';
import { formatCurrency, formatCurrencyPrecise, isToday, isThisWeek, isThisMonth } from '../lib/utils';
import type { Product } from '../lib/supabase';
import { RecordSaleModal } from '../components/RecordSaleModal';

type DashboardProps = {
  onNavigate: (page: 'products' | 'sales' | 'customers' | 'invoices' | 'expenses' | 'reports') => void;
  onProductClick?: (product: Product) => void;
};

export function Dashboard({ onNavigate }: DashboardProps) {
  const { products, loading: productsLoading } = useProducts();
  const { sales, loading: salesLoading } = useSales();
  const { expenses } = useExpenses();
  const { customers } = useCustomers();
  const [search, setSearch] = useState('');
  const [saleProduct, setSaleProduct] = useState<Product | null>(null);

  const stats = useMemo(() => {
    const todaySales = sales.filter((s) => isToday(s.created_at));
    const weekSales = sales.filter((s) => isThisWeek(s.created_at));
    const monthSales = sales.filter((s) => isThisMonth(s.created_at));
    const monthExpenses = expenses.filter((e) => isThisMonth(e.created_at));

    const todayRevenue = todaySales.reduce((sum, s) => sum + s.total_price, 0);
    const weekRevenue = weekSales.reduce((sum, s) => sum + s.total_price, 0);
    const monthRevenue = monthSales.reduce((sum, s) => sum + s.total_price, 0);
    const monthProfit = monthSales.reduce((sum, s) => sum + s.profit, 0);
    const monthExpenseTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = monthProfit - monthExpenseTotal;

    return {
      todayRevenue,
      weekRevenue,
      monthRevenue,
      netProfit,
      todayCount: todaySales.length,
      weekCount: weekSales.length,
      monthCount: monthSales.length,
    };
  }, [sales, expenses]);

  const topProducts = useMemo(() => {
    const productMap = new Map<string, { product: Product; totalSold: number; revenue: number }>();
    for (const sale of sales) {
      if (!sale.product_id) continue;
      const product = products.find((p) => p.id === sale.product_id);
      if (!product) continue;
      const existing = productMap.get(sale.product_id);
      if (existing) {
        existing.totalSold += sale.quantity;
        existing.revenue += sale.total_price;
      } else {
        productMap.set(sale.product_id, {
          product,
          totalSold: sale.quantity,
          revenue: sale.total_price,
        });
      }
    }
    return Array.from(productMap.values())
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 5);
  }, [sales, products]);

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return products
      .filter(
        (p) =>
          p.car_brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          p.part_type.toLowerCase().includes(q) ||
          String(p.year).includes(q),
      )
      .slice(0, 6);
  }, [search, products]);

  const loading = productsLoading || salesLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Welcome back. Here's what's happening at Shomevah Auto Deals.
        </p>
      </div>

      {/* Smart Search */}
      <div className="relative">
        <div className="relative">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products — try 'Toyota Corolla', 'Headlight', 'Honda Civic'..."
            className="w-full pl-12 pr-12 py-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-gold-400/40 focus:border-gold-400 shadow-soft transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Search Suggestions */}
        {search && searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 glass-card shadow-soft-lg overflow-hidden z-20 animate-slide-up">
            {searchResults.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  onNavigate('products');
                  setSearch('');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors text-left border-b border-neutral-100 dark:border-neutral-800 last:border-0"
              >
                <img src={p.image_url} alt={p.model} className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {p.car_brand} {p.model}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {p.year} · {p.part_type}
                  </p>
                </div>
                <span className="text-sm font-bold text-gold-500 dark:text-gold-400">
                  {formatCurrencyPrecise(p.selling_price)}
                </span>
              </button>
            ))}
          </div>
        )}
        {search && searchResults.length === 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 glass-card shadow-soft-lg p-4 z-20 animate-slide-up">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center">
              No products found for "{search}"
            </p>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Today Sales"
          value={formatCurrency(stats.todayRevenue)}
          sub={`${stats.todayCount} orders`}
          icon={DollarSign}
          accent="gold"
        />
        <StatCard
          label="Weekly Sales"
          value={formatCurrency(stats.weekRevenue)}
          sub={`${stats.weekCount} orders`}
          icon={TrendingUp}
          accent="blue"
        />
        <StatCard
          label="Monthly Sales"
          value={formatCurrency(stats.monthRevenue)}
          sub={`${stats.monthCount} orders`}
          icon={ShoppingBag}
          accent="green"
        />
        <StatCard
          label="Profit (Month)"
          value={formatCurrency(stats.netProfit)}
          sub="Revenue - Expenses"
          icon={Wallet}
          accent={stats.netProfit >= 0 ? 'green' : 'red'}
        />
      </div>

      {/* Top 5 Products */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-gold-400" />
            <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
              Top 5 Most Sold Products
            </h2>
          </div>
          <button
            onClick={() => onNavigate('products')}
            className="text-sm font-medium text-gold-500 dark:text-gold-400 hover:underline flex items-center gap-1"
          >
            View All <ArrowUpRight size={14} />
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-neutral-100 dark:bg-neutral-800/50 animate-pulse" />
            ))}
          </div>
        ) : topProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-neutral-400 dark:text-neutral-500 text-sm">
              No sales yet. Record your first sale to see top products here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {topProducts.map((item, index) => (
              <div
                key={item.product.id}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors group cursor-pointer"
                onClick={() => setSaleProduct(item.product)}
              >
                <div className="w-7 text-center">
                  <span
                    className={`font-display font-bold text-lg ${
                      index === 0
                        ? 'text-gold-400'
                        : index === 1
                          ? 'text-neutral-400 dark:text-neutral-500'
                          : index === 2
                            ? 'text-amber-600 dark:text-amber-700'
                            : 'text-neutral-300 dark:text-neutral-600'
                    }`}
                  >
                    {index + 1}
                  </span>
                </div>
                <img
                  src={item.product.image_url}
                  alt={item.product.model}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-neutral-900 dark:text-white">
                    {item.product.car_brand} {item.product.model}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {item.product.year} · {item.product.part_type} · {item.totalSold} sold
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-neutral-900 dark:text-white">
                    {formatCurrencyPrecise(item.product.selling_price)}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {formatCurrency(item.revenue)} revenue
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickAction label="Add Product" onClick={() => onNavigate('products')} />
        <QuickAction label="Record Sale" onClick={() => onNavigate('sales')} />
        <QuickAction label="Add Expense" onClick={() => onNavigate('expenses')} />
        <QuickAction label="View Reports" onClick={() => onNavigate('reports')} />
      </div>

      <RecordSaleModal
        open={!!saleProduct}
        onClose={() => setSaleProduct(null)}
        product={saleProduct}
        customers={customers}
        onRecorded={() => {}}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  icon: typeof DollarSign;
  accent: 'gold' | 'blue' | 'green' | 'red';
}) {
  const accentMap = {
    gold: 'text-gold-400 bg-gold-50 dark:bg-gold-500/10',
    blue: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10',
    green: 'text-green-500 bg-green-50 dark:bg-green-500/10',
    red: 'text-red-500 bg-red-50 dark:bg-red-500/10',
  };
  return (
    <div className="glass-card glass-card-hover p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accentMap[accent]}`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
        {label}
      </p>
      <p className="font-display text-2xl font-bold text-neutral-900 dark:text-white mt-1">
        {value}
      </p>
      <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">{sub}</p>
    </div>
  );
}

function QuickAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="glass-card glass-card-hover p-4 flex items-center justify-center text-sm font-medium text-neutral-700 dark:text-neutral-300"
    >
      {label}
    </button>
  );
}
