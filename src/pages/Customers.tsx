import { useMemo, useState } from 'react';
import { Plus, Users, Crown, Phone, Search } from 'lucide-react';
import { useCustomers, useSales } from '../lib/hooks';
import { formatCurrencyPrecise, formatDate } from '../lib/utils';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import { supabase } from '../lib/supabase';

export function Customers() {
  const { customers, loading, refresh } = useCustomers();
  const { sales } = useSales();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const customersWithStats = useMemo(() => {
    return customers
      .map((c) => {
        const customerSales = sales.filter((s) => s.customer_id === c.id);
        return {
          ...c,
          total_purchases: customerSales.reduce((sum, s) => sum + s.quantity, 0),
          total_spent: customerSales.reduce((sum, s) => sum + s.total_price, 0),
          order_count: customerSales.length,
        };
      })
      .sort((a, b) => b.total_spent - a.total_spent);
  }, [customers, sales]);

  const filtered = useMemo(() => {
    if (!search.trim()) return customersWithStats;
    const q = search.toLowerCase();
    return customersWithStats.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q),
    );
  }, [customersWithStats, search]);

  const topCustomers = customersWithStats.slice(0, 3);

  const handleAdd = async () => {
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('customers').insert({
      name: name.trim(),
      phone: phone.trim() || null,
    });
    setSaving(false);
    if (error) {
      toast('Failed to add customer', 'error');
      return;
    }
    toast('Customer added', 'success');
    setName('');
    setPhone('');
    setAddOpen(false);
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Customers</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            {customers.length} customers tracked
          </p>
        </div>
        <button onClick={() => setAddOpen(true)} className="btn-gold flex items-center gap-2">
          <Plus size={18} /> Add Customer
        </button>
      </div>

      {/* Top Customers */}
      {topCustomers.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Crown size={18} className="text-gold-400" />
            <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
              Top Customers
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {topCustomers.map((c, i) => (
              <div
                key={c.id}
                className={`glass-card p-5 ${
                  i === 0 ? 'border-gold-300/50 dark:border-gold-500/30' : ''
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      i === 0
                        ? 'bg-gold-400 text-neutral-900'
                        : i === 1
                          ? 'bg-neutral-300 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200'
                          : 'bg-amber-600 text-white'
                    }`}
                  >
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-neutral-900 dark:text-white truncate">
                      {c.name}
                    </p>
                    <p className="text-xs text-neutral-400">{c.order_count} orders</p>
                  </div>
                  {i === 0 && <Crown size={16} className="text-gold-400" />}
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-xs text-neutral-400">Total Spent</span>
                  <span className="font-display text-lg font-bold text-gold-500 dark:text-gold-400">
                    {formatCurrencyPrecise(c.total_spent)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers..."
          className="input-field pl-10"
        />
      </div>

      {/* Customer List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-800/50 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Users size={40} className="mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
          <p className="text-neutral-500 dark:text-neutral-400">
            {search ? 'No customers found.' : 'No customers yet. Add one to get started.'}
          </p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs uppercase text-neutral-400 tracking-wide">
                  <th className="text-left font-medium px-5 py-3">Customer</th>
                  <th className="text-left font-medium px-5 py-3">Phone</th>
                  <th className="text-center font-medium px-5 py-3">Orders</th>
                  <th className="text-center font-medium px-5 py-3">Items Bought</th>
                  <th className="text-right font-medium px-5 py-3">Total Spent</th>
                  <th className="text-right font-medium px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-neutral-100 dark:border-neutral-800/50 last:border-0 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-sm font-bold text-neutral-600 dark:text-neutral-300">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <p className="text-sm font-medium text-neutral-900 dark:text-white">{c.name}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {c.phone ? (
                        <span className="text-sm text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
                          <Phone size={14} /> {c.phone}
                        </span>
                      ) : (
                        <span className="text-sm text-neutral-300 dark:text-neutral-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-center text-sm text-neutral-600 dark:text-neutral-400">
                      {c.order_count}
                    </td>
                    <td className="px-5 py-3 text-center text-sm text-neutral-600 dark:text-neutral-400">
                      {c.total_purchases}
                    </td>
                    <td className="px-5 py-3 text-right text-sm font-semibold text-gold-500 dark:text-gold-400">
                      {formatCurrencyPrecise(c.total_spent)}
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-neutral-400">
                      {formatDate(c.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Customer">
        <div className="space-y-4">
          <div>
            <label className="label-text">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Customer name"
              autoFocus
            />
          </div>
          <div>
            <label className="label-text">Phone (optional)</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field"
              placeholder="Phone number"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setAddOpen(false)} className="btn-ghost flex-1">
              Cancel
            </button>
            <button onClick={handleAdd} disabled={saving || !name.trim()} className="btn-gold flex-1">
              {saving ? 'Adding...' : 'Add Customer'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
