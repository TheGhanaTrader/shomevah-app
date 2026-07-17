import { useMemo, useState } from 'react';
import { ShoppingCart, Plus, Filter } from 'lucide-react';
import { useSales, useProducts, useCustomers } from '../lib/hooks';
import { formatCurrencyPrecise, formatDateTime, isToday, isThisWeek, isThisMonth } from '../lib/utils';
import { RecordSaleFlow } from '../components/RecordSaleFlow';

const SALES_TYPES = ['All', 'Online', 'Store', 'Referral'] as const;

export function Sales() {
  const { sales, loading } = useSales();
  const { products } = useProducts();
  const { customers, refresh: refreshCustomers } = useCustomers();
  const [recordOpen, setRecordOpen] = useState(false);
  const [filter, setFilter] = useState<(typeof SALES_TYPES)[number]>('All');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  const filtered = useMemo(() => {
    let result = sales;
    if (filter !== 'All') {
      result = result.filter((s) => s.sales_type === filter);
    }
    if (periodFilter === 'today') result = result.filter((s) => isToday(s.created_at));
    else if (periodFilter === 'week') result = result.filter((s) => isThisWeek(s.created_at));
    else if (periodFilter === 'month') result = result.filter((s) => isThisMonth(s.created_at));
    return result;
  }, [sales, filter, periodFilter]);

  const totals = useMemo(() => {
    const revenue = filtered.reduce((sum, s) => sum + s.total_price, 0);
    const profit = filtered.reduce((sum, s) => sum + s.profit, 0);
    return { revenue, profit, count: filtered.length };
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Sales</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            {totals.count} sales · {formatCurrencyPrecise(totals.revenue)} revenue ·{' '}
            {formatCurrencyPrecise(totals.profit)} profit
          </p>
        </div>
        <button onClick={() => setRecordOpen(true)} className="btn-gold flex items-center gap-2">
          <Plus size={18} /> Record Sale
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-sm text-neutral-400">
          <Filter size={16} />
        </div>
        {SALES_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === t
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            {t}
          </button>
        ))}
        <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-700 mx-1" />
        {(['all', 'today', 'week', 'month'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriodFilter(p)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
              periodFilter === p
                ? 'bg-gold-400 text-neutral-900'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            {p === 'all' ? 'All Time' : p}
          </button>
        ))}
      </div>

      {/* Sales list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-neutral-100 dark:bg-neutral-800/50 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <ShoppingCart size={40} className="mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
          <p className="text-neutral-500 dark:text-neutral-400">No sales recorded yet.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs uppercase text-neutral-400 tracking-wide">
                  <th className="text-left font-medium px-5 py-3">Product</th>
                  <th className="text-left font-medium px-5 py-3">Customer</th>
                  <th className="text-center font-medium px-5 py-3">Qty</th>
                  <th className="text-center font-medium px-5 py-3">Type</th>
                  <th className="text-right font-medium px-5 py-3">Total</th>
                  <th className="text-right font-medium px-5 py-3">Profit</th>
                  <th className="text-right font-medium px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sale) => (
                  <tr
                    key={sale.id}
                    className="border-b border-neutral-100 dark:border-neutral-800/50 last:border-0 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={sale.products?.image_url || ''}
                          alt=""
                          className="w-9 h-9 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                            {sale.products
                              ? `${sale.products.car_brand} ${sale.products.model}`
                              : 'Unknown'}
                          </p>
                          <p className="text-xs text-neutral-400">
                            {sale.products?.part_type || ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-sm text-neutral-700 dark:text-neutral-300">
                        {sale.customer_name}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-center text-sm text-neutral-600 dark:text-neutral-400">
                      {sale.quantity}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span
                        className={`stat-badge ${
                          sale.sales_type === 'Online'
                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                            : sale.sales_type === 'Store'
                              ? 'bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400'
                              : 'bg-gold-50 text-gold-600 dark:bg-gold-500/10 dark:text-gold-400'
                        }`}
                      >
                        {sale.sales_type}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-sm font-semibold text-neutral-900 dark:text-white">
                      {formatCurrencyPrecise(sale.total_price)}
                    </td>
                    <td className="px-5 py-3 text-right text-sm font-semibold text-green-600 dark:text-green-400">
                      {formatCurrencyPrecise(sale.profit)}
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-neutral-400">
                      {formatDateTime(sale.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <RecordSaleFlow
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        products={products}
        customers={customers}
        onRecorded={() => {
          refreshCustomers();
        }}
      />
    </div>
  );
}
