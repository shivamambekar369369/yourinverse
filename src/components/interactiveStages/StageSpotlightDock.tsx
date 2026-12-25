import React from 'react';
import {
  ArrowUpRight,
  Palette,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePortalTransition } from '../../context/PortalTransitionContext';
import type { UpcomingProject, UniverseThemeMeta, URPortal } from '../../types/academic';
import { inferGlowColor } from '../../utils/glowStyles';
import { INTERACTIVE_UNIVERSE_THEMES } from '../../utils/interactiveThemes';

export type StageNodeItem =
  | {
      kind: 'portal';
      id: string;
      name: string;
      subtitle: string;
      description: string;
      badge: string;
      hex: string;
      borderRgba: string;
      softBgRgba: string;
      textClass: string;
      portal: URPortal;
    }
  | {
      kind: 'upcoming';
      id: string;
      name: string;
      subtitle: string;
      description: string;
      badge: string;
      hex: string;
      borderRgba: string;
      softBgRgba: string;
      textClass: string;
      upcoming: UpcomingProject;
    };

export function buildStageItems(
  portals: URPortal[],
  upcomingProjects: UpcomingProject[]
): StageNodeItem[] {
  const portalItems: StageNodeItem[] = portals.map((p) => {
    const glow = inferGlowColor(p.glowTheme, p.accentColor);
    return {
      kind: 'portal',
      id: p.id,
      name: p.name,
      subtitle: p.subtitle,
      description: p.description,
      badge: p.dimensionCode,
      hex: glow.hex,
      borderRgba: glow.borderRgba,
      softBgRgba: glow.softBgRgba,
      textClass: glow.textClass,
      portal: p,
    };
  });

  const upcomingItems: StageNodeItem[] = upcomingProjects.map((u) => {
    const glow = inferGlowColor(u.glowTheme, u.accentColor);
    return {
      kind: 'upcoming',
      id: u.id,
      name: u.name,
      subtitle: u.tagline,
      description: u.description,
      badge: u.eta,
      hex: glow.hex,
      borderRgba: glow.borderRgba,
      softBgRgba: glow.softBgRgba,
      textClass: glow.textClass,
      upcoming: u,
    };
  });

  return [...portalItems, ...upcomingItems];
}

export interface InteractiveStageCommonProps {
  themeMeta: UniverseThemeMeta;
  items: StageNodeItem[];
  selectedId: string | null;
  onSelectItem: (item: StageNodeItem, index: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenThemes?: () => void;
  heightClass?: string;
}

export const StageHeaderBar: React.FC<{
  themeMeta: UniverseThemeMeta;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenThemes?: () => void;
  rightExtra?: React.ReactNode;
}> = ({ themeMeta, isMuted, onToggleMute, onOpenThemes, rightExtra }) => (
  <div
    className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b"
    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'rgba(0,0,0,0.48)' }}
  >
    <div className="flex items-center gap-2.5 min-w-0">
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: themeMeta.swatch, boxShadow: `0 0 10px ${themeMeta.swatch}` }}
      />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-[10px] tracking-[0.18em] uppercase font-bold"
            style={{ color: themeMeta.swatch }}
          >
            {themeMeta.name}
          </span>
          <span className="hidden sm:inline text-[11px] text-neutral-400 truncate">
            · {themeMeta.interactionHint}
          </span>
        </div>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0 max-w-full">
      {rightExtra}
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute theme audio' : 'Mute theme audio'}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono cursor-pointer whitespace-nowrap transition"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
          color: isMuted ? 'var(--text-muted)' : themeMeta.swatch,
        }}
      >
        {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        <span>{isMuted ? 'Muted' : 'Sound On'}</span>
      </button>
    </div>
  </div>
);

export const StageSpotlightDock: React.FC<{
  selectedItem: StageNodeItem | null;
  themeSwatch: string;
}> = ({ selectedItem, themeSwatch }) => {
  const { handlePortalLinkClick } = usePortalTransition();

  if (!selectedItem) return null;

  return (
    <div
      data-testid="stage-spotlight-dock"
      className="px-4 py-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'rgba(0, 0, 0, 0.56)',
      }}
    >
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="font-mono text-[10px] tracking-wider uppercase font-bold"
            style={{ color: selectedItem.hex }}
          >
            {selectedItem.badge}
          </span>
          <span className="text-xs font-display font-bold text-white truncate">
            {selectedItem.name}
          </span>
          <span className="text-xs text-neutral-400 truncate hidden md:inline">
            — {selectedItem.subtitle}
          </span>
        </div>
        <p className="text-xs text-neutral-300 truncate max-w-3xl">
          {selectedItem.description}
        </p>
      </div>

      {selectedItem.kind === 'portal' ? (
        <a
          href={selectedItem.portal.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => handlePortalLinkClick(e, selectedItem.portal)}
          data-testid="stage-launch-portal-btn"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition hover:brightness-110"
          style={{
            borderColor: selectedItem.hex,
            backgroundColor: `${selectedItem.hex}20`,
            color: selectedItem.hex,
            boxShadow: `0 0 18px ${selectedItem.hex}33`,
          }}
        >
          <span>Launch {selectedItem.name}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      ) : (
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-mono whitespace-nowrap shrink-0"
          style={{
            borderColor: themeSwatch,
            color: themeSwatch,
            backgroundColor: `${themeSwatch}18`,
          }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Upcoming · {selectedItem.badge}</span>
        </span>
      )}
    </div>
  );
};
