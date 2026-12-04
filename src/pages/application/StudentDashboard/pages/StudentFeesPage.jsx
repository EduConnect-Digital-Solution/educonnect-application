import React, { useEffect, useState } from 'react';
import { CreditCard, Download, Wallet } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../../components/patterns/toastBus.js';
import { getMyInvoices, getMyReceipt } from '../../ParentDashboard/services/parentFeeAPIs.js';

const money = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(Number(value || 0));

const StudentFeesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    getMyInvoices()
      .then((rows) => { if (alive) setInvoices(rows); })
      .catch((err) => { if (alive) setError(err?.message || 'Could not load fees.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const downloadReceipt = async (paymentId) => {
    try {
      const receipt = await getMyReceipt(paymentId);
      const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `receipt-${receipt.receiptNumber || paymentId}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      notify.error(err?.message || 'Could not download the receipt.');
    }
  };

  const totalDue = invoices.reduce((sum, invoice) => sum + Number(invoice.amountDue || 0), 0);

  return (
    <StudentLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Fees</h1>
          <p className="text-xs text-gray-400 mt-1">View your invoices and receipts. Payment is handled by your parent or the school bursar.</p>
        </div>
        <div className="rounded-xl bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">
          Outstanding: {money(totalDue)}
        </div>
      </div>

      {loading ? <SectionLoader label="Loading fees…" /> : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-700 dark:bg-slate-900 dark:border-red-900">{error}</div>
      ) : invoices.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">
          <Wallet className="mx-auto mb-3 text-gray-300" /> No invoices have been issued yet.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {invoices.map((invoice) => (
            <div key={invoice.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-800">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">{invoice.feeStructureName || invoice.invoiceNumber}</p>
                  <p className="mt-1 text-[11px] text-gray-500">{invoice.termName || 'Current term'} · due {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '—'}</p>
                </div>
                <span className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
                  invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-700'
                    : invoice.status === 'partial' ? 'bg-amber-100 text-amber-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>{invoice.status}</span>
              </div>
              <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                <div><span className="text-gray-400">Billed:</span> <strong>{money(invoice.amount)}</strong></div>
                <div><span className="text-gray-400">Paid:</span> <strong>{money(invoice.amountPaid)}</strong></div>
                <div><span className="text-gray-400">Balance:</span> <strong className={Number(invoice.amountDue) > 0 ? 'text-rose-600' : 'text-emerald-600'}>{money(invoice.amountDue)}</strong></div>
              </div>
              {invoice.payments?.length > 0 && (
                <div className="mt-3 border-t border-gray-100 pt-2 dark:border-slate-800">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Receipts</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {invoice.payments.map((payment) => (
                      <button key={payment.id} onClick={() => downloadReceipt(payment.id)} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2 py-1 text-[10px] font-semibold text-blue-700 dark:border-slate-700 dark:text-blue-300">
                        <Download size={10} /> {payment.receiptNumber || money(payment.amount)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 text-xs text-blue-800 dark:bg-blue-950/20 dark:border-blue-900 dark:text-blue-200">
            <CreditCard size={14} className="inline mr-1" /> Students can view and forward invoices. To pay, ask a parent/guardian or the school bursar.
          </div>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentFeesPage;
