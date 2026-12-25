import React, { useMemo, useState } from 'react';
import { ExternalLink, Mail, MapPin, Phone, Search } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { computeFacultyStatus } from '../utils/academicLogic';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const FacultyView: React.FC = () => {
  const { content } = useContent();
  const FACULTY = content.faculty;
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'free' | 'cabin'>('all');

  const now = new Date();
  const todayKey = DAY_NAMES[now.getDay()] === 'Sun' ? 'Mon' : DAY_NAMES[now.getDay()];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const enriched = useMemo(() => {
    return FACULTY.map((f) => ({
      ...f,
      availability: computeFacultyStatus(f, todayKey, currentMinutes),
    }));
  }, [FACULTY, todayKey, currentMinutes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter((f) => {
      if (filterMode === 'free' && f.availability.state !== 'free') return false;
      if (
        filterMode === 'cabin' &&
        (!f.cabin || f.cabin === 'Pending' || f.cabin === 'TBA' || f.cabin === 'Contact')
      ) {
        return false;
      }
      if (!q) return true;
      return (
        (f.name ?? '').toLowerCase().includes(q) ||
        (f.dept ?? '').toLowerCase().includes(q) ||
        (f.subject ?? '').toLowerCase().includes(q) ||
        (f.cabin ?? '').toLowerCase().includes(q)
      );
    });
  }, [enriched, search, filterMode]);

  const getInitials = (name: string) => {
    const clean = name.replace(/^(Prof\.|Dr\.|Mr\.|Ms\.|Mrs\.)\s*/i, '').trim();
    const parts = clean.split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'F';
  };

  return (
    <div className="space-y-6">
      <div>
        <p
          className="font-mono text-[11px] tracking-[0.18em] mb-1"
          style={{ color: 'var(--text-muted)' }}
        >
          DIRECTORY
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Faculty</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Who teaches what, and where to find their cabin ({FACULTY.length} faculty members).
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div
          className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-xl border"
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
            placeholder="Search by name, subject, department, or cabin…"
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(
            [
              ['all', `All (${FACULTY.length})`],
              ['free', 'Free Now'],
              ['cabin', 'With Cabin'],
            ] as const
          ).map(([id, label]) => {
            const active = filterMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFilterMode(id)}
                className="px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.slice(0, 90).map((f) => {
          const stateColor =
            f.availability.state === 'free' || f.availability.state === 'done'
              ? '#34d399'
              : f.availability.state === 'busy'
              ? '#fb923c'
              : 'var(--text-muted)';

          return (
            <div
              key={f.name}
              className="rounded-xl border p-4 flex flex-col justify-between gap-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl border flex items-center justify-center font-mono text-xs font-bold shrink-0"
                    style={{
                      backgroundColor: 'rgba(99, 102, 241, 0.12)',
                      borderColor: 'rgba(99, 102, 241, 0.28)',
                      color: '#a5b4fc',
                    }}
                  >
                    {getInitials(f.name)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold truncate">{f.name}</h2>
                    {f.dept && (
                      <p className="font-mono text-[10px] tracking-wider truncate" style={{ color: 'var(--text-muted)' }}>
                        {f.dept.toUpperCase()}
                      </p>
                    )}
                    {f.designation && (
                      <p
                        className="font-mono text-[10px] tracking-wider truncate"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {f.designation.toUpperCase()}
                      </p>
                    )}
                  </div>
                </div>

                {f.subject && (
                  <p className="text-xs leading-snug" style={{ color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Teaches </span>
                    {f.subject}
                  </p>
                )}

                <div className="space-y-1.5 text-xs">
                  <div className="font-mono text-[11px]" style={{ color: stateColor }}>
                    {f.availability.label}
                  </div>
                  <div className="flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {f.cabin || 'Pending'} {f.building ? `· ${f.building}` : ''}
                    </span>
                  </div>
                </div>
              </div>

              {(f.email || f.phone || f.irins_url) && (
                <div
                  className="pt-3 border-t flex flex-wrap gap-2"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {f.email && (
                    <a
                      href={`mailto:${f.email}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px]"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      <Mail className="w-3 h-3" />
                      <span>Email</span>
                    </a>
                  )}
                  {f.phone && (
                    <a
                      href={`tel:${f.phone}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px]"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call</span>
                    </a>
                  )}
                  {f.irins_url && (
                    <a
                      href={f.irins_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px]"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Profile</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length > 90 && (
        <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
          Showing first 90 of {filtered.length} matching faculty. Refine your search to narrow results.
        </p>
      )}
    </div>
  );
};
