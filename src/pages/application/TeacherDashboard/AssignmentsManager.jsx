import React, { useEffect, useState } from 'react';
import { Plus, Send, X } from 'lucide-react';
import TeacherLayout from './components/layout/TeacherLayout.jsx';
import { SectionLoader } from '../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../components/patterns/toastBus.js';
import { getTeacherClasses } from '../../auth/authAPIs.js';
import { getEffectivePolicy } from './services/scoreEntryAPIs.js';
import {
  createTeacherAssignment, getAssignmentSubmissions, gradeAssignmentSubmission, listTeacherAssignments
} from './services/teacherAssignmentsAPI.js';

const blank = { title: '', subject: '', classId: '', dueAt: '', maxScore: 100, description: '', allowLate: false, allowResubmission: false, maxAttempts: 2, caComponentId: '', caPoints: '', shareCaComponent: false };

export default function TeacherAssignmentsPage() {
  const [classes, setClasses] = useState([]);
  const [components, setComponents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [composer, setComposer] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);
  const [submissions, setSubmissions] = useState(null);
  const [grading, setGrading] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [list, classRes] = await Promise.all([listTeacherAssignments(), getTeacherClasses()]);
      setAssignments(list?.assignments || []);
      setClasses(classRes?.data?.classes || []);
    } catch (err) {
      notify.error(err?.message || 'Could not load assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const className = classes.find((row) => row.id === form.classId)?.name;
    if (!className || !form.subject.trim()) { setComponents([]); return; }
    let alive = true;
    getEffectivePolicy(className, form.subject.trim())
      .then((result) => { if (alive) setComponents(result?.data?.policy?.caComponents || []); })
      .catch(() => { if (alive) setComponents([]); });
    return () => { alive = false; };
  }, [classes, form.classId, form.subject]);

  const create = async () => {
    if (!form.title.trim() || !form.dueAt || !form.subject.trim()) {
      notify.error('Title, subject and due date are required.');
      return;
    }
    setSaving(true);
    try {
      await createTeacherAssignment({
        ...form,
        classId: form.classId || undefined,
        caComponentId: form.caComponentId || undefined,
        caPoints: form.caPoints === '' ? undefined : Number(form.caPoints),
        countsTowardCA: Boolean(form.caComponentId),
        dueAt: new Date(form.dueAt).toISOString()
      });
      notify.success('Assignment published.');
      setComposer(false);
      setForm(blank);
      await load();
    } catch (err) {
      notify.error(err?.message || 'Could not create the assignment.');
    } finally {
      setSaving(false);
    }
  };

  const openSubmissions = async (assignment) => {
    setSelected(assignment);
    setSubmissions(null);
    try { setSubmissions(await getAssignmentSubmissions(assignment.id)); }
    catch (err) { notify.error(err?.message || 'Could not load submissions.'); }
  };

  const grade = async (submission, { returnToStudent }) => {
    setGrading(submission.submissionId);
    try {
      await gradeAssignmentSubmission(selected.id, submission.submissionId, {
        score: submission.score === '' ? null : Number(submission.score),
        feedback: submission.feedback,
        returnToStudent
      });
      notify.success(returnToStudent ? 'Returned with feedback.' : 'Score saved.');
      setSubmissions(await getAssignmentSubmissions(selected.id));
    } catch (err) {
      notify.error(err?.message || 'Could not save the score.');
    } finally {
      setGrading(null);
    }
  };

  return (
    <TeacherLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Assignments</h1>
          <p className="text-xs text-gray-400 mt-1">Create work, mark submissions and return feedback.</p>
        </div>
        <button onClick={() => setComposer(true)} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white">
          <Plus size={14} /> New assignment
        </button>
      </div>

      {loading ? <SectionLoader label="Loading assignments…" /> : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {assignments.map((assignment) => (
            <button key={assignment.id} type="button" onClick={() => openSubmissions(assignment)} className="text-left rounded-2xl border border-gray-200 bg-white p-4 shadow-sm hover:border-blue-300 dark:bg-slate-900 dark:border-slate-800">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">{assignment.title}</p>
                  <p className="mt-1 text-xs text-gray-500">{assignment.subjectName} · due {new Date(assignment.dueAt).toLocaleDateString()}</p>
                </div>
                <span className="rounded-lg bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">{assignment.submissionCount} submitted</span>
              </div>
              <p className="mt-3 text-[11px] text-gray-400">Max {assignment.maxScore} · graded {assignment.gradedCount}</p>
            </button>
          ))}
          {assignments.length === 0 && <div className="md:col-span-3 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">No assignments yet.</div>}
        </div>
      )}

      {composer && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">New assignment</h2>
              <button onClick={() => setComposer(false)} className="p-1.5 text-gray-400"><X size={16} /></button>
            </div>
            <div className="mt-4 space-y-3">
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Title" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              <div className="grid grid-cols-2 gap-2">
                <select value={form.classId} onChange={(e) => setForm((f) => ({ ...f, classId: e.target.value }))} className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                  <option value="">Whole school</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Subject" className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="datetime-local" value={form.dueAt} onChange={(e) => setForm((f) => ({ ...f, dueAt: e.target.value }))} className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                <input type="number" value={form.maxScore} onChange={(e) => setForm((f) => ({ ...f, maxScore: e.target.value }))} placeholder="Max score" className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
              <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={4} placeholder="Instructions or questions" className="w-full rounded-xl border border-gray-200 p-3 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              {components.length > 0 && (
                <div className="rounded-xl border border-gray-200 p-3 dark:border-slate-700">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Counts toward assessment</p>
                  <select value={form.caComponentId} onChange={(e) => setForm((f) => ({ ...f, caComponentId: e.target.value }))} className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-1.5 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                    <option value="">Not part of a CA component</option>
                    {components.map((component) => <option key={component.id} value={component.id}>{component.name} (max {component.maxScore})</option>)}
                  </select>
                  {form.caComponentId && (
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-gray-600 dark:text-slate-300">
                        Points <input type="number" value={form.caPoints} onChange={(e) => setForm((f) => ({ ...f, caPoints: e.target.value }))} placeholder="Default" className="w-20 rounded-lg border border-gray-200 px-2 py-1 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                      </label>
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-gray-600 dark:text-slate-300">
                        <input type="checkbox" checked={form.shareCaComponent} onChange={(e) => setForm((f) => ({ ...f, shareCaComponent: e.target.checked }))} /> Share this component with other assignments
                      </label>
                    </div>
                  )}
                </div>
              )}
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-slate-300"><input type="checkbox" checked={form.allowLate} onChange={(e) => setForm((f) => ({ ...f, allowLate: e.target.checked }))} /> Allow late submission</label>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-slate-300"><input type="checkbox" checked={form.allowResubmission} onChange={(e) => setForm((f) => ({ ...f, allowResubmission: e.target.checked }))} /> Allow resubmission after feedback</label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setComposer(false)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-500">Cancel</button>
              <button onClick={create} disabled={saving} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-60">{saving ? 'Publishing…' : 'Publish'}</button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">{selected.title}</h2>
                <p className="text-xs text-gray-400">Submissions</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 text-gray-400"><X size={16} /></button>
            </div>

            {!submissions ? <SectionLoader label="Loading submissions…" /> : (
              <div className="mt-4 space-y-3">
                {submissions.submissions.length === 0 && <p className="py-8 text-center text-sm text-gray-400">No submissions yet.</p>}
                {submissions.submissions.map((submission) => (
                  <div key={submission.submissionId} className="rounded-xl border border-gray-200 p-3 dark:border-slate-700">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-gray-800 dark:text-slate-100">{submission.student.fullName}</p>
                        <p className="text-[11px] text-gray-400">{submission.student.admissionNumber} · attempt {submission.attempt} · {submission.status}</p>
                      </div>
                      <span className="text-[11px] text-gray-400">{submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : 'Not submitted'}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <input type="number" placeholder="Score" defaultValue={submission.score ?? ''} onChange={(e) => { submission.score = e.target.value; }} className="w-24 rounded-lg border border-gray-200 px-2 py-1.5 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                      <span className="text-[11px] text-gray-400">/ {submissions.assignment.maxScore}</span>
                      <input placeholder="Feedback" defaultValue={submission.feedback || ''} onChange={(e) => { submission.feedback = e.target.value; }} className="flex-1 min-w-[180px] rounded-lg border border-gray-200 px-2 py-1.5 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                      <button onClick={() => grade(submission, { returnToStudent: false })} disabled={grading === submission.submissionId} className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-2.5 py-1.5 text-[11px] font-bold text-white"><Send size={11} /> Save</button>
                      <button onClick={() => grade(submission, { returnToStudent: true })} disabled={grading === submission.submissionId} className="rounded-lg border border-purple-300 px-2.5 py-1.5 text-[11px] font-bold text-purple-700">Return</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </TeacherLayout>
  );
}
