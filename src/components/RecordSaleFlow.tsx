import { useState } from 'react';
import { Modal } from './Modal';
import { RecordSaleModal } from './RecordSaleModal';
import type { Product, Customer } from '../lib/supabase';

type RecordSaleFlowProps = {
  open: boolean;
  onClose: () => void;
  products: Product[];
  customers: Customer[];
  onRecorded: () => void;
};

export function RecordSaleFlow({ open, onClose, products, customers, onRecorded }: RecordSaleFlowProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? products.filter((p) => {
        const q = search.toLowerCase();
        return (
          p.car_brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          p.part_type.toLowerCase().includes(q)
        );
      })
    : products;

  if (selectedProduct) {
    return (
      <RecordSaleModal
        open={open}
        onClose={() => {
          setSelectedProduct(null);
          onClose();
        }}
        product={selectedProduct}
        customers={customers}
        onRecorded={onRecorded}
      />
    );
  }

  return (
    <Modal open={open} onClose={onClose} title="Record a Sale" subtitle="Select a product to sell" maxWidth="max-w-xl">
      <div className="space-y-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="input-field"
          autoFocus
        />
        <div className="max-h-[400px] overflow-y-auto space-y-2">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-neutral-400 py-8">No products found.</p>
          ) : (
            filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedProduct(p)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors text-left border border-neutral-100 dark:border-neutral-800"
              >
                <img src={p.image_url} alt={p.model} className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {p.car_brand} {p.model}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {p.year} · {p.part_type} · Stock: {p.stock}
                  </p>
                </div>
                <span className="text-sm font-bold text-gold-500 dark:text-gold-400">
                  ${p.selling_price.toFixed(0)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}
