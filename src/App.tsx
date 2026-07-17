import { useState } from 'react';
import { Menu } from 'lucide-react';
import { ThemeProvider } from './lib/theme';
import { ToastProvider } from './components/Toast';
import { Sidebar, type PageId } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Sales } from './pages/Sales';
import { Customers } from './pages/Customers';
import { Invoices } from './pages/Invoices';
import { Expenses } from './pages/Expenses';
import { Reports } from './pages/Reports';

function AppContent() {
  const [page, setPage] = useState<PageId>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navigate = (p: PageId) => {
    setPage(p);
    setMobileNavOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar current={page} onNavigate={navigate} />
      </div>

      {/* Mobile Sidebar */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 animate-slide-up">
            <Sidebar current={page} onNavigate={navigate} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Mobile Header */}
        <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Menu size={22} />
          </button>
          <span className="font-display font-bold text-sm text-neutral-900 dark:text-white">
            Shomevah Auto Deals
          </span>
          <div className="w-9" />
        </div>

        <main className="p-6 lg:p-8 max-w-7xl mx-auto">
          {page === 'dashboard' && <Dashboard onNavigate={navigate} />}
          {page === 'products' && <Products />}
          {page === 'sales' && <Sales />}
          {page === 'customers' && <Customers />}
          {page === 'invoices' && <Invoices />}
          {page === 'expenses' && <Expenses />}
          {page === 'reports' && <Reports />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ThemeProvider>
  );
}
