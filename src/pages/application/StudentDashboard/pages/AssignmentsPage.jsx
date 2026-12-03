import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, Clock3, FileUp, Paperclip, Send, XCircle } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../../components/patterns/toastBus.js';
import {
  getStudentAssignments,
  getStudentAssignment,
  submitStudentAssignment,
  uploadSubmissionFile
} from '../services/studentAPIs.js';

const statusStyle = {
  pending: 'bg-amber-100 text-amber-700',
  submitted: 'bg-blue-100 text-blue-700',
  late: 'bg-orange-100 text-orange-700',
  graded: 'bg-emerald-100 text-emerald-700',
  returned: 'bg-purple-100 text-purple-700',
  overdue: 'bg-rose-100 text-rose-700'
};

const fmt = (value) => value ? new Date(value).toLocaleString() : '—';

const AssignmentsPage = () => {
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      setData(await getStudentAssignments());
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Could not load assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const open = async (assignmentId) => {
    setDetailLoading(true);
    try {
      const detail = await getStudentAssignment(assignmentId);
      setSelected(detail);
      setText(detail?.submission?.textResponse || '');
      setFiles([]);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not open that assignment.');
    } finally {
      setDetailLoading(false);
    }
  };

  const pending = useMemo(() => (data?.assignments || []).filter((row) => ['pending', 'returned'].includes(row.status)).length, [data]);
  const countdown = data?.countdown;

  const submit = async () => {
    if (!selected) return;
    if (!text.trim() && files.length === 0) {
      notify.error('Write an answer or attach a file before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const result = await uploadSubmissionFile(file);
        if (result?.fileId) uploaded.push(result.fileId);
      }
      await submitStudentAssignment(selected.assignmentId, {
        textResponse: text.trim() || undefined,
        attachments: uploaded
      });
      notify.success('Assignment submitted.');
      await load();
      await open(selected.assignmentId);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not submit the assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Assignments &amp; Submissions</h1>
          <p className="text-xs text-gray-400 mt-1">Pending assignments: {pending}</p>
        </div>
        {countdown && (
          <div className="rounded-xl bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">
            Next due: {new Date(countdown.nextDueAt).toLocaleString()}
          </div>
        )}
      </div>

      {error && <div className="mt-4 rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">{error}</div>}

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {loading ? <SectionLoader label="Loading assignments…" /> : (data?.assignments || []).map((assignment) => (
            <button
              key={assignment.assignmentId}
              type="button"
              onClick={() => open(assignment.assignmentId)}
              className={`w-full text-left rounded-2xl border bg-white p-4 shadow-sm transition hover:border-blue-300 dark:bg-slate-900 ${
                selected?.assignmentId === assignment.assignmentId ? 'border-blue-400' : 'border-gray-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">{assignment.title}</p>
                  <p className="mt-1 text-xs text-gray-500">{assignment.subjectName || 'Subject'} · {assignment.teacherName || 'Teacher'}</p>
                </div>
                <span className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${statusStyle[assignment.status] || statusStyle.pending}`}>
                  {assignment.status.replace('_', ' ')}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-gray-400">
                <span className="inline-flex items-center gap-1"><CalendarClock size={12} /> Due {fmt(assignment.dueAt)}</span>
                {assignment.gradePercent !== null && <span className="inline-flex items-center gap-1"><CheckCircle2 size={12} /> Grade {assignment.gradePercent}%</span>}
                {assignment.attempt > 0 && <span>Attempt {assignment.attempt}</span>}
              </div>
            </button>
          ))}
          {!loading && (data?.assignments || []).length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">
              No assignments have been published yet.
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
          {!selected ? (
            <div className="py-16 text-center text-sm text-gray-400">
              <Paperclip className="mx-auto mb-3 text-gray-300" />
              Choose an assignment to see the questions and submit.
            </div>
          ) : detailLoading ? <SectionLoader label="Opening assignment…" /> : (
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{selected.title}</h2>
                  <p className="text-xs text-gray-400">{selected.subjectName} · {selected.teacherName}</p>
                </div>
                <span className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${statusStyle[selected.status] || statusStyle.pending}`}>{selected.status}</span>
              </div>

              <div className="mt-4 rounded-xl bg-gray-50 p-3 text-xs text-gray-600 dark:bg-slate-800/60 dark:text-slate-300 whitespace-pre-line max-h-52 overflow-y-auto">
                {selected.description || 'No further instructions.'}
              </div>

              {selected.attachments?.length > 0 && (
                <div className="mt-3 space-y-1">
                  {selected.attachments.map((file) => (
                    <div key={file.fileId} className="flex items-center gap-2 text-[11px] text-gray-500"><Paperclip size={12} /> {file.fileName}</div>
                  ))}
                </div>
              )}

              {selected.submission && (
                <div className="mt-4 rounded-xl border border-gray-200 p-3 text-xs dark:border-slate-700">
                  <p className="font-bold text-gray-700 dark:text-slate-200">Submission · attempt {selected.submission.attempt}</p>
                  <p className="mt-1 text-gray-500">Status: {selected.submission.status}</p>
                  {selected.submission.finalScore !== null && <p className="text-gray-500">Score: {selected.submission.finalScore}/{selected.maxScore}</p>}
                  {selected.submission.feedback && <p className="mt-2 whitespace-pre-line text-gray-600 dark:text-slate-300">{selected.submission.feedback}</p>}
                  {selected.submission.revisions?.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-gray-100 pt-2 dark:border-slate-800">
                      {selected.submission.revisions.map((revision) => (
                        <div key={revision.revisionId} className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
                          <span>Attempt {revision.attempt}</span>
                          <span>{revision.status}</span>
                          <span>{revision.gradePercent !== null ? `${revision.gradePercent}%` : '—'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4">
                <label className="text-xs font-bold text-gray-600 dark:text-slate-300">Your answer</label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={6}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-blue-400 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  placeholder="Type your answer here…"
                />
              </div>

              <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 p-3 text-xs font-semibold text-gray-500 hover:border-blue-400 dark:border-slate-700">
                <FileUp size={14} /> {files.length ? `${files.length} file(s) selected` : 'Attach a file (PDF, image, Word)'}
                <input
                  type="file"
                  multiple
                  className="hidden"
                  accept=".pdf,.doc,.docx,image/*"
                  onChange={(e) => setFiles([...e.target.files].slice(0, 3))}
                />
              </label>

              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {submitting ? <Clock3 size={15} className="animate-spin" /> : <Send size={15} />}
                {selected.submission?.status === 'returned' ? 'Resubmit assignment' : 'Submit assignment'}
              </button>
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
};

export default AssignmentsPage;
