import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight, Orbit } from 'lucide-react';
import { AdminPanelView } from './components/AdminPanelView';
import { AboutThemesView } from './components/CampusAndInfoView';
import { CommandSearchModal } from './components/CommandSearchModal';
import { HomeView } from './components/HomeView';
import { MultiverseSplash } from './components/MultiverseSplash';
import { MultiverseView } from './components/MultiverseView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { UniverseThemesView } from './components/UniverseThemesView';
import { UrFriendCompanion } from './components/UrFriendCompanion';
import { GtaViceAmbientBackdrop } from './components/interactiveStages/GtaViceAmbientBackdrop';
import { NewYearAmbientBackdrop } from './components/interactiveStages/NewYearAmbientBackdrop';
import { useContent } from './context/ContentContext';
import { PortalTransitionProvider, usePortalTransition } from './context/PortalTransitionContext';
import { DIMENSION_THEMES } from './data/database';
import type { ViewId } from './types/academic';
import {
  DEFAULT_UNIVERSE_THEME_ID,
  getDoomsdayTakeoverEndTimestamp,
  isDoomsdayTakeoverActive,
} from './utils/interactiveThemes';
import {
  loadUserPreferences,
  normalizeUserName,
  PREF_STORAGE_KEYS,
  saveUserPreference,
  shouldSkipSplashFromSearch,
} from './utils/userPreferences';

const VIEW_LABELS: Record<ViewId, string> = {
  home: 'Home',
  multiverse: 'UR Multiverse',
  about: 'The GRID & Color Themes',
  'universe-themes': 'Hidden Universe Themes',
  admin: 'Admin Panel',
};

function AppShell() {
  const { isAdminAuthenticated, content } = useContent();
  const { siteSettings } = content;
  const { activePortal } = usePortalTransition();

  const [showSplash, setShowSplash] = useState<boolean>(() =>
    typeof window !== 'undefined' ? !shouldSkipSplashFromSearch(window.location.search) : true
  );

  const [history, setHistory] = useState<ViewId[]>(['home']);
  const activeView = history[history.length - 1];

  const [initialPrefs] = useState(() => loadUserPreferences());
  const [activeSem, setActiveSem] = useState<number>(initialPrefs.activeSem);
  const [userName, setUserName] = useState<string>(initialPrefs.userName);
  const [activeTheme, setActiveTheme] = useState<string>(initialPrefs.activeTheme);
  const [activeUniverseTheme, setActiveUniverseTheme] = useState<string>(
    initialPrefs.activeUniverseTheme
  );

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const mainRef = useRef<HTMLElement | null>(null);

  // Scroll to top when activeView changes
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView]);

  // Automatically restore Classic 3D Galaxy on Dec 18, 2026 at 6:00 AM unless user picked a manual theme
  useEffect(() => {
    if (!isDoomsdayTakeoverActive()) return;
    const msRemaining = getDoomsdayTakeoverEndTimestamp() - Date.now();
    if (msRemaining <= 0 || msRemaining > 2_147_483_647) return;
    const timer = window.setTimeout(() => {
      try {
        if (window.localStorage.getItem(PREF_STORAGE_KEYS.doomsdayManualOverride) !== '1') {
          setActiveUniverseTheme(DEFAULT_UNIVERSE_THEME_ID);
        }
      } catch {
        setActiveUniverseTheme(DEFAULT_UNIVERSE_THEME_ID);
      }
    }, msRemaining);
    return () => window.clearTimeout(timer);
  }, []);

  // Apply selected dimension theme & interactive universe UX theme to document root
  useEffect(() => {
    const themeMeta = DIMENSION_THEMES.find((t) => t.id === activeTheme) || DIMENSION_THEMES[0];
    document.documentElement.setAttribute('data-theme', themeMeta.id);

    if (activeUniverseTheme && activeUniverseTheme !== DEFAULT_UNIVERSE_THEME_ID) {
      document.documentElement.setAttribute('data-universe-theme', activeUniverseTheme);
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.removeAttribute('data-universe-theme');
      if (themeMeta.mode === 'night') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [activeTheme, activeUniverseTheme]);

  // Global Cmd/Ctrl+K shortcut
  useEffect(() => {
    if (showSplash || activePortal) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showSplash, activePortal]);

  const navigate = useCallback((view: ViewId) => {
    setHistory((prev) => (prev[prev.length - 1] === view ? prev : [...prev.slice(-20), view]));
  }, []);

  const jumpToHomeSection = useCallback(
    (sectionId: string) => {
      navigate('home');
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    },
    [navigate]
  );

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const handleChangeUserName = useCallback((nextName: string) => {
    setUserName(nextName);
    if (nextName.trim().length >= 1) {
      saveUserPreference('userName', normalizeUserName(nextName));
    }
  }, []);

  const handleChangeSem = useCallback((nextSem: number) => {
    setActiveSem(nextSem);
    saveUserPreference('activeSem', nextSem);
  }, []);

  const handleChangeTheme = useCallback((nextTheme: string) => {
    setActiveTheme(nextTheme);
    saveUserPreference('activeTheme', nextTheme);
  }, []);

  const handleChangeUniverseTheme = useCallback((nextUniverseTheme: string) => {
    setActiveUniverseTheme(nextUniverseTheme);
    saveUserPreference('activeUniverseTheme', nextUniverseTheme);
  }, []);

  // 1. 4-second cinematic universe-traveling splash directly before Home page
  if (showSplash) {
    return (
      <MultiverseSplash
        durationMs={4000}
        onComplete={() => {
          setShowSplash(false);
          setHistory(['home']);
        }}
      />
    );
  }

  // 2. UR INVERSE Home & Multiverse Portal + The GRID Footer + UR FRIEND Cursor Companion
  return (
    <div
      className="relative h-screen w-full flex flex-col overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      {activeUniverseTheme === 'gta-vi' && <GtaViceAmbientBackdrop />}
      {activeUniverseTheme === 'new-year' && <NewYearAmbientBackdrop />}

      <Sidebar
        activeView={activeView}
        onNavigate={navigate}
        userName={userName}
        activeSem={activeSem}
        isAdminUnlocked={isAdminAuthenticated}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onOpenSettings={() => navigate('about')}
      />

      <TopBar
        activeView={activeView}
        canGoBack={history.length > 1}
        onGoBack={goBack}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onNavigate={navigate}
        onJumpToHomeSection={jumpToHomeSection}
        userName={userName}
        isAdminUnlocked={isAdminAuthenticated}
      />

      <main
        ref={mainRef}
        className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden touch-pan-y overscroll-y-contain px-4 sm:px-6 lg:px-8 py-6"
      >
        <div className="max-w-7xl mx-auto min-h-full flex flex-col justify-between gap-10">
          <div className="space-y-6">
            {/* Breadcrumb Trail */}
            {activeView !== 'home' && (
              <nav className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="hover:underline cursor-pointer"
                >
                  UR Multiverse
                </button>
                <ChevronRight className="w-3.5 h-3.5" />
                <span style={{ color: 'var(--text-primary)' }}>{VIEW_LABELS[activeView]}</span>
              </nav>
            )}

            {/* Active Screen */}
            {activeView === 'home' && (
              <HomeView
                userName={userName}
                activeUniverseTheme={activeUniverseTheme}
              />
            )}
            {activeView === 'multiverse' && (
              <MultiverseView
                activeUniverseTheme={activeUniverseTheme}
              />
            )}
            {activeView === 'about' && (
              <AboutThemesView
                activeTheme={activeTheme}
                onChangeTheme={handleChangeTheme}
                activeUniverseTheme={activeUniverseTheme}
                onChangeUniverseTheme={handleChangeUniverseTheme}
                userName={userName}
                onChangeUserName={handleChangeUserName}
                activeSem={activeSem}
                onChangeSem={handleChangeSem}
                onNavigate={navigate}
              />
            )}
            {activeView === 'universe-themes' && (
              <UniverseThemesView
                activeUniverseTheme={activeUniverseTheme}
                onChangeUniverseTheme={handleChangeUniverseTheme}
                onNavigate={navigate}
              />
            )}
            {activeView === 'admin' && <AdminPanelView />}
          </div>

          {/* The GRID Platform Attribution Footer */}
          <footer
            className="gta-themed-card rounded-2xl border px-5 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-300"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Orbit className="w-4 h-4 glow-icon-violet shrink-0" />
                <p className="font-display text-sm sm:text-base font-bold">
                  <span className="glow-text-violet">
                    {siteSettings.brandPrefix} {siteSettings.brandAccent}
                  </span>{' '}
                  <span className="text-neutral-300 font-normal">comes under one platform named</span>{' '}
                  <span className="glow-text-white">The GRID</span>
                </p>
              </div>
              <p className="text-xs text-neutral-400">
                Founder is <span className="glow-text-cyan font-semibold">ifwshivam</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => navigate('multiverse')}
                className="px-3 py-1.5 rounded-lg border border-white/15 bg-black/60 hover:bg-neutral-950/80 glow-text-white cursor-pointer transition"
              >
                All UR Portals
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="px-3 py-1.5 rounded-lg border border-violet-400/35 bg-black/60 hover:bg-neutral-950/80 glow-text-violet cursor-pointer transition"
              >
                About The GRID
              </button>
            </div>
          </footer>
        </div>
      </main>

      {/* Global Search Modal */}
      <CommandSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Realistic Cursor-Interactive Companion: UR FRIEND (tap 3x to open hidden themes) */}
      <UrFriendCompanion
        hidden={Boolean(activePortal)}
        onTripleTap={() => navigate('universe-themes')}
      />
    </div>
  );
}

export default function App() {
  return (
    <PortalTransitionProvider>
      <AppShell />
    </PortalTransitionProvider>
  );
}
