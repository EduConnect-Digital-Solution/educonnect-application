import React, { useCallback, useEffect, useState } from 'react';
import { Brain, ClipboardList, Plus, RefreshCw, Upload } from 'lucide-react';
import { EmptyState, StatusChip, pushToast } from '@/components/patterns';
import {
    addBrainQuestion,
    approveBrainImport,
    createBrainAssessment,
    enterBrainMarks,
    getBrainAssessment,
    listBrainAssessments,
    previewBrainImport,
    reviewBrainTags,
    updateBrainImportMapping,
} from './brainAPIs.js';
import {
    BRAIN_SCORE_STATUSES,
    parseMappingJson,
} from '@/utils/brainFormat.js';

const inputCls = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';
const btnCls = 'inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50';
const btnGhostCls = 'inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';

const emptyMark = { studentId: '', questionId: '', status: 'scored', earned: '', maxScore: '' };

/**
 * Teacher task panel for the Student Brain (CP8): assessments, question tagging,
 * manual marks and marking-report import (preview → mismatch fix → approve).
 * The server owns every rule; this panel only calls the API.
 */
export default function TeacherBrainPanel({ base = '/api/teacher/brain' }) {
    const [assessments, setAssessments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [form, setForm] = useState({ title: '', classLabel: '', subjectName: '' });
    const [creating, setCreating] = useState(false);
    const [selectedId, setSelectedId] = useState('');
    const [details, setDetails] = useState(null);
    const [detailError, setDetailError] = useState(null);
    const [questionId, setQuestionId] = useState('');
    const [busy, setBusy] = useState('');
    const [mark, setMark] = useState(emptyMark);
    const [file, setFile] = useState(null);
    const [mappingText, setMappingText] = useState('');
    const [importPreview, setImportPreview] = useState(null);

    const loadAssessments = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setAssessments((await listBrainAssessments(base)) || []);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [base]);

    const loadDetails = useCallback(async (assessmentId) => {
        if (!assessmentId) { setDetails(null); return; }
        setDetailError(null);
        try {
            setDetails(await getBrainAssessment(base, assessmentId));
        } catch (err) {
            setDetails(null);
            setDetailError(err);
        }
    }, [base]);

    useEffect(() => { loadAssessments(); }, [loadAssessments]);
    useEffect(() => { loadDetails(selectedId); setImportPreview(null); }, [selectedId, loadDetails]);

    const handleCreate = async (event) => {
        event.preventDefault();
        setCreating(true);
        try {
            const payload = { title: form.title.trim() };
            if (form.classLabel.trim()) payload.classLabel = form.classLabel.trim();
            if (form.subjectName.trim()) payload.subjectName = form.subjectName.trim();
            const created = await createBrainAssessment(base, payload);
            setForm({ title: '', classLabel: '', subjectName: '' });
            pushToast({ message: 'Assessment created' });
            await loadAssessments();
            setSelectedId(created.id);
        } catch (err) {
            pushToast({ message: err.message, type: 'error' });
        } finally {
            setCreating(false);
        }
    };

    const handleAddQuestion = async (event) => {
        event.preventDefault();
        if (!selectedId || !questionId.trim()) return;
        setBusy('question');
        try {
            await addBrainQuestion(base, selectedId, questionId.trim());
            setQuestionId('');
            pushToast({ message: 'Question added to assessment' });
            await loadDetails(selectedId);
        } catch (err) {
            pushToast({ message: err.message, type: 'error' });
        } finally {
            setBusy('');
        }
    };

    const handleTagDecision = async (qId, decision) => {
        setBusy(`${decision}:${qId}`);
        try {
            await reviewBrainTags(base, selectedId, qId, decision);
            pushToast({ message: decision === 'approve' ? 'Tags approved' : 'Tags rejected' });
            await loadDetails(selectedId);
        } catch (err) {
            pushToast({ message: err.message, type: 'error' });
        } finally {
            setBusy('');
        }
    };

    const handleSaveMark = async (event) => {
        event.preventDefault();
        if (!selectedId) return;
        setBusy('mark');
        try {
            const entry = {
                studentId: mark.studentId.trim(),
                questionId: mark.questionId.trim(),
                status: mark.status,
            };
            if (mark.earned !== '') entry.earned = Number(mark.earned);
            if (mark.maxScore !== '') entry.maxScore = Number(mark.maxScore);
            await enterBrainMarks(base, selectedId, [entry]);
            setMark(emptyMark);
            pushToast({ message: 'Mark saved' });
        } catch (err) {
            pushToast({ message: err.message, type: 'error' });
        } finally {
            setBusy('');
        }
    };

    const handlePreview = async (event) => {
        event.preventDefault();
        if (!selectedId || !file) return;
        const parsed = parseMappingJson(mappingText);
        if (parsed.error) { pushToast({ message: parsed.error, type: 'error' }); return; }
        setBusy('preview');
        try {
            const preview = await previewBrainImport(base, selectedId, file, parsed.mapping);
            setImportPreview(preview);
            pushToast({ message: preview.canApprove ? 'Report ready to approve' : 'Report needs attention' });
        } catch (err) {
            pushToast({ message: err.message, type: 'error' });
        } finally {
            setBusy('');
        }
    };

    const handleRemap = async () => {
        if (!importPreview?.batchId) return;
        const parsed = parseMappingJson(mappingText);
        if (parsed.error) { pushToast({ message: parsed.error, type: 'error' }); return; }
        setBusy('remap');
        try {
            setImportPreview(await updateBrainImportMapping(base, importPreview.batchId, parsed.mapping));
            pushToast({ message: 'Mapping re-checked' });
        } catch (err) {
            pushToast({ message: err.message, type: 'error' });
        } finally {
            setBusy('');
        }
    };

    const handleApproveImport = async () => {
        if (!importPreview?.batchId) return;
        setBusy('approve');
        try {
            const result = await approveBrainImport(base, importPreview.batchId);
            pushToast({ message: `Import approved (${result.importedCount || 0} scores)` });
            setImportPreview(null);
            setFile(null);
            await loadDetails(selectedId);
        } catch (err) {
            pushToast({ message: err.message, type: 'error' });
        } finally {
            setBusy('');
        }
    };

    return (
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-4 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600"><Brain size={18} /></div>
                <div className="min-w-0">
                    <h2 className="text-base font-bold text-gray-900 dark:text-slate-100">Student Brain — assessments &amp; marking</h2>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                        Record question-level marks or import a marking report. Marks stay separate from confirmed totals until approved.
                    </p>
                </div>
                <button type="button" onClick={loadAssessments} className={`${btnGhostCls} ml-auto`}>
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            <form onSubmit={handleCreate} className="grid gap-2 sm:grid-cols-4">
                <input className={inputCls} placeholder="Assessment title" value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={200} />
                <input className={inputCls} placeholder="Class label (optional)" value={form.classLabel}
                    onChange={(e) => setForm({ ...form, classLabel: e.target.value })} />
                <input className={inputCls} placeholder="Subject name (optional)" value={form.subjectName}
                    onChange={(e) => setForm({ ...form, subjectName: e.target.value })} />
                <button type="submit" className={btnCls} disabled={creating || !form.title.trim()}>
                    <Plus size={14} /> {creating ? 'Creating…' : 'New assessment'}
                </button>
            </form>

            {loading ? (
                <p className="text-xs text-gray-400">Loading assessments…</p>
            ) : error ? (
                <EmptyState variant="error" title="We couldn't load assessments" description={error.message} onRetry={loadAssessments} />
            ) : assessments.length === 0 ? (
                <EmptyState title="No assessments yet" description="Create an assessment to start tagging questions and recording marks." />
            ) : (
                <div className="flex flex-wrap gap-2">
                    {assessments.map((assessment) => (
                        <button key={assessment.id} type="button" onClick={() => setSelectedId(assessment.id)}
                            className={`rounded-xl border px-3 py-2 text-left text-xs ${assessment.id === selectedId ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>
                            <span className="block font-semibold">{assessment.title}</span>
                            <span className="block text-[11px] text-gray-400">
                                {[assessment.classLabel, assessment.subjectName].filter(Boolean).join(' · ') || 'No class/subject'} · {assessment.status}
                            </span>
                        </button>
                    ))}
                </div>
            )}

            {detailError && (
                <p className="text-xs text-red-600">Could not load this assessment: {detailError.message}</p>
            )}

            {details && (
                <div className="space-y-4 border-t border-gray-100 pt-4 dark:border-slate-800">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">Question tags — {details.title}</h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {(details.tagApprovals || []).length === 0 && (
                                <p className="text-xs text-gray-400">No questions added yet. Add an approved question by its ID below.</p>
                            )}
                            {(details.tagApprovals || []).map((approval) => (
                                <div key={approval.id} className="w-full rounded-xl border border-gray-200 p-3 dark:border-slate-700">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-gray-900 dark:text-slate-100">
                                                {approval.question?.text || approval.questionId}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-gray-400">
                                                Marks: {approval.question?.marks ?? '—'} ·{' '}
                                                {(approval.question?.tags || []).map((tag) => (
                                                    `${tag.knowledgeNode?.title || tag.knowledgeNodeId} (${Math.round((Number(tag.weight) || 0) * 100)}%)`
                                                )).join(', ') || 'No tags'}
                                            </p>
                                        </div>
                                        <StatusChip tone={approval.status === 'approved' ? 'green' : approval.status === 'rejected' ? 'red' : 'amber'}>
                                            {approval.status}
                                        </StatusChip>
                                    </div>
                                    {approval.status === 'pending' && (
                                        <div className="mt-2 flex gap-2">
                                            <button type="button" className={btnCls} disabled={busy === `approve:${approval.questionId}`}
                                                onClick={() => handleTagDecision(approval.questionId, 'approve')}>
                                                Approve tags
                                            </button>
                                            <button type="button" className={btnGhostCls} disabled={busy === `reject:${approval.questionId}`}
                                                onClick={() => handleTagDecision(approval.questionId, 'reject')}>
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleAddQuestion} className="mt-2 flex flex-wrap gap-2">
                            <input className={`${inputCls} sm:max-w-xs`} placeholder="Approved question UUID" value={questionId}
                                onChange={(e) => setQuestionId(e.target.value)} />
                            <button type="submit" className={btnGhostCls} disabled={busy === 'question' || !questionId.trim()}>
                                <Plus size={14} /> Add question
                            </button>
                        </form>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">Manual question mark</h3>
                        <form onSubmit={handleSaveMark} className="mt-2 grid gap-2 sm:grid-cols-5">
                            <input className={inputCls} placeholder="Student UUID" value={mark.studentId}
                                onChange={(e) => setMark({ ...mark, studentId: e.target.value })} required />
                            <input className={inputCls} placeholder="Question UUID" value={mark.questionId}
                                onChange={(e) => setMark({ ...mark, questionId: e.target.value })} required />
                            <select className={inputCls} value={mark.status}
                                onChange={(e) => setMark({ ...mark, status: e.target.value })}>
                                {BRAIN_SCORE_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                            </select>
                            <input className={inputCls} type="number" min="0" step="0.01" placeholder="Earned marks" value={mark.earned}
                                onChange={(e) => setMark({ ...mark, earned: e.target.value })} disabled={mark.status !== 'scored'} />
                            <input className={inputCls} type="number" min="0" step="0.01" placeholder="Max marks" value={mark.maxScore}
                                onChange={(e) => setMark({ ...mark, maxScore: e.target.value })} />
                            <button type="submit" className={`${btnCls} sm:col-span-5 sm:justify-self-start`} disabled={busy === 'mark'}>
                                <ClipboardList size={14} /> Save mark
                            </button>
                        </form>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">Marking report import (CSV / XLSX)</h3>
                        <form onSubmit={handlePreview} className="mt-2 space-y-2">
                            <input type="file" accept=".csv,.xlsx" className="text-xs text-gray-600 dark:text-slate-300"
                                onChange={(e) => { setFile(e.target.files?.[0] || null); setImportPreview(null); }} />
                            <textarea className={`${inputCls} font-mono text-xs`} rows={3}
                                placeholder='{"layout":"wide","studentColumn":"Admission No","questionColumns":{"Q1":"<question-uuid>"}}'
                                value={mappingText} onChange={(e) => setMappingText(e.target.value)} />
                            <div className="flex flex-wrap gap-2">
                                <button type="submit" className={btnCls} disabled={busy === 'preview' || !file}>
                                    <Upload size={14} /> Preview report
                                </button>
                                {importPreview?.batchId && (
                                    <>
                                        <button type="button" className={btnGhostCls} disabled={busy === 'remap'} onClick={handleRemap}>
                                            Re-check mapping
                                        </button>
                                        <button type="button" className={btnCls} disabled={busy === 'approve' || importPreview.status !== 'ready'}
                                            onClick={handleApproveImport}>
                                            Approve import
                                        </button>
                                    </>
                                )}
                            </div>
                        </form>
                        {importPreview && (
                            <div className="mt-2 rounded-xl border border-gray-200 p-3 text-xs dark:border-slate-700">
                                <p className="font-semibold text-gray-800 dark:text-slate-100">
                                    Status: {importPreview.status} · valid rows {importPreview.summary?.validRows ?? 0} ·{' '}
                                    mismatches {(importPreview.mismatches || []).length} · mapping errors {(importPreview.mappingErrors || []).length}
                                </p>
                                {(importPreview.mismatches || []).slice(0, 5).map((m, idx) => (
                                    <p key={idx} className="mt-1 text-amber-700 dark:text-amber-300">
                                        Row {m.row ?? m.rowNumber ?? '?'}: {m.reason || m.message || 'Needs review'}
                                    </p>
                                ))}
                                {(importPreview.mappingErrors || []).slice(0, 5).map((m, idx) => (
                                    <p key={`me-${idx}`} className="mt-1 text-red-600">{m.message || JSON.stringify(m)}</p>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}
