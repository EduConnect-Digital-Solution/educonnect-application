import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import AdminLayout from '../AdminDashboard/components/layout/AdminLayout.jsx';
import { SectionLoader } from '../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../components/patterns/toastBus.js';
import { getMessagingPolicy, saveMessagingPolicy } from './services/messagesAPI.js';

const ROLES = ['admin', 'teacher', 'parent', 'student'];
const ROLE_LABEL = { admin: 'Admin', teacher: 'Teacher', parent: 'Parent', student: 'Student' };
const SCOPES = [
  ['school', 'Whole school'],
  ['class', 'Shared class'],
  ['subject', 'Taught subject'],
  ['linked', 'Linked only']
];

const MessagingPolicyPage = () => {
  const [policies, setPolicies] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMessagingPolicy()
      .then((data) => setPolicies(data?.policies || []))
      .catch((err) => notify.error(err?.response?.data?.message || 'Could not load messaging policy.'));
  }, []);

  const get = (fromRole, toRole) => policies.find((policy) => policy.fromRole === fromRole && policy.toRole === toRole);

  const update = (fromRole, toRole, patch) => {
    setPolicies((current) => current.map((policy) => (
      policy.fromRole === fromRole && policy.toRole === toRole ? { ...policy, ...patch } : policy
    )));
  };

  const save = async () => {
    setSaving(true);
    try {
      const data = await saveMessagingPolicy(policies);
      setPolicies(data?.policies || policies);
      notify.success('Messaging policy saved.');
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not save messaging policy.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Messaging Policy</h1>
          <p className="text-xs text-gray-400 mt-1">Who may message whom, who can start a conversation, and how far the relationship reaches. Defaults are conservative; pupil-to-pupil messaging is off.</p>
        </div>
        <button onClick={save} disabled={!policies || saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"><Save size={14} /> {saving ? 'Saving…' : 'Save policy'}</button>
      </div>

      {!policies ? <SectionLoader label="Loading policy…" /> : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm dark:bg-slate-900 dark:border-slate-800">
          <table className="w-full min-w-[860px] text-left text-xs">
            <thead className="bg-gray-50 text-[10px] uppercase tracking-wide text-gray-500 dark:bg-slate-800/60">
              <tr>
                <th className="px-4 py-3">From</th>
                <th className="px-4 py-3">To</th>
                <th className="px-4 py-3">Allowed</th>
                <th className="px-4 py-3">Can start</th>
                <th className="px-4 py-3">Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {ROLES.flatMap((fromRole) => ROLES.map((toRole) => {
                const policy = get(fromRole, toRole);
                if (!policy) return null;
                return (
                  <tr key={`${fromRole}-${toRole}`} className="hover:bg-gray-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 font-bold text-gray-700 dark:text-slate-200">{ROLE_LABEL[fromRole]}</td>
                    <td className="px-4 py-2.5 text-gray-600 dark:text-slate-300">{ROLE_LABEL[toRole]}</td>
                    <td className="px-4 py-2.5"><input type="checkbox" checked={policy.enabled} onChange={(e) => update(fromRole, toRole, { enabled: e.target.checked })} /></td>
                    <td className="px-4 py-2.5"><input type="checkbox" checked={policy.canInitiate} onChange={(e) => update(fromRole, toRole, { canInitiate: e.target.checked })} /></td>
                    <td className="px-4 py-2.5">
                      <select value={policy.scope} onChange={(e) => update(fromRole, toRole, { scope: e.target.value })} className="rounded-lg border border-gray-200 px-2 py-1 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                        {SCOPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default MessagingPolicyPage;
