import React, { useEffect, useState } from 'react';
import { BellRing, KeyRound, Save } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../../components/patterns/toastBus.js';
import { changeStudentPassword, getStudentSettings, updateStudentSettings } from '../services/studentAPIs.js';

const GROUPS = [
  { key: 'comments', label: 'Comments', description: 'Updates when teachers or parents comment on your work.', categories: ['messages', 'feedback'] },
  { key: 'tags', label: 'Tags', description: 'Be notified when you are mentioned in messages or reports.', categories: ['mentions'] },
  { key: 'reminders', label: 'Reminders', description: 'Assignment, attendance and fee reminders.', categories: ['assignments', 'attendance', 'fees'] },
  { key: 'activity', label: 'More activity about you', description: 'Grades, announcements and school events.', categories: ['grades', 'announcements', 'events', 'notices'] }
];

const CHANNELS = [
  { key: 'push', label: 'Push' },
  { key: 'email', label: 'Email' },
  { key: 'sms', label: 'SMS', hint: 'No SMS credits are available yet.' }
];

const StudentSettingsPage = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [changing, setChanging] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setSettings(await getStudentSettings()); }
    catch (err) { notify.error(err?.response?.data?.message || 'Could not load settings.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const groupValue = (group, channel) => {
    const values = group.categories.map((category) => settings?.notifications?.[category]?.[channel]);
    return values.length > 0 && values.every(Boolean);
  };

  const toggle = (group, channel) => {
    const next = !groupValue(group, channel);
    setSettings((current) => {
      const notifications = { ...(current.notifications || {}) };
      for (const category of group.categories) {
        notifications[category] = { ...(notifications[category] || {}), [channel]: next };
      }
      return { ...current, notifications };
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      await updateStudentSettings({ notifications: settings.notifications });
      notify.success('Notification preferences saved.');
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not save preferences.');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      notify.error('The two new passwords do not match.');
      return;
    }
    setChanging(true);
    try {
      await changeStudentPassword(passwords);
      notify.success('Password updated.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not change the password.');
    } finally {
      setChanging(false);
    }
  };

  return (
    <StudentLayout>
      <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Account Security &amp; Settings</h1>
      <p className="text-xs text-gray-400 mt-1">Update your password and choose how the school contacts you.</p>

      {loading ? <SectionLoader label="Loading settings…" /> : (
        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-extrabold text-gray-900 dark:text-white"><KeyRound size={16} /> Update password</div>
            <div className="mt-4 space-y-3">
              {[
                ['currentPassword', 'Current password'],
                ['newPassword', 'New password'],
                ['confirmPassword', 'Confirm new password']
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</label>
                  <input
                    type="password"
                    value={passwords[key]}
                    onChange={(e) => setPasswords((current) => ({ ...current, [key]: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-400 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  />
                </div>
              ))}
              <button onClick={savePassword} disabled={changing} className="w-full rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">
                {changing ? 'Saving…' : 'Save changes'}
              </button>
              <p className="text-[11px] text-gray-400">Use at least 8 characters with an uppercase letter, a number and a special character.</p>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-extrabold text-gray-900 dark:text-white"><BellRing size={16} /> Notification preferences</div>
            <p className="mt-1 text-[11px] text-gray-400">Important account alerts may still be sent outside these settings.</p>

            <div className="mt-4 divide-y divide-gray-100 dark:divide-slate-800">
              {GROUPS.map((group) => (
                <div key={group.key} className="py-4">
                  <p className="text-sm font-bold text-gray-800 dark:text-slate-100">{group.label}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{group.description}</p>
                  <div className="mt-2 flex flex-wrap gap-4">
                    {CHANNELS.map((channel) => (
                      <label key={channel.key} className="flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={groupValue(group, channel.key)}
                          onChange={() => toggle(group, channel.key)}
                          className="h-4 w-4 rounded border-gray-300 text-blue-700"
                        />
                        {channel.label}
                        {channel.hint && <span className="text-[10px] font-normal text-gray-400">({channel.hint})</span>}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button onClick={save} disabled={saving} className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">
              <Save size={15} /> {saving ? 'Saving…' : 'Save preferences'}
            </button>
          </section>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentSettingsPage;
