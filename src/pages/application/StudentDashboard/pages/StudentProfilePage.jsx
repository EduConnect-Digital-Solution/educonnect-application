import React, { useEffect, useRef, useState } from 'react';
import { Edit3, IdCard, Mail, MapPin, Phone, ShieldCheck, User } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { Avatar } from '../../../../components/patterns/index.js';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../../components/patterns/toastBus.js';
import { getStudentProfile, updateStudentProfile, uploadStudentAvatar } from '../services/studentAPIs.js';

const Row = ({ label, value }) => (
  <div>
    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</p>
    <div className="mt-1 text-sm font-semibold text-gray-800 dark:text-slate-100">{value || '—'}</div>
  </div>
);

const StudentProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getStudentProfile();
      setProfile(data);
      setAddress(data?.personal?.address || '');
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not load your profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      await updateStudentProfile({ address });
      notify.success('Profile updated.');
      setEditing(false);
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not update your profile.');
    } finally {
      setSaving(false);
    }
  };

  const changePhoto = async (file) => {
    if (!file) return;
    try {
      await uploadStudentAvatar(file);
      notify.success('Profile photo updated.');
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not update the photo.');
    }
  };

  return (
    <StudentLayout>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Student Profile</h1>
          <p className="text-xs text-gray-400 mt-1">Your school record. Contact the school office to change locked details.</p>
        </div>
      </div>

      {loading ? <SectionLoader label="Loading your profile…" /> : !profile ? null : (
        <div className="mt-6 space-y-5">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">Personal details</h2>
              <button onClick={() => setEditing((v) => !v)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-50 hover:text-blue-700 dark:hover:bg-slate-800" aria-label="Edit personal details">
                <Edit3 size={16} />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-start gap-5">
              <div className="relative">
                <Avatar name={profile.fullName} src={profile.avatarUrl} size={72} />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-1 -right-1 rounded-full bg-blue-700 p-1.5 text-white shadow"
                  aria-label="Change profile photo"
                >
                  <Edit3 size={11} />
                </button>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => changePhoto(e.target.files?.[0])} />
              </div>
              <div className="grid flex-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Row label="Full name" value={profile.fullName} />
                <Row label="Gender" value={profile.personal?.gender} />
                <Row label="Date of birth" value={profile.personal?.dateOfBirth} />
                <Row label="Address" value={editing ? (
                  <input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-1.5 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                ) : profile.personal?.address} />
              </div>
            </div>
            {editing && (
              <div className="mt-4 flex justify-end gap-2">
                <button onClick={() => { setEditing(false); setAddress(profile.personal?.address || ''); }} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-500">Cancel</button>
                <button onClick={save} disabled={saving} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-60">{saving ? 'Saving…' : 'Save address'}</button>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
            <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">Institutional details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Row label="Admission number" value={profile.admissionNumber} />
              <Row label="Roll number" value={profile.rollNumber} />
              <Row label="Admission date" value={profile.academic?.enrolledAt} />
              <Row label="Current class" value={`${profile.academic?.class || '—'}${profile.academic?.arm ? ` · ${profile.academic.arm}` : ''}`} />
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-gray-400"><ShieldCheck size={12} /> These details are managed by your school.</p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
            <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">Parent / guardian</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Row label="Name" value={profile.guardian?.fullName} />
              <Row label="Relationship" value={profile.guardian?.relationship} />
              <Row label="Phone number" value={profile.guardian?.phone} />
              <Row label="Email" value={profile.guardian?.email} />
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
            <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">Contact</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Row label="Login / admission" value={profile.contact?.username || profile.admissionNumber} />
              <Row label="Email" value={profile.contact?.email} />
              <Row label="Last login" value={profile.lastLoginAt ? new Date(profile.lastLoginAt).toLocaleString() : '—'} />
            </div>
          </section>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentProfilePage;
