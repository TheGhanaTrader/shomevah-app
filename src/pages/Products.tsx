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

// ✅ NEW: Models per brand
const CAR_MODELS: Record<string, string[]> = {
  Toyota: ['Corolla', 'Camry', 'Yaris', 'Prado', 'Hilux'],
  Honda: ['Civic', 'Accord', 'CR-V'],
  Nissan: ['Altima', 'Sentra', 'Navara'],
  Mazda: ['CX-5', 'Mazda 3'],
  Mercedes: ['C-Class', 'E-Class'],
  BMW: ['3 Series', '5 Series'],
  Audi: ['A4', 'A6'],
  Ford: ['Focus', 'Escape'],
  Hyundai: ['Elantra', 'Tucson'],
  Kia: ['Cerato', 'Sportage'],
};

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

      <AddProductModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdded={() => {
          refresh();
          toast('Product added successfully', 'success');
        }}
      />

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
  const [modelSearch, setModelSearch] = useState(''); // ✅ NEW
  const [year, setYear] = useState(new Date().getFullYear());
  const [partType, setPartType] = useState<typeof PART_TYPES[number]>('Headlight');
  const [imageUrl, setImageUrl] = useState('');
  const [warehousePrice, setWarehousePrice] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [stock, setStock] = useState(1);
  const [saving, setSaving] = useState(false);

  const modelsForBrand = CAR_MODELS[brand] || [];

  const filteredModels = modelsForBrand.filter((m) =>
    m.toLowerCase().includes(modelSearch.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!model.trim()) return;
    setSaving(true);
    const finalImage = imageUrl.trim() || SAMPLE_IMAGES[partType];

    const { error } = await supabase.from('products').insert({
      car_brand: brand,
      model,
      year,
      part_type: partType,
      image_url: finalImage,
      warehouse_price: warehousePrice,
      selling_price: sellingPrice,
      stock_quantity: stock,
    });

    setSaving(false);
    if (error) return;

    onAdded();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Product">
      <div className="space-y-4">

        {/* BRAND */}
        <div>
          <label className="label-text">Brand</label>
          <select
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value);
              setModel('');
              setModelSearch('');
            }}
            className="input-field"
          >
            {CAR_BRANDS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </div>

        {/* SEARCHABLE MODEL */}
        <div>
          <label className="label-text">Model</label>

          <div className="relative">
            <input
              type="text"
              value={modelSearch}
              onChange={(e) => {
                setModelSearch(e.target.value);
                setModel('');
              }}
              placeholder="Search model..."
              className="input-field"
            />

            {modelSearch && (
              <div className="absolute z-50 w-full mt-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl max-h-40 overflow-y-auto shadow-lg">
                {filteredModels.length > 0 ? (
                  filteredModels.map((m) => (
                    <div
                      key={m}
                      onClick={() => {
                        setModel(m);
                        setModelSearch(m);
                      }}
                      className="px-3 py-2 cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 text-sm"
                    >
                      {m}
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-neutral-400">
                    No models found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* SUBMIT */}
        <button onClick={handleSubmit} className="btn-gold w-full">
          Add Product
        </button>
      </div>
    </Modal>
  );
}
