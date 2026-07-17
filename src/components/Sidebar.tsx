import { LayoutDashboard, Package, ShoppingCart, Users, FileText, Receipt, BarChart3, Moon, Sun } from 'lucide-react';
import { Logo } from './Logo';
import { useTheme } from '../lib/theme';

export type PageId = 'dashboard' | 'products' | 'sales' | 'customers' | 'invoices' | 'expenses' | 'reports';

type NavItem = {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
};

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'sales', label: 'Sales', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

type SidebarProps = {
  current: PageId;
  onNavigate: (page: PageId) => void;
};

export function Sidebar({ current, onNavigate }: SidebarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 flex flex-col border-r border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-950">
      <div className="p-6">
        <Logo />
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = current === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                active
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                  : 'text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Icon
                size={18}
                className={`transition-transform group-hover:scale-110 ${
                  active ? 'text-gold-400 dark:text-gold-500' : ''
                }`}
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-neutral-200/80 dark:border-neutral-800">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-white transition-all duration-200"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        </button>
      </div>
    </aside>
  );
}
