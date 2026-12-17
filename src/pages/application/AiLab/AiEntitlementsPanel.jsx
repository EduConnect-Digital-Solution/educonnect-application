import React from 'react';
import { Sparkles, Lock, Layers } from 'lucide-react';
import { StatusChip, EmptyState, CardGridSkeleton } from '@/components/patterns';
import { FEATURE_LABELS, computeQuotaStatus, formatStageLabel } from '../../../utils/aiFormat.js';

const SOURCE_LABELS = { tier: 'Plan', addon: 'Add-on', override: 'Platform override' };

/**
 * AiEntitlementsPanel — read-only view of which AI Lab features are open for a school/stage.
 * Shared by the teacher, student and parent AI Lab pages. It explains; the server enforces.
 */
export default function AiEntitlementsPanel({
    entitlements,
    loading,
    error,
    onRetry,
    stageNote,
    visibleFeatureKeys,
}) {
    if (loading) return <CardGridSkeleton />;

    if (error) {
        return (
            <div className="bg-white border border-gray-200 rounded-2xl dark:bg-slate-900 dark:border-slate-800">
                <EmptyState variant="error" title="We couldn't load AI features" description={error.message} onRetry={onRetry} />
            </div>
        );
    }

    const all = entitlements?.features ?? [];
    const features = visibleFeatureKeys ? all.filter((f) => visibleFeatureKeys.includes(f.key)) : all;

    if (!features.length) {
        return (
            <div className="bg-white border border-gray-200 rounded-2xl dark:bg-slate-900 dark:border-slate-800">
                <EmptyState title="No AI features to show" description="Your school has no AI Lab features for this view yet." />
            </div>
        );
    }

    const openCount = features.filter((f) => f.enabled).length;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 bg-white border border-gray-200 rounded-2xl p-4 dark:bg-slate-900 dark:border-slate-800">
                <Layers size={16} className="text-blue-600" />
                <span className="text-sm font-semibold text-gray-800 dark:text-slate-100">
                    Stage: {formatStageLabel(entitlements?.stage)}
                </span>
                <StatusChip tone="blue" dot={false}>{(entitlements?.tier || 'basic')} plan</StatusChip>
                <StatusChip tone={openCount ? 'green' : 'gray'}>{openCount} of {features.length} open</StatusChip>
                {entitlements?.period && (
                    <span className="text-xs text-gray-400 ml-auto">Quota period {entitlements.period} (UTC)</span>
                )}
                {stageNote && <p className="w-full text-xs text-gray-500 dark:text-slate-400">{stageNote}</p>}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {features.map((feature) => {
                    const quota = computeQuotaStatus(feature);
                    const status = feature.enabled ? 'Open' : (!feature.stageAllowed ? 'Not for this stage' : 'Not on your plan');
                    return (
                        <div key={feature.key} className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col gap-3 dark:bg-slate-900 dark:border-slate-800">
                            <div className="flex items-start justify-between gap-2">
                                <div className={`p-2 rounded-xl ${feature.enabled ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'}`}>
                                    {feature.enabled ? <Sparkles size={18} /> : <Lock size={18} />}
                                </div>
                                <StatusChip tone={feature.enabled ? 'green' : (feature.stageAllowed ? 'gray' : 'amber')}>{status}</StatusChip>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">{feature.name || FEATURE_LABELS[feature.key] || feature.key}</h3>
                                {feature.description && <p className="mt-1 text-xs text-gray-500 leading-relaxed dark:text-slate-400">{feature.description}</p>}
                            </div>
                            {feature.enabled && (
                                <div>
                                    <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
                                        <span>Monthly quota</span>
                                        <StatusChip tone={quota.tone} size="xs">{quota.label}</StatusChip>
                                    </div>
                                    {feature.monthlyQuota !== null && feature.monthlyQuota !== undefined && (
                                        <>
                                            <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden dark:bg-slate-800">
                                                <div className={`h-full ${quota.tone === 'red' ? 'bg-red-500' : quota.tone === 'amber' ? 'bg-amber-500' : 'bg-green-500'}`} style={{ width: `${quota.pct}%` }} />
                                            </div>
                                            <p className="mt-1 text-[11px] text-gray-400">{feature.used ?? 0} of {feature.monthlyQuota} used</p>
                                        </>
                                    )}
                                </div>
                            )}
                            <p className="mt-auto text-[11px] text-gray-400">Source: {SOURCE_LABELS[feature.source] || feature.source || 'Plan'}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
