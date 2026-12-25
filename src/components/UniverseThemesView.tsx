import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Orbit, Palette } from 'lucide-react';
import type { UniverseThemeCategory, ViewId } from '../types/academic';
import {
  DEFAULT_UNIVERSE_THEME_ID,
  INTERACTIVE_UNIVERSE_THEMES,
  UNIVERSE_THEME_CATEGORY_LABELS,
  filterUniverseThemesByCategory,
} from '../utils/interactiveThemes';
import { playThemeInteractionSound } from '../utils/themeSoundEngine';

interface UniverseThemesViewProps {
  activeUniverseTheme: string;
  onChangeUniverseTheme: (id: string) => void;
  onNavigate: (view: ViewId) => void;
}

const UNIVERSE_CATEGORIES: Array<'all' | UniverseThemeCategory> = [
  'all',
  'music',
  'tech',
  'pop-gaming',
  'holiday',
];

export const UniverseThemesView: React.FC<UniverseThemesViewProps> = ({
  activeUniverseTheme,
  onChangeUniverseTheme,
  onNavigate,
}) => {
  const [universeCategory, setUniverseCategory] = useState<'all' | UniverseThemeCategory>('all');
  const filteredUniverseThemes = useMemo(
    () => filterUniverseThemesByCategory(universeCategory),
    [universeCategory]
  );

  return (
    <div className="space-y-6" data-testid="hidden-universe-themes-page">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p
            className="font-mono text-[11px] tracking-[0.18em] mb-1 flex items-center gap-1.5"
            style={{ color: 'var(--accent-primary)' }}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>SECRET VAULT · INTERACTIVE UNIVERSE THEMES ({INTERACTIVE_UNIVERSE_THEMES.length})</span>
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Hidden Universe Themes
          </h1>
          <p className="text-sm mt-1 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            Transform the orbiting 3D galaxy into Playable Grand Piano Keys, J.A.R.V.I.S. Schematic HUD, Avengers: Doomsday, Naruto Hidden Leaf, Free Fire Evo Gun Armory, GTA VI: Vice City, Santa&apos;s Christmas Gift Drop, or New Year 2027: Midnight Finale.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)',
            }}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Color Themes</span>
          </button>
        </div>
      </div>

      <div
        data-testid="interactive-universe-themes-section"
        className="rounded-xl border p-4 sm:p-6 space-y-5"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {UNIVERSE_CATEGORIES.map((cat) => {
              const isSelectedCat = universeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setUniverseCategory(cat)}
                  className="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: isSelectedCat ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    borderColor: isSelectedCat ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: isSelectedCat ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {UNIVERSE_THEME_CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="universe-theme-default-galaxy"
              onClick={() => onChangeUniverseTheme(DEFAULT_UNIVERSE_THEME_ID)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor:
                  activeUniverseTheme === DEFAULT_UNIVERSE_THEME_ID
                    ? 'var(--accent-soft)'
                    : 'var(--bg-canvas)',
                borderColor:
                  activeUniverseTheme === DEFAULT_UNIVERSE_THEME_ID
                    ? 'var(--accent-primary)'
                    : 'var(--border-subtle)',
                color:
                  activeUniverseTheme === DEFAULT_UNIVERSE_THEME_ID
                    ? 'var(--accent-primary)'
                    : 'var(--text-secondary)',
              }}
            >
              <Orbit className="w-3.5 h-3.5" />
              <span>Classic 3D Galaxy</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              data-testid="preview-universe-theme-home"
              className="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent-primary)',
                borderColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)',
              }}
            >
              View Live Stage →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUniverseThemes.map((t, idx) => {
            const active = activeUniverseTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`universe-theme-card-${t.id}`}
                onClick={() => {
                  onChangeUniverseTheme(t.id);
                  playThemeInteractionSound(t.id, idx % 6);
                }}
                className="rounded-xl border overflow-hidden text-left cursor-pointer transition-all flex flex-col justify-between"
                style={{
                  backgroundColor: active ? `${t.swatch}1e` : 'var(--bg-canvas)',
                  borderColor: active ? t.swatch : 'var(--border-subtle)',
                  boxShadow: active ? `0 0 22px ${t.swatch}33` : undefined,
                }}
              >
                {t.previewImage ? (
                  <div className="w-full h-32 bg-black overflow-hidden border-b border-white/10">
                    <img
                      src={t.previewImage}
                      alt={t.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ) : t.id === 'santa-christmas' ? (
                  <div className="w-full h-32 bg-gradient-to-b from-[#051812] via-[#09281c] to-[#1a0a0d] border-b border-white/10 flex flex-col items-center justify-center gap-2 px-3 relative overflow-hidden">
                    <span className="text-[10px] font-mono tracking-widest text-amber-300">
                      HO HO HO · GIFT DROP
                    </span>
                    <div className="flex items-center gap-3">
                      {['#ef4444', '#22c55e', '#facc15'].map((c) => (
                        <div
                          key={c}
                          className="w-9 h-9 rounded-lg border border-amber-300/80 relative flex items-center justify-center shadow-lg"
                          style={{ backgroundColor: c }}
                        >
                          <span className="absolute inset-y-0 w-1.5 bg-amber-200/90" />
                          <span className="absolute inset-x-0 h-1.5 bg-amber-200/90" />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-32 bg-gradient-to-b from-[#17131d] to-[#08070c] border-b border-white/10 flex items-end justify-center px-3 pb-2 gap-1">
                    {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map((k) => (
                      <div
                        key={k}
                        className="flex-1 h-20 rounded-b bg-gradient-to-b from-white to-neutral-300 border border-neutral-500 flex items-end justify-center pb-1"
                      >
                        <span className="font-mono text-[9px] font-bold text-neutral-800">{k}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-3.5 space-y-2 w-full">
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span
                        className="w-3 h-3 rounded-full -ml-1.5 border border-black"
                        style={{ backgroundColor: t.secondarySwatch }}
                      />
                      <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 ml-1">
                        {UNIVERSE_THEME_CATEGORY_LABELS[t.category]}
                      </span>
                    </div>
                    {active && (
                      <span
                        className="inline-flex items-center gap-1 font-mono text-[10px] font-bold"
                        style={{ color: t.swatch }}
                      >
                        <Check className="w-3 h-3" />
                        ACTIVE
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="font-display text-sm font-bold text-white">{t.name}</p>
                    <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {t.tagline}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
