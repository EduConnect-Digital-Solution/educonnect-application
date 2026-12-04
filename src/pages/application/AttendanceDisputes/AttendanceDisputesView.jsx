import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquareWarning, XCircle } from 'lucide-react';
import { Avatar } from '../../../components/patterns/index.js';
import { SectionLoader } from '../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../components/patterns/toastBus.js';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { listAttendanceDisputes, resolveAttendanceDispute } from './services/attendanceDisputesAPI.js';

const STATUSES = ['open', 'teacher_resolved', 'admin_resolved', 'rejected', 'cancelled'];

const AttendanceDisputesView = () => {
  const { user } = useAuth();
  const role = user?.role === 'admin' ? 'admin' : 'teacher';
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('open');
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ status: role === 'admin' ? 'admin_resolved' : 'teacher_resolved', applyStatus: '', note: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setData(await listAttendanceDisputes(role, { ...(status ? { status } : {}), limit: 50 }));
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not load attendance concerns.');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [role, status]);

  const resolve = async () => {
    if (!active) return;
    setSaving(true);
    try {
      await resolveAttendanceDispute(role, active.id, {
        status: form.status,
        applyStatus: form.applyStatus || undefined,
        note: form.note || undefined
      });
      notify.success('Attendance concern updated.');
      setActive(null);
      setForm({ status: role === 'admin' ? 'admin_resolved' : 'teacher_resolved', applyStatus: '', note: '' });
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not update the concern.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Attendance Concerns</h1>
          <p className="text-xs text-gray-400 mt-1">Review pupil disputes, correct the register and leave a clear note.</p>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold dark:bg-slate-900 dark:border-slate-700 dark:text-white">
          <option value="">All statuses</option>
          {STATUSES.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
        </select>
      </div>

      {loading ? <SectionLoader label="Loading concerns…" /> : (
        <div className="mt-5 space-y-3">
          {(data?.disputes || []).map((dispute) => (
            <div key={dispute.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-800">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Avatar name={dispute.student.fullName} size={38} />
                  <div>
                    <p className="text-sm font-extrabold text-gray-900 dark:text-white">{dispute.student.fullName}</p>
                    <p className="text-[11px] text-gray-400">{dispute.student.admissionNumber} · roll {dispute.student.rollNumber || '—'} · {dispute.record.className || 'Class'} {dispute.record.armName || ''}</p>
                    <p className="mt-1 text-[11px] text-gray-500">{dispute.record.date}{dispute.record.periodNumber ? ` · period ${dispute.record.periodNumber}` : ''} · current: <strong>{dispute.record.status}</strong></p>
                  </div>
                </div>
                <span className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
                  dispute.status === 'open' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                }`}>{dispute.status.replaceAll('_', ' ')}</span>
              </div>

              <p className="mt-3 rounded-lg bg-gray-50 p-2 text-xs text-gray-600 dark:bg-slate-800/60 dark:text-slate-300">{dispute.reason}</p>

              {dispute.events?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-gray-400">
                  {dispute.events.map((event, index) => (
                    <span key={`${event.action}-${index}`} className="rounded bg-gray-100 px-2 py-1 dark:bg-slate-800">
                      {event.action.replaceAll('_', ' ')}{event.note ? `: ${event.note}` : ''}
                    </span>
                  ))}
                </div>
              )}

              {dispute.status === 'open' || dispute.status === 'teacher_resolved' ? (
                <button onClick={() => { setActive(dispute); setForm({ status: role === 'admin' ? 'admin_resolved' : 'teacher_resolved', applyStatus: dispute.record.status, note: '' }); }} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white">
                  <MessageSquareWarning size={13} /> Review
                </button>
              ) : null}
            </div>
          ))}
          {!loading && (data?.disputes || []).length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">No attendance concerns in this view.</div>
          )}
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">Review concern</h2>
            <p className="mt-1 text-xs text-gray-400">{active.student.fullName} · {active.record.date} · current {active.record.status}</p>

            <label className="mt-4 block text-[11px] font-semibold uppercase tracking-wide text-gray-400">Correct register to</label>
            <select value={form.applyStatus} onChange={(e) => setForm((current) => ({ ...current, applyStatus: e.target.value }))} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white">
              <option value="">Leave unchanged</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
              <option value="excused">Excused</option>
            </select>

            <label className="mt-3 block text-[11px] font-semibold uppercase tracking-wide text-gray-400">Resolution</label>
            <select value={form.status} onChange={(e) => setForm((current) => ({ ...current, status: e.target.value }))} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white">
              {role === 'admin' && <option value="admin_resolved">Resolved by admin</option>}
              <option value="teacher_resolved">Resolved by teacher</option>
              <option value="rejected">Reject concern</option>
              <option value="cancelled">Cancel concern</option>
            </select>

            <label className="mt-3 block text-[11px] font-semibold uppercase tracking-wide text-gray-400">Note</label>
            <textarea value={form.note} onChange={(e) => setForm((current) => ({ ...current, note: e.target.value }))} rows={3} className="mt-1 w-full rounded-xl border border-gray-200 p-3 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" placeholder="Explain the correction or rejection…" />

            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setActive(null)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-500"><XCircle size={13} className="inline mr-1" /> Cancel</button>
              <button onClick={resolve} disabled={saving} className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-60"><CheckCircle2 size={13} /> {saving ? 'Saving…' : 'Save resolution'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceDisputesView;
