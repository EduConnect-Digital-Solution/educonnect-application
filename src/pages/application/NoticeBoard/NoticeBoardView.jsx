import React, { useEffect, useState } from 'react';
import {
  Flag, Megaphone, Pin, Plus, Search, ShieldAlert, Trash2, X
} from 'lucide-react';
import { Avatar } from '../../../components/patterns/index.js';
import { SectionLoader } from '../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../components/patterns/toastBus.js';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import {
  createNotice, listNoticeReports, listNotices, pinNotice, removeNotice, reportNotice, resolveNoticeReport
} from './services/noticeBoardAPIs.js';

const CATEGORY_LABELS = {
  general: 'General',
  birthday: 'Birthday',
  lost_found: 'Lost & found',
  event: 'Event',
  academic: 'Academic',
  other: 'Other'
};

const timeAgo = (value) => {
  const diff = Math.max(0, Date.now() - new Date(value).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(value).toLocaleDateString();
};

const NoticeBoardView = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [composer, setComposer] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', category: 'general', expiresAt: '' });
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('board');
  const [reports, setReports] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      setData(await listNotices({ ...(category ? { category } : {}), ...(search.trim() ? { search: search.trim() } : {}) }));
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not load the notice board.');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [category]);

  const loadReports = async () => {
    setReports(await listNoticeReports({ status: 'open' }));
  };

  useEffect(() => { if (isAdmin && tab === 'reports') loadReports().catch(() => {}); }, [isAdmin, tab]);

  const submit = async () => {
    if (!form.title.trim() || !form.body.trim()) {
      notify.error('Add a title and a message.');
      return;
    }
    setSaving(true);
    try {
      await createNotice({ ...form, files });
      notify.success('Notice posted.');
      setComposer(false);
      setForm({ title: '', body: '', category: 'general', expiresAt: '' });
      setFiles([]);
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not post the notice.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (post) => {
    const reason = window.prompt('Why should this post be removed?', isAdmin ? 'Removed by school administrator' : 'Removed by author');
    if (reason === null) return;
    try {
      await removeNotice(post.id, reason);
      notify.success('Notice removed.');
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not remove the notice.');
    }
  };

  const report = async (post) => {
    const reason = window.prompt('What is wrong with this post?');
    if (!reason) return;
    try {
      await reportNotice(post.id, reason);
      notify.success('Report sent to the school administrator.');
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not report the notice.');
    }
  };

  const togglePin = async (post) => {
    try {
      await pinNotice(post.id, !post.isPinned);
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not update the pin.');
    }
  };

  const resolve = async (report, status) => {
    try {
      await resolveNoticeReport(report.id, { status, note: status === 'dismissed' ? 'No action needed' : 'Reviewed by administrator' });
      await loadReports();
      notify.success('Report updated.');
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not update the report.');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Notice Board</h1>
          <p className="text-xs text-gray-400 mt-1">School-wide posts from staff, parents and students. Administrators can remove anything.</p>
        </div>
        <button onClick={() => setComposer(true)} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800">
          <Plus size={14} /> New notice
        </button>
      </div>

      {isAdmin && (
        <div className="mt-4 flex gap-2">
          <button onClick={() => setTab('board')} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${tab === 'board' ? 'bg-blue-100 text-blue-800' : 'text-gray-500'}`}>Board</button>
          <button onClick={() => setTab('reports')} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${tab === 'reports' ? 'bg-amber-100 text-amber-800' : 'text-gray-500'}`}>Reported posts</button>
        </div>
      )}

      {tab === 'reports' && isAdmin ? (
        <div className="mt-5 space-y-3">
          {!reports ? <SectionLoader label="Loading reports…" /> : reports.reports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">No open reports.</div>
          ) : reports.reports.map((report) => (
            <div key={report.id} className="rounded-2xl border border-amber-200 bg-white p-4 dark:bg-slate-900 dark:border-amber-900">
              <p className="text-sm font-bold text-gray-900 dark:text-white">{report.post?.title || 'Removed post'}</p>
              <p className="mt-1 text-xs text-gray-500">Reported by {report.reportedBy?.fullName} ({report.reportedBy?.role}) · {timeAgo(report.createdAt)}</p>
              <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">{report.reason}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => resolve(report, 'reviewed')} className="rounded-lg border border-gray-200 px-3 py-1.5 text-[11px] font-bold text-gray-600">Mark reviewed</button>
                <button onClick={() => resolve(report, 'dismissed')} className="rounded-lg border border-gray-200 px-3 py-1.5 text-[11px] font-bold text-gray-600">Dismiss</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(); }} placeholder="Search notices" className="w-56 rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs dark:bg-slate-900 dark:border-slate-700 dark:text-white" />
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold dark:bg-slate-900 dark:border-slate-700 dark:text-white">
              <option value="">All categories</option>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>

          {loading ? <SectionLoader label="Loading the board…" /> : (
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {(data?.posts || []).map((post) => (
                <article key={post.id} className={`rounded-2xl border bg-white p-4 shadow-sm dark:bg-slate-900 ${post.isPinned ? 'border-blue-300 dark:border-blue-800' : 'border-gray-200 dark:border-slate-800'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar name={post.author.fullName} src={post.author.avatarUrl} size={34} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-gray-800 dark:text-slate-100">{post.author.fullName}</p>
                        <p className="text-[10px] uppercase tracking-wide text-gray-400">{post.author.role} · {timeAgo(post.createdAt)}</p>
                      </div>
                    </div>
                    <span className="rounded-lg bg-gray-100 px-2 py-1 text-[9px] font-bold uppercase text-gray-500 dark:bg-slate-800">{CATEGORY_LABELS[post.category] || post.category}</span>
                  </div>

                  <h2 className="mt-3 text-sm font-extrabold text-gray-900 dark:text-white flex items-center gap-1.5">
                    {post.isPinned && <Pin size={12} className="text-blue-600" />} {post.title}
                  </h2>
                  <p className="mt-1 text-xs text-gray-600 dark:text-slate-300 whitespace-pre-line line-clamp-6">{post.body}</p>

                  {post.attachments?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {post.attachments.map((file) => (
                        <a key={file.fileId} href={file.url || '#'} target="_blank" rel="noreferrer" className="rounded-lg border border-gray-200 px-2 py-1 text-[10px] font-semibold text-blue-700 dark:border-slate-700 dark:text-blue-300">
                          {file.fileName}
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 dark:border-slate-800">
                    {(post.isMine || isAdmin) && (
                      <button onClick={() => remove(post)} className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 hover:underline"><Trash2 size={11} /> Remove</button>
                    )}
                    {isAdmin && (
                      <button onClick={() => togglePin(post)} className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 hover:underline"><Pin size={11} /> {post.isPinned ? 'Unpin' : 'Pin'}</button>
                    )}
                    {!post.isMine && (
                      <button onClick={() => report(post)} className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 hover:underline"><Flag size={11} /> Report</button>
                    )}
                    {post.openReports > 0 && isAdmin && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600"><ShieldAlert size={11} /> {post.openReports} report(s)</span>}
                  </div>
                </article>
              ))}
              {!loading && (data?.posts || []).length === 0 && (
                <div className="md:col-span-2 xl:col-span-3 rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">
                  <Megaphone className="mx-auto mb-3 text-gray-300" /> Nothing on the board yet. Post the first notice.
                </div>
              )}
            </div>
          )}
        </>
      )}

      {composer && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">Post a notice</h2>
              <button onClick={() => setComposer(false)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"><X size={16} /></button>
            </div>
            <div className="mt-4 space-y-3">
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Title" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              <div className="grid grid-cols-2 gap-2">
                <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
                <input type="date" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
              <textarea value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} rows={5} placeholder="Share the news, birthday, lost item or event…" className="w-full rounded-xl border border-gray-200 p-3 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-gray-300 p-3 text-xs font-semibold text-gray-500 dark:border-slate-700">
                {files.length ? `${files.length} file(s) selected` : 'Attach up to 3 images or PDFs'}
                <input type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={(e) => setFiles([...e.target.files].slice(0, 3))} />
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setComposer(false)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-500">Cancel</button>
              <button onClick={submit} disabled={saving} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-60">{saving ? 'Posting…' : 'Post notice'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoticeBoardView;
