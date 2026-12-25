import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Globe,
  Layers,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { usePortalTransition } from '../context/PortalTransitionContext';
import { HIDDEN_BETA_PORTALS } from '../data/database';
import type { URPortal } from '../types/academic';
import { inferGlowColor } from '../utils/glowStyles';
import { DEFAULT_UNIVERSE_THEME_ID } from '../utils/interactiveThemes';
import { InteractiveUniverseStage } from './interactiveStages/InteractiveUniverseStage';

interface MultiverseViewProps {
  activeUniverseTheme?: string;
  onOpenThemes?: () => void;
}

export const MultiverseView: React.FC<MultiverseViewProps> = ({
  activeUniverseTheme = DEFAULT_UNIVERSE_THEME_ID,
  onOpenThemes,
}) => {
  const { content } = useContent();
  const { handlePortalLinkClick } = usePortalTransition();
  const { urPortals: UR_MULTIVERSE_PORTALS, upcomingProjects: UPCOMING_PROJECTS } = content;
  const [selectedPortal, setSelectedPortal] = useState<URPortal>(UR_MULTIVERSE_PORTALS[0]);

  useEffect(() => {
    if (!selectedPortal || !UR_MULTIVERSE_PORTALS.some((p) => p.id === selectedPortal.id)) {
      if (UR_MULTIVERSE_PORTALS[0]) setSelectedPortal(UR_MULTIVERSE_PORTALS[0]);
    } else {
      const updated = UR_MULTIVERSE_PORTALS.find((p) => p.id === selectedPortal.id);
      if (updated && updated !== selectedPortal) setSelectedPortal(updated);
    }
  }, [UR_MULTIVERSE_PORTALS, selectedPortal]);

  const activeGlow = inferGlowColor(selectedPortal?.glowTheme, selectedPortal?.accentColor);

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[11px] tracking-[0.2em] glow-text-pink mb-1">
          THE UR ECOSYSTEM
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight glow-text-white">
          Multiverse of UR Websites
        </h1>
        <p className="text-sm mt-1 max-w-2xl text-neutral-300">
          Explore all {UR_MULTIVERSE_PORTALS.length} live student portals plus {UPCOMING_PROJECTS.length} upcoming universes inside our interactive stage.
        </p>
      </div>

      {/* Interactive Stage (Classic 3D Galaxy or selected Interactive Universe Theme) */}
      <InteractiveUniverseStage
        universeThemeId={activeUniverseTheme}
        portals={UR_MULTIVERSE_PORTALS}
        upcomingProjects={UPCOMING_PROJECTS}
        selectedId={selectedPortal?.id}
        onSelectPortal={(portal) => setSelectedPortal(portal)}
        onOpenThemes={onOpenThemes}
        heightClass="h-[420px] sm:h-[480px]"
      />

      {/* Active Portal Spotlight */}
      {selectedPortal && (
        <div
          className="gta-themed-card rounded-2xl border p-6 space-y-4 transition-colors duration-300"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: activeGlow.borderRgba,
            boxShadow: `0 0 28px ${activeGlow.shadowRgba}`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`font-mono text-xs ${activeGlow.textClass}`}>
              {selectedPortal.dimensionCode} · {selectedPortal.category}
            </span>
            <span className="font-mono text-xs text-neutral-400">{selectedPortal.url}</span>
          </div>

          <div>
            <h2 className={`font-display text-2xl font-bold ${activeGlow.textClass}`}>
              {selectedPortal.name}
            </h2>
            <p className="text-sm font-medium text-white mt-0.5">{selectedPortal.subtitle}</p>
          </div>

          <p className="text-sm leading-relaxed text-neutral-300">{selectedPortal.description}</p>

          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {selectedPortal.highlights.map((h) => (
              <div key={h} className="flex items-center gap-1.5 text-xs text-neutral-200">
                <CheckCircle2 className={`w-3.5 h-3.5 ${activeGlow.iconClass}`} />
                <span>{h}</span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <a
              href={selectedPortal.url}
              target="_blank"
              rel="noopener noreferrer"
              data-ur-portal-name={selectedPortal.name}
              data-ur-portal-color={activeGlow.hex}
              onClick={(e) => handlePortalLinkClick(e, selectedPortal)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold bg-black hover:bg-neutral-950 transition"
              style={{ borderColor: activeGlow.borderRgba, color: activeGlow.hex }}
            >
              <span>Launch {selectedPortal.name}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* All Official Live Portals */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {UR_MULTIVERSE_PORTALS.map((portal, idx) => {
          const glow = inferGlowColor(portal.glowTheme, portal.accentColor);
          const isSelected = portal.id === selectedPortal?.id;
          return (
            <div
              key={portal.id}
              className="gta-themed-card ur-motion-card ur-rise-in rounded-xl border p-5 flex flex-col justify-between gap-4"
              style={
                {
                  '--ur-stagger': Math.min(idx, 10),
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: isSelected ? glow.hex : glow.borderRgba,
                  boxShadow: isSelected ? `0 0 24px ${glow.shadowRgba}` : undefined,
                } as React.CSSProperties
              }
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-[11px] tracking-wider ${glow.textClass}`}>
                    {portal.dimensionCode} · {portal.category}
                  </span>
                  <Layers className={`w-4 h-4 ${glow.iconClass}`} />
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPortal(portal)}
                  className="text-left w-full cursor-pointer"
                >
                  <h3 className={`font-display text-lg font-bold ${glow.textClass}`}>{portal.name}</h3>
                  <p className="text-xs font-medium text-white/90 mt-0.5">{portal.subtitle}</p>
                </button>
                <p className="text-xs leading-relaxed text-neutral-400">{portal.description}</p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[11px] text-neutral-400 truncate">
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{portal.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                </span>
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ur-portal-name={portal.name}
                  data-ur-portal-color={glow.hex}
                  onClick={(e) => handlePortalLinkClick(e, portal)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 bg-black hover:bg-neutral-950"
                  style={{ borderColor: glow.borderRgba, color: glow.hex }}
                >
                  <span>Open</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Beta Version Portals (above Upcoming Projects) */}
      <div data-testid="multiverse-beta-section" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-amber-300 flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-amber-300" />
            <span>Beta Portals · UR Clubs &amp; UR Tools</span>
          </h2>
          <span className="font-mono text-[10px] tracking-widest uppercase text-amber-200/80">
            BETA VERSION · OPEN ACCESS
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HIDDEN_BETA_PORTALS.map((beta, idx) => {
            const isTools = beta.id === 'ur-tools';
            const glow = inferGlowColor(isTools ? 'red' : beta.glowTheme, isTools ? '#ef4444' : beta.accentColor);
            const Icon = isTools ? Wrench : Users;
            const betaPortalObj: URPortal = {
              id: beta.id,
              dimensionCode: beta.code,
              name: beta.name,
              subtitle: beta.subtitle,
              url: beta.url,
              category: 'Beta Version',
              glowTheme: isTools ? 'red' : beta.glowTheme,
              accentColor: isTools ? '#ef4444' : beta.accentColor,
              description: beta.description,
              highlights: beta.highlights,
            };
            return (
              <a
                key={beta.id}
                href={beta.url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`multiverse-beta-portal-${beta.id}`}
                data-ur-portal-name={beta.name}
                data-ur-portal-color={glow.hex}
                onClick={(e) => handlePortalLinkClick(e, betaPortalObj)}
                className="gta-themed-card ur-motion-card ur-rise-in rounded-xl border p-5 flex flex-col justify-between gap-4"
                style={
                  {
                    '--ur-stagger': Math.min(idx + 2, 10),
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: glow.borderRgba,
                    boxShadow: `0 0 18px ${glow.softBgRgba}`,
                  } as React.CSSProperties
                }
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${glow.iconClass}`} />
                      <span className={`font-mono text-[11px] tracking-wider ${glow.textClass}`}>
                        {beta.code} · BETA VERSION
                      </span>
                    </div>
                    <span
                      className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 uppercase tracking-wider"
                      style={{
                        borderColor: glow.borderRgba,
                        backgroundColor: glow.softBgRgba,
                        color: glow.hex,
                      }}
                    >
                      BETA
                    </span>
                  </div>
                  <div>
                    <h3 className={`font-display text-lg font-bold ${glow.textClass}`}>
                      {beta.name.toUpperCase()}
                    </h3>
                    <p className="text-xs font-medium text-white/90 mt-0.5">{beta.subtitle}</p>
                  </div>
                  <p className="text-xs leading-relaxed text-neutral-300">{beta.description}</p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-[11px] text-neutral-400 truncate">
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{beta.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 bg-black hover:bg-neutral-950"
                    style={{ borderColor: glow.borderRgba, color: glow.hex }}
                  >
                    <span>Open Beta</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Upcoming Projects */}
      <div className="space-y-3">
        <h2 className="font-display text-xl font-bold glow-text-pink flex items-center gap-2">
          <Sparkles className="w-5 h-5 glow-icon-pink" />
          <span>Upcoming Projects · More to come</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {UPCOMING_PROJECTS.map((proj, idx) => {
            const glow = inferGlowColor(proj.glowTheme, proj.accentColor);
            return (
              <div
                key={proj.id}
                className="gta-themed-card ur-motion-card ur-rise-in rounded-xl border p-5"
                style={
                  {
                    '--ur-stagger': Math.min(idx, 10),
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: glow.borderRgba,
                  } as React.CSSProperties
                }
              >
                <p className={`font-mono text-[10px] uppercase tracking-widest ${glow.textClass}`}>
                  {proj.eta}
                </p>
                <h3 className={`font-display text-lg font-bold mt-1 ${glow.textClass}`}>{proj.name}</h3>
                <p className="text-xs font-medium text-white/90 mt-0.5">{proj.tagline}</p>
                <p className="text-xs text-neutral-400 mt-2">{proj.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
