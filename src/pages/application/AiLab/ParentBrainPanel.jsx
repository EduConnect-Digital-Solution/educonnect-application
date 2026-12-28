import React, { useCallback, useEffect, useState } from 'react';
import { BookOpenCheck, RefreshCw } from 'lucide-react';
import { EmptyState, StatusChip } from '@/components/patterns';
import { getParentChildBrain, getParentChildren } from './brainAPIs.js';
import { BrainNodeList } from './BrainInsightsPanel.jsx';

/**
 * Parent read-only Brain view (CP8): choose a linked child, see the deterministic
 * plain-language summary and topic labels. The server checks consent, verified
 * guardian links and visibility before returning anything.
 */
export default function ParentBrainPanel() {
    const [children, setChildren] = useState([]);
    const [loadingChildren, setLoadingChildren] = useState(true);
    const [childrenError, setChildrenError] = useState(null);
    const [selectedId, setSelectedId] = useState('');
    const [brain, setBrain] = useState(null);
    const [brainLoading, setBrainLoading] = useState(false);
    const [brainError, setBrainError] = useState(null);

    const loadChildren = useCallback(async () => {
        setLoadingChildren(true);
        setChildrenError(null);
        try {
            const list = await getParentChildren();
            setChildren(list || []);
        } catch (err) {
            setChildrenError(err);
        } finally {
            setLoadingChildren(false);
        }
    }, []);

    useEffect(() => { loadChildren(); }, [loadChildren]);

    const loadBrain = useCallback(async (studentId) => {
        if (!studentId) { setBrain(null); return; }
        setBrainLoading(true);
        setBrainError(null);
        try {
            setBrain(await getParentChildBrain(studentId));
        } catch (err) {
            setBrain(null);
            setBrainError(err);
        } finally {
            setBrainLoading(false);
        }
    }, []);

    useEffect(() => { loadBrain(selectedId); }, [selectedId, loadBrain]);

    return (
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-4 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600"><BookOpenCheck size={18} /></div>
                <div className="min-w-0">
                    <h2 className="text-base font-bold text-gray-900 dark:text-slate-100">Child Brain — read-only</h2>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                        A plain-language summary from recorded school assessment marks. Only children linked to your account are shown.
                    </p>
                </div>
                <button type="button" onClick={loadChildren}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {loadingChildren ? (
                <p className="text-xs text-gray-400">Loading children…</p>
            ) : childrenError ? (
                <EmptyState variant="error" title="We couldn't load your children" description={childrenError.message} onRetry={loadChildren} />
            ) : children.length === 0 ? (
                <EmptyState title="No linked children" description="Ask your school to verify the link to your child's account." />
            ) : (
                <div className="flex flex-wrap gap-2">
                    {children.map((child) => (
                        <button key={child.id} type="button" onClick={() => setSelectedId(child.id)}
                            className={`rounded-xl border px-3 py-2 text-left text-xs ${child.id === selectedId ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>
                            <span className="block font-semibold">{child.firstName} {child.lastName}</span>
                            <span className="block text-[11px] text-gray-400">
                                {child.studentId || 'No admission number'}{child.classRef?.name ? ` · ${child.classRef.name}` : ''}
                            </span>
                        </button>
                    ))}
                </div>
            )}

            {brainLoading && <p className="text-xs text-gray-400">Loading Brain view…</p>}
            {brainError && (
                <EmptyState variant="error" title="Brain view unavailable" description={brainError.message} onRetry={() => loadBrain(selectedId)} />
            )}
            {brain && !brainLoading && (
                <div className="space-y-3 border-t border-gray-100 pt-4 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusChip tone="gray">Read only</StatusChip>
                        <span className="text-xs text-gray-500 dark:text-slate-400">
                            {brain.student?.firstName} {brain.student?.lastName}
                            {brain.tier ? ` · ${brain.tier} plan` : ''}
                        </span>
                    </div>
                    {brain.summary && (
                        <div className="rounded-xl bg-blue-50/60 p-3 dark:bg-blue-950/30">
                            <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{brain.summary.headline}</p>
                            {(brain.summary.sentences || []).map((sentence, idx) => (
                                <p key={idx} className="mt-1 text-xs text-gray-600 dark:text-slate-300">{sentence}</p>
                            ))}
                        </div>
                    )}
                    <BrainNodeList nodes={brain.data?.nodes || []} showTrends />
                    {brain.limits?.trendNodeLimit !== null && brain.limits?.trendNodeLimit !== undefined && (
                        <p className="text-[11px] text-gray-400">
                            Trends show for {brain.limits.trendsShown ?? brain.limits.trendNodeLimit} topics on the Basic plan.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
