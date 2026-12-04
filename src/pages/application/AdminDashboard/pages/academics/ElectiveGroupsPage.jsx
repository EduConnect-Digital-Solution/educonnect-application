import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout.jsx';
import { SectionLoader } from '../../../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../../../components/patterns/toastBus.js';
import { getSchoolClasses } from '../../services/classAPIs.js';
import { getClassArms } from '../../services/armAPIs.js';
import { getSchoolSubjects } from '../../services/subjectAPIs.js';
import { createElectiveGroup, listElectiveGroups, updateElectiveGroup } from '../../services/electiveGroupAPIs.js';

const toLocalInput = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const EMPTY = {
  name: '', code: '', category: 'religious', classId: '', armId: '',
  selectionMode: 'choose_one', minSelections: 1, maxSelections: 1,
  allowStudentSelection: true, selectionOpensAt: '', selectionClosesAt: '', subjectIds: []
};

const ElectiveGroupsPage = () => {
  const [groups, setGroups] = useState([]);
  const [classes, setClasses] = useState([]);
  const [arms, setArms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [groupData, classRes, subjectRes] = await Promise.all([
        listElectiveGroups(), getSchoolClasses(), getSchoolSubjects()
      ]);
      const classList = classRes?.data?.classes || [];
      setGroups(groupData?.groups || []);
      setClasses(classList);
      setSubjects(subjectRes?.data?.subjects || []);
      const armResults = await Promise.all(classList.map((row) => getClassArms(row.id).catch(() => null)));
      setArms(armResults.flatMap((res) => res?.data?.arms || []));
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not load elective groups.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const availableArms = useMemo(() => arms.filter((arm) => !form.classId || arm.classId === form.classId), [arms, form.classId]);

  const openNew = () => { setEditingId(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (group) => {
    setEditingId(group.id);
    setForm({
      name: group.name, code: group.code, category: group.category,
      classId: group.classId || '', armId: group.armId || '',
      selectionMode: group.selectionMode, minSelections: group.minSelections, maxSelections: group.maxSelections,
      allowStudentSelection: group.allowStudentSelection,
      selectionOpensAt: toLocalInput(group.selectionOpensAt),
      selectionClosesAt: toLocalInput(group.selectionClosesAt),
      subjectIds: (group.options || []).map((option) => option.subjectId)
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim() || !form.code.trim() || form.subjectIds.length === 0) {
      notify.error('Name, code and at least one subject option are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        classId: form.classId || undefined,
        armId: form.armId || undefined,
        selectionOpensAt: form.selectionOpensAt ? new Date(form.selectionOpensAt).toISOString() : undefined,
        selectionClosesAt: form.selectionClosesAt ? new Date(form.selectionClosesAt).toISOString() : undefined
      };
      if (editingId) await updateElectiveGroup(editingId, payload);
      else await createElectiveGroup(payload);
      notify.success(editingId ? 'Elective group updated.' : 'Elective group created.');
      setOpen(false);
      await load();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not save the elective group.');
    } finally {
      setSaving(false);
    }
  };

  const toggleSubject = (id) => {
    setForm((current) => ({
      ...current,
      subjectIds: current.subjectIds.includes(id)
        ? current.subjectIds.filter((subjectId) => subjectId !== id)
        : [...current.subjectIds, id]
    }));
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Elective Groups</h1>
          <p className="text-xs text-gray-400 mt-1">Group optional subjects such as CRK and IRK so a pupil takes one, and it flows into timetable, attendance, assessment and report cards.</p>
        </div>
        <button onClick={openNew} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white"><Plus size={14} /> New group</button>
      </div>

      {loading ? <SectionLoader label="Loading elective groups…" /> : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {groups.map((group) => (
            <div key={group.id} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-800">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">{group.name} <span className="text-[10px] font-mono text-gray-400">{group.code}</span></p>
                  <p className="mt-1 text-[11px] text-gray-500">{group.className || 'Whole school'}{group.armName ? ` · ${group.armName}` : ''} · {group.isActive ? 'active' : 'inactive'}</p>
                </div>
                <button onClick={() => openEdit(group)} className="rounded-lg border border-gray-200 px-2 py-1 text-[10px] font-bold text-gray-600">Edit</button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(group.options || []).map((option) => (
                  <span key={option.subjectId} className="rounded-lg bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700 dark:bg-blue-950/30 dark:text-blue-200">{option.subjectName}</span>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-gray-400">
                {group.allowStudentSelection ? 'Students may choose' : 'Admin assigns'} · {group.choiceCount} current choice(s)
              </p>
            </div>
          ))}
          {groups.length === 0 && <div className="lg:col-span-2 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">No elective groups yet.</div>}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">{editingId ? 'Edit elective group' : 'New elective group'}</h2>
              <button onClick={() => setOpen(false)} className="p-1.5 text-gray-400"><X size={16} /></button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} placeholder="Group name e.g. Religious Studies" className="rounded-xl border border-gray-200 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              <input value={form.code} onChange={(e) => setForm((current) => ({ ...current, code: e.target.value }))} placeholder="Code e.g. REL" className="rounded-xl border border-gray-200 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              <select value={form.category} onChange={(e) => setForm((current) => ({ ...current, category: e.target.value }))} className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                <option value="religious">Religious</option>
                <option value="elective">Elective</option>
                <option value="optional">Optional</option>
              </select>
              <select value={form.classId} onChange={(e) => setForm((current) => ({ ...current, classId: e.target.value, armId: '' }))} className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                <option value="">Whole school</option>
                {classes.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
              </select>
              <select value={form.armId} onChange={(e) => setForm((current) => ({ ...current, armId: e.target.value }))} className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                <option value="">All arms</option>
                {availableArms.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
              </select>
              <select value={form.selectionMode} onChange={(e) => setForm((current) => ({ ...current, selectionMode: e.target.value, minSelections: e.target.value === 'choose_one' ? 1 : 0, maxSelections: e.target.value === 'choose_one' ? 1 : 2 }))} className="rounded-xl border border-gray-200 px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                <option value="choose_one">Choose one</option>
                <option value="choose_many">Choose many</option>
              </select>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-slate-300"><input type="checkbox" checked={form.allowStudentSelection} onChange={(e) => setForm((current) => ({ ...current, allowStudentSelection: e.target.checked }))} /> Students may choose</label>
            </div>

            <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-gray-400">Subject options</p>
            <div className="mt-2 grid max-h-48 gap-1 overflow-y-auto rounded-xl border border-gray-200 p-2 sm:grid-cols-2 dark:border-slate-700">
              {subjects.map((subject) => (
                <label key={subject.id} className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 dark:text-slate-200 dark:hover:bg-slate-800">
                  <input type="checkbox" checked={form.subjectIds.includes(subject.id)} onChange={() => toggleSubject(subject.id)} />
                  {subject.name}
                </label>
              ))}
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-500">Cancel</button>
              <button onClick={save} disabled={saving} className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-60"><Save size={13} /> {saving ? 'Saving…' : 'Save group'}</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default ElectiveGroupsPage;
