import { useState } from 'react';
import { FileText, Download, Share2, Eye, CheckCircle2, Clock } from 'lucide-react';
import { useInvoices } from '../lib/hooks';
import { formatCurrencyPrecise, formatDate } from '../lib/utils';
import { Modal } from '../components/Modal';
import { downloadInvoicePDF, shareViaWhatsApp, generateInvoiceHTML } from '../lib/invoice';
import type { Invoice } from '../lib/supabase';

export function Invoices() {
  const { invoices, loading } = useInvoices();
  const [preview, setPreview] = useState<Invoice | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Invoices</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          {invoices.length} invoices generated
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-neutral-100 dark:bg-neutral-800/50 animate-pulse" />
          ))}
        </div>
      ) : invoices.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <FileText size={40} className="mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
          <p className="text-neutral-500 dark:text-neutral-400">
            No invoices yet. Invoices are created automatically when you record a sale.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {invoices.map((inv) => (
            <div key={inv.id} className="glass-card glass-card-hover p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-display font-bold text-lg text-neutral-900 dark:text-white">
                    {inv.invoice_number}
                  </p>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {inv.customer_name}
                  </p>
                  <p className="text-xs text-neutral-400 mt-0.5">{formatDate(inv.created_at)}</p>
                </div>
                <span
                  className={`stat-badge ${
                    inv.is_paid
                      ? 'bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400'
                      : 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400'
                  }`}
                >
                  {inv.is_paid ? (
                    <>
                      <CheckCircle2 size={14} /> PAID
                    </>
                  ) : (
                    <>
                      <Clock size={14} /> PENDING
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-neutral-500 dark:text-neutral-400">
                  {(inv.items || []).length} item{(inv.items || []).length !== 1 ? 's' : ''}
                </div>
                <div className="font-display text-xl font-bold text-gold-500 dark:text-gold-400">
                  {formatCurrencyPrecise(inv.total)}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setPreview(inv)}
                  className="btn-ghost flex-1 flex items-center justify-center gap-1.5 text-sm"
                >
                  <Eye size={16} /> Preview
                </button>
                <button
                  onClick={() => downloadInvoicePDF(inv)}
                  className="btn-outline flex-1 flex items-center justify-center gap-1.5 text-sm"
                >
                  <Download size={16} /> PDF
                </button>
                <button
                  onClick={() => shareViaWhatsApp(inv)}
                  className="btn-gold flex-1 flex items-center justify-center gap-1.5 text-sm"
                >
                  <Share2 size={16} /> WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        maxWidth="max-w-2xl"
      >
        {preview && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
                Invoice Preview
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => downloadInvoicePDF(preview)}
                  className="btn-outline flex items-center gap-1.5 text-sm"
                >
                  <Download size={16} /> PDF
                </button>
                <button
                  onClick={() => shareViaWhatsApp(preview)}
                  className="btn-gold flex items-center gap-1.5 text-sm"
                >
                  <Share2 size={16} /> WhatsApp
                </button>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800">
              <iframe
                srcDoc={generateInvoiceHTML(preview)}
                title="Invoice Preview"
                className="w-full h-[500px] bg-white"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
