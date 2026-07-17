import { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { useToast } from './Toast';
import { supabase, type Product, type Customer } from '../lib/supabase';
import { formatCurrencyPrecise, generateInvoiceNumber } from '../lib/utils';

type RecordSaleModalProps = {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  customers: Customer[];
  onRecorded: () => void;
  prefillCustomerId?: string | null;
};

export function RecordSaleModal({
  open,
  onClose,
  product,
  customers,
  onRecorded,
  prefillCustomerId,
}: RecordSaleModalProps) {
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [salesType, setSalesType] = useState<'Online' | 'Store' | 'Referral'>('Store');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setQuantity(1);
      setSalesType('Store');
      setCustomerId(null);
      if (prefillCustomerId) {
        const c = customers.find((c) => c.id === prefillCustomerId);
        if (c) {
          setCustomerName(c.name);
          setCustomerId(c.id);
        } else {
          setCustomerName('');
        }
      } else {
        setCustomerName('');
      }
    }
  }, [open, prefillCustomerId, customers]);

  if (!product) return null;

  const unitPrice = product.selling_price;
  const totalPrice = unitPrice * quantity;
  const costPrice = product.warehouse_price * quantity;
  const profit = totalPrice - costPrice;

  const handleCustomerSelect = (name: string) => {
    setCustomerName(name);
    const match = customers.find((c) => c.name.toLowerCase() === name.toLowerCase());
    setCustomerId(match ? match.id : null);
  };

  const handleSubmit = async () => {
    if (!customerName.trim()) {
      toast('Customer name is required', 'error');
      return;
    }
    if (quantity < 1) {
      toast('Quantity must be at least 1', 'error');
      return;
    }

    setSaving(true);

    let resolvedCustomerId = customerId;

    // Create customer if not found
    if (!resolvedCustomerId && customerName.trim()) {
      const { data: newCustomer, error: custErr } = await supabase
        .from('customers')
        .insert({ name: customerName.trim() })
        .select()
        .single();
      if (custErr) {
        toast('Failed to create customer', 'error');
        setSaving(false);
        return;
      }
      resolvedCustomerId = newCustomer.id;
    }

    // Generate invoice number
    const { data: existingInvoices } = await supabase
      .from('invoices')
      .select('invoice_number');
    const invoiceNumber = generateInvoiceNumber((existingInvoices || []).map((i) => i.invoice_number));

    // Insert sale
    const { error: saleErr } = await supabase.from('sales').insert({
      product_id: product.id,
      customer_id: resolvedCustomerId,
      customer_name: customerName.trim(),
      quantity,
      unit_price: unitPrice,
      total_price: totalPrice,
      cost_price: costPrice,
      profit,
      sales_type: salesType,
      invoice_number: invoiceNumber,
    });

    if (saleErr) {
      toast('Failed to record sale', 'error');
      setSaving(false);
      return;
    }

    // Insert invoice
    const { error: invoiceErr } = await supabase.from('invoices').insert({
      invoice_number: invoiceNumber,
      customer_name: customerName.trim(),
      customer_phone: null,
      items: [
        {
          product_id: product.id,
          name: `${product.car_brand} ${product.model} ${product.year} ${product.part_type}`,
          quantity,
          unit_price: unitPrice,
          total: totalPrice,
        },
      ],
      subtotal: totalPrice,
      total: totalPrice,
      is_paid: true,
    });

    if (invoiceErr) {
      toast('Sale recorded, but invoice creation failed', 'error');
    } else {
      toast(`Sale recorded! Invoice ${invoiceNumber} created`, 'success');
    }

    // Decrement stock
    await supabase
      .from('products')
      .update({ stock: Math.max(0, product.stock - quantity) })
      .eq('id', product.id);

    setSaving(false);
    onRecorded();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record Sale"
      subtitle={`${product.car_brand} ${product.model} ${product.year} — ${product.part_type}`}
    >
      <div className="space-y-4">
        {/* Product preview */}
        <div className="flex items-center gap-4 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50">
          <img
            src={product.image_url}
            alt={product.model}
            className="w-16 h-16 rounded-xl object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-neutral-900 dark:text-white truncate">
              {product.car_brand} {product.model}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {product.year} · {product.part_type}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-400">Selling Price</p>
            <p className="font-bold text-gold-500 dark:text-gold-400">
              {formatCurrencyPrecise(unitPrice)}
            </p>
          </div>
        </div>

        <div>
          <label className="label-text">Customer Name</label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => handleCustomerSelect(e.target.value)}
            list="customer-list"
            className="input-field"
            placeholder="Enter customer name"
          />
          <datalist id="customer-list">
            {customers.map((c) => (
              <option key={c.id} value={c.name} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text">Quantity</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Sales Type</label>
            <select
              value={salesType}
              onChange={(e) => setSalesType(e.target.value as 'Online' | 'Store' | 'Referral')}
              className="input-field"
            >
              <option value="Store">Store</option>
              <option value="Online">Online</option>
              <option value="Referral">Referral</option>
            </select>
          </div>
        </div>

        {/* Summary */}
        <div className="p-4 rounded-xl border border-gold-300/40 dark:border-gold-500/20 bg-gold-50 dark:bg-gold-500/5 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Total Revenue</span>
            <span className="font-semibold text-neutral-900 dark:text-white">
              {formatCurrencyPrecise(totalPrice)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Cost</span>
            <span className="text-neutral-600 dark:text-neutral-300">{formatCurrencyPrecise(costPrice)}</span>
          </div>
          <div className="h-px bg-gold-200 dark:bg-gold-500/20" />
          <div className="flex justify-between">
            <span className="font-semibold text-neutral-700 dark:text-neutral-200">Profit</span>
            <span className="font-bold text-green-600 dark:text-green-400">
              {formatCurrencyPrecise(profit)}
            </span>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving} className="btn-gold flex-1">
            {saving ? 'Recording...' : 'Record Sale'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
