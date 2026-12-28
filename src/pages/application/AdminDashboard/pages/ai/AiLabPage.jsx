import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Clock, Cpu, RefreshCw, ShieldAlert, Sparkles, Wallet } from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout.jsx';
import { CardGridSkeleton, EmptyState, StatusChip, WorkbenchTable, pushToast } from '@/components/patterns';
import { useEntitlements } from '../../../../../contexts/EntitlementsContext.jsx';
import AiEntitlementsPanel from '../../../AiLab/AiEntitlementsPanel.jsx';
import TeacherBrainPanel from '../../../AiLab/TeacherBrainPanel.jsx';
import BrainInsightsPanel from '../../../AiLab/BrainInsightsPanel.jsx';
import { getAdminAiStatus, getAdminAiUsage } from '../../services/aiAPIs.js';
import { FEATURE_LABELS, currentPeriodUtc, formatMicroUsd } from '../../../../../utils/aiFormat.js';

function StatCard({ icon: Icon, label, value, hint, tone = 'blue' }) {
    const toneClass = {
        blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300',
        green: 'bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-300',
        amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300',
        red: 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300',
    }[tone];
    return (
        <div className="bg-white border border-gray-200 rounded-2xl p-4 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{label}</span>
                <span className={`p-1.5 rounded-lg ${toneClass}`}><Icon size={15} /></span>
            </div>
            <p className="mt-2 text-lg font-extrabold text-gray-900 dark:text-slate-100 break-words">{value}</p>
            {hint && <p className="mt-1 text-[11px] text-gray-400">{hint}</p>}
        </div>
    );
}

export default function AdminAiLabPage() {
    const entitlements = useEntitlements();
    const [status, setStatus] = useState(null);
    const [statusLoading, setStatusLoading] = useState(true);
    const [statusError, setStatusError] = useState(null);
    const [period, setPeriod] = useState(currentPeriodUtc());
    const [usage, setUsage] = useState(null);
    const [usageLoading, setUsageLoading] = useState(true);
    const [usageError, setUsageError] = useState(null);

    const loadStatus = useCallback(async () => {
        setStatusLoading(true);
        setStatusError(null);
        try {
            setStatus(await getAdminAiStatus());
        } catch (err) {
            setStatusError(err);
        } finally {
            setStatusLoading(false);
        }
    }, []);

    const loadUsage = useCallback(async (forPeriod) => {
        setUsageLoading(true);
        setUsageError(null);
        try {
            setUsage(await getAdminAiUsage(forPeriod));
        } catch (err) {
            setUsageError(err);
        } finally {
            setUsageLoading(false);
        }
    }, []);

    useEffect(() => { loadStatus(); }, [loadStatus]);
    useEffect(() => { loadUsage(period); }, [loadUsage, period]);

    const featureRows = useMemo(() => (
        Object.entries(usage?.byFeature || {}).map(([featureKey, row]) => ({ featureKey, ...row }))
    ), [usage]);

    const refreshAll = () => {
        loadStatus();
        loadUsage(period);
        entitlements.refresh();
        pushToast({ message: 'Refreshed AI Lab data', type: 'info' });
    };

    const columns = [
        {
            id: 'feature', header: 'Feature', accessor: (r) => FEATURE_LABELS[r.featureKey] || r.featureKey,
            render: (r) => <span className="font-semibold text-gray-900 dark:text-slate-100">{FEATURE_LABELS[r.featureKey] || r.featureKey}</span>,
        },
        { id: 'calls', header: 'Calls', accessor: (r) => r.calls, sortable: true },
        { id: 'succeeded', header: 'Succeeded', accessor: (r) => r.succeeded, sortable: true },
        { id: 'failed', header: 'Failed', accessor: (r) => r.failed, sortable: true },
        { id: 'blocked', header: 'Blocked', accessor: (r) => r.blocked, sortable: true },
        { id: 'inputTokens', header: 'Input tokens', accessor: (r) => r.inputTokens, sortable: true },
        { id: 'outputTokens', header: 'Output tokens', accessor: (r) => r.outputTokens, sortable: true },
        { id: 'cost', header: 'Est. cost', accessor: (r) => formatMicroUsd(r.estimatedCostMicros), sortable: false },
    ];

    return (
        <AdminLayout>
            <div className="max-w-6xl mx-auto px-2 py-4 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 shrink-0 dark:bg-blue-950/40 dark:text-blue-300">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">AI Lab</h1>
                            <p className="text-sm text-gray-500 mt-1 dark:text-slate-400">
                                Your school&apos;s AI plan, gateway status and metered usage. Spending ceilings and switches are
                                managed by the platform; this view is read-only.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={refreshAll}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200"
                    >
                        <RefreshCw size={13} /> Refresh
                    </button>
                </div>

                {/* Gateway status */}
                <section className="space-y-3">
                    <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">Gateway status</h2>
                    {statusLoading ? <CardGridSkeleton /> : statusError ? (
                        <div className="bg-white border border-gray-200 rounded-2xl dark:bg-slate-900 dark:border-slate-800">
                            <EmptyState variant="error" description={statusError.message} onRetry={loadStatus} />
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-wrap items-center gap-2">
                                <StatusChip tone={status.effectiveEnabled ? 'green' : 'red'}>
                                    {status.effectiveEnabled ? 'AI enabled' : 'AI disabled'}
                                </StatusChip>
                                {status.globalKillSwitch && <StatusChip tone="red">Platform kill switch on</StatusChip>}
                                {status.schoolKillSwitch && <StatusChip tone="amber">School switch off</StatusChip>}
                                {!status.aiEnabled && <StatusChip tone="gray">School not opted in</StatusChip>}
                            </div>
                            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                <StatCard
                                    icon={Cpu}
                                    label="Default model"
                                    value={status.defaultModel || '—'}
                                    hint={`Provider: ${status.defaultProvider || '—'}`}
                                    tone="blue"
                                />
                                <StatCard
                                    icon={Wallet}
                                    label="Monthly spend ceiling"
                                    value={status.monthlySpendCeilingMicros === null || status.monthlySpendCeilingMicros === undefined
                                        ? 'Not set'
                                        : formatMicroUsd(status.monthlySpendCeilingMicros)}
                                    hint={`Alert at ${status.alertThresholdPct ?? '—'}% of ceiling`}
                                    tone="green"
                                />
                                <StatCard
                                    icon={Clock}
                                    label="Log retention"
                                    value={`${status.logRetentionDays ?? '—'} days`}
                                    hint="Prompt and output logs are purged after this window"
                                    tone="amber"
                                />
                                <StatCard
                                    icon={ShieldAlert}
                                    label="School AI opt-in"
                                    value={status.aiEnabled ? 'On' : 'Off'}
                                    hint="Managed by EduConnect platform staff"
                                    tone={status.aiEnabled ? 'green' : 'amber'}
                                />
                            </div>
                        </>
                    )}
                </section>

                {/* Usage */}
                <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">Usage this period</h2>
                        <label className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                            Period
                            <input
                                type="month"
                                value={period}
                                onChange={(e) => e.target.value && setPeriod(e.target.value)}
                                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200"
                            />
                        </label>
                    </div>

                    {usage?.alertTriggered && (
                        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                            <ShieldAlert size={15} className="mt-0.5 shrink-0" />
                            <span>
                                Estimated spend has reached {usage.spendPct}% of the monthly ceiling
                                ({usage.totals?.estimatedCostMicros ? formatMicroUsd(usage.totals.estimatedCostMicros) : '$0.00'}). Calls stop when the ceiling is reached.
                            </span>
                        </div>
                    )}

                    {usageLoading && !usage ? <CardGridSkeleton /> : usageError ? (
                        <div className="bg-white border border-gray-200 rounded-2xl dark:bg-slate-900 dark:border-slate-800">
                            <EmptyState variant="error" description={usageError.message} onRetry={() => loadUsage(period)} />
                        </div>
                    ) : usage && (
                        <>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                                <StatCard icon={Activity} label="Calls" value={usage.totals?.calls ?? 0} hint={`${usage.totals?.succeeded ?? 0} succeeded · ${usage.totals?.failed ?? 0} failed`} />
                                <StatCard icon={ShieldAlert} label="Blocked" value={usage.totals?.blocked ?? 0} hint="Rejected by opt-in, quota, ceiling or kill switch" tone="amber" />
                                <StatCard icon={Cpu} label="Tokens" value={Number(usage.totals?.inputTokens ?? 0) + Number(usage.totals?.outputTokens ?? 0)} hint={`${usage.totals?.inputTokens ?? 0} in · ${usage.totals?.outputTokens ?? 0} out`} tone="green" />
                                <StatCard
                                    icon={Wallet}
                                    label="Estimated cost"
                                    value={formatMicroUsd(usage.totals?.estimatedCostMicros)}
                                    hint={usage.spendPct !== null && usage.spendPct !== undefined
                                        ? `${usage.spendPct}% of ceiling`
                                        : 'No ceiling set'}
                                    tone={usage.alertTriggered ? 'red' : 'blue'}
                                />
                            </div>

                            <WorkbenchTable
                                title="AI usage by feature"
                                storageKey="admin-ai-usage-by-feature"
                                columns={columns}
                                rows={featureRows}
                                rowKey={(r) => r.featureKey}
                                loading={usageLoading}
                                searchPlaceholder="Search features…"
                                searchKeys={['featureKey']}
                                emptyState={{
                                    title: 'No AI calls this period',
                                    description: 'Usage appears here once an AI feature calls the gateway for your school.',
                                }}
                            />
                        </>
                    )}
                </section>

                {/* Entitlements */}
                <section className="space-y-3">
                    <div>
                        <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">Plan and features</h2>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                            What your school plan and stage allow. The server enforces every feature; this panel only explains it.
                        </p>
                    </div>
                    <AiEntitlementsPanel
                        entitlements={entitlements.data}
                        loading={entitlements.loading && !entitlements.data}
                        error={entitlements.error}
                        onRetry={entitlements.refresh}
                    />
                </section>

                {/* Student Brain views (CP8) */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">Student Brain</h2>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                            School-wide assessments, question tagging, marking imports and class/pupil views.
                        </p>
                    </div>
                    <TeacherBrainPanel base="/api/admin/brain" />
                    <BrainInsightsPanel base="/api/admin/brain" />
                </section>
            </div>
        </AdminLayout>
    );
}
