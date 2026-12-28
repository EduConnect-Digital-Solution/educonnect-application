import React, { useState } from 'react';
import { BarChart3, Search, UserRound } from 'lucide-react';
import { EmptyState, StatusChip } from '@/components/patterns';
import { getBrainClassInsights, getBrainStudent } from './brainAPIs.js';
import {
    brainLabelText,
    brainLabelTone,
    classCoverageText,
    describeTrend,
    formatMasteryPercent,
} from '@/utils/brainFormat.js';

const inputCls = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';
const btnCls = 'inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50';

/** Read a Brain snapshot: node labels, mastery, trend and coverage. */
export function BrainNodeList({ nodes = [], showTrends = true }) {
    const visible = nodes.filter((node) => node.labelKey !== 'no_evidence');
    if (visible.length === 0) {
        return <p className="text-xs text-gray-400">No evidence recorded yet.</p>;
    }
    return (
        <div className="grid gap-2 sm:grid-cols-2">
            {visible.map((node) => {
                const trend = showTrends ? describeTrend(node.trend) : null;
                return (
                    <div key={node.knowledgeNodeId || node.code || node.title}
                        className="rounded-xl border border-gray-200 p-3 dark:border-slate-700">
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{node.title || 'Topic'}</p>
                                <p className="text-[11px] text-gray-400">
                                    {node.code ? `${node.code} · ` : ''}
                                    {node.scoredCount || 0} scored · {node.missingCount || 0} missing
                                </p>
                            </div>
                            <StatusChip tone={brainLabelTone(node.labelKey)}>
                                {brainLabelText(node.labelKey, node.label)}
                            </StatusChip>
                        </div>
                        <p className="mt-1 text-xs text-gray-600 dark:text-slate-300">
                            Mastery: {formatMasteryPercent(node.masteryPercent)}
                            {trend && <span className="ml-2 text-gray-500">· {trend.text}</span>}
                        </p>
                        {(node.supportingAssessments || []).length > 0 && (
                            <p className="mt-1 text-[11px] text-gray-400">
                                From {node.supportingAssessments.map((a) => a.title || 'Assessment').join(', ')}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

/**
 * Teacher/admin lookups for CP8: class concept insights (sample size & coverage)
 * and a single student's read-only Brain snapshot.
 */
export default function BrainInsightsPanel({ base = '/api/teacher/brain' }) {
    const [classId, setClassId] = useState('');
    const [insights, setInsights] = useState(null);
    const [classError, setClassError] = useState(null);
    const [classLoading, setClassLoading] = useState(false);
    const [studentId, setStudentId] = useState('');
    const [studentBrain, setStudentBrain] = useState(null);
    const [studentError, setStudentError] = useState(null);
    const [studentLoading, setStudentLoading] = useState(false);

    const loadClass = async (event) => {
        event.preventDefault();
        if (!classId.trim()) return;
        setClassLoading(true);
        setClassError(null);
        try {
            setInsights(await getBrainClassInsights(base, classId.trim()));
        } catch (err) {
            setInsights(null);
            setClassError(err);
        } finally {
            setClassLoading(false);
        }
    };

    const loadStudent = async (event) => {
        event.preventDefault();
        if (!studentId.trim()) return;
        setStudentLoading(true);
        setStudentError(null);
        try {
            setStudentBrain(await getBrainStudent(base, studentId.trim()));
        } catch (err) {
            setStudentBrain(null);
            setStudentError(err);
        } finally {
            setStudentLoading(false);
        }
    };

    return (
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-5 dark:bg-slate-900 dark:border-slate-800">
            <div>
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600"><BarChart3 size={18} /></div>
                    <div>
                        <h2 className="text-base font-bold text-gray-900 dark:text-slate-100">Class concept insights</h2>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                            Topic-level picture across a class, with sample size and coverage. Small samples are shown as counts.
                        </p>
                    </div>
                </div>
                <form onSubmit={loadClass} className="mt-3 flex flex-wrap gap-2">
                    <input className={`${inputCls} sm:max-w-sm`} placeholder="Class UUID" value={classId}
                        onChange={(e) => setClassId(e.target.value)} />
                    <button type="submit" className={btnCls} disabled={classLoading || !classId.trim()}>
                        <Search size={14} /> {classLoading ? 'Loading…' : 'View class insights'}
                    </button>
                </form>
                {classError && (
                    <div className="mt-3">
                        <EmptyState variant="error" title="Class insights unavailable" description={classError.message} />
                    </div>
                )}
                {insights && (
                    <div className="mt-3 space-y-3">
                        <p className="text-xs text-gray-600 dark:text-slate-300">
                            <span className="font-semibold">{insights.class?.name || 'Class'}</span> · {classCoverageText(insights.totals)}
                        </p>
                        {(insights.nodes || []).length === 0 ? (
                            <p className="text-xs text-gray-400">No topic evidence for this class yet.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="text-[11px] uppercase tracking-wide text-gray-400">
                                        <tr>
                                            <th className="py-2 pr-3">Topic</th>
                                            <th className="py-2 pr-3">Sample</th>
                                            <th className="py-2 pr-3">Coverage</th>
                                            <th className="py-2 pr-3">Avg mastery</th>
                                            <th className="py-2">Labels (M / D / P / thin)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(insights.nodes || []).map((node) => (
                                            <tr key={node.knowledgeNodeId || node.code || node.title} className="border-t border-gray-100 dark:border-slate-800">
                                                <td className="py-2 pr-3 font-medium text-gray-900 dark:text-slate-100">
                                                    {node.title}{node.code ? ` (${node.code})` : ''}
                                                </td>
                                                <td className="py-2 pr-3 text-gray-600 dark:text-slate-300">
                                                    {node.sampleSize} pupil{node.sampleSize === 1 ? '' : 's'} · {node.scoredQuestions} q
                                                </td>
                                                <td className="py-2 pr-3 text-gray-600 dark:text-slate-300">{formatMasteryPercent(node.coveragePercent)}</td>
                                                <td className="py-2 pr-3 text-gray-600 dark:text-slate-300">{formatMasteryPercent(node.averageMasteryPercent)}</td>
                                                <td className="py-2 text-gray-600 dark:text-slate-300">
                                                    {node.labelCounts?.mastered || 0} / {node.labelCounts?.developing || 0} / {node.labelCounts?.needs_practice || 0} / {node.labelCounts?.not_enough_evidence || 0}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="border-t border-gray-100 pt-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600"><UserRound size={18} /></div>
                    <div>
                        <h2 className="text-base font-bold text-gray-900 dark:text-slate-100">Student Brain</h2>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                            Read-only snapshot for one linked pupil. Each topic links back to its supporting assessments.
                        </p>
                    </div>
                </div>
                <form onSubmit={loadStudent} className="mt-3 flex flex-wrap gap-2">
                    <input className={`${inputCls} sm:max-w-sm`} placeholder="Student UUID" value={studentId}
                        onChange={(e) => setStudentId(e.target.value)} />
                    <button type="submit" className={btnCls} disabled={studentLoading || !studentId.trim()}>
                        <Search size={14} /> {studentLoading ? 'Loading…' : 'View student Brain'}
                    </button>
                </form>
                {studentError && (
                    <div className="mt-3">
                        <EmptyState variant="error" title="Student Brain unavailable" description={studentError.message} />
                    </div>
                )}
                {studentBrain && (
                    <div className="mt-3 space-y-2">
                        <p className="text-xs text-gray-600 dark:text-slate-300">
                            <span className="font-semibold">{studentBrain.student?.firstName} {studentBrain.student?.lastName}</span>
                            {' '}· {studentBrain.tier || 'basic'} plan
                            {studentBrain.limits?.trendNodeLimit !== null && studentBrain.limits?.trendNodeLimit !== undefined && (
                                <span> · trends shown for {studentBrain.limits.trendsShown ?? studentBrain.limits.trendNodeLimit} topics on Basic</span>
                            )}
                        </p>
                        <BrainNodeList nodes={studentBrain.data?.nodes || []} showTrends />
                    </div>
                )}
            </div>
        </section>
    );
}
