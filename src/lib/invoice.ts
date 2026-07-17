import type { Invoice } from './supabase';
import { formatCurrencyPrecise, formatDateTime } from './utils';

export function generateInvoiceHTML(invoice: Invoice): string {
  const itemsHtml = (invoice.items || [])
    .map(
      (item, i) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #f0f0f0;">${i + 1}</td>
        <td style="padding:12px 0;border-bottom:1px solid #f0f0f0;">${item.name}</td>
        <td style="padding:12px 0;text-align:center;border-bottom:1px solid #f0f0f0;">${item.quantity}</td>
        <td style="padding:12px 0;text-align:right;border-bottom:1px solid #f0f0f0;">${formatCurrencyPrecise(item.unit_price)}</td>
        <td style="padding:12px 0;text-align:right;border-bottom:1px solid #f0f0f0;font-weight:600;">${formatCurrencyPrecise(item.total)}</td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Invoice ${invoice.invoice_number}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1a1a1a; background: #f5f5f5; }
  .invoice { max-width: 700px; margin: 0 auto; background: #fff; padding: 48px; position: relative; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
  .logo { display: flex; align-items: center; gap: 12px; }
  .logo-icon { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #e6c55c, #d4af37); display: flex; align-items: center; justify-content: center; }
  .logo-icon svg { color: #1a1a1a; }
  .logo-text h1 { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
  .logo-text p { font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase; color: #d4af37; font-weight: 600; }
  .invoice-meta { text-align: right; }
  .invoice-meta h2 { font-size: 28px; font-weight: 300; color: #1a1a1a; letter-spacing: -0.02em; }
  .invoice-meta p { font-size: 13px; color: #888; margin-top: 4px; }
  .bill-to { margin-bottom: 32px; }
  .bill-to .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #999; margin-bottom: 6px; }
  .bill-to .name { font-size: 16px; font-weight: 600; }
  .bill-to .phone { font-size: 13px; color: #888; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
  thead th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #999; padding: 8px 0; border-bottom: 2px solid #1a1a1a; text-align: left; }
  thead th:nth-child(3) { text-align: center; }
  thead th:nth-child(4), thead th:nth-child(5) { text-align: right; }
  tbody td { font-size: 14px; color: #333; }
  .totals { margin-left: auto; width: 260px; }
  .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
  .totals-row.total { border-top: 2px solid #1a1a1a; margin-top: 8px; padding-top: 14px; font-size: 18px; font-weight: 700; }
  .totals-row.total .value { color: #d4af37; }
  .footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #f0f0f0; text-align: center; }
  .footer p { font-size: 12px; color: #999; }
  .footer .brand { font-weight: 600; color: #1a1a1a; }
  .paid-stamp { position: absolute; top: 48px; right: 48px; transform: rotate(-12deg); border: 3px solid #d4af37; color: #d4af37; font-size: 28px; font-weight: 800; padding: 8px 24px; border-radius: 8px; letter-spacing: 0.1em; opacity: 0.85; }
</style>
</head>
<body>
  <div class="invoice">
    ${invoice.is_paid ? '<div class="paid-stamp">PAID</div>' : ''}
    <div class="header">
      <div class="logo">
        <div class="logo-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11M5 11h14M5 11a2 2 0 00-2 2v3a1 1 0 001 1h1m15-6a2 2 0 012 2v3a1 1 0 01-1 1h-1M7 17h10M7 17v1.5a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5V17m12 0v1.5a.5.5 0 00.5.5h1a.5.5 0 00.5-.5V17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="logo-text">
          <h1>Shomevah</h1>
          <p>Auto Deals</p>
        </div>
      </div>
      <div class="invoice-meta">
        <h2>Invoice</h2>
        <p>${invoice.invoice_number}</p>
        <p style="margin-top:8px;">${formatDateTime(invoice.created_at)}</p>
      </div>
    </div>
    <div class="bill-to">
      <p class="label">Bill To</p>
      <p class="name">${invoice.customer_name}</p>
      ${invoice.customer_phone ? `<p class="phone">${invoice.customer_phone}</p>` : ''}
    </div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Product</th>
          <th>Qty</th>
          <th>Unit Price</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>
    <div class="totals">
      <div class="totals-row">
        <span>Subtotal</span>
        <span>${formatCurrencyPrecise(invoice.subtotal)}</span>
      </div>
      <div class="totals-row total">
        <span>Total</span>
        <span class="value">${formatCurrencyPrecise(invoice.total)}</span>
      </div>
    </div>
    <div class="footer">
      <p>Thank you for your business!</p>
      <p class="brand" style="margin-top:4px;">Shomevah Auto Deals</p>
    </div>
  </div>
</body>
</html>`;
}

export function downloadInvoicePDF(invoice: Invoice) {
  const html = generateInvoiceHTML(invoice);
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (win) {
    win.onload = () => {
      setTimeout(() => {
        win.print();
      }, 500);
    };
  }
}

export function buildWhatsAppMessage(invoice: Invoice): string {
  const itemsText = (invoice.items || [])
    .map((item) => `  • ${item.name} x${item.quantity} — ${formatCurrencyPrecise(item.total)}`)
    .join('\n');

  return `*Shomevah Auto Deals*
Invoice: ${invoice.invoice_number}
Date: ${formatDateTime(invoice.created_at)}

*Bill To:* ${invoice.customer_name}

*Items:*
${itemsText}

*Total: ${formatCurrencyPrecise(invoice.total)}*
${invoice.is_paid ? '✅ PAID' : '⏳ PENDING'}

Thank you for your business!`;
}

export function shareViaWhatsApp(invoice: Invoice) {
  const message = encodeURIComponent(buildWhatsAppMessage(invoice));
  const phone = invoice.customer_phone?.replace(/\D/g, '');
  const url = phone
    ? `https://wa.me/${phone}?text=${message}`
    : `https://wa.me/?text=${message}`;
  window.open(url, '_blank');
}
