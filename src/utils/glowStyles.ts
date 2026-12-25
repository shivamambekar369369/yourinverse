import type { GlowColor } from '../types/academic';

export interface GlowPaletteEntry {
  hex: string;
  textClass: string;
  iconClass: string;
  borderRgba: string;
  softBgRgba: string;
  shadowRgba: string;
}

export const GLOW_PALETTE: Record<GlowColor, GlowPaletteEntry> = {
  white: {
    hex: '#ffffff',
    textClass: 'glow-text-white',
    iconClass: 'glow-icon-white',
    borderRgba: 'rgba(255, 255, 255, 0.34)',
    softBgRgba: 'rgba(255, 255, 255, 0.06)',
    shadowRgba: 'rgba(255, 255, 255, 0.18)',
  },
  blue: {
    hex: '#38bdf8',
    textClass: 'glow-text-blue',
    iconClass: 'glow-icon-blue',
    borderRgba: 'rgba(56, 189, 248, 0.38)',
    softBgRgba: 'rgba(56, 189, 248, 0.08)',
    shadowRgba: 'rgba(56, 189, 248, 0.22)',
  },
  babyPink: {
    hex: '#f9a8d4',
    textClass: 'glow-text-baby-pink',
    iconClass: 'glow-icon-baby-pink',
    borderRgba: 'rgba(249, 168, 212, 0.42)',
    softBgRgba: 'rgba(249, 168, 212, 0.09)',
    shadowRgba: 'rgba(249, 168, 212, 0.24)',
  },
  orange: {
    hex: '#fb923c',
    textClass: 'glow-text-orange',
    iconClass: 'glow-icon-orange',
    borderRgba: 'rgba(251, 146, 60, 0.42)',
    softBgRgba: 'rgba(251, 146, 60, 0.09)',
    shadowRgba: 'rgba(251, 146, 60, 0.24)',
  },
  purple: {
    hex: '#c084fc',
    textClass: 'glow-text-purple',
    iconClass: 'glow-icon-purple',
    borderRgba: 'rgba(192, 132, 252, 0.42)',
    softBgRgba: 'rgba(192, 132, 252, 0.09)',
    shadowRgba: 'rgba(192, 132, 252, 0.24)',
  },
  green: {
    hex: '#34d399',
    textClass: 'glow-text-green',
    iconClass: 'glow-icon-green',
    borderRgba: 'rgba(52, 211, 153, 0.38)',
    softBgRgba: 'rgba(52, 211, 153, 0.08)',
    shadowRgba: 'rgba(52, 211, 153, 0.22)',
  },
  yellow: {
    hex: '#facc15',
    textClass: 'glow-text-yellow',
    iconClass: 'glow-icon-yellow',
    borderRgba: 'rgba(250, 204, 21, 0.38)',
    softBgRgba: 'rgba(250, 204, 21, 0.08)',
    shadowRgba: 'rgba(250, 204, 21, 0.22)',
  },
  beige: {
    hex: '#e6d5b8',
    textClass: 'glow-text-beige',
    iconClass: 'glow-icon-beige',
    borderRgba: 'rgba(230, 213, 184, 0.42)',
    softBgRgba: 'rgba(230, 213, 184, 0.08)',
    shadowRgba: 'rgba(230, 213, 184, 0.22)',
  },
  red: {
    hex: '#f87171',
    textClass: 'glow-text-red',
    iconClass: 'glow-icon-red',
    borderRgba: 'rgba(248, 113, 113, 0.4)',
    softBgRgba: 'rgba(248, 113, 113, 0.09)',
    shadowRgba: 'rgba(248, 113, 113, 0.24)',
  },
  crimsonPink: {
    hex: '#f43f8e',
    textClass: 'glow-text-crimson-pink',
    iconClass: 'glow-icon-crimson-pink',
    borderRgba: 'rgba(244, 63, 142, 0.44)',
    softBgRgba: 'rgba(244, 63, 142, 0.1)',
    shadowRgba: 'rgba(244, 63, 142, 0.26)',
  },
  cyan: {
    hex: '#22d3ee',
    textClass: 'glow-text-cyan',
    iconClass: 'glow-icon-cyan',
    borderRgba: 'rgba(34, 211, 238, 0.4)',
    softBgRgba: 'rgba(34, 211, 238, 0.09)',
    shadowRgba: 'rgba(34, 211, 238, 0.22)',
  },
  pink: {
    hex: '#f472b6',
    textClass: 'glow-text-pink',
    iconClass: 'glow-icon-pink',
    borderRgba: 'rgba(244, 114, 182, 0.38)',
    softBgRgba: 'rgba(244, 114, 182, 0.09)',
    shadowRgba: 'rgba(244, 114, 182, 0.22)',
  },
};

export function inferGlowColor(glowTheme?: GlowColor, accentHex?: string): GlowPaletteEntry {
  if (glowTheme && GLOW_PALETTE[glowTheme]) return GLOW_PALETTE[glowTheme];
  const hex = (accentHex || '').toLowerCase();
  if (hex.includes('f9a8d4') || hex.includes('fbcfe8')) return GLOW_PALETTE.babyPink;
  if (hex.includes('f43f8e') || hex.includes('e11d74') || hex.includes('dc143c')) return GLOW_PALETTE.crimsonPink;
  if (hex.includes('fb923c') || hex.includes('f97316')) return GLOW_PALETTE.orange;
  if (hex.includes('c084fc') || hex.includes('a855f7')) return GLOW_PALETTE.purple;
  if (hex.includes('e6d5b8') || hex.includes('d6c096')) return GLOW_PALETTE.beige;
  if (hex.includes('22d3ee') || hex.includes('06b6d4')) return GLOW_PALETTE.cyan;
  if (hex.includes('f87171') || hex.includes('ef4444')) return GLOW_PALETTE.red;
  if (hex.includes('facc15') || hex.includes('fbbf24') || hex.includes('f5b731')) return GLOW_PALETTE.yellow;
  if (hex.includes('34d399') || hex.includes('4ade80') || hex.includes('22c55e')) return GLOW_PALETTE.green;
  if (hex.includes('f472b6') || hex.includes('ec4899')) return GLOW_PALETTE.pink;
  if (hex.includes('ffffff') || hex.includes('f8fafc')) return GLOW_PALETTE.white;
  return GLOW_PALETTE.blue;
}
