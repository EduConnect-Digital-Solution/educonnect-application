import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import AdminLayout from '../AdminDashboard/components/layout/AdminLayout.jsx';
import { SectionLoader } from '../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../components/patterns/toastBus.js';
import { listMessageReports, resolveMessageReport } from './services/messagesAPI.js';

const MessageReportsPage = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { setReports(await listMessageReports({ status: 'open' })); }
    catch (err) { notify.error(err?.response?.data?.message || 'Could not load message reports.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const resolve = async (report, status) => {
    try {
      await resolveMessageReport(report.id, { status, note: status === 'dismissed' ? 'No action needed' : 'Reviewed by administrator' });
      notify.success('Report updated.');
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not update the report.');
    }
  };

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Message Reports</h1>
        <p className="text-xs text-gray-400 mt-1">Report metadata only. Message bodies are not shown here; use the documented safeguarding process if access is required.</p>
      </div>

      {loading ? <SectionLoader label="Loading reports…" /> : (
        <div className="mt-6 space-y-3">
          {(reports?.reports || []).map((report) => (
            <div key={report.id} className="rounded-2xl border border-amber-200 bg-white p-4 dark:bg-slate-900 dark:border-amber-900">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm font-extrabold text-gray-900 dark:text-white"><ShieldAlert size={14} className="text-amber-600" /> Message report</p>
                  <p className="mt-1 text-xs text-gray-500">Reported by {report.reportedBy?.fullName || 'a school member'} ({report.reportedBy?.role || '—'}) · {new Date(report.createdAt).toLocaleString()}</p>
                </div>
                <span className="rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold uppercase text-amber-700">{report.status}</span>
              </div>
              <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">{report.reason}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => resolve(report, 'reviewed')} className="rounded-lg border border-gray-200 px-3 py-1.5 text-[11px] font-bold text-gray-600">Mark reviewed</button>
                <button onClick={() => resolve(report, 'dismissed')} className="rounded-lg border border-gray-200 px-3 py-1.5 text-[11px] font-bold text-gray-600">Dismiss</button>
              </div>
            </div>
          ))}
          {!loading && (reports?.reports || []).length === 0 && <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">No open message reports.</div>}
        </div>
      )}
    </AdminLayout>
  );
};

export default MessageReportsPage;
