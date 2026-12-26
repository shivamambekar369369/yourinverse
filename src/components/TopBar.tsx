import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Compass,
  ExternalLink,
  FlaskConical,
  Layers,
  Menu,
  Orbit,
  Search,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { usePortalTransition } from '../context/PortalTransitionContext';
import { HIDDEN_BETA_PORTALS } from '../data/database';
import type { URPortal, ViewId } from '../types/academic';
import { inferGlowColor } from '../utils/glowStyles';

interface TopBarProps {
  activeView: ViewId;
  canGoBack: boolean;
  onGoBack: () => void;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onNavigate: (view: ViewId) => void;
  onJumpToHomeSection: (sectionId: string) => void;
  userName: string;
  isAdminUnlocked: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  canGoBack,
  onGoBack,
  onOpenMobileMenu,
  onOpenSearch,
  onNavigate,
  onJumpToHomeSection,
  userName,
  isAdminUnlocked,
}) => {
  const { content } = useContent();
  const { handlePortalLinkClick } = usePortalTransition();
  const { urPortals, upcomingProjects, siteSettings } = content;
  const [isMultiverseOpen, setIsMultiverseOpen] = useState(false);
  const menuWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target as Node)) {
        setIsMultiverseOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMultiverseOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const studyPortals = urPortals.filter((p) => p.section === 'study' || p.category.toLowerCase().includes('study'));
  const utilityPortals = urPortals.filter(
    (p) => p.section === 'campus' || p.section === 'community' || !studyPortals.some((s) => s.id === p.id)
  );

  return (
    <header
      className="h-14 px-3 sm:px-6 border-b flex items-center justify-between gap-3 shrink-0 relative z-40"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Left: Mobile Drawer Button + Violet Brand Wordmark */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-lg border cursor-pointer bg-black"
          style={{ borderColor: 'var(--border-subtle)' }}
          aria-label="Open UR Multiverse menu"
        >
          <Menu className="w-4 h-4 glow-icon-white" />
        </button>

        {canGoBack && activeView !== 'home' && (
          <button
            type="button"
            onClick={onGoBack}
            className="p-2 rounded-lg border cursor-pointer bg-black"
            style={{ borderColor: 'var(--border-subtle)' }}
            aria-label="Go back"
          >
            <ChevronLeft className="w-4 h-4 glow-icon-white" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setIsMultiverseOpen(false);
            onNavigate('home');
          }}
          className="flex items-center gap-1.5 sm:gap-2 cursor-pointer text-left shrink-0"
        >
          <Orbit className="w-5 h-5 glow-icon-violet shrink-0" />
          <span className="font-display text-xs sm:text-base font-bold tracking-tight whitespace-nowrap">
            <span className="glow-text-white">{siteSettings.brandPrefix}</span>{' '}
            <span className="hidden sm:inline glow-text-violet">{siteSettings.brandAccent}</span>
          </span>
        </button>
      </div>

      {/* Center: UR MULTIVERSE Dropdown */}
      <div ref={menuWrapperRef} className="relative flex items-center justify-center shrink-0">
        <button
          type="button"
          onClick={() => setIsMultiverseOpen((prev) => !prev)}
          aria-expanded={isMultiverseOpen}
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap cursor-pointer transition bg-black/60 hover:bg-neutral-950/80"
          style={{
            borderColor: isMultiverseOpen ? 'rgba(168, 85, 247, 0.55)' : 'rgba(255, 255, 255, 0.16)',
            boxShadow: isMultiverseOpen
              ? '0 0 24px rgba(168, 85, 247, 0.25)'
              : '0 0 12px rgba(255, 255, 255, 0.05)',
          }}
        >
          <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 glow-icon-violet shrink-0" />
          <span className="glow-text-white">{siteSettings.portalSubtitle}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 glow-icon-violet shrink-0 transition-transform ${isMultiverseOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isMultiverseOpen && (
          <div
            className="fixed sm:absolute left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 top-15 sm:top-12 w-auto sm:w-[760px] max-w-[96vw] max-h-[82vh] overflow-y-auto rounded-2xl border p-5 bg-[#050508] shadow-2xl"
            style={{
              borderColor: 'rgba(255, 255, 255, 0.16)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.96), 0 0 40px rgba(168, 85, 247, 0.14)',
            }}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] glow-text-violet">
                  UR MULTIVERSE DIRECTORY
                </p>
                <p className="text-xs text-neutral-400">
                  Color-coded UR websites, campus spaces & forming universes
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsMultiverseOpen(false);
                    onNavigate('multiverse');
                  }}
                  className="px-2.5 py-1 rounded-lg border border-white/15 text-xs glow-text-violet hover:bg-neutral-900 cursor-pointer"
                >
                  Full Multiverse Page
                </button>
                <button
                  type="button"
                  onClick={() => setIsMultiverseOpen(false)}
                  aria-label="Close UR Multiverse menu"
                  className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Column 1: Study Materials */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsMultiverseOpen(false);
                    onJumpToHomeSection('section-study');
                  }}
                  className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] glow-text-blue cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 glow-icon-blue" />
                  <span>STUDY MATERIALS</span>
                </button>
                <div className="space-y-1.5">
                  {studyPortals.map((p) => {
                    const g = inferGlowColor(p.glowTheme, p.accentColor);
                    return (
                      <a
                        key={p.id}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ur-portal-name={p.name}
                        data-ur-portal-color={g.hex}
                        onClick={(e) =>
                          handlePortalLinkClick(e, p, () => setIsMultiverseOpen(false))
                        }
                        className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 bg-black hover:bg-neutral-950 transition"
                        style={{ borderColor: g.borderRgba }}
                      >
                        <div className="min-w-0">
                          <p className={`text-xs font-semibold truncate ${g.textClass}`}>{p.name}</p>
                          <p className="text-[11px] text-neutral-400 truncate">{p.subtitle}</p>
                        </div>
                        <ExternalLink className={`w-3.5 h-3.5 shrink-0 ${g.iconClass}`} />
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* Column 2: Campus Utilities & Community */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsMultiverseOpen(false);
                    onJumpToHomeSection('section-campus');
                  }}
                  className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] glow-text-green cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 glow-icon-green" />
                  <span>CAMPUS & COMMUNITY</span>
                </button>
                <div className="space-y-1.5">
                  {utilityPortals.map((p) => {
                    const g = inferGlowColor(p.glowTheme, p.accentColor);
                    return (
                      <a
                        key={p.id}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ur-portal-name={p.name}
                        data-ur-portal-color={g.hex}
                        onClick={(e) =>
                          handlePortalLinkClick(e, p, () => setIsMultiverseOpen(false))
                        }
                        className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 bg-black hover:bg-neutral-950 transition"
                        style={{ borderColor: g.borderRgba }}
                      >
                        <div className="min-w-0">
                          <p className={`text-xs font-semibold truncate ${g.textClass}`}>{p.name}</p>
                          <p className="text-[11px] text-neutral-400 truncate">{p.subtitle}</p>
                        </div>
                        <ExternalLink className={`w-3.5 h-3.5 shrink-0 ${g.iconClass}`} />
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* Column 3: Beta Portals (above) & Upcoming Projects */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMultiverseOpen(false);
                      onJumpToHomeSection('section-beta');
                    }}
                    className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] text-amber-300 cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-amber-300" />
                    <span>BETA PORTALS</span>
                  </button>
                  <div className="space-y-1.5">
                    {HIDDEN_BETA_PORTALS.map((beta) => {
                      const isTools = beta.id === 'ur-tools';
                      const g = inferGlowColor(isTools ? 'red' : beta.glowTheme, isTools ? '#ef4444' : beta.accentColor);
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
                          data-testid={`nav-beta-portal-${beta.id}`}
                          data-ur-portal-name={beta.name}
                          data-ur-portal-color={g.hex}
                          onClick={(e) =>
                            handlePortalLinkClick(e, betaPortalObj, () => setIsMultiverseOpen(false))
                          }
                          className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 bg-black hover:bg-neutral-950 transition"
                          style={{ borderColor: g.borderRgba }}
                        >
                          <div className="min-w-0">
                            <p className={`text-xs font-semibold truncate ${g.textClass}`}>
                              {beta.name.toUpperCase()} <span className="font-mono text-[9px] opacity-80">BETA</span>
                            </p>
                            <p className="text-[11px] text-neutral-400 truncate">{beta.subtitle}</p>
                          </div>
                          <ExternalLink className={`w-3.5 h-3.5 shrink-0 ${g.iconClass}`} />
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMultiverseOpen(false);
                      onJumpToHomeSection('section-upcoming');
                    }}
                    className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] glow-text-pink cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 glow-icon-pink" />
                    <span>UPCOMING PROJECTS</span>
                  </button>
                <div className="space-y-1.5">
                  {upcomingProjects.map((u) => {
                    const g = inferGlowColor(u.glowTheme, u.accentColor);
                    return (
                      <div
                        key={u.id}
                        className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs bg-black"
                        style={{ borderColor: g.borderRgba }}
                      >
                        <div className="min-w-0">
                          <p className={`font-semibold truncate ${g.textClass}`}>{u.name}</p>
                          <p className="text-[11px] text-neutral-400 truncate">{u.tagline}</p>
                        </div>
                        <span className="font-mono text-[10px] text-neutral-400 shrink-0">{u.eta}</span>
                      </div>
                    );
                  })}
                  <p className="text-[11px] glow-text-violet px-1 pt-0.5">+ More to come</p>
                </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Search, Admin, Profile, Logout (No Drive button) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs bg-black/60 hover:bg-neutral-950/80 cursor-pointer"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          aria-label="Search UR Multiverse"
        >
          <Search className="w-3.5 h-3.5 glow-icon-blue" />
          <span className="hidden lg:inline text-neutral-300">Search</span>
          <kbd className="hidden sm:inline font-mono text-[10px] text-neutral-400">⌘K</kbd>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium bg-black/60 hover:bg-neutral-950/80 cursor-pointer"
          style={{
            borderColor: isAdminUnlocked ? 'rgba(248, 113, 113, 0.45)' : 'var(--border-subtle)',
          }}
          aria-label="Open Admin Panel"
        >
          <Shield className="w-3.5 h-3.5 glow-icon-red" />
          <span className={isAdminUnlocked ? 'glow-text-red' : 'text-neutral-200'}>Admin</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('about')}
          className="hidden sm:flex w-7 h-7 rounded-full border border-white/25 font-bold text-xs items-center justify-center cursor-pointer bg-black/60 glow-text-white shrink-0"
          aria-label={`Profile settings for ${userName}`}
          title={userName}
        >
          {userName.charAt(0).toUpperCase()}
        </button>
      </div>
    </header>
  );
};
