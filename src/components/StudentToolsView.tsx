import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import {
  GRADE_POINTS,
  calculateAttendanceStats,
  calculateCumulativeCGPA,
  calculateSGPA,
} from '../utils/academicLogic';
import type {
  AttendanceEntry,
  CustomExamItem,
  GradeCourse,
} from '../types/academic';

const GRADES: GradeCourse['grade'][] = ['O', 'A+', 'A', 'B+', 'B', 'C', 'P', 'F'];

export const CGPAView: React.FC<{ activeSem: number }> = ({ activeSem }) => {
  const { content } = useContent();
  const SUBJECTS = content.subjects;
  const [courses, setCourses] = useState<GradeCourse[]>(() => {
    try {
      const saved = localStorage.getItem('ur_inverse_cgpa_courses');
      if (saved) return JSON.parse(saved);
    } catch {}
    const semSubs = SUBJECTS.filter((s) => s.semesters.includes(activeSem)).slice(0, 6);
    return semSubs.map((s) => ({
      id: s.code,
      code: s.code,
      name: s.name,
      credits: s.credits ?? 3,
      grade: 'A+',
    }));
  });

  const [prevSems, setPrevSems] = useState<Array<{ sem: number; credits: number; sgpa: number }>>(() => {
    try {
      const saved = localStorage.getItem('ur_inverse_prev_sems');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('ur_inverse_cgpa_courses', JSON.stringify(courses));
    } catch {}
  }, [courses]);

  useEffect(() => {
    try {
      localStorage.setItem('ur_inverse_prev_sems', JSON.stringify(prevSems));
    } catch {}
  }, [prevSems]);

  const sgpaStats = useMemo(() => calculateSGPA(courses), [courses]);
  const cumulative = useMemo(() => {
    const all = [
      ...prevSems.map((p) => ({ credits: p.credits, sgpa: p.sgpa })),
      ...(sgpaStats.totalCredits > 0 ? [{ credits: sgpaStats.totalCredits, sgpa: sgpaStats.sgpa }] : []),
    ];
    return calculateCumulativeCGPA(all);
  }, [prevSems, sgpaStats]);

  const loadSemester = (sem: number) => {
    const subs = SUBJECTS.filter((s) => s.semesters.includes(sem)).slice(0, 8);
    setCourses(
      subs.map((s) => ({
        id: `${s.code}-${Math.random().toString(36).slice(2, 6)}`,
        code: s.code,
        name: s.name,
        credits: s.credits ?? 3,
        grade: 'A+',
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
            GRADE ENGINE
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">CGPA Calculator</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            MIT-ADT 10-point grading scale. Pre-load any semester or customize courses freely.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((sem) => (
            <button
              key={sem}
              type="button"
              onClick={() => loadSemester(sem)}
              className="px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              Load Sem {sem}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <p className="font-mono text-[10px] tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>
            CURRENT SGPA
          </p>
          <p className="font-display text-3xl font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
            {sgpaStats.sgpa.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <p className="font-mono text-[10px] tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>
            CUMULATIVE CGPA
          </p>
          <p className="font-display text-3xl font-bold tabular-nums text-emerald-400">
            {cumulative.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <p className="font-mono text-[10px] tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>
            SEMESTER CREDITS
          </p>
          <p className="font-display text-3xl font-bold tabular-nums">{sgpaStats.totalCredits}</p>
        </div>
      </div>

      {/* Course Table */}
      <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {courses.map((c) => (
            <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <input
                type="text"
                value={c.name}
                onChange={(e) =>
                  setCourses((prev) =>
                    prev.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x))
                  )
                }
                aria-label="Course name"
                className="flex-1 bg-transparent text-sm font-medium outline-none border-b border-transparent focus:border-current"
              />
              <div className="flex items-center gap-3 shrink-0">
                <label className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span>Credits</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={c.credits}
                    onChange={(e) =>
                      setCourses((prev) =>
                        prev.map((x) =>
                          x.id === c.id ? { ...x, credits: Number(e.target.value) || 0 } : x
                        )
                      )
                    }
                    className="w-14 px-2 py-1 rounded-lg border font-mono text-xs text-center tabular-nums"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                </label>

                <select
                  value={c.grade}
                  onChange={(e) =>
                    setCourses((prev) =>
                      prev.map((x) =>
                        x.id === c.id ? { ...x, grade: e.target.value as GradeCourse['grade'] } : x
                      )
                    )
                  }
                  aria-label={`Grade for ${c.name}`}
                  className="px-2.5 py-1 rounded-lg border font-mono text-xs cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g} ({GRADE_POINTS[g]})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setCourses((prev) => prev.filter((x) => x.id !== c.id))}
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label={`Remove ${c.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t flex justify-between items-center" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={() =>
              setCourses((prev) => [
                ...prev,
                {
                  id: `custom-${Date.now()}`,
                  code: 'CUSTOM',
                  name: `Elective ${prev.length + 1}`,
                  credits: 3,
                  grade: 'A+',
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Course</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setPrevSems((prev) => [
                ...prev,
                { sem: prev.length + 1, credits: 20, sgpa: 8.5 },
              ])
            }
            className="text-xs cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            + Add Prior Semester ({prevSems.length})
          </button>
        </div>
      </div>

      {prevSems.length > 0 && (
        <div className="rounded-xl border p-4 space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <p className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
            PRIOR SEMESTERS
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {prevSems.map((ps, idx) => (
              <div
                key={idx}
                className="rounded-lg border p-3 flex items-center justify-between gap-2"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="space-y-1">
                  <p className="font-mono text-xs font-semibold">Sem {idx + 1}</p>
                  <div className="flex items-center gap-2 text-xs">
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      max={10}
                      value={ps.sgpa}
                      onChange={(e) =>
                        setPrevSems((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, sgpa: Number(e.target.value) || 0 } : x))
                        )
                      }
                      aria-label={`Semester ${idx + 1} SGPA`}
                      className="w-16 px-1.5 py-0.5 rounded border font-mono text-xs"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                    />
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={ps.credits}
                      onChange={(e) =>
                        setPrevSems((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, credits: Number(e.target.value) || 0 } : x))
                        )
                      }
                      aria-label={`Semester ${idx + 1} credits`}
                      className="w-14 px-1.5 py-0.5 rounded border font-mono text-xs"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPrevSems((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label={`Remove semester ${idx + 1}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AttendanceView: React.FC<{ activeSem: number }> = ({ activeSem }) => {
  const { content } = useContent();
  const SUBJECTS = content.subjects;
  const [entries, setEntries] = useState<AttendanceEntry[]>(() => {
    try {
      const saved = localStorage.getItem('ur_inverse_attendance');
      if (saved) return JSON.parse(saved);
    } catch {}
    return SUBJECTS.filter((s) => s.semesters.includes(activeSem))
      .slice(0, 5)
      .map((s) => ({
        code: s.code,
        name: s.name,
        attended: 18,
        total: 22,
        target: 75,
      }));
  });

  const [newSubjectName, setNewSubjectName] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('ur_inverse_attendance', JSON.stringify(entries));
    } catch {}
  }, [entries]);

  const addSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    setEntries((prev) => [
      ...prev,
      {
        code: `SUB-${prev.length + 1}`,
        name: newSubjectName.trim(),
        attended: 0,
        total: 0,
        target: 75,
      },
    ]);
    setNewSubjectName('');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          75% GUARDRAIL
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Attendance Tracker</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Log attended or missed lectures and know instantly how many classes you can skip or must attend.
        </p>
      </div>

      <form onSubmit={addSubject} className="flex gap-2">
        <input
          type="text"
          value={newSubjectName}
          onChange={(e) => setNewSubjectName(e.target.value)}
          placeholder="Add a subject to track…"
          className="flex-1 px-4 py-2 rounded-xl border text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
        >
          Add Subject
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {entries.map((entry, idx) => {
          const stats = calculateAttendanceStats(entry);
          const color =
            stats.status === 'safe'
              ? '#34d399'
              : stats.status === 'borderline'
              ? '#f5b731'
              : '#fb7185';
          return (
            <div
              key={`${entry.code}-${idx}`}
              className="rounded-xl border p-5 space-y-4"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {entry.code}
                  </p>
                  <h2 className="font-display text-base font-bold truncate">{entry.name}</h2>
                </div>
                <span className="font-display text-2xl font-bold tabular-nums" style={{ color }}>
                  {stats.percentage}%
                </span>
              </div>

              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                <div
                  className="h-full transition-all"
                  style={{ width: `${Math.min(stats.percentage, 100)}%`, backgroundColor: color }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-mono tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {entry.attended} / {entry.total} classes
                </span>
                <span style={{ color }}>
                  {stats.mustAttend > 0
                    ? `Attend next ${stats.mustAttend} to hit ${entry.target}%`
                    : `Safe to bunk ${stats.canBunk} classes`}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEntries((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, attended: x.attended + 1, total: x.total + 1 } : x
                        )
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border text-xs font-medium text-emerald-400 cursor-pointer"
                    style={{ borderColor: 'rgba(16, 185, 129, 0.35)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}
                  >
                    + Present
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEntries((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, total: x.total + 1 } : x))
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border text-xs font-medium text-rose-400 cursor-pointer"
                    style={{ borderColor: 'rgba(244, 63, 94, 0.35)', backgroundColor: 'rgba(244, 63, 94, 0.08)' }}
                  >
                    + Absent
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setEntries((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label={`Remove ${entry.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const RevisionView: React.FC = () => {
  const { content } = useContent();
  const { subjects: SUBJECTS, subjectUnits: SUBJECT_UNITS } = content;
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ur_inverse_revision');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [filterCode, setFilterCode] = useState<string>('ALL');

  useEffect(() => {
    try {
      localStorage.setItem('ur_inverse_revision', JSON.stringify(checkedIds));
    } catch {}
  }, [checkedIds]);

  const unitCodes = useMemo(() => [...new Set(SUBJECT_UNITS.map((u) => u.code))], [SUBJECT_UNITS]);
  const visibleUnits = useMemo(
    () =>
      filterCode === 'ALL'
        ? SUBJECT_UNITS
        : SUBJECT_UNITS.filter((u) => u.code === filterCode),
    [SUBJECT_UNITS, filterCode]
  );

  const toggle = (key: string) => {
    setCheckedIds((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const progress =
    visibleUnits.length > 0
      ? Math.round(
          (visibleUnits.filter((u) => checkedIds.includes(`${u.code}-${u.unit_no}`)).length /
            visibleUnits.length) *
            100
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
            SYLLABUS CHECKLIST
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">Revision Tracker</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Track completed units across syllabus modules. Saved automatically in this browser.
          </p>
        </div>

        <div className="text-right">
          <div className="font-display text-2xl font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
            {progress}%
          </div>
          <div className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
            COMPLETED
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCode('ALL')}
          className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
          style={{
            backgroundColor: filterCode === 'ALL' ? 'var(--accent-soft)' : 'var(--bg-surface)',
            borderColor: filterCode === 'ALL' ? 'var(--accent-border)' : 'var(--border-subtle)',
            color: filterCode === 'ALL' ? 'var(--accent-primary)' : 'var(--text-secondary)',
          }}
        >
          All Units ({SUBJECT_UNITS.length})
        </button>
        {unitCodes.map((code) => {
          const active = filterCode === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setFilterCode(code)}
              className="px-3 py-1.5 rounded-lg border font-mono text-xs cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              {code}
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        {visibleUnits.map((u) => {
          const key = `${u.code}-${u.unit_no}`;
          const done = checkedIds.includes(key);
          const sub = SUBJECTS.find((s) => s.code === u.code);
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              className="w-full rounded-xl border p-4 flex items-start gap-3.5 text-left cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: done ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-subtle)',
              }}
            >
              <div
                className="w-5 h-5 rounded-md border flex items-center justify-center mt-0.5 shrink-0"
                style={{
                  backgroundColor: done ? '#10b981' : 'transparent',
                  borderColor: done ? '#10b981' : 'var(--border-strong)',
                  color: '#080b15',
                }}
              >
                {done && <Check className="w-3.5 h-3.5" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-sm font-semibold ${done ? 'line-through opacity-65' : ''}`}>
                    {u.code} · Unit {u.unit_no}: {u.title}
                  </p>
                  {u.hours && (
                    <span className="font-mono text-xs shrink-0" style={{ color: 'var(--text-muted)' }}>
                      {u.hours}h
                    </span>
                  )}
                </div>
                {sub && (
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {sub.name}
                  </p>
                )}
                {u.topics && (
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {u.topics}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const ExamCountdownView: React.FC = () => {
  const { content } = useContent();
  const { subjects: SUBJECTS, examSchedule: EXAM_SCHEDULE } = content;
  const [selectedSem, setSelectedSem] = useState<number | 'ALL'>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | 'regular' | 'makeup'>('ALL');
  const [customExams, setCustomExams] = useState<CustomExamItem[]>(() => {
    try {
      const saved = localStorage.getItem('ur_inverse_custom_exams');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-18');

  useEffect(() => {
    try {
      localStorage.setItem('ur_inverse_custom_exams', JSON.stringify(customExams));
    } catch {}
  }, [customExams]);

  const subjectByCode = useMemo(() => new Map(SUBJECTS.map((s) => [s.code, s.name])), [SUBJECTS]);

  const filteredSchedule = useMemo(() => {
    return EXAM_SCHEDULE.filter((e) => {
      if (selectedSem !== 'ALL' && e.sem !== selectedSem) return false;
      if (kindFilter !== 'ALL' && e.kind !== kindFilter) return false;
      return true;
    }).slice(0, 60);
  }, [EXAM_SCHEDULE, selectedSem, kindFilter]);

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    setCustomExams((prev) => [
      ...prev,
      { id: `${Date.now()}`, title: title.trim(), code: 'CUSTOM', date, time: '10:00' },
    ]);
    setTitle('');
  };

  const daysUntil = (dStr: string) => {
    const target = new Date(dStr + 'T09:00:00').getTime();
    const diff = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          COUNTDOWN
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Exam Countdown</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          {EXAM_SCHEDULE.length} official exam schedule entries plus your custom exam dates.
        </p>
      </div>

      {/* Add Custom Exam */}
      <form onSubmit={addCustom} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add personal exam or quiz reminder…"
          className="flex-1 px-4 py-2 rounded-xl border text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Exam date"
          className="px-3 py-2 rounded-xl border font-mono text-xs"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
        >
          Add Countdown
        </button>
      </form>

      {customExams.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {customExams.map((ce) => {
            const d = daysUntil(ce.date);
            return (
              <div
                key={ce.id}
                className="rounded-xl border p-4 flex items-center justify-between gap-3"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--accent-border)' }}
              >
                <div>
                  <p className="text-sm font-bold">{ce.title}</p>
                  <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {ce.date}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                    {d >= 0 ? `${d}d` : 'Past'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCustomExams((prev) => prev.filter((x) => x.id !== ce.id))}
                    className="p-1 cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label={`Remove ${ce.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Official Schedule Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 3, 4, 5, 6, 7] as const).map((sem) => {
            const active = selectedSem === sem;
            return (
              <button
                key={String(sem)}
                type="button"
                onClick={() => setSelectedSem(sem)}
                className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {sem === 'ALL' ? 'All Semesters' : `Sem ${sem}`}
              </button>
            );
          })}
        </div>

        <div className="flex gap-1.5">
          {(['ALL', 'regular', 'makeup'] as const).map((k) => {
            const active = kindFilter === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className="px-3 py-1.5 rounded-lg border text-xs capitalize cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {k === 'ALL' ? 'All Types' : k}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filteredSchedule.map((ex, idx) => {
          const d = daysUntil(ex.exam_date);
          return (
            <div
              key={`${ex.course_code}-${ex.exam_date}-${idx}`}
              className="rounded-xl border p-4 flex items-center justify-between gap-3"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="min-w-0">
                <p className="font-mono text-[11px]" style={{ color: 'var(--accent-primary)' }}>
                  {ex.course_code} · SEM {ex.sem} · {ex.kind.toUpperCase()}
                </p>
                <p className="text-sm font-semibold truncate mt-0.5">
                  {subjectByCode.get(ex.course_code) || ex.course_code}
                </p>
                <p className="font-mono text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  {ex.exam_date} · {ex.start_time}–{ex.end_time}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-display text-lg font-bold tabular-nums">
                  {d >= 0 ? `${d}d` : 'Done'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const FocusTimerView: React.FC = () => {
  const PRESETS = [
    { label: 'Focus (25m)', mins: 25 },
    { label: 'Deep Work (50m)', mins: 50 },
    { label: 'Short Break (5m)', mins: 5 },
    { label: 'Long Break (15m)', mins: 15 },
  ];

  const [presetMins, setPresetMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setSessionsCompleted((s) => s + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const progress = Math.round(((presetMins * 60 - secondsLeft) / (presetMins * 60)) * 100);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          DEEP WORK
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Focus Timer</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Distractions out. One focused dimension block at a time.
        </p>
      </div>

      <div
        className="max-w-xl rounded-2xl border p-8 flex flex-col items-center text-center space-y-6"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap justify-center gap-2">
          {PRESETS.map((p) => {
            const active = presetMins === p.mins;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setRunning(false);
                  setPresetMins(p.mins);
                  setSecondsLeft(p.mins * 60);
                }}
                className="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="py-4">
          <div className="font-mono text-6xl sm:text-7xl font-bold tracking-tight tabular-nums">
            {formatted}
          </div>
          <p className="font-mono text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
            {progress}% elapsed · {sessionsCompleted} sessions completed today
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pause' : 'Start Session'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(presetMins * 60);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Clock className="w-3.5 h-3.5" />
          <span>Timer continues ticking smoothly while you browse notes inside UR INVERSE.</span>
        </div>
      </div>
    </div>
  );
};
