import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, MessageCircle, Phone, Search } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { Avatar } from '../../../../components/patterns/index.js';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { getStudentTeachers } from '../services/studentAPIs.js';
import { startConversation } from '../../Messages/services/messagesAPI.js';
import { notify } from '../../../../components/patterns/toastBus.js';

const TeachersDirectoryPage = () => {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getStudentTeachers({ ...(search.trim() ? { search: search.trim() } : {}) })
      .then((res) => { if (alive) setTeachers(res?.teachers || []); })
      .catch((err) => { if (alive) setError(err?.response?.data?.message || 'Could not load the teacher directory.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [search]);

  return (
    <StudentLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Teacher&apos;s Directory</h1>
          <p className="text-xs text-gray-400 mt-1">Teachers assigned to your class and subjects.</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name"
            className="w-64 rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-blue-400 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
          />
        </div>
      </div>

      {loading ? <SectionLoader label="Loading your teachers…" /> : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-700 dark:bg-slate-900 dark:border-red-900">{error}</div>
      ) : teachers.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">
          Your assigned teachers will appear here once the school publishes the timetable.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {teachers.map((teacher) => (
            <div key={teacher.teacherId} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-800">
              <div className="flex items-start gap-3">
                <Avatar name={teacher.fullName} src={teacher.avatarUrl} size={52} />
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">{teacher.fullName}</p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    Subject taught: {(teacher.subjects || []).join(' · ') || '—'}
                  </p>
                  {teacher.contact?.email && (
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-500"><Mail size={11} /> {teacher.contact.email}</p>
                  )}
                  {teacher.contact?.phone && (
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-500"><Phone size={11} /> {teacher.contact.phone}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const result = await startConversation(teacher.teacherId);
                    navigate(`/dashboard/messages?conversation=${result.conversationId}`);
                  } catch (err) {
                    notify.error(err?.response?.data?.message || 'Messaging is not enabled for this teacher.');
                  }
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-300 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-300 dark:hover:bg-blue-950/30"
              >
                <MessageCircle size={13} /> Message
              </button>
            </div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
};

export default TeachersDirectoryPage;
