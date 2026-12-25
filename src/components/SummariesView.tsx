import React, { useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { useContent } from '../context/ContentContext';

interface SummariesViewProps {
  onSelectSubject: (code: string) => void;
}

export const SummariesView: React.FC<SummariesViewProps> = ({ onSelectSubject }) => {
  const { content } = useContent();
  const { materials: MATERIALS, subjects: SUBJECTS } = content;
  const [selectedSem, setSelectedSem] = useState<number | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const summaryItems = useMemo(() => {
    const bySubject = new Map<string, number>();
    for (const m of MATERIALS) {
      if (m.type === 'summary') {
        bySubject.set(m.subject_code, (bySubject.get(m.subject_code) || 0) + 1);
      }
    }
    return SUBJECTS.filter((s) => bySubject.has(s.code)).map((s) => ({
      ...s,
      summaryCount: bySubject.get(s.code) || 0,
    }));
  }, [MATERIALS, SUBJECTS]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return summaryItems.filter((item) => {
      const semOk = selectedSem === 'ALL' || item.semesters.includes(selectedSem);
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q);
      return semOk && qOk;
    });
  }, [summaryItems, selectedSem, search]);

  return (
    <div className="space-y-6">
      <div>
        <p
          className="font-mono text-[11px] tracking-[0.18em] mb-1"
          style={{ color: 'var(--accent-primary)' }}
        >
          EXAM MODE
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">UR INVERSE Summaries</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Curated, exam-tested material and predicted papers across semesters.
        </p>
      </div>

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
          placeholder="Search exam summaries by subject name or code…"
          className="flex-1 bg-transparent text-sm outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedSem('ALL')}
          className="px-3.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
          style={{
            backgroundColor: selectedSem === 'ALL' ? 'var(--accent-soft)' : 'var(--bg-surface)',
            borderColor: selectedSem === 'ALL' ? 'var(--accent-border)' : 'var(--border-subtle)',
            color: selectedSem === 'ALL' ? 'var(--accent-primary)' : 'var(--text-secondary)',
          }}
        >
          All semesters
        </button>
        {[1, 2, 3, 4, 5, 6, 7].map((sem) => {
          const active = selectedSem === sem;
          return (
            <button
              key={sem}
              type="button"
              onClick={() => setSelectedSem(sem)}
              className="px-3.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => onSelectSubject(item.code)}
            className="rounded-xl border p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div
                  className="w-8 h-8 rounded-lg border flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-mono text-[11px] text-emerald-400">
                  EXAM-TESTED · {item.summaryCount} PDF
                </span>
              </div>
              <h2 className="font-display text-base font-bold leading-snug">{item.name}</h2>
            </div>

            <div className="flex items-center justify-between text-xs pt-2">
              <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                {item.code} · SEM {item.semesters.join(', ')}
              </span>
              <span style={{ color: 'var(--accent-primary)' }}>Open →</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
