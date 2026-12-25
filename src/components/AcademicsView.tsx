import React, { useMemo, useState } from 'react';
import { Bookmark, FolderOpen, Search } from 'lucide-react';
import { useContent } from '../context/ContentContext';

interface AcademicsViewProps {
  initialSem: number;
  onSelectSubject: (code: string) => void;
  bookmarks: string[];
  onToggleBookmark: (code: string) => void;
}

export const AcademicsView: React.FC<AcademicsViewProps> = ({
  initialSem,
  onSelectSubject,
  bookmarks,
  onToggleBookmark,
}) => {
  const { content } = useContent();
  const { subjects: SUBJECTS, subjectUnits: SUBJECT_UNITS, materials: MATERIALS } = content;

  const [selectedSem, setSelectedSem] = useState<number>(initialSem || 1);
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const materialCountBySubject = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of MATERIALS) {
      map.set(m.subject_code, (map.get(m.subject_code) || 0) + 1);
    }
    return map;
  }, [MATERIALS]);

  const branchesForSem = useMemo(() => {
    const set = new Set<string>();
    for (const s of SUBJECTS) {
      if (s.semesters.includes(selectedSem)) {
        set.add(s.branch);
      }
    }
    return [...set].sort();
  }, [SUBJECTS, selectedSem]);

  const effectiveBranch =
    selectedBranch === 'ALL' || branchesForSem.includes(selectedBranch)
      ? selectedBranch
      : 'ALL';

  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SUBJECTS.filter((s) => {
      if (q) {
        const unitHit = SUBJECT_UNITS.some(
          (u) =>
            u.code === s.code &&
            (u.title.toLowerCase().includes(q) || (u.topics && u.topics.toLowerCase().includes(q)))
        );
        return (
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.branch.toLowerCase().includes(q) ||
          unitHit
        );
      }
      const semMatch = s.semesters.includes(selectedSem);
      const branchMatch = effectiveBranch === 'ALL' || s.branch === effectiveBranch;
      return semMatch && branchMatch;
    });
  }, [SUBJECTS, SUBJECT_UNITS, search, selectedSem, effectiveBranch]);

  return (
    <div className="space-y-6">
      <div>
        <p
          className="font-mono text-[11px] tracking-[0.18em] mb-1"
          style={{ color: 'var(--text-muted)' }}
        >
          THE VAULT
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Academics</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Pick a semester and branch. Every subject, every specialization ({SUBJECTS.length} total).
        </p>
      </div>

      {/* Search */}
      <div
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search a subject, unit, topic or code — try Matrices or 23ASH1103"
          className="flex-1 bg-transparent text-sm outline-none"
          aria-label="Search subjects and topics"
        />
      </div>

      {/* Semester Tabs */}
      <div className="space-y-3">
        <p
          className="font-mono text-[10px] tracking-[0.16em]"
          style={{ color: 'var(--text-muted)' }}
        >
          SEMESTER
        </p>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((sem) => {
            const active = selectedSem === sem && !search.trim();
            return (
              <button
                key={sem}
                type="button"
                onClick={() => {
                  setSelectedSem(sem);
                  setSelectedBranch('ALL');
                  setSearch('');
                }}
                className="px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                Sem {sem}
              </button>
            );
          })}
          <span
            className="px-3.5 py-1.5 rounded-lg border text-xs opacity-50"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            Sem 8 · soon
          </span>
        </div>
      </div>

      {/* Branch Filter */}
      {!search.trim() && branchesForSem.length > 0 && (
        <div className="space-y-2.5">
          <p
            className="font-mono text-[10px] tracking-[0.16em]"
            style={{ color: 'var(--text-muted)' }}
          >
            BRANCH / SPECIALIZATION
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedBranch('ALL')}
              className="px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: effectiveBranch === 'ALL' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: effectiveBranch === 'ALL' ? 'var(--accent-border)' : 'var(--border-subtle)',
                color: effectiveBranch === 'ALL' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              All Branches
            </button>
            {branchesForSem.map((b) => {
              const active = effectiveBranch === b;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBranch(b)}
                  className="px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {b === 'COMMON' ? 'First Year (Common)' : b}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Subjects Grid */}
      {filteredSubjects.length === 0 ? (
        <div
          className="rounded-xl border p-8 text-center text-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          No matching subjects found. Try clearing your search filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSubjects.map((sub) => {
            const matCount = materialCountBySubject.get(sub.code) || 0;
            const isBookmarked = bookmarks.includes(sub.code);
            return (
              <div
                key={sub.code}
                className="rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                      {sub.code} · {sub.type}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(sub.code)}
                      className="p-1.5 rounded-lg cursor-pointer"
                      style={{
                        color: isBookmarked ? 'var(--accent-primary)' : 'var(--text-muted)',
                      }}
                      aria-label={isBookmarked ? `Remove bookmark for ${sub.code}` : `Bookmark ${sub.code}`}
                    >
                      <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectSubject(sub.code)}
                    className="text-left w-full cursor-pointer group"
                    aria-label={`Open ${sub.name}`}
                  >
                    <h2 className="font-display text-base font-bold leading-snug group-hover:underline">
                      {sub.name}
                    </h2>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      {sub.branch === 'COMMON' ? 'First Year (Common)' : sub.branch}
                    </p>
                  </button>
                </div>

                <div
                  className="pt-3 border-t flex items-center justify-between text-xs"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSubject(sub.code)}
                    className="flex items-center gap-1.5 font-medium cursor-pointer"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span className="tabular-nums">{matCount} materials</span>
                  </button>
                  <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {sub.credits ?? 3} credits
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
