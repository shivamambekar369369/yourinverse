import React, { useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Check,
  ExternalLink,
  Instagram,
  Link2,
  MessageCircle,
  Orbit,
  PackageSearch,
  Palette,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { usePortalTransition } from '../context/PortalTransitionContext';
import { DIMENSION_THEMES, GRID_EMPIRES } from '../data/database';
import type { UniverseThemeCategory, ViewId } from '../types/academic';
import { inferGlowColor } from '../utils/glowStyles';
import {
  DEFAULT_UNIVERSE_THEME_ID,
  INTERACTIVE_UNIVERSE_THEMES,
  UNIVERSE_THEME_CATEGORY_LABELS,
  filterUniverseThemesByCategory,
} from '../utils/interactiveThemes';
import { playThemeInteractionSound } from '../utils/themeSoundEngine';

export const AnnouncementsView: React.FC = () => {
  const { content } = useContent();
  const { broadcasts: BROADCASTS, facultyAnnouncements: FACULTY_ANNOUNCEMENTS } = content;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          FROM YOUR FACULTY & MULTIVERSE
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Announcements</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Release broadcasts and department updates across semesters.
        </p>
      </div>

      <div className="space-y-3">
        <p className="font-mono text-[10px] tracking-[0.16em]" style={{ color: 'var(--accent-primary)' }}>
          PLATFORM BROADCASTS
        </p>
        {BROADCASTS.map((b) => (
          <div
            key={b.id}
            className="rounded-xl border p-5 space-y-2"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--accent-border)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs" style={{ color: 'var(--accent-primary)' }}>
                {b.kind.toUpperCase()} {b.version ? `· ${b.version}` : ''}
              </span>
              <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                {b.author_name}
              </span>
            </div>
            <h2 className="font-display text-lg font-bold">{b.title}</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {b.body}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <p className="font-mono text-[10px] tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
          ACADEMIC NOTICES
        </p>
        {FACULTY_ANNOUNCEMENTS.map((fa) => (
          <div
            key={fa.id}
            className="rounded-xl border p-5 space-y-2"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono" style={{ color: 'var(--accent-primary)' }}>
                {fa.tag} · {fa.division}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>{fa.date}</span>
            </div>
            <h3 className="font-display text-base font-bold">{fa.title}</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {fa.body}
            </p>
            <p className="text-xs pt-1" style={{ color: 'var(--text-muted)' }}>
              Posted by {fa.author}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ClubsView: React.FC<{ onNavigate: (v: ViewId) => void }> = ({ onNavigate }) => {
  const { content } = useContent();
  const { clubs: CLUBS, clubAnnouncements: CLUB_ANNOUNCEMENTS } = content;
  const [tab, setTab] = useState<'announcements' | 'clubs'>('announcements');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [annFilter, setAnnFilter] = useState<'ALL' | 'CLUB' | 'EVENT'>('ALL');
  const [search, setSearch] = useState('');

  const categories = useMemo(
    () => [...new Set(CLUBS.map((c) => c.category).filter(Boolean))] as string[],
    [CLUBS]
  );

  const filteredClubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CLUBS.filter((c) => {
      if (catFilter !== 'ALL' && c.category !== catFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.president && c.president.toLowerCase().includes(q))
      );
    });
  }, [CLUBS, catFilter, search]);

  const filteredAnn = useMemo(
    () => CLUB_ANNOUNCEMENTS.filter((a) => annFilter === 'ALL' || a.type === annFilter),
    [CLUB_ANNOUNCEMENTS, annFilter]
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          GET INVOLVED
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Clubs</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Every student club at MIT-ADT ({CLUBS.length} clubs) — what they do, who leads them, and how to reach out.
        </p>
      </div>

      {/* Main Segmented Tab */}
      <div
        className="inline-flex rounded-xl border p-1 gap-1"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={() => setTab('announcements')}
          className="px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
          style={{
            backgroundColor: tab === 'announcements' ? 'var(--accent-soft)' : 'transparent',
            color: tab === 'announcements' ? 'var(--accent-primary)' : 'var(--text-secondary)',
          }}
        >
          Announcements
        </button>
        <button
          type="button"
          onClick={() => setTab('clubs')}
          className="px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer tabular-nums"
          style={{
            backgroundColor: tab === 'clubs' ? 'var(--accent-soft)' : 'transparent',
            color: tab === 'clubs' ? 'var(--accent-primary)' : 'var(--text-secondary)',
          }}
        >
          Clubs ({CLUBS.length})
        </button>
      </div>

      {tab === 'announcements' ? (
        <div className="space-y-4">
          <div className="flex gap-2">
            {(
              [
                ['ALL', `All (${CLUB_ANNOUNCEMENTS.length})`],
                ['CLUB', 'Clubs'],
                ['EVENT', 'Events'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setAnnFilter(k)}
                className="px-3.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: annFilter === k ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  borderColor: annFilter === k ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: annFilter === k ? 'var(--accent-primary-fg)' : 'var(--text-secondary)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredAnn.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border p-5 space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: item.pinned ? 'var(--accent-border)' : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-emerald-400">{item.type}</span>
                  <span style={{ color: 'var(--accent-primary)' }}>{item.club}</span>
                  <span style={{ color: 'var(--text-muted)' }}>· {item.date}</span>
                </div>
                <h2 className="font-display text-lg font-bold">{item.title}</h2>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {item.summary}
                </p>
                <div className="pt-1 flex gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      item.club.includes('UR') ? onNavigate('multiverse') : setTab('clubs')
                    }
                    className="cursor-pointer"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {item.linkLabel} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div
              className="flex-1 flex items-center gap-3 px-4 py-2 rounded-xl border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clubs, presidents, or interests…"
                className="flex-1 bg-transparent text-sm outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCatFilter('ALL')}
                className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{
                  backgroundColor: catFilter === 'ALL' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: catFilter === 'ALL' ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: catFilter === 'ALL' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                  style={{
                    backgroundColor: catFilter === cat ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: catFilter === cat ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: catFilter === cat ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredClubs.map((club) => (
              <div
                key={club.id}
                className="rounded-xl border p-5 flex flex-col justify-between gap-4"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px]" style={{ color: 'var(--accent-primary)' }}>
                      {club.category || 'Club'}
                    </span>
                    {club.is_recruiting && (
                      <span className="font-mono text-[10px] text-emerald-400">RECRUITING</span>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-bold">{club.name}</h2>
                  {club.description && (
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {club.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t space-y-1.5 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                  {club.president && (
                    <p style={{ color: 'var(--text-muted)' }}>
                      Lead: <span style={{ color: 'var(--text-primary)' }}>{club.president}</span>
                    </p>
                  )}
                  {club.faculty_coordinator && (
                    <p style={{ color: 'var(--text-muted)' }}>
                      Faculty: <span style={{ color: 'var(--text-primary)' }}>{club.faculty_coordinator}</span>
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {club.instagram && (
                      <a
                        href={`https://instagram.com/${club.instagram.replace(/^@/, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px]"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        <Instagram className="w-3.5 h-3.5" />
                        <span>@{club.instagram.replace(/^@/, '')}</span>
                      </a>
                    )}
                    {club.form_url && (
                      <a
                        href={club.form_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-emerald-400"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Apply</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const LostFoundView: React.FC = () => {
  const { content } = useContent();
  const { handlePortalLinkClick } = usePortalTransition();
  const urStuffs =
    content.urPortals.find((p) => p.id === 'ur-stuffs') || content.urPortals[0];
  if (!urStuffs) return null;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          CAMPUS · UR STUFFS DIMENSION
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Lost & Found</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Powered directly by UR Stuffs — the live campus Lost & Found multiverse node.
        </p>
      </div>

      <div
        className="rounded-2xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-3">
          <PackageSearch className="w-6 h-6 text-emerald-400" />
          <div>
            <h2 className="font-display text-xl font-bold">{urStuffs.name} — {urStuffs.subtitle}</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {urStuffs.url}
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {urStuffs.description}
        </p>
        <a
          href={urStuffs.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => handlePortalLinkClick(e, urStuffs)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-400 text-slate-950"
        >
          <span>Open UR Stuffs Board</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};

export const WhatsAppCommunityView: React.FC = () => {
  const { content } = useContent();
  const { handlePortalLinkClick } = usePortalTransition();
  const { siteSettings, urPortals } = content;
  const urOpinions = urPortals.find((p) => p.id === 'ur-opinions');

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          COMMUNITY
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Student Community</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Connect across {siteSettings.brandPrefix} {siteSettings.brandAccent} Gen groups and the {urPortals.length} UR student platforms.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border p-6 space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'rgba(16, 185, 129, 0.35)' }}>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
            <MessageCircle className="w-5 h-5" />
            <span>{siteSettings.brandPrefix} {siteSettings.brandAccent} Gen — Campus WhatsApp Group</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Every student, one group — exam alerts, summary updates, peer doubts, and campus discussions.
          </p>
          <a
            href={siteSettings.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950"
          >
            <span>Join WhatsApp Community</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="rounded-xl border p-6 space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2 font-semibold text-sm" style={{ color: 'var(--accent-primary)' }}>
            <Users className="w-5 h-5" />
            <span>{urOpinions?.name || 'UR Opinions'} — {urOpinions?.subtitle || 'Private Complaint & Idea Box'}</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {urOpinions?.description || 'Have feedback for campus facilities or clubs? Drop an anonymous note in UR Opinions.'}
          </p>
          <a
            href={urOpinions?.url || 'https://your-opinions.netlify.app/'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => urOpinions && handlePortalLinkClick(e, urOpinions)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <span>Open {urOpinions?.name || 'UR Opinions'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

export const ScholarshipsView: React.FC = () => {
  const { content } = useContent();
  const SCHOLARSHIP_ITEMS = content.scholarships;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          CAMPUS
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Scholarships</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Central schemes and the Maharashtra EWS concession — who qualifies and what to submit.
        </p>
      </div>

      <div className="space-y-4">
        {SCHOLARSHIP_ITEMS.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <span className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--accent-primary)' }}>
                {item.badge}
              </span>
              <h2 className="font-display text-xl font-bold mt-1">{item.title}</h2>
              <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {item.summary}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              {item.details.map(([k, v]) => (
                <div key={k} className="text-xs">
                  <p style={{ color: 'var(--text-muted)' }}>{k}</p>
                  <p className="font-medium mt-0.5">{v}</p>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <p className="font-mono text-[10px] tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>
                DOCUMENTS YOU WILL BE ASKED FOR
              </p>
              <ul className="space-y-1 text-xs list-disc pl-4" style={{ color: 'var(--text-secondary)' }}>
                {item.docs.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const HostelView: React.FC = () => {
  const { content } = useContent();
  const HOSTEL_FEES = content.hostelFees;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          CAMPUS
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Hostel</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Rooms, annual fee structure (AY 2025-26), and cancellation refund rules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-display text-base font-bold">Annual Hostel Fees — AY 2025-26</h2>
          </div>
          <div className="divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            {HOSTEL_FEES.ay2025.map(([k, v]) => (
              <div key={k} className="py-2.5 flex justify-between gap-4">
                <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                <span className="font-mono font-semibold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                  {v}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <h2 className="font-display text-base font-bold">Cancellation Refund Schedule</h2>
          <div className="divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            {HOSTEL_FEES.cancellation.map(([k, v]) => (
              <div key={k} className="py-2.5 flex justify-between gap-4">
                <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                <span className="font-medium text-right">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PlacementsView: React.FC = () => {
  const { content } = useContent();
  const PLACEMENT_INFO = content.placements;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          CAMPUS
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Placements</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Who recruits at MIT-ADT, what gets tested, and campus startup incubation.
        </p>
      </div>

      <div className="rounded-xl border p-6 space-y-4" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2.5">
          <Briefcase className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="font-display text-xl font-bold">{PLACEMENT_INFO.headline}</h2>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          {PLACEMENT_INFO.recruiters.map((r, i) => (
            <React.Fragment key={r}>
              {i > 0 && <span aria-hidden="true">·</span>}
              <span>{r}</span>
            </React.Fragment>
          ))}
        </div>
        <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <p className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
            INTERVIEW PREPARATION CHECKLIST
          </p>
          <ul className="space-y-1.5 text-sm list-disc pl-4" style={{ color: 'var(--text-secondary)' }}>
            {PLACEMENT_INFO.prepChecklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <p className="text-xs pt-2" style={{ color: 'var(--text-muted)' }}>
          {PLACEMENT_INFO.incubation}
        </p>
      </div>
    </div>
  );
};

export const QuickLinksView: React.FC<{ onNavigate: (v: ViewId) => void }> = ({ onNavigate }) => {
  const { content } = useContent();
  const { handlePortalLinkClick } = usePortalTransition();
  const { urPortals: UR_MULTIVERSE_PORTALS, quickLinks: OFFICIAL_QUICK_LINKS } = content;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
          CAMPUS & MULTIVERSE
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Quick Links</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Every UR website and university portal — one tap away.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <p className="font-mono text-[10px] tracking-widest mb-2.5" style={{ color: 'var(--accent-primary)' }}>
            UR MULTIVERSE WEBSITES
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {UR_MULTIVERSE_PORTALS.map((p) => (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => handlePortalLinkClick(e, p)}
                className="rounded-xl border p-4 flex items-center justify-between gap-3"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <div>
                  <p className="text-sm font-bold">{p.name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {p.subtitle}
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 shrink-0" style={{ color: p.accentColor }} />
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border p-5 space-y-2.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <p className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
              ACADEMICS PORTALS
            </p>
            {OFFICIAL_QUICK_LINKS.academics.map((l) =>
              l.internal ? (
                <button
                  key={l.label}
                  type="button"
                  onClick={() => onNavigate('multiverse')}
                  className="w-full flex items-center justify-between py-2 text-left text-xs border-b last:border-0 cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span className="font-medium">{l.label}</span>
                  <span style={{ color: 'var(--accent-primary)' }}>Open →</span>
                </button>
              ) : (
                <a
                  key={l.label}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2 text-xs border-b last:border-0"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span className="font-medium">{l.label}</span>
                  <Link2 className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                </a>
              )
            )}
          </div>

          <div className="rounded-xl border p-5 space-y-2.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <p className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
              CAMPUS PORTALS
            </p>
            {OFFICIAL_QUICK_LINKS.campus.map((l) => (
              <a
                key={l.label}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-2 text-xs border-b last:border-0"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="font-medium">{l.label}</span>
                <ExternalLink className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface AboutThemesViewProps {
  activeTheme: string;
  onChangeTheme: (id: string) => void;
  activeUniverseTheme: string;
  onChangeUniverseTheme: (id: string) => void;
  userName: string;
  onChangeUserName: (name: string) => void;
  activeSem: number;
  onChangeSem: (sem: number) => void;
  onNavigate: (view: ViewId) => void;
}

const UNIVERSE_CATEGORIES: Array<'all' | UniverseThemeCategory> = [
  'all',
  'music',
  'tech',
  'pop-gaming',
  'holiday',
];

export const AboutThemesView: React.FC<AboutThemesViewProps> = ({
  activeTheme,
  onChangeTheme,
  activeUniverseTheme,
  onChangeUniverseTheme,
  userName,
  onChangeUserName,
  activeSem,
  onChangeSem,
  onNavigate,
}) => {
  const { content } = useContent();
  const { siteSettings } = content;
  const [universeCategory, setUniverseCategory] = useState<'all' | UniverseThemeCategory>('all');
  const nightThemes = DIMENSION_THEMES.filter((t) => t.mode === 'night');
  const dayThemes = DIMENSION_THEMES.filter((t) => t.mode === 'daylight');
  const filteredUniverseThemes = useMemo(
    () => filterUniverseThemesByCategory(universeCategory),
    [universeCategory]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] mb-1" style={{ color: 'var(--text-muted)' }}>
            THE GRID · THEME & PROFILE SETTINGS
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            About {siteSettings.brandPrefix} {siteSettings.brandAccent}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Unified under The GRID — founded by ifwshivam.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)',
            }}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Open Admin Panel</span>
          </button>
        </div>
      </div>

      {/* Profile Preferences */}
      <div
        className="rounded-xl border p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <label className="block font-mono text-[10px] tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>
            DISPLAY NAME
          </label>
          <input
            type="text"
            value={userName}
            onChange={(e) => onChangeUserName(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>
            ACTIVE SEMESTER
          </label>
          <select
            value={activeSem}
            onChange={(e) => onChangeSem(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border text-sm outline-none cursor-pointer"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Choose Your Dimension Palette */}
      <div
        className="rounded-xl border p-6 space-y-5"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <p className="font-mono text-[10px] tracking-widest mb-1" style={{ color: 'var(--accent-primary)' }}>
            CHOOSE YOUR COLOR DIMENSION
          </p>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Classic color palettes for Night &amp; Daylight modes (active when Classic 3D Galaxy is selected).
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
            NIGHT DIMENSIONS
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {nightThemes.map((t) => {
              const active = activeTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTheme(t.id)}
                  className="rounded-xl border p-3 text-left cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    borderColor: active ? t.swatch : 'var(--border-subtle)',
                  }}
                >
                  <div className="w-4 h-4 rounded-full mb-2" style={{ backgroundColor: t.swatch }} />
                  <p className="text-xs font-semibold truncate">{t.name}</p>
                  <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {t.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
            DAYLIGHT DIMENSIONS
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {dayThemes.map((t) => {
              const active = activeTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTheme(t.id)}
                  className="rounded-xl border p-3 text-left cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    borderColor: active ? t.swatch : 'var(--border-subtle)',
                  }}
                >
                  <div className="w-4 h-4 rounded-full mb-2" style={{ backgroundColor: t.swatch }} />
                  <p className="text-xs font-semibold truncate">{t.name}</p>
                  <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {t.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* The GRID About Section: Story, Housing/Food Services, Incoming Portals & GRID Empires */}
      <div
        data-testid="grid-about-section"
        className="rounded-xl border p-6 space-y-6"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 glow-icon-violet" />
            <h2 className="font-display text-lg font-bold">
              {siteSettings.brandPrefix} {siteSettings.brandAccent} — Under The GRID
            </h2>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {siteSettings.aboutStory}
          </p>
          <p className="text-xs font-mono pt-1" style={{ color: 'var(--text-muted)' }}>
            Platform: <span className="glow-text-white font-semibold">The GRID</span> · Founder:{' '}
            <span className="glow-text-violet font-semibold">ifwshivam</span>
          </p>
        </div>

        {/* Separated Student Housing & Food Services + Incoming Portals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div
            data-testid="grid-treat-place-card"
            className="rounded-xl border p-4 space-y-1.5"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'rgba(251, 146, 60, 0.35)' }}
          >
            <p className="font-mono text-[10px] tracking-widest uppercase glow-text-orange">
              Housing &amp; Food Services · Student Offers
            </p>
            <h3 className="font-display text-base font-bold text-white">
              UR PLACE &amp; UR TREAT (Separate Portals)
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <strong className="text-rose-300">UR PLACE</strong> and <strong className="text-orange-300">UR TREAT</strong> operate as two separate portals under <strong className="text-white">The GRID</strong> — UR PLACE for student housing (verified roommates, PGs, and hostels) and UR TREAT for campus food services with exclusive student offers.
            </p>
          </div>

          <div
            data-testid="grid-incoming-portals-card"
            className="rounded-xl border p-4 space-y-1.5"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'rgba(52, 211, 153, 0.35)' }}
          >
            <p className="font-mono text-[10px] tracking-widest uppercase glow-text-green">
              Incoming Portals · Custom Creations &amp; 3D Navigation
            </p>
            <h3 className="font-display text-base font-bold text-white">
              UR LOVE &amp; UR MAP
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <strong className="text-pink-300">UR LOVE</strong> lets you create custom HTML websites and mini-games for your loved ones (apologies, birthdays, or random love surprises), while <strong className="text-emerald-300">UR MAP</strong> is an interactive 3D campus navigation system to find classrooms and laboratories — coming soon.
            </p>
          </div>
        </div>

        {/* All Other GRID Empires */}
        <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase" style={{ color: 'var(--accent-primary)' }}>
              ALL OTHER GRID EMPIRES ({GRID_EMPIRES.length})
            </p>
            <h3 className="font-display text-base font-bold mt-0.5">
              Organizations &amp; Ventures Under The GRID
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {GRID_EMPIRES.map((empire) => {
              const glow = inferGlowColor(empire.glowTheme, empire.accentColor);
              return (
                <div
                  key={empire.id}
                  data-testid={`grid-empire-card-${empire.id}`}
                  className="rounded-xl border p-4 space-y-1.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: glow.borderRgba,
                  }}
                >
                  <p className={`font-mono text-[10px] uppercase tracking-wider ${glow.textClass}`}>
                    {empire.role}
                  </p>
                  <h4 className="font-display text-sm font-bold text-white">
                    {empire.name}
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {empire.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
