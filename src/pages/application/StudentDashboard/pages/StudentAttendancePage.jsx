import React, { useEffect, useState } from 'react';
import { CalendarCheck, MessageSquareWarning } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../../components/patterns/toastBus.js';
import { getStudentAttendance, raiseAttendanceDispute } from '../services/studentAPIs.js';

const statusStyle = {
  present: 'bg-emerald-100 text-emerald-700',
  late: 'bg-amber-100 text-amber-700',
  absent: 'bg-rose-100 text-rose-700',
  excused: 'bg-blue-100 text-blue-700'
};

const StudentAttendancePage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [reason, setReason] = useState('');
  const [requestedStatus, setRequestedStatus] = useState('present');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setData(await getStudentAttendance({ limit: 50 })); }
    catch (err) { notify.error(err?.response?.data?.message || 'Could not load attendance.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!active || reason.trim().length < 5) {
      notify.error('Give a short reason for the concern.');
      return;
    }
    setSaving(true);
    try {
      await raiseAttendanceDispute(active.recordId, { reason: reason.trim(), requestedStatus });
      notify.success('Attendance concern raised. Your teacher and school admin can see it.');
      setActive(null);
      setReason('');
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not raise the concern.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <StudentLayout>
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">My Attendance</h1>
        <p className="text-xs text-gray-400 mt-1">Previous days and lesson registers. Raise a concern if a record is wrong.</p>
      </div>

      {loading ? <SectionLoader label="Loading attendance…" /> : (
        <div className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ['Present', data?.summary?.present, 'text-emerald-600'],
              ['Late', data?.summary?.late, 'text-amber-600'],
              ['Absent', data?.summary?.absent, 'text-rose-600'],
              ['Rate', data?.summary?.rate === null ? '—' : `${data.summary.rate}%`, 'text-blue-600']
            ].map(([label, value, color]) => (
              <div key={label} className="rounded-2xl border border-gray-200 bg-white p-4 dark:bg-slate-900 dark:border-slate-800">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</p>
                <p className={`mt-2 text-2xl font-extrabold tabular-nums ${color}`}>{value ?? 0}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100 text-sm font-extrabold text-gray-900 dark:border-slate-800 dark:text-white">
              <CalendarCheck size={16} /> Attendance history
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Subject / period</th>
                    <th className="px-5 py-3">Concern</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {(data?.records || []).map((record) => (
                    <tr key={record.recordId}>
                      <td className="px-5 py-3 text-gray-600 dark:text-slate-300">{record.date}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${statusStyle[record.status] || 'bg-gray-100 text-gray-500'}`}>{record.status}</span>
                      </td>
                      <td className="px-5 py-3 text-gray-500">
                        {record.subjectName || (record.subjectId ? `Subject ${record.subjectId.slice(0, 8)}` : record.sessionType)}
                        {record.periodNumber ? ` · Period ${record.periodNumber}` : ''}
                      </td>
                      <td className="px-5 py-3">
                        {record.dispute ? (
                          <span className="text-[11px] font-semibold text-amber-600">{record.dispute.status.replace('_', ' ')}</span>
                        ) : (
                          <button onClick={() => setActive(record)} className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300">
                            <MessageSquareWarning size={12} /> Raise concern
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {(data?.records || []).length === 0 && (
                    <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-gray-400">No submitted attendance yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">Raise an attendance concern</h2>
            <p className="mt-1 text-xs text-gray-400">{active.date} · current status: {active.status}</p>
            <label className="mt-3 block text-[11px] font-semibold uppercase tracking-wide text-gray-400">What should it be?</label>
            <select value={requestedStatus} onChange={(e) => setRequestedStatus(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white">
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
              <option value="excused">Excused</option>
            </select>
            <label className="mt-3 block text-[11px] font-semibold uppercase tracking-wide text-gray-400">Reason</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} className="mt-1 w-full rounded-xl border border-gray-200 p-3 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" placeholder="Explain what happened…" />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setActive(null)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-500">Cancel</button>
              <button onClick={submit} disabled={saving} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-60">{saving ? 'Sending…' : 'Send concern'}</button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentAttendancePage;
