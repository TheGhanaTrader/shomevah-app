import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Product = {
  id: string;
  car_brand: string;
  model: string;
  year: number;
  part_type: 'Headlight' | 'Taillight' | 'Fog light' | 'Bumper';
  image_url: string;
  warehouse_price: number;
  selling_price: number;
  stock: number;
  created_at: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string | null;
  created_at: string;
};

export type Sale = {
  id: string;
  product_id: string | null;
  customer_id: string | null;
  customer_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  cost_price: number;
  profit: number;
  sales_type: 'Online' | 'Store' | 'Referral';
  invoice_number: string | null;
  created_at: string;
};

export type Expense = {
  id: string;
  category: string;
  description: string | null;
  amount: number;
  created_at: string;
};

export type Invoice = {
  id: string;
  invoice_number: string;
  customer_name: string;
  customer_phone: string | null;
  items: InvoiceItem[];
  subtotal: number;
  total: number;
  is_paid: boolean;
  created_at: string;
};

export type InvoiceItem = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total: number;
};

export type SaleWithProduct = Sale & {
  products: Pick<Product, 'car_brand' | 'model' | 'part_type' | 'image_url'> | null;
};

export type CustomerWithStats = Customer & {
  total_purchases: number;
  total_spent: number;
  order_count: number;
};
