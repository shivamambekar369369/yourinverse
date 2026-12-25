import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, FlaskConical, Globe, Search, Sparkles, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { usePortalTransition } from '../context/PortalTransitionContext';
import { HIDDEN_BETA_PORTALS } from '../data/database';
import type { URPortal } from '../types/academic';
import { inferGlowColor } from '../utils/glowStyles';

interface CommandSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { content } = useContent();
  const { handlePortalLinkClick } = usePortalTransition();
  const { urPortals: UR_MULTIVERSE_PORTALS, upcomingProjects: UPCOMING_PROJECTS } = content;

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const filteredPortals = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return UR_MULTIVERSE_PORTALS;
    return UR_MULTIVERSE_PORTALS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [query, UR_MULTIVERSE_PORTALS]);

  const filteredUpcoming = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return UPCOMING_PROJECTS;
    return UPCOMING_PROJECTS.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.tagline.toLowerCase().includes(q) ||
        u.description.toLowerCase().includes(q)
    );
  }, [query, UPCOMING_PROJECTS]);

  const filteredBetaPortals = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HIDDEN_BETA_PORTALS;
    return HIDDEN_BETA_PORTALS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        'beta'.includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  const totalHits =
    filteredPortals.length + filteredBetaPortals.length + filteredUpcoming.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-label="Search UR Multiverse"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden bg-[#06060b]"
        style={{
          borderColor: 'rgba(255,255,255,0.18)',
        }}
      >
        <div
          className="flex items-center gap-3 px-4 py-3.5 border-b"
          style={{ borderColor: 'rgba(255,255,255,0.1)' }}
        >
          <Search className="w-4 h-4 shrink-0 glow-icon-blue" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search UR websites (UR Notes, Lost & Found, Rent, Marketplace, Invictaa)…"
            className="flex-1 bg-transparent text-sm outline-none text-white placeholder:text-neutral-500"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg cursor-pointer text-neutral-400 hover:text-white"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {totalHits === 0 && (
            <p className="text-sm text-center py-8 text-neutral-400">
              No UR universe found for "{query}". Try a different keyword.
            </p>
          )}

          {filteredPortals.length > 0 && (
            <div>
              <p className="font-mono text-[10px] tracking-widest mb-2.5 text-neutral-400">
                LIVE UR WEBSITES ({filteredPortals.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredPortals.map((p) => {
                  const glow = inferGlowColor(p.glowTheme, p.accentColor);
                  return (
                    <a
                      key={p.id}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ur-portal-name={p.name}
                      data-ur-portal-color={glow.hex}
                      onClick={(e) => handlePortalLinkClick(e, p, onClose)}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs bg-black hover:bg-neutral-950 transition"
                      style={{ borderColor: glow.borderRgba }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Globe className={`w-4 h-4 shrink-0 ${glow.iconClass}`} />
                        <div className="min-w-0">
                          <p className={`font-semibold truncate ${glow.textClass}`}>{p.name}</p>
                          <p className="text-[11px] text-neutral-400 truncate">{p.subtitle}</p>
                        </div>
                      </div>
                      <ExternalLink className={`w-3.5 h-3.5 shrink-0 ${glow.iconClass}`} />
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {filteredBetaPortals.length > 0 && (
            <div>
              <p className="font-mono text-[10px] tracking-widest mb-2.5 text-amber-300">
                BETA PORTALS ({filteredBetaPortals.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredBetaPortals.map((beta) => {
                  const isTools = beta.id === 'ur-tools';
                  const glow = inferGlowColor(isTools ? 'red' : beta.glowTheme, isTools ? '#ef4444' : beta.accentColor);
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
                      data-ur-portal-name={beta.name}
                      data-ur-portal-color={glow.hex}
                      onClick={(e) => handlePortalLinkClick(e, betaPortalObj, onClose)}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs bg-black hover:bg-neutral-950 transition"
                      style={{ borderColor: glow.borderRgba }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FlaskConical className={`w-4 h-4 shrink-0 ${glow.iconClass}`} />
                        <div className="min-w-0">
                          <p className={`font-semibold truncate ${glow.textClass}`}>
                            {beta.name.toUpperCase()} <span className="font-mono text-[9px] opacity-80">BETA</span>
                          </p>
                          <p className="text-[11px] text-neutral-400 truncate">{beta.subtitle}</p>
                        </div>
                      </div>
                      <ExternalLink className={`w-3.5 h-3.5 shrink-0 ${glow.iconClass}`} />
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {filteredUpcoming.length > 0 && (
            <div>
              <p className="font-mono text-[10px] tracking-widest mb-2.5 text-neutral-400">
                UPCOMING UNIVERSES ({filteredUpcoming.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredUpcoming.map((u) => {
                  const glow = inferGlowColor(u.glowTheme, u.accentColor);
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs bg-black"
                      style={{ borderColor: glow.borderRgba }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Sparkles className={`w-4 h-4 shrink-0 ${glow.iconClass}`} />
                        <div className="min-w-0">
                          <p className={`font-semibold truncate ${glow.textClass}`}>{u.name}</p>
                          <p className="text-[11px] text-neutral-400 truncate">{u.tagline}</p>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-neutral-400 shrink-0">{u.eta}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
