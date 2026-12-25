import type { UniverseThemeCategory, UniverseThemeMeta } from '../types/academic.ts';

export const DEFAULT_UNIVERSE_THEME_ID = 'cosmos-galaxy';
export const FEATURED_DOOMSDAY_THEME_ID = 'marvel-doomsday';

export function getDoomsdayTakeoverEndTimestamp(): number {
  return new Date(2026, 11, 18, 6, 0, 0, 0).getTime();
}

export function isDoomsdayTakeoverActive(now: Date = new Date()): boolean {
  return now.getTime() < getDoomsdayTakeoverEndTimestamp();
}

export function getDefaultUniverseThemeId(now: Date = new Date()): string {
  return isDoomsdayTakeoverActive(now)
    ? FEATURED_DOOMSDAY_THEME_ID
    : DEFAULT_UNIVERSE_THEME_ID;
}

export const INTERACTIVE_UNIVERSE_THEMES: UniverseThemeMeta[] = [
  {
    id: 'piano-studio',
    name: 'Grand Piano Keys',
    tagline: 'Playable ivory & ebony concert keyboard where each key opens a UR portal',
    category: 'music',
    mode: 'night',
    swatch: '#eab308',
    secondarySwatch: '#f8fafc',
    interactionHint: 'Click piano keys to play real concert notes & select portals',
  },
  {
    id: 'jarvis-hud',
    name: 'J.A.R.V.I.S. HUD',
    tagline: 'Stark-style schematic telemetry core, waveform scopes & arc lock grid',
    category: 'tech',
    mode: 'night',
    swatch: '#22d3ee',
    secondarySwatch: '#3b82f6',
    interactionHint: 'Lock onto schematic telemetry targets with live HUD chirp FX',
    previewImage: '/assets/aistudio/image_344f059c.png',
  },
  {
    id: 'marvel-doomsday',
    name: 'Marvel: Avengers Doomsday',
    tagline: 'Interactive Doomsday poster where hovering any hero glows & locks a UR portal',
    category: 'pop-gaming',
    mode: 'night',
    swatch: '#22c55e',
    secondarySwatch: '#facc15',
    interactionHint: 'Move cursor over any Marvel character on the poster to glow & select a portal',
    previewImage: '/assets/aistudio/image_057e8f51.png',
  },
  {
    id: 'anime-naruto',
    name: 'Naruto: Hidden Leaf',
    tagline: 'Interactive Konoha cast artwork where each shinobi glows & opens a UR portal',
    category: 'pop-gaming',
    mode: 'night',
    swatch: '#f97316',
    secondarySwatch: '#ef4444',
    interactionHint: 'Hover any Naruto character in Konoha to glow & select their UR portal',
    previewImage: '/assets/aistudio/image_b6ba6440.png',
  },
  {
    id: 'free-fire-evo',
    name: 'Free Fire: Evo Gun Armory',
    tagline: 'Interactive 20-gun Evo Armory where hovering & clicking any weapon triggers a UR portal',
    category: 'pop-gaming',
    mode: 'night',
    swatch: '#a855f7',
    secondarySwatch: '#f43f5e',
    interactionHint: 'Hover & click any gun inside the Armory to fire Evo SFX & select a portal',
    previewImage: '/assets/aistudio/image_54d250e9.png',
  },
  {
    id: 'gta-vi',
    name: 'GTA VI: Vice City',
    tagline: 'Leonida sunset skyline, VI palm emblem, whole-site neon twilight animations & Vice cast poster',
    category: 'pop-gaming',
    mode: 'night',
    swatch: '#ff4fa3',
    secondarySwatch: '#fb923c',
    interactionHint: 'Hover any Leonida character on the GTA VI poster to glow & lock a UR portal',
    previewImage: '/src/assets/images/gta_vice_cast_poster_1797508758562.jpg',
  },
  {
    id: 'santa-christmas',
    name: "Santa's Christmas Gift Drop",
    tagline: 'Animated Santa sleigh dropping twinkling portal gift boxes through falling winter snow',
    category: 'holiday',
    mode: 'night',
    swatch: '#ef4444',
    secondarySwatch: '#facc15',
    interactionHint: 'Click any falling or landed Christmas gift dropped by Santa to unwrap its UR portal',
  },
  {
    id: 'new-year',
    name: 'New Year 2027: Midnight Finale',
    tagline: 'Champagne-gold fireworks skyline, live 2027 countdown & interactive burst portals',
    category: 'holiday',
    mode: 'night',
    swatch: '#f5c542',
    secondarySwatch: '#c084fc',
    interactionHint: 'Click any celebratory firework beacon to launch golden bursts & lock a UR portal',
    previewImage: '/src/assets/images/new_year_card_1798025675167.jpg',
  },
];

export const UNIVERSE_THEME_CATEGORY_LABELS: Record<'all' | UniverseThemeCategory, string> = {
  all: 'All (8)',
  music: 'Music',
  tech: 'Tech HUD',
  'pop-gaming': 'Marvel · Anime · Gaming · GTA VI',
  holiday: 'Christmas · New Year',
};

const VALID_UNIVERSE_THEME_IDS = new Set<string>([
  DEFAULT_UNIVERSE_THEME_ID,
  ...INTERACTIVE_UNIVERSE_THEMES.map((t) => t.id),
]);

export function normalizeUniverseThemeId(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_UNIVERSE_THEME_ID;
  const trimmed = raw.trim();
  return VALID_UNIVERSE_THEME_IDS.has(trimmed) ? trimmed : DEFAULT_UNIVERSE_THEME_ID;
}

export function getUniverseThemeById(id: string | null | undefined): UniverseThemeMeta | null {
  if (!id || id === DEFAULT_UNIVERSE_THEME_ID) return null;
  return INTERACTIVE_UNIVERSE_THEMES.find((t) => t.id === id) || null;
}

export function filterUniverseThemesByCategory(
  category: 'all' | UniverseThemeCategory
): UniverseThemeMeta[] {
  if (category === 'all') return INTERACTIVE_UNIVERSE_THEMES;
  return INTERACTIVE_UNIVERSE_THEMES.filter((t) => t.category === category);
}
