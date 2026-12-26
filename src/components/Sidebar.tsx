import React from 'react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  FlaskConical,
  Home,
  Layers,
  Orbit,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { usePortalTransition } from '../context/PortalTransitionContext';
import { HIDDEN_BETA_PORTALS } from '../data/database';
import type { URPortal, ViewId } from '../types/academic';
import { inferGlowColor } from '../utils/glowStyles';

interface SidebarProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  userName: string;
  activeSem: number;
  isAdminUnlocked: boolean;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  userName,
  activeSem,
  isAdminUnlocked,
  isOpenMobile,
  onCloseMobile,
  onOpenSettings,
}) => {
  const { content } = useContent();
  const { handlePortalLinkClick } = usePortalTransition();
  const { urPortals, upcomingProjects, siteSettings } = content;

  if (!isOpenMobile) return null;

  const studyPortals = urPortals.filter((p) => p.section === 'study');
  const otherPortals = urPortals.filter((p) => p.section !== 'study');

  return (
    <div className="fixed inset-0 z-50 flex">
      <aside
        className="relative z-10 w-[290px] max-w-[85vw] h-full flex flex-col border-r bg-black text-white select-none"
        style={{ borderColor: 'rgba(255,255,255,0.14)' }}
        aria-label="UR Multiverse drawer"
      >
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <Orbit className="w-5 h-5 glow-icon-violet" />
            <span className="font-display text-base font-bold">
              <span className="glow-text-white">{siteSettings.brandPrefix}</span>{' '}
              <span className="glow-text-violet">{siteSettings.brandAccent}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 text-neutral-400 hover:text-white cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onNavigate('home');
                onCloseMobile();
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                activeView === 'home' ? 'border-violet-400/50 bg-neutral-950' : 'border-white/10 bg-black'
              }`}
            >
              <Home className="w-3.5 h-3.5 glow-icon-violet" />
              <span className="glow-text-white">Galaxy Home</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('multiverse');
                onCloseMobile();
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                activeView === 'multiverse' ? 'border-pink-400/50 bg-neutral-950' : 'border-white/10 bg-black'
              }`}
            >
              <Layers className="w-3.5 h-3.5 glow-icon-pink" />
              <span className="glow-text-pink">Portals</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <p className="px-1 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] glow-text-blue">
              <BookOpen className="w-3.5 h-3.5 glow-icon-blue" />
              <span>STUDY MATERIALS</span>
            </p>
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
                  onClick={(e) => handlePortalLinkClick(e, p, onCloseMobile)}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs bg-black"
                  style={{ borderColor: g.borderRgba }}
                >
                  <div>
                    <p className={`font-semibold ${g.textClass}`}>{p.name}</p>
                    <p className="text-[10px] text-neutral-400">{p.subtitle}</p>
                  </div>
                  <ExternalLink className={`w-3.5 h-3.5 ${g.iconClass}`} />
                </a>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <p className="px-1 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] glow-text-green">
              <Compass className="w-3.5 h-3.5 glow-icon-green" />
              <span>CAMPUS & COMMUNITY</span>
            </p>
            {otherPortals.map((p) => {
              const g = inferGlowColor(p.glowTheme, p.accentColor);
              return (
                <a
                  key={p.id}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ur-portal-name={p.name}
                  data-ur-portal-color={g.hex}
                  onClick={(e) => handlePortalLinkClick(e, p, onCloseMobile)}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs bg-black"
                  style={{ borderColor: g.borderRgba }}
                >
                  <div>
                    <p className={`font-semibold ${g.textClass}`}>{p.name}</p>
                    <p className="text-[10px] text-neutral-400">{p.subtitle}</p>
                  </div>
                  <ExternalLink className={`w-3.5 h-3.5 ${g.iconClass}`} />
                </a>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <p className="px-1 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-amber-300">
              <FlaskConical className="w-3.5 h-3.5 text-amber-300" />
              <span>BETA PORTALS</span>
            </p>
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
                  data-testid={`sidebar-beta-portal-${beta.id}`}
                  data-ur-portal-name={beta.name}
                  data-ur-portal-color={g.hex}
                  onClick={(e) => handlePortalLinkClick(e, betaPortalObj, onCloseMobile)}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs bg-black"
                  style={{ borderColor: g.borderRgba }}
                >
                  <div>
                    <p className={`font-semibold ${g.textClass}`}>
                      {beta.name.toUpperCase()} <span className="font-mono text-[9px] opacity-80">BETA</span>
                    </p>
                    <p className="text-[10px] text-neutral-400">{beta.subtitle}</p>
                  </div>
                  <ExternalLink className={`w-3.5 h-3.5 ${g.iconClass}`} />
                </a>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <p className="px-1 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] glow-text-pink">
              <Sparkles className="w-3.5 h-3.5 glow-icon-pink" />
              <span>UPCOMING PROJECTS</span>
            </p>
            {upcomingProjects.map((u) => {
              const g = inferGlowColor(u.glowTheme, u.accentColor);
              return (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs bg-black"
                  style={{ borderColor: g.borderRgba }}
                >
                  <span className={`font-semibold ${g.textClass}`}>{u.name}</span>
                  <span className="text-[10px] text-neutral-400">{u.eta}</span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              onNavigate('admin');
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-rose-400/35 text-xs bg-black cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 glow-icon-red" />
            <span className="glow-text-red">{isAdminUnlocked ? 'Admin Panel (Live)' : 'Background Admin Panel'}</span>
          </button>
        </div>

        <div className="px-3 py-3 border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobile();
            }}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full border border-white/25 flex items-center justify-center text-xs font-bold glow-text-white shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate text-white">{userName}</p>
              <p className="font-mono text-[10px] text-neutral-400">SEM {activeSem}</p>
            </div>
          </button>
        </div>
      </aside>

      <button
        type="button"
        aria-label="Close drawer"
        onClick={onCloseMobile}
        className="flex-1 bg-black/75"
      />
    </div>
  );
};
