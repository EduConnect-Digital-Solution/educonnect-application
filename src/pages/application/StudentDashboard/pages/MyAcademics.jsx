import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, ClipboardCheck } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { getStudentAcademics, getStudentTerms } from '../services/studentAPIs.js';

const chip = (status) => {
  const map = {
    Excellent: 'bg-emerald-100 text-emerald-700',
    'On Track': 'bg-emerald-100 text-emerald-700',
    'Needs Improvement': 'bg-blue-100 text-blue-700',
    'At Risk': 'bg-amber-100 text-amber-700',
    'Not Available': 'bg-gray-100 text-gray-500'
  };
  return map[status] || map['Not Available'];
};

const MyAcademics = () => {
  const [params, setParams] = useSearchParams();
  const [terms, setTerms] = useState([]);
  const [termId, setTermId] = useState(params.get('termId') || '');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    getStudentTerms().then((res) => {
      if (alive) setTerms(res?.terms || []);
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    getStudentAcademics({ ...(termId ? { termId } : {}) })
      .then((res) => { if (alive) setData(res); })
      .catch((err) => { if (alive) setError(err?.response?.data?.message || err?.message || 'Could not load your academics.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [termId]);

  const changeTerm = (value) => {
    setTermId(value);
    const next = new URLSearchParams(params);
    if (value) next.set('termId', value); else next.delete('termId');
    setParams(next, { replace: true });
  };

  return (
    <StudentLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">My Academics</h1>
          <p className="text-xs text-gray-400 mt-1">Published results and attendance for the selected term.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={termId} onChange={(e) => changeTerm(e.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold dark:bg-slate-900 dark:border-slate-700 dark:text-white">
            <option value="">This term</option>
            {terms.map((term) => (
              <option key={term.termId} value={term.termId}>{term.termName}{term.academicYear ? ` · ${term.academicYear}` : ''}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? <SectionLoader label="Loading your subjects…" /> : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-700 dark:bg-slate-900 dark:border-red-900">{error}</div>
      ) : (
        <div className="mt-6 rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden dark:bg-slate-900 dark:border-slate-800">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white"><BookOpen size={16} /> Subject list</div>
            {data?.resultsPublished === false && (
              <span className="text-[11px] font-semibold text-amber-600">Results are not published yet</span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-bold">Subject</th>
                  <th className="px-5 py-3 font-bold">Current grade</th>
                  <th className="px-5 py-3 font-bold">Attendance</th>
                  <th className="px-5 py-3 font-bold">Performance</th>
                  <th className="px-5 py-3 font-bold">Assigned teacher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {(data?.subjects || []).map((subject) => (
                  <tr key={subject.subjectId} className="hover:bg-gray-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-semibold text-gray-800 dark:text-slate-100">{subject.subjectName}</td>
                    <td className="px-5 py-3.5 tabular-nums text-gray-600 dark:text-slate-300">
                      {subject.currentGradePercent === null ? '—' : `${subject.currentGradePercent}%`}
                      {subject.gradeLabel ? <span className="ml-1 text-[10px] text-gray-400">({subject.gradeLabel})</span> : null}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-gray-600 dark:text-slate-300">
                      {subject.attendancePercent === null ? '—' : `${subject.attendancePercent}%`}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex rounded-lg px-2.5 py-1 text-[11px] font-bold ${chip(subject.performanceStatus)}`}>
                        {subject.performanceStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 dark:text-slate-300">
                      {subject.assignedTeacher?.fullName || '—'}
                    </td>
                  </tr>
                ))}
                {(data?.subjects || []).length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-gray-400">No subjects are linked to your class yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 dark:bg-blue-950/20 dark:border-blue-900">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-200"><ClipboardCheck size={14} /> How attendance is counted</div>
          <p className="mt-2 text-xs text-blue-800/70 dark:text-blue-200/70">Present and late registers count as attended. Attendance is shown per subject where your teacher marked a lesson register.</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:bg-slate-900 dark:border-slate-800">
          <p className="text-xs font-bold text-gray-700 dark:text-slate-200">Need a correction?</p>
          <p className="mt-1 text-xs text-gray-400">Open My Attendance to see previous days and raise a concern about a register.</p>
          <Link to="/dashboard/student/attendance" className="mt-2 inline-flex text-xs font-bold text-blue-700 hover:underline dark:text-blue-300">Open My Attendance</Link>
          <Link to="/dashboard/student/electives" className="ml-3 mt-2 inline-flex text-xs font-bold text-blue-700 hover:underline dark:text-blue-300">Choose electives</Link>
        </div>
      </div>
    </StudentLayout>
  );
};

export default MyAcademics;
