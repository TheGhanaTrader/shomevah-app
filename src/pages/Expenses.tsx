import { useMemo, useState } from 'react';
import { Plus, Receipt, TrendingDown, Trash2 } from 'lucide-react';
import { useExpenses } from '../lib/hooks';
import { formatCurrencyPrecise, formatDateTime, isThisMonth } from '../lib/utils';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import { supabase } from '../lib/supabase';

const CATEGORIES = ['Advertising', 'Delivery', 'Rent', 'Utilities', 'Supplies', 'Salaries', 'Other'];

export function Expenses() {
  const { expenses, loading, refresh } = useExpenses();
  const { toast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState(0);
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const monthTotal = expenses.filter((e) => isThisMonth(e.created_at)).reduce((sum, e) => sum + e.amount, 0);
    const byCategory = CATEGORIES.map((cat) => {
      const catExpenses = expenses.filter((e) => e.category === cat);
      return {
        category: cat,
        total: catExpenses.reduce((sum, e) => sum + e.amount, 0),
        count: catExpenses.length,
      };
    }).filter((c) => c.count > 0);
    return { total, monthTotal, byCategory };
  }, [expenses]);

  const handleAdd = async () => {
    if (amount <= 0) {
      toast('Amount must be greater than 0', 'error');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('expenses').insert({
      category,
      description: description.trim() || null,
      amount,
    });
    setSaving(false);
    if (error) {
      toast('Failed to add expense', 'error');
      return;
    }
    toast('Expense added', 'success');
    setDescription('');
    setAmount(0);
    setCategory(CATEGORIES[0]);
    setAddOpen(false);
    refresh();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('expenses').delete().eq('id', id);
    if (error) {
      toast('Failed to delete expense', 'error');
      return;
    }
    toast('Expense deleted', 'success');
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Expenses</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Track business expenses
          </p>
        </div>
        <button onClick={() => setAddOpen(true)} className="btn-gold flex items-center gap-2">
          <Plus size={18} /> Add Expense
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
              <TrendingDown size={20} className="text-red-500" />
            </div>
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
              Total Expenses
            </p>
          </div>
          <p className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
            {formatCurrencyPrecise(stats.total)}
          </p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gold-50 dark:bg-gold-500/10 flex items-center justify-center">
              <Receipt size={20} className="text-gold-400" />
            </div>
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
              This Month
            </p>
          </div>
          <p className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
            {formatCurrencyPrecise(stats.monthTotal)}
          </p>
        </div>
      </div>

      {/* Category breakdown */}
      {stats.byCategory.length > 0 && (
        <div className="glass-card p-5">
          <h2 className="font-display text-sm font-bold text-neutral-900 dark:text-white mb-4">
            By Category
          </h2>
          <div className="space-y-3">
            {stats.byCategory.map((c) => {
              const pct = stats.total > 0 ? (c.total / stats.total) * 100 : 0;
              return (
                <div key={c.category}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-600 dark:text-neutral-400">{c.category}</span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      {formatCurrencyPrecise(c.total)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-300 to-gold-500 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Expense List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-800/50 animate-pulse" />
          ))}
        </div>
      ) : expenses.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Receipt size={40} className="mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
          <p className="text-neutral-500 dark:text-neutral-400">No expenses recorded yet.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs uppercase text-neutral-400 tracking-wide">
                  <th className="text-left font-medium px-5 py-3">Category</th>
                  <th className="text-left font-medium px-5 py-3">Description</th>
                  <th className="text-right font-medium px-5 py-3">Amount</th>
                  <th className="text-right font-medium px-5 py-3">Date</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((e) => (
                  <tr
                    key={e.id}
                    className="border-b border-neutral-100 dark:border-neutral-800/50 last:border-0 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <span className="stat-badge bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                        {e.category}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-neutral-600 dark:text-neutral-400">
                      {e.description || '—'}
                    </td>
                    <td className="px-5 py-3 text-right text-sm font-semibold text-red-500">
                      -{formatCurrencyPrecise(e.amount)}
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-neutral-400">
                      {formatDateTime(e.created_at)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => handleDelete(e.id)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Expense">
        <div className="space-y-4">
          <div>
            <label className="label-text">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Description (optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
              placeholder="e.g. Facebook ads campaign"
            />
          </div>
          <div>
            <label className="label-text">Amount</label>
            <input
              type="number"
              step="0.01"
              min={0}
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              className="input-field"
              placeholder="0.00"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setAddOpen(false)} className="btn-ghost flex-1">
              Cancel
            </button>
            <button onClick={handleAdd} disabled={saving || amount <= 0} className="btn-gold flex-1">
              {saving ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
