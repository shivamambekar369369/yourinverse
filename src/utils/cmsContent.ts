import {
  BROADCASTS,
  CLUBS,
  CLUB_ANNOUNCEMENTS,
  EXAM_SCHEDULE,
  FACULTY,
  FACULTY_ANNOUNCEMENTS,
  HOSTEL_FEES,
  MATERIALS,
  OFFICIAL_QUICK_LINKS,
  PLACEMENT_INFO,
  SCHOLARSHIP_ITEMS,
  SUBJECTS,
  SUBJECT_UNITS,
  TIMETABLES,
  UPCOMING_PROJECTS,
  UR_MULTIVERSE_PORTALS,
} from '../data/database';
import type { CmsContent, CmsOverrides, SiteSettings } from '../types/academic';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandPrefix: 'UR',
  brandAccent: 'INVERSE',
  portalSubtitle: 'UR MULTIVERSE',
  heroEyebrow: 'UR MULTIVERSE · FLOATING 3D GALAXY OF PORTALS',
  heroSubtitle:
    'Every UR website — study notes, faculty finder, lost & found, marketplace, grievances, and upcoming campus spaces — floating in 3D orbit.',
  multiverseHeading: 'Floating UR Universes',
  driveBannerTitle: 'UR Multiverse Portal Hub',
  whatsappUrl: 'https://chat.whatsapp.com/DvhQxZKZ0if5II0ZVwmaKo',
  aboutStory:
    'UR INVERSE comes under one unified platform named The GRID, founded by ifwshivam (formerly known as Your Friend). It unites 8 official live UR portals, beta portals (UR Clubs & UR Tools on the main page), and upcoming portals including UR PLACE and UR TREAT (separate portals under The GRID for student housing and food services with offers), UR CRUSH, UR INVICTAA, UR LOVE (for making HTML pages and mini-games for your loved ones — apologies, birthdays, or random love things), and UR MAP (an interactive 3D campus navigation system to find classrooms and laboratories, coming soon) — alongside The GRID empires: ECLIPSE, Tech Association, The Elites, Agenctor, and Design Company.',
};

export function sanitizeHttpUrl(rawUrl: string | null | undefined, fallback = '#'): string {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function getDefaultCmsContent(): CmsContent {
  return {
    siteSettings: { ...DEFAULT_SITE_SETTINGS },
    urPortals: UR_MULTIVERSE_PORTALS.map((p) => ({ ...p, highlights: [...p.highlights] })),
    upcomingProjects: UPCOMING_PROJECTS.map((u) => ({ ...u })),
    subjects: SUBJECTS,
    subjectUnits: SUBJECT_UNITS,
    materials: MATERIALS,
    faculty: FACULTY,
    clubs: CLUBS,
    timetables: TIMETABLES,
    examSchedule: EXAM_SCHEDULE,
    broadcasts: BROADCASTS,
    facultyAnnouncements: FACULTY_ANNOUNCEMENTS.map((f) => ({ ...f })),
    clubAnnouncements: CLUB_ANNOUNCEMENTS.map((c) => ({ ...c })),
    scholarships: SCHOLARSHIP_ITEMS.map((s) => ({
      ...s,
      details: s.details.map(([k, v]) => [k, v] as [string, string]),
      docs: [...s.docs],
    })),
    hostelFees: {
      ay2025: HOSTEL_FEES.ay2025.map(([k, v]) => [k, v] as [string, string]),
      iod: HOSTEL_FEES.iod.map(([k, v]) => [k, v] as [string, string]),
      cancellation: HOSTEL_FEES.cancellation.map(([k, v]) => [k, v] as [string, string]),
    },
    placements: {
      headline: PLACEMENT_INFO.headline,
      recruiters: [...PLACEMENT_INFO.recruiters],
      prepChecklist: [...PLACEMENT_INFO.prepChecklist],
      incubation: PLACEMENT_INFO.incubation,
    },
    quickLinks: {
      academics: OFFICIAL_QUICK_LINKS.academics.map((l) => ({ ...l })),
      campus: OFFICIAL_QUICK_LINKS.campus.map((l) => ({ ...l })),
    },
  };
}

export function mergeCmsContent(overrides?: CmsOverrides | null): CmsContent {
  const base = getDefaultCmsContent();
  if (!overrides || typeof overrides !== 'object') return base;

  return {
    siteSettings: overrides.siteSettings
      ? {
          ...base.siteSettings,
          ...overrides.siteSettings,
          whatsappUrl: sanitizeHttpUrl(
            overrides.siteSettings.whatsappUrl,
            base.siteSettings.whatsappUrl
          ),
        }
      : base.siteSettings,
    urPortals: Array.isArray(overrides.urPortals)
      ? overrides.urPortals.map((p) => ({
          ...p,
          url: sanitizeHttpUrl(p.url, 'https://yournotes.odoo.com/'),
        }))
      : base.urPortals,
    upcomingProjects: Array.isArray(overrides.upcomingProjects)
      ? overrides.upcomingProjects
      : base.upcomingProjects,
    subjects: Array.isArray(overrides.subjects) ? overrides.subjects : base.subjects,
    subjectUnits: Array.isArray(overrides.subjectUnits) ? overrides.subjectUnits : base.subjectUnits,
    materials: Array.isArray(overrides.materials)
      ? overrides.materials.map((m) => ({
          ...m,
          url: m.url ? sanitizeHttpUrl(m.url, '') || null : null,
        }))
      : base.materials,
    faculty: Array.isArray(overrides.faculty)
      ? overrides.faculty.map((f) => ({
          ...f,
          irins_url: f.irins_url ? sanitizeHttpUrl(f.irins_url, '') || null : null,
        }))
      : base.faculty,
    clubs: Array.isArray(overrides.clubs)
      ? overrides.clubs.map((c) => ({
          ...c,
          form_url: c.form_url ? sanitizeHttpUrl(c.form_url, '') || null : null,
          logo_url: c.logo_url ? sanitizeHttpUrl(c.logo_url, '') || null : null,
        }))
      : base.clubs,
    timetables: Array.isArray(overrides.timetables) ? overrides.timetables : base.timetables,
    examSchedule: Array.isArray(overrides.examSchedule)
      ? overrides.examSchedule
      : base.examSchedule,
    broadcasts: Array.isArray(overrides.broadcasts) ? overrides.broadcasts : base.broadcasts,
    facultyAnnouncements: Array.isArray(overrides.facultyAnnouncements)
      ? overrides.facultyAnnouncements
      : base.facultyAnnouncements,
    clubAnnouncements: Array.isArray(overrides.clubAnnouncements)
      ? overrides.clubAnnouncements
      : base.clubAnnouncements,
    scholarships: Array.isArray(overrides.scholarships)
      ? overrides.scholarships
      : base.scholarships,
    hostelFees: overrides.hostelFees ? { ...base.hostelFees, ...overrides.hostelFees } : base.hostelFees,
    placements: overrides.placements ? { ...base.placements, ...overrides.placements } : base.placements,
    quickLinks: overrides.quickLinks
      ? {
          academics: Array.isArray(overrides.quickLinks.academics)
            ? overrides.quickLinks.academics.map((l) => ({ ...l, url: sanitizeHttpUrl(l.url) }))
            : base.quickLinks.academics,
          campus: Array.isArray(overrides.quickLinks.campus)
            ? overrides.quickLinks.campus.map((l) => ({ ...l, url: sanitizeHttpUrl(l.url) }))
            : base.quickLinks.campus,
        }
      : base.quickLinks,
  };
}

export const ALLOWED_CMS_SECTIONS = new Set<string>([
  'siteSettings',
  'urPortals',
  'upcomingProjects',
  'subjects',
  'subjectUnits',
  'materials',
  'faculty',
  'clubs',
  'timetables',
  'examSchedule',
  'broadcasts',
  'facultyAnnouncements',
  'clubAnnouncements',
  'scholarships',
  'hostelFees',
  'placements',
  'quickLinks',
]);

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function encodeTupleArray(rows: unknown): Array<{ k: string; v: string }> {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    if (Array.isArray(row)) {
      return { k: String(row[0] ?? ''), v: String(row[1] ?? '') };
    }
    if (row && typeof row === 'object') {
      const rec = row as { k?: unknown; v?: unknown };
      return { k: String(rec.k ?? ''), v: String(rec.v ?? '') };
    }
    return { k: '', v: '' };
  });
}

function decodeTupleArray(rows: unknown): [string, string][] {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    if (Array.isArray(row)) {
      return [String(row[0] ?? ''), String(row[1] ?? '')] as [string, string];
    }
    if (row && typeof row === 'object') {
      const rec = row as { k?: unknown; v?: unknown };
      return [String(rec.k ?? ''), String(rec.v ?? '')] as [string, string];
    }
    return ['', ''] as [string, string];
  });
}

export function encodeCmsSectionForFirestore<K extends keyof CmsContent>(
  section: K,
  data: CmsContent[K]
): unknown {
  const clean = stripUndefinedDeep(data);
  if (section === 'hostelFees' && clean && typeof clean === 'object') {
    const fees = clean as CmsContent['hostelFees'];
    return {
      ay2025: encodeTupleArray(fees.ay2025),
      iod: encodeTupleArray(fees.iod),
      cancellation: encodeTupleArray(fees.cancellation),
    };
  }
  if (section === 'scholarships' && Array.isArray(clean)) {
    return (clean as CmsContent['scholarships']).map((item) => ({
      ...item,
      details: encodeTupleArray(item.details),
    }));
  }
  return clean;
}

export function decodeCmsSectionFromFirestore<K extends keyof CmsContent>(
  section: K,
  raw: unknown
): CmsContent[K] | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (section === 'hostelFees' && typeof raw === 'object' && !Array.isArray(raw)) {
    const rec = raw as Record<string, unknown>;
    return {
      ay2025: decodeTupleArray(rec.ay2025),
      iod: decodeTupleArray(rec.iod),
      cancellation: decodeTupleArray(rec.cancellation),
    } as CmsContent[K];
  }
  if (section === 'scholarships' && Array.isArray(raw)) {
    return raw.map((item) => {
      const rec = (item || {}) as Record<string, unknown>;
      return {
        title: String(rec.title ?? ''),
        badge: String(rec.badge ?? ''),
        summary: String(rec.summary ?? ''),
        details: decodeTupleArray(rec.details),
        docs: Array.isArray(rec.docs) ? rec.docs.map((d) => String(d ?? '')) : [],
      };
    }) as CmsContent[K];
  }
  return raw as CmsContent[K];
}

export const MAX_FIRESTORE_SECTION_BYTES = 950_000;

export function estimateCmsPayloadBytes(encoded: unknown): number {
  const json = JSON.stringify(encoded);
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(json).length;
  }
  return json.length;
}

const CMS_URL_FIELD_KEYS = new Set(['url', 'form_url', 'irins_url', 'logo_url', 'whatsappUrl']);

export function validateCmsSectionUrls(node: unknown, depth = 0): boolean {
  if (depth > 12 || node == null) return true;
  if (Array.isArray(node)) {
    return node.every((item) => validateCmsSectionUrls(item, depth + 1));
  }
  if (typeof node === 'object') {
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (CMS_URL_FIELD_KEYS.has(key) && typeof value === 'string' && value.trim().length > 0) {
        const trimmed = value.trim();
        if (!trimmed.startsWith('#')) {
          try {
            const parsed = new URL(trimmed);
            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
              return false;
            }
          } catch {
            return false;
          }
        }
      }
      if (!validateCmsSectionUrls(value, depth + 1)) return false;
    }
  }
  return true;
}
