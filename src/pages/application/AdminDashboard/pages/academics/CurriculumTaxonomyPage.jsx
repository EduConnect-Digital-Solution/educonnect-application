import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Archive, CheckCircle2, ChevronDown, ChevronRight, Copy, Download, FileSpreadsheet,
    GitBranch, Layers, Plus, RefreshCw, Trash2, UploadCloud, XCircle,
} from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout.jsx';
import {
    EmptyState, StatusChip, WorkbenchTable,
} from '@/components/patterns';
import { notify } from '@/components/patterns/toastBus.js';
import {
    archiveTaxonomyVersion, cloneTaxonomyVersion, createTaxonomyAlignment, createTaxonomyVersion,
    getTaxonomyTree, getTaxonomyVersions, importTaxonomyCsv, listTaxonomyAlignments,
    publishTaxonomyVersion, removeTaxonomyAlignment,
} from '../../services/aiAPIs.js';
import {
    NODE_TYPES, STAGES, STAGE_LABELS, buildTaxonomyCsvTemplate, formatStageLabel,
} from '@/utils/aiFormat.js';

const inputClass = 'w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-400 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100';
const labelClass = 'block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1';

const EMPTY_VERSION_FORM = {
    code: '',
    name: '',
    subjectName: '',
    educationStage: '',
    description: '',
};

function statusTone(status) {
    return status === 'published' ? 'green' : status === 'draft' ? 'amber' : 'gray';
}

function TreeNode({ node, depth = 0 }) {
    const [open, setOpen] = useState(true);
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    return (
        <li>
            <div
                className="flex items-start gap-2 py-2 pr-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800/60"
                style={{ paddingLeft: `${depth * 18 + 4}px` }}
            >
                <button
                    type="button"
                    onClick={() => hasChildren && setOpen((v) => !v)}
                    className={`mt-0.5 p-0.5 rounded text-gray-400 ${hasChildren ? 'hover:bg-gray-100 dark:hover:bg-slate-700' : 'invisible'}`}
                    aria-label={open ? 'Collapse node' : 'Expand node'}
                >
                    {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                </button>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-gray-500 dark:text-slate-400">{node.code}</span>
                        <StatusChip tone={node.nodeType === 'subject' ? 'blue' : node.nodeType === 'skill' ? 'purple' : 'gray'} dot={false} size="xs">
                            {node.nodeType}
                        </StatusChip>
                        {node.gradeLabel && <span className="text-[11px] font-semibold text-gray-400">{node.gradeLabel}</span>}
                        {node.status === 'archived' && <StatusChip tone="gray" size="xs">archived</StatusChip>}
                    </div>
                    <p className="text-sm text-gray-800 dark:text-slate-100 break-words">{node.title}</p>
                    {node.prerequisites?.length > 0 && (
                        <p className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-300">
                            Requires: {node.prerequisites.map((p) => `${p.code} (${p.strength})`).join(', ')}
                        </p>
                    )}
                </div>
            </div>
            {hasChildren && open && (
                <ul>
                    {node.children.map((child) => <TreeNode key={child.id} node={child} depth={depth + 1} />)}
                </ul>
            )}
        </li>
    );
}

export default function CurriculumTaxonomyPage() {
    const [versions, setVersions] = useState([]);
    const [versionsLoading, setVersionsLoading] = useState(true);
    const [versionsError, setVersionsError] = useState(null);

    const [alignments, setAlignments] = useState([]);
    const [alignmentsLoading, setAlignmentsLoading] = useState(true);
    const [alignmentsError, setAlignmentsError] = useState(null);

    const [selectedId, setSelectedId] = useState(null);
    const [selectedTree, setSelectedTree] = useState(null);
    const [treeLoading, setTreeLoading] = useState(false);
    const [treeError, setTreeError] = useState(null);
    const [actionBusy, setActionBusy] = useState('');

    const [showCreate, setShowCreate] = useState(false);
    const [versionForm, setVersionForm] = useState(EMPTY_VERSION_FORM);
    const [creating, setCreating] = useState(false);

    const [importFile, setImportFile] = useState(null);
    const [importResult, setImportResult] = useState(null);
    const [importBusy, setImportBusy] = useState('');
    const [importError, setImportError] = useState(null);
    const [checkedFile, setCheckedFile] = useState(null);

    const [alignmentForm, setAlignmentForm] = useState({ curriculumVersionId: '', educationStage: '' });
    const [aligning, setAligning] = useState(false);
    const [removingId, setRemovingId] = useState('');

    const loadVersions = useCallback(async () => {
        setVersionsLoading(true);
        setVersionsError(null);
        try {
            setVersions(await getTaxonomyVersions());
        } catch (err) {
            setVersionsError(err);
        } finally {
            setVersionsLoading(false);
        }
    }, []);

    const loadAlignments = useCallback(async () => {
        setAlignmentsLoading(true);
        setAlignmentsError(null);
        try {
            setAlignments(await listTaxonomyAlignments());
        } catch (err) {
            setAlignmentsError(err);
        } finally {
            setAlignmentsLoading(false);
        }
    }, []);

    useEffect(() => { loadVersions(); loadAlignments(); }, [loadVersions, loadAlignments]);

    const loadTree = useCallback(async (versionId) => {
        if (!versionId) { setSelectedTree(null); return; }
        setTreeLoading(true);
        setTreeError(null);
        try {
            setSelectedTree(await getTaxonomyTree(versionId));
        } catch (err) {
            setSelectedTree(null);
            setTreeError(err);
        } finally {
            setTreeLoading(false);
        }
    }, []);

    useEffect(() => {
        setImportFile(null);
        setImportResult(null);
        setImportError(null);
        setCheckedFile(null);
        loadTree(selectedId);
    }, [selectedId, loadTree]);

    const selectedVersion = useMemo(
        () => versions.find((v) => v.id === selectedId) || selectedTree?.version || null,
        [versions, selectedId, selectedTree]
    );

    const publishedVersions = useMemo(
        () => versions.filter((v) => v.status === 'published'),
        [versions]
    );

    const canWrite = selectedVersion?.scope === 'school' && selectedVersion?.status !== 'archived';
    const isDraft = canWrite && selectedVersion?.status === 'draft';

    const refreshAll = async () => {
        await Promise.all([loadVersions(), loadAlignments()]);
        if (selectedId) await loadTree(selectedId);
        notify.info('Curriculum data refreshed.');
    };

    const handleCreateVersion = async (event) => {
        event.preventDefault();
        setCreating(true);
        try {
            const payload = {
                code: versionForm.code.trim(),
                name: versionForm.name.trim(),
                subjectName: versionForm.subjectName.trim(),
                description: versionForm.description.trim() || undefined,
            };
            if (versionForm.educationStage) payload.educationStage = versionForm.educationStage;
            const created = await createTaxonomyVersion(payload);
            notify.success(`Created ${created.code} v${created.version}.`);
            setVersionForm(EMPTY_VERSION_FORM);
            setShowCreate(false);
            await loadVersions();
            setSelectedId(created.id);
        } catch (err) {
            notify.error(err.message);
        } finally {
            setCreating(false);
        }
    };

    const runVersionAction = async (action, successMessage) => {
        if (!selectedVersion) return;
        setActionBusy(action);
        try {
            if (action === 'publish') await publishTaxonomyVersion(selectedVersion.id);
            else if (action === 'archive') await archiveTaxonomyVersion(selectedVersion.id);
            else if (action === 'clone') {
                const cloned = await cloneTaxonomyVersion(selectedVersion.id, {});
                notify.success(`Cloned to ${cloned.code} v${cloned.version} (draft).`);
                await loadVersions();
                setSelectedId(cloned.id);
                return;
            }
            notify.success(successMessage);
            await Promise.all([loadVersions(), loadTree(selectedVersion.id)]);
        } catch (err) {
            notify.error(err.message);
        } finally {
            setActionBusy('');
        }
    };

    const downloadTemplate = () => {
        const blob = new Blob([buildTaxonomyCsvTemplate()], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'curriculum-taxonomy-template.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    const runImport = async (dryRun) => {
        if (!selectedVersion || !importFile) return;
        setImportBusy(dryRun ? 'check' : 'commit');
        setImportError(null);
        try {
            const result = await importTaxonomyCsv(selectedVersion.id, importFile, { dryRun });
            if (dryRun) {
                setImportResult(result);
                setCheckedFile(importFile);
                if (result.valid) notify.success('Check passed. Review the preview, then import.');
                else notify.error('The file has errors. Fix them before importing.');
            } else {
                notify.success(`Imported ${result.createdNodes ?? 0} nodes and ${result.createdEdges ?? 0} prerequisite links.`);
                setImportResult(result);
                setImportFile(null);
                setCheckedFile(null);
                await Promise.all([loadVersions(), loadTree(selectedVersion.id)]);
            }
        } catch (err) {
            setImportError(err.message);
            notify.error(err.message);
        } finally {
            setImportBusy('');
        }
    };

    const handleAlign = async (event) => {
        event.preventDefault();
        if (!alignmentForm.curriculumVersionId) return;
        setAligning(true);
        try {
            const payload = { curriculumVersionId: alignmentForm.curriculumVersionId };
            if (alignmentForm.educationStage) payload.educationStage = alignmentForm.educationStage;
            await createTaxonomyAlignment(payload);
            notify.success('Curriculum aligned to your school.');
            setAlignmentForm({ curriculumVersionId: '', educationStage: '' });
            await loadAlignments();
        } catch (err) {
            notify.error(err.message);
        } finally {
            setAligning(false);
        }
    };

    const handleRemoveAlignment = async (alignmentId) => {
        setRemovingId(alignmentId);
        try {
            await removeTaxonomyAlignment(alignmentId);
            notify.success('Alignment removed.');
            await loadAlignments();
        } catch (err) {
            notify.error(err.message);
        } finally {
            setRemovingId('');
        }
    };

    const versionColumns = [
        {
            id: 'code',
            header: 'Code',
            accessor: (v) => v.code,
            render: (v) => (
                <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-gray-900 dark:text-slate-100">{v.code} <span className="text-gray-400">v{v.version}</span></p>
                    <p className="text-[11px] text-gray-400 truncate">{v.subjectName}</p>
                </div>
            ),
            sortable: true,
        },
        { id: 'name', header: 'Name', accessor: (v) => v.name, render: (v) => <span className="text-sm text-gray-800 dark:text-slate-100">{v.name}</span>, sortable: true },
        {
            id: 'scope', header: 'Scope', accessor: (v) => v.scope, sortable: true,
            render: (v) => <StatusChip tone={v.scope === 'platform' ? 'blue' : 'purple'} dot={false} size="xs">{v.scope}</StatusChip>,
        },
        { id: 'stage', header: 'Stage', accessor: (v) => v.educationStage || '', render: (v) => <span className="text-xs text-gray-600 dark:text-slate-300">{formatStageLabel(v.educationStage)}</span> },
        {
            id: 'status', header: 'Status', accessor: (v) => v.status, sortable: true,
            render: (v) => <StatusChip tone={statusTone(v.status)} size="xs">{v.status}</StatusChip>,
        },
    ];

    const alignmentColumns = [
        {
            id: 'curriculum', header: 'Curriculum', accessor: (a) => `${a.curriculumVersion?.code || ''} v${a.curriculumVersion?.version || ''}`,
            render: (a) => (
                <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{a.curriculumVersion?.name || 'Curriculum'}</p>
                    <p className="text-[11px] font-mono text-gray-400">{a.curriculumVersion?.code} v{a.curriculumVersion?.version}</p>
                </div>
            ),
        },
        { id: 'subject', header: 'Subject', accessor: (a) => a.subject?.name || 'School-wide', render: (a) => <span className="text-xs text-gray-600 dark:text-slate-300">{a.subject?.name || 'School-wide'}</span> },
        { id: 'stage', header: 'Stage', accessor: (a) => a.educationStage || '', render: (a) => <span className="text-xs text-gray-600 dark:text-slate-300">{formatStageLabel(a.educationStage || a.curriculumVersion?.educationStage)}</span> },
        {
            id: 'actions', header: '', accessor: null,
            render: (a) => (
                <button
                    type="button"
                    disabled={removingId === a.id}
                    onClick={(e) => { e.stopPropagation(); handleRemoveAlignment(a.id); }}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                    <Trash2 size={12} /> {removingId === a.id ? 'Removing…' : 'Remove'}
                </button>
            ),
        },
    ];

    return (
        <AdminLayout>
            <div className="max-w-6xl mx-auto px-2 py-4 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 shrink-0 dark:bg-blue-950/40 dark:text-blue-300">
                            <Layers size={20} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Curriculum &amp; taxonomy</h1>
                            <p className="text-sm text-gray-500 mt-1 dark:text-slate-400">
                                Subject → topic → subtopic → concept → skill. Draft versions are editable; published versions are immutable — clone to a new draft to revise.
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

                {/* Create version */}
                {showCreate && (
                    <form onSubmit={handleCreateVersion} className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3 dark:bg-slate-900 dark:border-slate-800">
                        <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">New curriculum version</h2>
                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className={labelClass} htmlFor="tax-code">Code</label>
                                <input id="tax-code" required maxLength={80} value={versionForm.code} onChange={(e) => setVersionForm((f) => ({ ...f, code: e.target.value }))} className={inputClass} placeholder="e.g. JSS-MATH" />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="tax-name">Name</label>
                                <input id="tax-name" required minLength={2} maxLength={160} value={versionForm.name} onChange={(e) => setVersionForm((f) => ({ ...f, name: e.target.value }))} className={inputClass} placeholder="e.g. JSS Mathematics" />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="tax-subject">Subject name</label>
                                <input id="tax-subject" required maxLength={120} value={versionForm.subjectName} onChange={(e) => setVersionForm((f) => ({ ...f, subjectName: e.target.value }))} className={inputClass} placeholder="e.g. Mathematics" />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="tax-stage">Education stage (optional)</label>
                                <select id="tax-stage" value={versionForm.educationStage} onChange={(e) => setVersionForm((f) => ({ ...f, educationStage: e.target.value }))} className={inputClass}>
                                    <option value="">School default</option>
                                    {STAGES.map((stage) => <option key={stage} value={stage}>{STAGE_LABELS[stage]}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className={labelClass} htmlFor="tax-desc">Description (optional)</label>
                            <textarea id="tax-desc" rows={2} maxLength={1000} value={versionForm.description} onChange={(e) => setVersionForm((f) => ({ ...f, description: e.target.value }))} className={inputClass} placeholder="What this version covers and its verified source." />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button type="submit" disabled={creating} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                                <Plus size={14} /> {creating ? 'Creating…' : 'Create draft'}
                            </button>
                            <button type="button" onClick={() => { setShowCreate(false); setVersionForm(EMPTY_VERSION_FORM); }} className="rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-slate-800 dark:text-slate-300">
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                {/* Versions */}
                <section className="space-y-3">
                    <div>
                        <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">Curriculum versions</h2>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Published platform curricula are readable; your school drafts are editable. Select a row to open its tree.</p>
                    </div>
                    <WorkbenchTable
                        title="Curriculum versions"
                        storageKey="admin-curriculum-versions"
                        columns={versionColumns}
                        rows={versions}
                        rowKey={(v) => v.id}
                        loading={versionsLoading}
                        error={versionsError ? versionsError.message : null}
                        onRetry={loadVersions}
                        onRowClick={(v) => setSelectedId(v.id)}
                        searchPlaceholder="Search code, name, subject…"
                        searchKeys={['code', 'name', 'subjectName']}
                        filters={[
                            { id: 'scope', label: 'Scope', options: [{ value: 'platform', label: 'Platform' }, { value: 'school', label: 'School' }], getValue: (v) => v.scope },
                            { id: 'status', label: 'Status', options: [{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }, { value: 'archived', label: 'Archived' }], getValue: (v) => v.status },
                        ]}
                        primaryAction={{ label: 'New version', icon: Plus, onClick: () => setShowCreate(true) }}
                        emptyState={{
                            title: 'No curriculum versions yet',
                            description: 'Create a school draft or wait for a published platform curriculum. Topics must come from a verified curriculum, never invented.',
                        }}
                    />
                </section>

                {/* Selected version detail */}
                {selectedVersion && (
                    <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-4 dark:bg-slate-900 dark:border-slate-800">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-base font-extrabold text-gray-900 dark:text-slate-100">{selectedVersion.name}</h2>
                                    <StatusChip tone={statusTone(selectedVersion.status)}>{selectedVersion.status}</StatusChip>
                                    <StatusChip tone={selectedVersion.scope === 'platform' ? 'blue' : 'purple'} dot={false}>{selectedVersion.scope}</StatusChip>
                                </div>
                                <p className="text-xs text-gray-500 mt-1 dark:text-slate-400">
                                    <span className="font-mono">{selectedVersion.code}</span> · v{selectedVersion.version} · {selectedVersion.subjectName} · {formatStageLabel(selectedVersion.educationStage)}
                                </p>
                                {selectedVersion.description && <p className="text-xs text-gray-500 mt-1 dark:text-slate-400">{selectedVersion.description}</p>}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {isDraft && (
                                    <button
                                        type="button"
                                        disabled={Boolean(actionBusy)}
                                        onClick={() => runVersionAction('publish', 'Curriculum version published.')}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50"
                                    >
                                        <CheckCircle2 size={14} /> {actionBusy === 'publish' ? 'Publishing…' : 'Publish'}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={Boolean(actionBusy)}
                                    onClick={() => runVersionAction('clone', '')}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-slate-800 dark:text-slate-200"
                                >
                                    <Copy size={14} /> {actionBusy === 'clone' ? 'Cloning…' : 'Clone to draft'}
                                </button>
                                {canWrite && (
                                    <button
                                        type="button"
                                        disabled={Boolean(actionBusy)}
                                        onClick={() => runVersionAction('archive', 'Curriculum version archived.')}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                                    >
                                        <Archive size={14} /> {actionBusy === 'archive' ? 'Archiving…' : 'Archive'}
                                    </button>
                                )}
                            </div>
                        </div>

                        {treeLoading ? (
                            <p className="text-xs text-gray-400 py-6 text-center">Loading the curriculum tree…</p>
                        ) : treeError ? (
                            <EmptyState variant="error" description={treeError.message} onRetry={() => loadTree(selectedVersion.id)} />
                        ) : (
                            <>
                                <div className="flex flex-wrap gap-2 text-[11px] text-gray-500 dark:text-slate-400">
                                    <span className="rounded-lg bg-gray-50 px-2 py-1 dark:bg-slate-800">{selectedTree?.nodeCount ?? 0} active nodes</span>
                                    <span className="rounded-lg bg-gray-50 px-2 py-1 dark:bg-slate-800">{selectedTree?.edgeCount ?? 0} prerequisite links</span>
                                </div>
                                {selectedTree?.tree?.length ? (
                                    <ul className="border border-gray-100 rounded-xl p-2 dark:border-slate-800">
                                        {selectedTree.tree.map((node) => <TreeNode key={node.id} node={node} />)}
                                    </ul>
                                ) : (
                                    <EmptyState
                                        compact
                                        title="No nodes yet"
                                        description="Import a verified CSV (check-first) to build this draft, or clone a published version to edit."
                                    />
                                )}
                            </>
                        )}

                        {/* Import (draft only) */}
                        {isDraft && (
                            <div className="border-t border-gray-100 pt-4 space-y-3 dark:border-slate-800">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">Import curriculum (check-first)</h3>
                                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                                            CSV columns: code, node_type ({NODE_TYPES.join(', ')}), title, parent_code, description, education_stage, grade_label, sort_order, prerequisite_codes. The check never writes; import only runs after a valid check.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={downloadTemplate}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-slate-800 dark:text-slate-200"
                                    >
                                        <Download size={14} /> CSV template
                                    </button>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200">
                                        <FileSpreadsheet size={14} />
                                        {importFile ? importFile.name : 'Choose CSV file'}
                                        <input
                                            type="file"
                                            accept=".csv,text/csv"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] || null;
                                                setImportFile(file);
                                                setImportResult(null);
                                                setCheckedFile(null);
                                                setImportError(null);
                                            }}
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        disabled={!importFile || Boolean(importBusy)}
                                        onClick={() => runImport(true)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        <UploadCloud size={14} /> {importBusy === 'check' ? 'Checking…' : 'Check file'}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!importFile || checkedFile !== importFile || !importResult?.valid || Boolean(importBusy)}
                                        onClick={() => runImport(false)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50"
                                    >
                                        <GitBranch size={14} /> {importBusy === 'commit' ? 'Importing…' : 'Import checked file'}
                                    </button>
                                </div>

                                {importError && (
                                    <p className="flex items-start gap-1.5 text-xs text-red-600"><XCircle size={14} className="mt-0.5 shrink-0" /> {importError}</p>
                                )}

                                {importResult && (
                                    <div className={`rounded-xl border p-3 text-xs space-y-2 ${importResult.valid || importResult.dryRun === false ? 'border-green-200 bg-green-50/60' : 'border-red-200 bg-red-50/60'}`}>
                                        <p className="flex items-center gap-1.5 font-bold text-gray-800 dark:text-slate-100">
                                            {importResult.valid ? <CheckCircle2 size={14} className="text-green-600" /> : <XCircle size={14} className="text-red-600" />}
                                            {importResult.dryRun ? 'Check result' : 'Import completed'}
                                            {importResult.summary && (
                                                <span className="font-normal text-gray-500">
                                                    · {importResult.summary.nodeCount ?? 0} nodes, {importResult.summary.edgeCount ?? 0} prerequisite links
                                                </span>
                                            )}
                                        </p>
                                        {importResult.errors?.length > 0 && (
                                            <ul className="list-disc pl-5 text-red-700 space-y-0.5 max-h-48 overflow-y-auto">
                                                {importResult.errors.slice(0, 30).map((err, idx) => (
                                                    <li key={idx}>{typeof err === 'string' ? err : `${err.field ? `${err.field}: ` : ''}${err.message || err.error || JSON.stringify(err)}`}</li>
                                                ))}
                                            </ul>
                                        )}
                                        {importResult.preview?.nodes?.length > 0 && (
                                            <div>
                                                <p className="font-semibold text-gray-600 dark:text-slate-300 mb-1">Preview (first {importResult.preview.nodes.length})</p>
                                                <div className="max-h-44 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 font-mono text-[11px] text-gray-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 space-y-0.5">
                                                    {importResult.preview.nodes.map((n, i) => (
                                                        <p key={i}>{n.nodeType} · {n.code} · {n.title}{n.parentCode ? ` (parent ${n.parentCode})` : ''}</p>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                )}

                {/* School alignment */}
                <section className="space-y-3">
                    <div>
                        <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">Aligned curricula</h2>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Published platform or school versions your school uses.</p>
                    </div>

                    <form onSubmit={handleAlign} className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-wrap items-end gap-3 dark:bg-slate-900 dark:border-slate-800">
                        <div className="min-w-[220px] flex-1">
                            <label className={labelClass} htmlFor="align-version">Published curriculum</label>
                            <select
                                id="align-version"
                                value={alignmentForm.curriculumVersionId}
                                onChange={(e) => setAlignmentForm((f) => ({ ...f, curriculumVersionId: e.target.value }))}
                                className={inputClass}
                                required
                            >
                                <option value="">Select a published version…</option>
                                {publishedVersions.map((v) => (
                                    <option key={v.id} value={v.id}>{v.scope === 'platform' ? 'Platform' : 'School'} · {v.code} v{v.version} — {v.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="min-w-[180px]">
                            <label className={labelClass} htmlFor="align-stage">Stage (optional)</label>
                            <select
                                id="align-stage"
                                value={alignmentForm.educationStage}
                                onChange={(e) => setAlignmentForm((f) => ({ ...f, educationStage: e.target.value }))}
                                className={inputClass}
                            >
                                <option value="">Use curriculum stage</option>
                                {STAGES.map((stage) => <option key={stage} value={stage}>{STAGE_LABELS[stage]}</option>)}
                            </select>
                        </div>
                        <button
                            type="submit"
                            disabled={aligning || !alignmentForm.curriculumVersionId}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            <Plus size={14} /> {aligning ? 'Aligning…' : 'Align curriculum'}
                        </button>
                    </form>

                    <WorkbenchTable
                        title="Curriculum alignments"
                        storageKey="admin-curriculum-alignments"
                        columns={alignmentColumns}
                        rows={alignments}
                        rowKey={(a) => a.id}
                        loading={alignmentsLoading}
                        error={alignmentsError ? alignmentsError.message : null}
                        onRetry={loadAlignments}
                        searchPlaceholder="Search curriculum…"
                        searchKeys={[(a) => a.curriculumVersion?.name, (a) => a.curriculumVersion?.code]}
                        emptyState={{
                            title: 'No aligned curricula',
                            description: 'Align a published curriculum above once one is available.',
                        }}
                    />
                </section>
            </div>
        </AdminLayout>
    );
}
