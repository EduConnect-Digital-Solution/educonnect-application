import React, { useEffect, useState } from 'react';
import { BookOpenCheck, Save } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../../components/patterns/toastBus.js';
import { getStudentElectives, setStudentElectives } from '../services/studentAPIs.js';

const StudentElectivesPage = () => {
  const [groups, setGroups] = useState([]);
  const [choices, setChoices] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getStudentElectives();
      const rows = data?.groups || [];
      setGroups(rows);
      setChoices(Object.fromEntries(rows.map((group) => [
        group.id,
        group.selectionMode === 'choose_many'
          ? (group.selectedSubjectIds || (group.selectedSubjectId ? [group.selectedSubjectId] : []))
          : (group.selectedSubjectId || '')
      ])));
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not load electives.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      const selections = groups.flatMap((group) => {
        const value = choices[group.id];
        const ids = group.selectionMode === 'choose_many'
          ? (Array.isArray(value) ? value : [])
          : (value ? [value] : []);
        return ids.map((subjectId) => ({ groupId: group.id, subjectId }));
      });
      await setStudentElectives(selections);
      notify.success('Your elective choices have been saved.');
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not save your electives.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <StudentLayout>
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Electives</h1>
        <p className="text-xs text-gray-400 mt-1">Choose one option where your school allows it. Your choice controls your timetable, attendance and report card.</p>
      </div>

      {loading ? <SectionLoader label="Loading electives…" /> : groups.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">
          <BookOpenCheck className="mx-auto mb-3 text-gray-300" /> No elective groups apply to your class.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {groups.map((group) => {
            const open = group.allowStudentSelection;
            return (
              <section key={group.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-800">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-gray-900 dark:text-white">{group.name}</p>
                    <p className="text-[11px] text-gray-400">{group.className || 'School-wide'}{group.armName ? ` · ${group.armName}` : ''} · choose {group.minSelections === group.maxSelections ? group.minSelections : `${group.minSelections}-${group.maxSelections}`}</p>
                  </div>
                  {!open && <span className="rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700">Assigned by school</span>}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(group.options || []).map((option) => (
                    <label key={option.subjectId} className={`flex items-center gap-2 rounded-xl border p-3 text-sm ${choices[group.id] === option.subjectId ? 'border-blue-400 bg-blue-50/60 dark:bg-blue-950/20' : 'border-gray-200 dark:border-slate-700'} ${open ? 'cursor-pointer' : 'opacity-70'}`}>
                      <input
                        type={group.selectionMode === 'choose_many' ? 'checkbox' : 'radio'}
                        name={`group-${group.id}`}
                        checked={group.selectionMode === 'choose_many'
                          ? Array.isArray(choices[group.id]) && choices[group.id].includes(option.subjectId)
                          : choices[group.id] === option.subjectId}
                        onChange={() => {
                          if (!open) return;
                          setChoices((current) => {
                            if (group.selectionMode !== 'choose_many') return { ...current, [group.id]: option.subjectId };
                            const selected = Array.isArray(current[group.id]) ? current[group.id] : [];
                            return {
                              ...current,
                              [group.id]: selected.includes(option.subjectId)
                                ? selected.filter((id) => id !== option.subjectId)
                                : [...selected, option.subjectId]
                            };
                          });
                        }}
                        disabled={!open}
                      />
                      <span className="font-semibold text-gray-800 dark:text-slate-100">{option.subjectName}</span>
                    </label>
                  ))}
                </div>
              </section>
            );
          })}
          <button onClick={save} disabled={saving || !groups.some((group) => group.allowStudentSelection)} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            <Save size={14} /> {saving ? 'Saving…' : 'Save choices'}
          </button>
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentElectivesPage;
