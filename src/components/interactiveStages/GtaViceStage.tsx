import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Palmtree, RotateCcw } from 'lucide-react';
import { GTA_VI_CHARACTER_HOTSPOTS } from '../../utils/stageHotspots';
import {
  StageHeaderBar,
  StageSpotlightDock,
  type InteractiveStageCommonProps,
} from './StageSpotlightDock';

const CHARACTER_DISTRICTS: Record<string, string> = {
  'gta-lucia': 'Vice Beach · Leonida Correctional Parole',
  'gta-jason': 'Keys Safehouse · Vice-Dale',
  'gta-boobie': 'Downtown Vice · Jack of Hearts Studio',
  'gta-brian': 'Grassrivers Docks · Leonida Keys',
  'gta-raul': 'Starfish Island · High-Stakes Vaults',
  'gta-baeluxe': 'Ocean View Club · Neon Strip',
  'gta-roxy': 'Wynwood Arts Alley · Vice City',
  'gta-drequan': 'Port Vice · Only Raw Records',
  'gta-cal': 'Leonida Keys Marina · Boat Slip 09',
  'gta-chopper': 'Vice International Airspace',
  'gta-skyline': 'Ocean Drive Art Deco Strip',
  'gta-boat': 'Biscayne Sunset Channel',
};

export const GtaViceEmblemSVG: React.FC<{ className?: string }> = ({ className = 'w-20 h-14' }) => (
  <svg
    viewBox="0 0 180 120"
    className={`gta-vi-emblem-pulse ${className}`}
    aria-label="GTA VI Palm Emblem"
  >
    <defs>
      <linearGradient id="gtaViSunsetGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#311068" />
        <stop offset="48%" stopColor="#d946ef" />
        <stop offset="78%" stopColor="#f43f5e" />
        <stop offset="100%" stopColor="#fb923c" />
      </linearGradient>
      <clipPath id="gtaViLetterMask">
        {/* Bold geometric V and I cutout shapes */}
        <polygon points="18,14 52,14 70,76 88,14 120,14 82,106 58,106" />
        <rect x="128" y="14" width="32" height="92" rx="2" />
      </clipPath>
    </defs>

    {/* Sunset & Palm Fronds Clipped inside VI */}
    <g clipPath="url(#gtaViLetterMask)">
      <rect x="0" y="0" width="180" height="120" fill="url(#gtaViSunsetGrad)" />
      {/* Palm Tree Frond Silhouettes Inside V & I */}
      <g fill="#2e0b4e" opacity="0.9">
        <path d="M58 112 Q62 72 68 42 Q45 48 24 62 Q45 42 64 36 Q42 26 22 28 Q48 22 68 32 Q62 12 72 8 Q76 22 76 32 Q98 20 116 26 Q94 28 78 38 Q100 44 114 60 Q92 48 74 44 Q70 76 68 112 Z" />
        <path d="M144 112 Q144 74 144 44 Q128 50 120 62 Q132 44 142 38 Q126 30 118 32 Q134 26 144 34 Q146 16 150 12 Q150 26 150 34 Q166 24 174 30 Q162 32 152 40 Q168 48 172 62 Q158 50 148 44 Q148 76 148 112 Z" />
      </g>
    </g>

    {/* Crisp Double Neon-White Outline */}
    <polygon
      points="18,14 52,14 70,76 88,14 120,14 82,106 58,106"
      fill="none"
      stroke="#ffffff"
      strokeWidth="3.5"
      strokeLinejoin="miter"
    />
    <rect
      x="128"
      y="14"
      width="32"
      height="92"
      rx="2"
      fill="none"
      stroke="#ffffff"
      strokeWidth="3.5"
    />
  </svg>
);

export const GtaViceStage: React.FC<InteractiveStageCommonProps> = ({
  themeMeta,
  items,
  selectedId,
  onSelectItem,
  isMuted,
  onToggleMute,
  onOpenThemes,
}) => {
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [introWave, setIntroWave] = useState(0);

  const selectedItem = items.find((i) => i.id === selectedId) || items[0] || null;
  const selectedIndex = Math.max(
    0,
    items.findIndex((i) => i.id === selectedItem?.id)
  );

  const activeSpot =
    GTA_VI_CHARACTER_HOTSPOTS.find((s) => s.id === hoveredHotspotId) ||
    GTA_VI_CHARACTER_HOTSPOTS.find((s) => s.portalIndex === selectedIndex) ||
    GTA_VI_CHARACTER_HOTSPOTS[0];
  const activeItem = items[activeSpot.portalIndex % items.length] || selectedItem;

  const cycleCast = (delta: number) => {
    const nextIdx = (selectedIndex + delta + items.length) % items.length;
    if (items[nextIdx]) onSelectItem(items[nextIdx], nextIdx);
  };

  return (
    <div
      key={introWave}
      data-testid="interactive-stage-gta-vi"
      className="gta-reveal-sweep relative w-full rounded-2xl border overflow-hidden flex flex-col justify-between"
      style={{
        backgroundColor: '#130724',
        borderColor: 'rgba(255, 79, 163, 0.5)',
        boxShadow: '0 0 48px rgba(255, 79, 163, 0.24), 0 0 28px rgba(251, 146, 60, 0.16)',
      }}
    >
      <StageHeaderBar
        themeMeta={themeMeta}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onOpenThemes={onOpenThemes}
        rightExtra={
          <button
            type="button"
            data-testid="gta-replay-intro-btn"
            onClick={() => setIntroWave((w) => w + 1)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold cursor-pointer whitespace-nowrap transition"
            style={{
              borderColor: 'rgba(251, 146, 60, 0.55)',
              backgroundColor: 'rgba(255, 79, 163, 0.16)',
              color: '#fed7aa',
            }}
          >
            <RotateCcw className="w-3 h-3" />
            <span>Vice Intro</span>
          </button>
        }
      />

      {/* Main Sunset Skyline Stage */}
      <div className="relative p-4 sm:p-6 overflow-hidden">
        {/* Sunset Horizon Scenic Layer */}
        <img
          src="/src/assets/images/gta_vice_backdrop_1797508758117.jpg"
          alt=""
          referrerPolicy="no-referrer"
          aria-hidden="true"
          className="gta-horizon-drift pointer-events-none absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(19, 7, 36, 0.72) 0%, rgba(44, 14, 62, 0.52) 52%, rgba(16, 6, 30, 0.88) 100%)',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left 7 Columns: Interactive Leonida Cast Poster with Glowing Character Hotspots */}
          <div className="lg:col-span-6 xl:col-span-7 flex justify-center">
            <div
              className="relative w-full max-w-[360px] aspect-[3/4] rounded-xl border overflow-hidden shadow-[0_0_40px_rgba(255,79,163,0.34)]"
              style={{
                borderColor: 'rgba(251, 146, 60, 0.6)',
                backgroundColor: '#120722',
              }}
              onMouseLeave={() => setHoveredHotspotId(null)}
            >
              <img
                src="/src/assets/images/gta_vice_cast_poster_1797508758562.jpg"
                alt="GTA VI Vice City Interactive Cast Poster"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none"
              />

              {/* Subtle Top Sunset Scrim + Mini VI Palm Emblem Overlay */}
              <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-start justify-between">
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase font-bold text-pink-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  LEONIDA · VICE BEACH
                </span>
                <GtaViceEmblemSVG className="w-12 h-8 opacity-95" />
              </div>

              {GTA_VI_CHARACTER_HOTSPOTS.map((char) => {
                const mapped = items[char.portalIndex % items.length];
                if (!mapped) return null;
                const isHovered = hoveredHotspotId === char.id;
                const isSelected = !hoveredHotspotId && selectedItem?.id === mapped.id;
                const lit = isHovered || isSelected;
                const auraColor = isHovered ? '#fb923c' : '#ff4fa3';
                const alignClass =
                  char.left < 18
                    ? 'items-start'
                    : char.left + char.width > 80
                      ? 'items-end'
                      : 'items-center';

                return (
                  <button
                    key={char.id}
                    type="button"
                    data-testid={`gta-char-${char.id}`}
                    aria-label={`${char.label} — ${mapped.name}`}
                    onMouseEnter={() => setHoveredHotspotId(char.id)}
                    onFocus={() => setHoveredHotspotId(char.id)}
                    onClick={() => onSelectItem(mapped, char.portalIndex)}
                    className={`absolute rounded-full transition-all duration-200 cursor-pointer flex flex-col justify-end p-0.5 ${alignClass}`}
                    style={{
                      left: `${char.left}%`,
                      top: `${char.top}%`,
                      width: `${char.width}%`,
                      height: `${char.height}%`,
                      zIndex: isHovered ? 40 : char.zIndex || 20,
                      background: lit
                        ? `radial-gradient(ellipse at 50% 42%, ${auraColor}66 0%, ${auraColor}28 50%, transparent 74%)`
                        : 'transparent',
                      filter: lit ? `drop-shadow(0 0 14px ${auraColor})` : undefined,
                    }}
                  >
                    {lit ? (
                      <span
                        className="px-2 py-0.5 rounded-md border text-[9px] font-mono font-bold whitespace-nowrap shadow-xl"
                        style={{
                          backgroundColor: 'rgba(18, 7, 34, 0.92)',
                          borderColor: auraColor,
                          color: '#ffffff',
                        }}
                      >
                        {char.label} · {mapped.name}
                      </span>
                    ) : (
                      <span
                        className="w-2 h-2 rounded-full border border-white/85 opacity-80"
                        style={{
                          backgroundColor: mapped.hex,
                          boxShadow: `0 0 8px ${mapped.hex}`,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Columns: VI Emblem Header, Active Character Dossier & Quick Cast Roster */}
          <div className="lg:col-span-6 xl:col-span-5 space-y-4">
            {/* VI Sunset Cutout Hero Lockup */}
            <div
              className="rounded-xl border p-4 flex items-center justify-between gap-4 backdrop-blur-md"
              style={{
                borderColor: 'rgba(255, 79, 163, 0.36)',
                background:
                  'linear-gradient(120deg, rgba(35, 13, 64, 0.88) 0%, rgba(88, 22, 74, 0.72) 100%)',
              }}
            >
              <div className="space-y-1 min-w-0">
                <p className="font-mono text-[10px] tracking-[0.22em] text-orange-300 font-bold flex items-center gap-1.5">
                  <Palmtree className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                  <span>WELCOME TO LEONIDA</span>
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wide uppercase">
                  VICE CITY EDITION
                </h2>
                <p className="text-xs text-fuchsia-100/80">
                  Interactive 9-character Leonida crew + Ocean Drive landmarks
                </p>
              </div>
              <GtaViceEmblemSVG className="w-20 h-14 shrink-0" />
            </div>

            {/* Active Character Dossier Card */}
            <div
              className="rounded-xl border p-5 space-y-3 backdrop-blur-md"
              style={{
                borderColor: 'rgba(251, 146, 60, 0.42)',
                backgroundColor: 'rgba(18, 7, 34, 0.84)',
                boxShadow: '0 0 28px rgba(255, 79, 163, 0.18)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.2em] text-orange-300 font-bold">
                  {activeSpot.subLabel}
                </span>
                <span
                  className="font-mono text-[10px] px-2 py-0.5 rounded border"
                  style={{
                    borderColor: 'rgba(255, 79, 163, 0.5)',
                    backgroundColor: 'rgba(255, 79, 163, 0.15)',
                    color: '#fbcfe8',
                  }}
                >
                  {activeItem?.badge || 'VICE'}
                </span>
              </div>

              <div>
                <h3 className="font-display text-3xl font-bold text-white tracking-wide uppercase">
                  {activeSpot.label}
                </h3>
                <p className="text-[11px] font-mono text-pink-300 mt-0.5">
                  {CHARACTER_DISTRICTS[activeSpot.id] || 'Vice City · State of Leonida'}
                </p>
                <p className="text-xs font-mono text-orange-200 mt-1.5">
                  LINKED PORTAL → <span className="text-white font-bold">{activeItem?.name}</span>
                </p>
              </div>

              <p className="text-xs leading-relaxed text-fuchsia-100/85">
                {activeItem?.description}
              </p>

              <div className="pt-2 flex items-center justify-between gap-2 border-t border-pink-400/20">
                <span className="font-mono text-[10px] text-fuchsia-200/75 tabular-nums">
                  {GTA_VI_CHARACTER_HOTSPOTS.length} VICE TARGETS
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => cycleCast(-1)}
                    aria-label="Previous GTA VI character"
                    className="p-1.5 rounded-lg border border-pink-400/40 bg-fuchsia-950/60 text-pink-200 hover:bg-fuchsia-900/70 cursor-pointer transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleCast(1)}
                    aria-label="Next GTA VI character"
                    className="p-1.5 rounded-lg border border-pink-400/40 bg-fuchsia-950/60 text-pink-200 hover:bg-fuchsia-900/70 cursor-pointer transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick 9-Character Leonida Cast Strip */}
            <div className="grid grid-cols-3 gap-1.5">
              {GTA_VI_CHARACTER_HOTSPOTS.slice(0, 9).map((char) => {
                const mapped = items[char.portalIndex % items.length];
                const isActive = activeSpot.id === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onMouseEnter={() => setHoveredHotspotId(char.id)}
                    onMouseLeave={() => setHoveredHotspotId(null)}
                    onClick={() => mapped && onSelectItem(mapped, char.portalIndex)}
                    className="px-2.5 py-1.5 rounded-lg border text-left transition cursor-pointer"
                    style={{
                      backgroundColor: isActive
                        ? 'rgba(255, 79, 163, 0.24)'
                        : 'rgba(18, 7, 34, 0.72)',
                      borderColor: isActive ? '#fb923c' : 'rgba(244, 114, 182, 0.25)',
                    }}
                  >
                    <p className="font-display text-xs font-bold text-white truncate">
                      {char.label.split(' ')[0]}
                    </p>
                    <p className="font-mono text-[9px] text-pink-200/80 truncate">
                      {mapped?.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <StageSpotlightDock selectedItem={selectedItem} themeSwatch={themeMeta.swatch} />
    </div>
  );
};
