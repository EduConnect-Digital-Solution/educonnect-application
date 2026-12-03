import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CalendarCheck, ClipboardList, GraduationCap, IdCard, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { getStudentDashboard, getStudentTimetable } from '../services/studentAPIs.js';
import { notify } from '../../../../components/patterns/toastBus.js';

const ring = (value, color = '#16a34a') => {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return {
    background: `conic-gradient(${color} ${pct * 3.6}deg, #e5e7eb 0deg)`
  };
};

const Metric = ({ icon: Icon, label, value, suffix, color = '#16a34a', to }) => (
  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 dark:bg-slate-900 dark:border-slate-800">
    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
      <Icon size={15} /> {label}
    </div>
    <div className="mt-4 flex items-center justify-center">
      <div className="w-28 h-28 rounded-full grid place-items-center" style={ring(value, color)}>
        <div className="w-20 h-20 rounded-full bg-white dark:bg-slate-900 grid place-items-center">
          <span className="text-2xl font-extrabold text-gray-900 tabular-nums dark:text-white">
            {value === null || value === undefined ? '—' : `${value}${suffix || ''}`}
          </span>
        </div>
      </div>
    </div>
    {to && (
      <Link to={to} className="mt-4 mx-auto flex w-fit items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 dark:text-blue-300">
        View breakdown <ArrowRight size={12} />
      </Link>
    )}
  </div>
);

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [dashboard, week] = await Promise.all([getStudentDashboard(), getStudentTimetable()]);
        if (alive) { setData(dashboard); setTimetable(week); }
      } catch (err) {
        if (!alive) return;
        setError(err?.response?.data?.message || err?.message || 'Could not load your dashboard.');
        notify.error('Could not load your dashboard.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const overview = data?.overview || {};
  const periods = timetable?.periods || [];

  return (
    <StudentLayout>
      {loading ? <SectionLoader label="Loading your dashboard…" /> : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-sm text-red-700 dark:bg-slate-900 dark:border-red-900">
          {error}
        </div>
      ) : (
        <div className="space-y-7">
          <section>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Overview</h1>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-slate-200/70 p-5 dark:bg-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500"><GraduationCap size={15} /> Student name</div>
                <p className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">{overview.studentName || '—'}</p>
              </div>
              <div className="rounded-2xl bg-purple-100/80 p-5 dark:bg-purple-950/50">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-purple-500"><IdCard size={15} /> Admission no.</div>
                <p className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">{overview.admissionNumber || '—'}</p>
                {overview.rollNumber && <p className="mt-1 text-xs text-slate-500">Roll no. {overview.rollNumber}</p>}
              </div>
              <div className="rounded-2xl bg-amber-100/80 p-5 dark:bg-amber-950/40">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-600"><Users size={15} /> Class</div>
                <p className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
                  {overview.className || '—'}{overview.armName ? ` · ${overview.armName}` : ''}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">Performance</h2>
            <p className="text-xs text-gray-400 mt-1">
              {data?.term ? `${data.term.termName}${data.term.academicYear ? ` · ${data.term.academicYear}` : ''}` : 'Current term'}
              {data?.resultsPublished === false ? ' · results not published yet' : ''}
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Metric icon={BookOpen} label="Grade percentage" value={overview.gradePercent} suffix="%" to="/dashboard/student/academics" />
              <Metric icon={CalendarCheck} label="Attendance rate" value={overview.attendanceRate} suffix="%" color="#2563eb" to="/dashboard/student/academics" />
              <Metric icon={ClipboardList} label="Pending tasks" value={overview.pendingTasks ?? 0} suffix=" due" color="#d97706" to="/dashboard/student/assignments" />
              <Metric icon={BookOpen} label="Subjects" value={overview.subjectCount ?? 0} suffix=" active" color="#7c3aed" to="/dashboard/student/academics" />
            </div>
          </section>

          <section>
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">Timetable overview</h2>
                <p className="text-xs text-gray-400 mt-1">{timetable?.published ? 'Published by your school' : 'No timetable has been published yet'}</p>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto rounded-2xl border border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/20">
              <table className="min-w-[820px] w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-emerald-200 dark:border-emerald-900">
                    <th className="px-4 py-3 font-bold text-slate-600 dark:text-slate-200">Day</th>
                    {periods.map((period) => (
                      <th key={period.id} className="px-4 py-3 font-bold text-slate-600 dark:text-slate-200 whitespace-nowrap">
                        {period.start}–{period.end}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(timetable?.days || []).map((day) => (
                    <tr key={day.day} className="border-b border-emerald-100 last:border-0 dark:border-emerald-900/60">
                      <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">{day.day}</td>
                      {day.slots.map((slot) => (
                        <td key={`${day.day}-${slot.slotId}`} className="px-3 py-2 align-top">
                          {slot.slotType === 'break' ? (
                            <span className="inline-flex rounded-lg bg-white/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:bg-slate-900/60">
                              {slot.label || 'Break'}
                            </span>
                          ) : slot.entries.length === 0 ? (
                            <span className="text-[10px] text-slate-400">Free</span>
                          ) : (
                            <div className="space-y-1">
                              {slot.entries.map((entry, index) => (
                                <div key={`${entry.scheduleId || index}`} className="rounded-lg bg-white/80 px-2 py-1.5 dark:bg-slate-900/70">
                                  <p className="font-bold text-slate-800 dark:text-slate-100">{entry.subjectName || entry.label || '—'}</p>
                                  <p className="text-[10px] text-slate-500">{entry.teacherName || (entry.needsChoice ? 'Choose an option' : '')}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentDashboard;
