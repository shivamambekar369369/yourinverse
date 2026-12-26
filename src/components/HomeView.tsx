import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Compass,
  ExternalLink,
  FlaskConical,
  Globe,
  GraduationCap,
  Heart,
  HeartHandshake,
  Layers,
  MapPin,
  MessageSquareWarning,
  PackageSearch,
  Palette,
  ShoppingBag,
  Sparkles,
  Users,
  Utensils,
  Wrench,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { usePortalTransition } from '../context/PortalTransitionContext';
import { HIDDEN_BETA_PORTALS } from '../data/database';
import type { UpcomingProject, URPortal } from '../types/academic';
import { inferGlowColor } from '../utils/glowStyles';
import {
  DEFAULT_UNIVERSE_THEME_ID,
  INTERACTIVE_UNIVERSE_THEMES,
  getUniverseThemeById,
} from '../utils/interactiveThemes';
import { InteractiveUniverseStage } from './interactiveStages/InteractiveUniverseStage';
import { GtaViceEmblemSVG } from './interactiveStages/GtaViceStage';

interface HomeViewProps {
  userName: string;
  activeUniverseTheme?: string;
  onOpenThemes?: () => void;
}

function getPortalIcon(id: string) {
  switch (id) {
    case 'ur-notes':
    case 'ur-seniors':
    case 'ur-supers':
    case 'ur-bionotes':
      return BookOpen;
    case 'ur-mentors':
      return Users;
    case 'ur-stuffs':
      return PackageSearch;
    case 'ur-exchange':
      return ShoppingBag;
    case 'ur-opinions':
      return MessageSquareWarning;
    default:
      return Globe;
  }
}

function getUpcomingIcon(id: string) {
  switch (id) {
    case 'ur-place':
      return Briefcase;
    case 'ur-treat':
    case 'ur-place-treat':
      return Utensils;
    case 'ur-crush':
      return HeartHandshake;
    case 'ur-invictaa':
      return GraduationCap;
    case 'ur-love':
      return Heart;
    case 'ur-map':
      return MapPin;
    default:
      return Sparkles;
  }
}

const FLOAT_OFFSETS_PX = ['-8px', '8px', '-4px', '6px'];

export const HomeView: React.FC<HomeViewProps> = ({
  userName,
  activeUniverseTheme = DEFAULT_UNIVERSE_THEME_ID,
  onOpenThemes,
}) => {
  const { content } = useContent();
  const { handlePortalLinkClick } = usePortalTransition();
  const {
    siteSettings,
    urPortals: UR_MULTIVERSE_PORTALS,
    upcomingProjects: UPCOMING_PROJECTS,
  } = content;

  const [selectedGalaxyId, setSelectedGalaxyId] = useState<string | null>(
    UR_MULTIVERSE_PORTALS[0]?.id || null
  );

  const studyPortals = UR_MULTIVERSE_PORTALS.filter((p) => p.section === 'study');
  const campusPortals = UR_MULTIVERSE_PORTALS.filter(
    (p) => p.section === 'campus' || p.section === 'community' || p.section !== 'study'
  );

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderFloatingPortalCard = (portal: URPortal, idx: number) => {
    const glow = inferGlowColor(portal.glowTheme, portal.accentColor);
    const Icon = getPortalIcon(portal.id);
    const isHighlighted = selectedGalaxyId === portal.id;
    const floatOffset = FLOAT_OFFSETS_PX[idx % FLOAT_OFFSETS_PX.length];

    return (
      <a
        key={portal.id}
        href={portal.url}
        target="_blank"
        rel="noopener noreferrer"
        data-ur-portal-name={portal.name}
        data-ur-portal-color={glow.hex}
        onClick={(e) => handlePortalLinkClick(e, portal)}
        onMouseEnter={() => setSelectedGalaxyId(portal.id)}
        className="gta-themed-card ur-motion-card ur-rise-in group rounded-2xl border p-5 flex flex-col justify-between gap-4"
        style={
          {
            '--ur-lg-float-y': floatOffset,
            '--ur-stagger': Math.min(idx, 10),
            backgroundColor: 'var(--bg-surface)',
            borderColor: isHighlighted ? glow.hex : glow.borderRgba,
            boxShadow: isHighlighted
              ? `0 0 28px ${glow.shadowRgba}`
              : `0 0 14px ${glow.softBgRgba}`,
          } as React.CSSProperties
        }
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div
              className="w-10 h-10 rounded-xl border flex items-center justify-center bg-black/60 shrink-0"
              style={{ borderColor: glow.borderRgba }}
            >
              <Icon className={`w-5 h-5 ${glow.iconClass}`} />
            </div>
            <span className={`font-mono text-[11px] tracking-wider ${glow.textClass}`}>
              {portal.dimensionCode}
            </span>
          </div>

          <div>
            <h3 className={`font-display text-lg font-bold tracking-tight ${glow.textClass}`}>
              {portal.name}
            </h3>
            <p className="text-xs font-medium text-white/90 mt-0.5">{portal.subtitle}</p>
          </div>

          <p className="text-xs leading-relaxed text-neutral-400">{portal.description}</p>
        </div>

        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[11px] text-neutral-400 truncate">
            {portal.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
          </span>
          <span className={`inline-flex items-center gap-1 font-semibold shrink-0 ${glow.textClass}`}>
            Launch <ExternalLink className={`w-3.5 h-3.5 ${glow.iconClass}`} />
          </span>
        </div>
      </a>
    );
  };

  const activeUniverseMeta = getUniverseThemeById(activeUniverseTheme);

  return (
    <div className="space-y-12 pb-10">
      {/* Hero + Interactive Universe UX Stage */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <p
              className={`font-mono text-[11px] tracking-[0.22em] ${activeUniverseMeta ? 'font-bold' : 'glow-text-violet'}`}
              style={activeUniverseMeta ? { color: activeUniverseMeta.swatch } : undefined}
            >
              {activeUniverseMeta
                ? `ACTIVE UNIVERSE UX · ${activeUniverseMeta.name.toUpperCase()}`
                : siteSettings.heroEyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-none flex items-center gap-3 flex-wrap">
              <span
                className={
                  activeUniverseTheme === 'gta-vi'
                    ? 'bg-gradient-to-r from-[#fff8fc] via-[#ff57a8] to-[#fb923c] bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(255,79,163,0.45)]'
                    : activeUniverseTheme === 'new-year'
                      ? 'bg-gradient-to-r from-[#fffdf5] via-[#f5c542] to-[#e9d5ff] bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(245,197,66,0.42)]'
                      : activeUniverseMeta
                        ? ''
                        : 'glow-text-violet'
                }
                style={
                  activeUniverseMeta &&
                  activeUniverseTheme !== 'gta-vi' &&
                  activeUniverseTheme !== 'new-year'
                    ? {
                        color: activeUniverseMeta.swatch,
                        textShadow: `0 0 24px ${activeUniverseMeta.swatch}88`,
                      }
                    : undefined
                }
              >
                {siteSettings.brandPrefix} {siteSettings.brandAccent}
              </span>
              {activeUniverseTheme === 'gta-vi' && <GtaViceEmblemSVG className="w-14 h-10 shrink-0" />}
            </h1>
            <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed pt-1">
              Welcome, <span className="text-white font-semibold">{userName}</span> —{' '}
              {activeUniverseMeta
                ? `${activeUniverseMeta.tagline}.`
                : siteSettings.heroSubtitle}
            </p>
          </div>

          {/* Section Jump Chips */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollTo('section-study')}
              className="ur-chip-motion px-3 py-1.5 rounded-lg border border-sky-400/35 text-xs font-medium glow-text-blue cursor-pointer hover:brightness-110 whitespace-nowrap"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              Study Materials
            </button>
            <button
              type="button"
              onClick={() => scrollTo('section-campus')}
              className="ur-chip-motion px-3 py-1.5 rounded-lg border border-emerald-400/35 text-xs font-medium glow-text-green cursor-pointer hover:brightness-110 whitespace-nowrap"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              Campus Utilities
            </button>
            <button
              type="button"
              onClick={() => scrollTo('section-beta')}
              className="ur-chip-motion px-3 py-1.5 rounded-lg border border-amber-400/40 text-xs font-medium text-amber-300 cursor-pointer hover:brightness-110 whitespace-nowrap"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              Beta Portals
            </button>
            <button
              type="button"
              onClick={() => scrollTo('section-upcoming')}
              className="ur-chip-motion px-3 py-1.5 rounded-lg border border-pink-400/35 text-xs font-medium glow-text-pink cursor-pointer hover:brightness-110 whitespace-nowrap"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              Upcoming
            </button>
          </div>
        </div>

        {/* Interactive Stage: Default 3D Galaxy OR Active Theme Instrument/HUD */}
        <InteractiveUniverseStage
          universeThemeId={activeUniverseTheme}
          portals={UR_MULTIVERSE_PORTALS}
          upcomingProjects={UPCOMING_PROJECTS}
          selectedId={selectedGalaxyId}
          onSelectPortal={(p) => setSelectedGalaxyId(p.id)}
          onSelectUpcoming={(u) => setSelectedGalaxyId(u.id)}
          onOpenThemes={onOpenThemes}
        />
      </section>

      {/* Section 1: Floating Study Materials Universes */}
      <section id="section-study" className="space-y-5 scroll-mt-20">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] glow-text-blue">
            CONSTELLATION 01 · ACADEMICS & NOTES
          </p>
          <h2 className="font-display text-2xl font-bold glow-text-white flex items-center gap-2.5 mt-0.5">
            <BookOpen className="w-5 h-5 glow-icon-blue" />
            <span>Study Materials</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2 pb-2">
          {studyPortals.map((portal, idx) => renderFloatingPortalCard(portal, idx))}
        </div>
      </section>

      {/* Section 2: Floating Campus Utilities & Community Universes */}
      <section id="section-campus" className="space-y-5 scroll-mt-20">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] glow-text-green">
            CONSTELLATION 02 · UTILITIES & COMMUNITY
          </p>
          <h2 className="font-display text-2xl font-bold glow-text-white flex items-center gap-2.5 mt-0.5">
            <Compass className="w-5 h-5 glow-icon-green" />
            <span>Campus Utilities & Community</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2 pb-2">
          {campusPortals.map((portal, idx) => renderFloatingPortalCard(portal, idx + 1))}
        </div>
      </section>

      {/* Beta Version Portals (above Upcoming Projects) */}
      <section
        id="section-beta"
        data-testid="home-beta-section"
        className="space-y-5 scroll-mt-20"
      >
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-amber-300">
            CONSTELLATION 03 · BETA VERSION PORTALS
          </p>
          <h2 className="font-display text-2xl font-bold glow-text-white flex items-center gap-2.5 mt-0.5">
            <FlaskConical className="w-5 h-5 text-amber-300" />
            <span>Beta Portals</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
            These portals are currently in beta and still being updated. You can launch and try them directly anytime from here, the navigation menu, or the Multiverse page.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
                data-testid={`home-beta-portal-${beta.id}`}
                data-ur-portal-name={beta.name}
                data-ur-portal-color={glow.hex}
                onClick={(e) => handlePortalLinkClick(e, betaPortalObj)}
                className="gta-themed-card ur-motion-card ur-rise-in group rounded-2xl border p-5 flex flex-col justify-between gap-4"
                style={
                  {
                    '--ur-stagger': Math.min(idx + 2, 10),
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: glow.borderRgba,
                    boxShadow: `0 0 22px ${glow.softBgRgba}`,
                  } as React.CSSProperties
                }
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl border flex items-center justify-center bg-black/60 shrink-0"
                        style={{ borderColor: glow.borderRgba }}
                      >
                        <Icon className={`w-5 h-5 ${glow.iconClass}`} />
                      </div>
                      <div className="min-w-0">
                        <h3 className={`font-display text-lg font-bold tracking-tight ${glow.textClass}`}>
                          {beta.name.toUpperCase()}
                        </h3>
                        <p className="text-xs font-medium text-white/90 truncate">
                          {beta.subtitle}
                        </p>
                      </div>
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

                  <p className="text-xs leading-relaxed text-neutral-300">{beta.description}</p>
                  <p className="text-[11px] leading-relaxed text-amber-200/80 border-l-2 border-amber-400/50 pl-3">
                    {beta.betaNotice}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[11px] text-neutral-400 truncate">
                    {beta.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </span>
                  <span className={`inline-flex items-center gap-1 font-semibold shrink-0 ${glow.textClass}`}>
                    Open Beta <ExternalLink className={`w-3.5 h-3.5 ${glow.iconClass}`} />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Upcoming Projects Constellation */}
      <section id="section-upcoming" className="space-y-5 scroll-mt-20">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] glow-text-pink">
            CONSTELLATION 04 · FORMING UNIVERSES
          </p>
          <h2 className="font-display text-2xl font-bold glow-text-white flex items-center gap-2.5 mt-0.5">
            <Layers className="w-5 h-5 glow-icon-pink" />
            <span>Upcoming Projects</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2 pb-2">
          {UPCOMING_PROJECTS.map((proj: UpcomingProject, idx: number) => {
            const glow = inferGlowColor(proj.glowTheme, proj.accentColor);
            const Icon = getUpcomingIcon(proj.id);
            const floatOffset = FLOAT_OFFSETS_PX[idx % FLOAT_OFFSETS_PX.length];
            return (
              <div
                key={proj.id}
                onMouseEnter={() => setSelectedGalaxyId(proj.id)}
                className="gta-themed-card ur-motion-card ur-rise-in rounded-2xl border p-5 flex flex-col justify-between gap-3"
                style={
                  {
                    '--ur-lg-float-y': floatOffset,
                    '--ur-stagger': Math.min(idx, 10),
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: glow.borderRgba,
                    boxShadow: `0 0 18px ${glow.shadowRgba}`,
                  } as React.CSSProperties
                }
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="w-9 h-9 rounded-xl border flex items-center justify-center bg-black/60"
                      style={{ borderColor: glow.borderRgba }}
                    >
                      <Icon className={`w-4 h-4 ${glow.iconClass}`} />
                    </div>
                    <span className={`font-mono text-[10px] uppercase tracking-widest ${glow.textClass}`}>
                      {proj.eta}
                    </span>
                  </div>
                  <h3 className={`font-display text-lg font-bold ${glow.textClass}`}>{proj.name}</h3>
                  <p className="text-xs font-medium text-white/90">{proj.tagline}</p>
                  <p className="text-xs text-neutral-400 leading-relaxed">{proj.description}</p>
                </div>
              </div>
            );
          })}

          <div
            className="gta-themed-card ur-motion-card ur-rise-in rounded-2xl border p-5 flex flex-col justify-between gap-4"
            style={
              {
                '--ur-stagger': Math.min(UPCOMING_PROJECTS.length, 10),
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'rgba(168,85,247,0.34)',
                boxShadow: '0 0 18px rgba(168,85,247,0.16)',
              } as React.CSSProperties
            }
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-xl border border-violet-400/40 flex items-center justify-center bg-black/60 shrink-0">
                  <Sparkles className="w-4 h-4 glow-icon-violet" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest glow-text-white">
                  Expanding
                </span>
              </div>
              <h3 className="font-display text-lg font-bold glow-text-violet">More to come</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                New student-built dimensions are constantly entering orbit inside UR INVERSE.
              </p>
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] glow-text-white">UNIVERSE EXPANDING</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
