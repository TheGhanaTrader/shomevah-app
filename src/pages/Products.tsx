products.tsx

import { useMemo, useState } from 'react';
import { Plus, Search, Package, TrendingUp, TrendingDown } from 'lucide-react';
import { useProducts, useCustomers } from '../lib/hooks';
import { formatCurrencyPrecise } from '../lib/utils';
import type { Product } from '../lib/supabase';
import { Modal } from '../components/Modal';
import { RecordSaleModal } from '../components/RecordSaleModal';
import { useToast } from '../components/Toast';
import { supabase } from '../lib/supabase';

const PART_TYPES = ['Headlight', 'Taillight', 'Fog light', 'Bumper'] as const;
const CAR_BRANDS = ['Toyota', 'Honda', 'Nissan', 'Mazda', 'Mercedes', 'BMW', 'Audi', 'Ford', 'Hyundai', 'Kia'];

const SAMPLE_IMAGES: Record<string, string> = {
  Headlight: 'https://images.pexels.com/photos/14099281/pexels-photo-14099281.jpeg?auto=compress&cs=tinysrgb&w=400',
  Taillight: 'https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg?auto=compress&cs=tinysrgb&w=400',
  'Fog light': 'https://images.pexels.com/photos/169390/pexels-photo-169390.jpeg?auto=compress&cs=tinysrgb&w=400',
  Bumper: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=400',
};

export function Products() {
  const { products, loading, refresh } = useProducts();
  const { customers, refresh: refreshCustomers } = useCustomers();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [selected, setSelected] = useState<Product | null>(null);
  const [saleProduct, setSaleProduct] = useState<Product | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    let result = products;
    if (filterType !== 'all') {
      result = result.filter((p) => p.part_type === filterType);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.car_brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          String(p.year).includes(q),
      );
    }
    return result;
  }, [products, search, filterType]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
            Products
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            {products.length} products in inventory
          </p>
        </div>
        <button onClick={() => setAddOpen(true)} className="btn-gold flex items-center gap-2">
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              filterType === 'all'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            All
          </button>
          {PART_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                filterType === t
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-neutral-100 dark:bg-neutral-800/50 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Package size={40} className="mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
          <p className="text-neutral-500 dark:text-neutral-400">
            {search || filterType !== 'all'
              ? 'No products match your filters.'
              : 'No products yet. Add your first product to get started.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <button
              key={product.id}
              onClick={() => setSelected(product)}
              className="glass-card glass-card-hover overflow-hidden text-left group"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                <img
                  src={product.image_url}
                  alt={`${product.car_brand} ${product.model}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 stat-badge bg-white/90 dark:bg-neutral-900/90 text-neutral-700 dark:text-neutral-300 backdrop-blur-sm">
                  {product.part_type}
                </span>
                {product.stock <= 5 && (
                  <span className="absolute top-3 right-3 stat-badge bg-red-500/90 text-white">
                    Low: {product.stock}
                  </span>
                )}
              </div>
              <div className="p-4">
                <p className="font-semibold text-sm text-neutral-900 dark:text-white">
                  {product.car_brand} {product.model}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  {product.year} · Stock: {product.stock}
                </p>
                <div className="flex items-end justify-between mt-3">
                  <div>
                    <p className="text-xs text-neutral-400">Selling</p>
                    <p className="font-bold text-gold-500 dark:text-gold-400">
                      {formatCurrencyPrecise(product.selling_price)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-neutral-400">Warehouse</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-300">
                      {formatCurrencyPrecise(product.warehouse_price)}
                    </p>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-white">
                  {selected.car_brand} {selected.model}
                </h2>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                  {selected.year} · {selected.part_type}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-neutral-400 hover:text-neutral-600 text-sm"
              >
                Close
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden mb-5 aspect-[16/10] bg-neutral-100 dark:bg-neutral-800">
              <img src={selected.image_url} alt={selected.model} className="w-full h-full object-cover" />
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <DetailField label="Brand" value={selected.car_brand} />
              <DetailField label="Model" value={selected.model} />
              <DetailField label="Year" value={String(selected.year)} />
              <DetailField label="Part Type" value={selected.part_type} />
              <DetailField label="Stock" value={String(selected.stock)} />
              <DetailField
                label="Margin"
                value={formatCurrencyPrecise(selected.selling_price - selected.warehouse_price)}
                accent="green"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50">
                <p className="text-xs text-neutral-400 mb-1">Warehouse Price</p>
                <p className="font-display text-xl font-bold text-neutral-700 dark:text-neutral-200">
                  {formatCurrencyPrecise(selected.warehouse_price)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-gold-50 dark:bg-gold-500/10">
                <p className="text-xs text-gold-500 dark:text-gold-400 mb-1">Selling Price</p>
                <p className="font-display text-xl font-bold text-gold-500 dark:text-gold-400">
                  {formatCurrencyPrecise(selected.selling_price)}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setSelected(null)} className="btn-ghost flex-1">
                Close
              </button>
              <button
                onClick={() => {
                  setSaleProduct(selected);
                  setSelected(null);
                }}
                className="btn-gold flex-1"
              >
                Record Sale
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Product Modal */}
      <AddProductModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdded={() => {
          refresh();
          toast('Product added successfully', 'success');
        }}
      />

      {/* Record Sale Modal */}
      <RecordSaleModal
        open={!!saleProduct}
        onClose={() => setSaleProduct(null)}
        product={saleProduct}
        customers={customers}
        onRecorded={() => {
          refresh();
          refreshCustomers();
        }}
      />
    </div>
  );
}

function DetailField({ label, value, accent }: { label: string; value: string; accent?: 'green' }) {
  return (
    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50">
      <p className="text-xs text-neutral-400 mb-0.5">{label}</p>
      <p
        className={`text-sm font-semibold ${
          accent === 'green'
            ? 'text-green-600 dark:text-green-400'
            : 'text-neutral-900 dark:text-white'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function AddProductModal({
  open,
  onClose,
  onAdded,
}: {
  open: boolean;
  onClose: () => void;
  onAdded: () => void;
}) {
  const [brand, setBrand] = useState(CAR_BRANDS[0]);
  const [model, setModel] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [partType, setPartType] = useState<typeof PART_TYPES[number]>('Headlight');
  const [imageUrl, setImageUrl] = useState('');
  const [warehousePrice, setWarehousePrice] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [stock, setStock] = useState(1);
  const [saving, setSaving] = useState(false);
  const [side, setSide] = useState('left');
  const [brandSearch, setBrandSearch] = useState('');
  const [showBrandDropdown, setShowBrandDropdown] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const reset = () => {
    setBrand(CAR_BRANDS[0]);
    setModel('');
    setYear(new Date().getFullYear());
    setPartType('Headlight');
    setImageUrl('');
    setWarehousePrice(0);
    setSellingPrice(0);
    setStock(1);
  };

  const handleSubmit = async () => {
    if (!model.trim()) return;
    setSaving(true);
    const finalImage = imageUrl.trim() || SAMPLE_IMAGES[partType];
    const { error } = await supabase.from('products').insert({
      car_brand: brand,
      model: model.trim(),
      year,
      part_type: partType,
      image_url: finalImage,
      warehouse_price: warehousePrice,
      selling_price: sellingPrice,
      stock_quantity: stock,
      side: side,
    });
    setSaving(false);
    if (error) return;
    reset();
    onAdded();
    onClose();
  };

  const margin = sellingPrice - warehousePrice;

  return (
    <Modal open={open} onClose={onClose} title="Add Product" subtitle="Add a new auto part to inventory">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text">Car Brand</label>
            <div className="relative">
  <label className="label-text">Car Brand</label>

  <input
    type="text"
    value={brandSearch || brand}
    onChange={(e) => {
      setBrandSearch(e.target.value);
      setShowBrandDropdown(true);
    }}
    onFocus={() => setShowBrandDropdown(true)}
    className="input-field"
    placeholder="Search brand..."
  />

  {showBrandDropdown && (
    <div className="absolute z-10 w-full bg-white dark:bg-neutral-900 border rounded-xl mt-1 max-h-40 overflow-y-auto shadow-lg">
      {CAR_BRANDS
        .filter((b) =>
          b.toLowerCase().includes((brandSearch || "").toLowerCase())
        )
        .map((b) => (
          <div
            key={b}
            onClick={() => {
              setBrand(b);
              setBrandSearch(b);
              setShowBrandDropdown(false);
            }}
            className="p-2 cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            {b}
          </div>
        ))}
    </div>
  )}
</div>
          </div>
          <div>
            <label className="label-text">Model</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="input-field"
              placeholder="e.g. Corolla"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text">Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value) || new Date().getFullYear())}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Part Type</label>
            <select
              value={partType}
              onChange={(e) => setPartType(e.target.value as typeof PART_TYPES[number])}
              className="input-field"
            >
              {PART_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label-text">Image URL (optional — defaults to part type image)</label>
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="input-field"
            placeholder="https://..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text">Warehouse Price</label>
            <input
              type="number"
              step="0.01"
              value={warehousePrice}
              onChange={(e) => setWarehousePrice(parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Selling Price</label>
            <input
              type="number"
              step="0.01"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Stock Quantity</label>
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(parseInt(e.target.value) || 0)}
            className="input-field"
          />
        </div>

        {margin !== 0 && (
          <div className="flex items-center gap-2 text-sm">
            {margin > 0 ? (
              <TrendingUp size={16} className="text-green-500" />
            ) : (
              <TrendingDown size={16} className="text-red-500" />
            )}
            <span className="text-neutral-500 dark:text-neutral-400">Profit margin per unit:</span>
            <span className={`font-bold ${margin > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
              {formatCurrencyPrecise(margin)}
            </span>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving || !model.trim()} className="btn-gold flex-1">
            {saving ? 'Adding...' : 'Add Product'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
