import React, { useState } from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Crosshair,
  Flame,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import { isDoomsdayTakeoverActive } from '../../utils/interactiveThemes';
import {
  FREE_FIRE_GUN_HOTSPOTS,
  MARVEL_CHARACTER_HOTSPOTS,
  NARUTO_CHARACTER_HOTSPOTS,
} from '../../utils/stageHotspots';
import { playThemeInteractionSound } from '../../utils/themeSoundEngine';
import {
  StageHeaderBar,
  StageSpotlightDock,
  type InteractiveStageCommonProps,
} from './StageSpotlightDock';

export const SciFiPopStages: React.FC<InteractiveStageCommonProps> = ({
  themeMeta,
  items,
  selectedId,
  onSelectItem,
  isMuted,
  onToggleMute,
  onOpenThemes,
}) => {
  const selectedItem = items.find((i) => i.id === selectedId) || items[0] || null;
  const selectedIndex = Math.max(
    0,
    items.findIndex((i) => i.id === selectedItem?.id)
  );

  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [muzzleFlashId, setMuzzleFlashId] = useState<string | null>(null);
  const [shotsFired, setShotsFired] = useState(0);

  /* 2. J.A.R.V.I.S. TACTICAL BLUEPRINT HUD */
  if (themeMeta.id === 'jarvis-hud') {
    const radialFins = [0, 72, 144, 216, 288];
    const eqHeights = [38, 62, 48, 84, 70, 92, 56, 78, 64, 42, 86, 54];
    return (
      <div
        data-testid="interactive-stage-jarvis-hud"
        className="w-full rounded-2xl border overflow-hidden flex flex-col justify-between"
        style={{
          backgroundColor: '#020c1b',
          borderColor: 'rgba(56, 189, 248, 0.45)',
          boxShadow: '0 0 44px rgba(34, 211, 238, 0.22)',
        }}
      >
        <StageHeaderBar
          themeMeta={themeMeta}
          isMuted={isMuted}
          onToggleMute={onToggleMute}
          onOpenThemes={onOpenThemes}
          rightExtra={
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-300">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>HUD INTERFACE · HP 99%</span>
            </span>
          }
        />

        <div className="relative p-4 sm:p-6 bg-[#020c1b] overflow-hidden">
          <img
            src="/assets/aistudio/image_344f059c.png"
            alt="J.A.R.V.I.S. schematic backdrop"
            className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none"
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-cyan-400/20">
            <div className="flex items-center gap-3">
              <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
                {eqHeights.map((h, i) => (
                  <span
                    key={i}
                    className="w-1 bg-cyan-400/80 rounded-t-xs"
                    style={{ height: `${Math.max(25, (h + selectedIndex * 11) % 100)}%` }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px] text-cyan-200">
                <span className="px-1.5 py-0.5 rounded border border-cyan-400/45 bg-cyan-950/60">30%</span>
                <span className="px-1.5 py-0.5 rounded border border-cyan-400/45 bg-cyan-950/60">50%</span>
                <span className="px-1.5 py-0.5 rounded border border-cyan-400/65 bg-cyan-900/60 text-white">70%</span>
                <span className="hidden md:inline text-cyan-400/80 tracking-widest">
                  HUD INTERFACE TECHNOLOGY
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 font-mono text-[10px]">
              <span className="text-sky-300">LINK HP 99%</span>
              <span className="px-2 py-0.5 rounded border border-cyan-400/50 bg-cyan-500/15 text-cyan-200">
                100% READY
              </span>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-3 space-y-2.5 hidden sm:block">
              <div className="rounded-lg border border-cyan-400/35 bg-[#03142b]/85 p-3 space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] text-cyan-300">
                  <span className="flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    WAVEFORM SCAN
                  </span>
                  <span>100%</span>
                </div>
                <svg viewBox="0 0 180 44" className="w-full h-11" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    points="0,24 22,24 32,8 42,38 52,18 68,24 94,24 106,6 116,40 126,16 144,24 180,24"
                  />
                </svg>
              </div>

              <div className="rounded-lg border border-cyan-400/35 bg-[#03142b]/85 p-3 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] text-sky-400">RADAR LOCK</p>
                  <p className="font-mono text-xs font-bold text-white mt-0.5">
                    SECTOR 0{selectedIndex + 1}
                  </p>
                  <p className="font-mono text-[10px] text-cyan-300">75% SYNC</p>
                </div>
                <div className="w-11 h-11 rounded-full border border-cyan-400/60 flex items-center justify-center bg-cyan-950/50">
                  <Crosshair className="w-5 h-5 text-cyan-300" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center justify-center py-1">
              <div className="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
                <svg viewBox="0 0 240 240" className="w-full h-full" aria-hidden="true">
                  {radialFins.map((deg) => (
                    <g key={deg} transform={`translate(120,120) rotate(${deg + selectedIndex * 18})`}>
                      <polygon
                        points="-16,-108 16,-108 11,-84 -11,-84"
                        fill="rgba(56, 189, 248, 0.14)"
                        stroke="rgba(103, 232, 249, 0.55)"
                        strokeWidth="1.2"
                      />
                    </g>
                  ))}
                  <circle cx="120" cy="120" r="86" fill="none" stroke="#38bdf8" strokeWidth="4" strokeDasharray="48 16 12 12" />
                  <circle cx="120" cy="120" r="70" fill="none" stroke="#67e8f9" strokeWidth="2" strokeDasharray="10 6" />
                  <circle cx="120" cy="120" r="52" fill="rgba(3, 28, 60, 0.85)" stroke="#22d3ee" strokeWidth="2" />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
                  <span className="font-mono text-[9px] tracking-[0.22em] text-cyan-300">CORE LOCKED</span>
                  <span className="font-display text-sm font-extrabold text-white mt-1 truncate max-w-[125px]">
                    {selectedItem?.name || 'UR CORE'}
                  </span>
                  <span className="font-mono text-[10px] text-sky-300 mt-0.5">
                    {selectedItem?.badge || 'MARK-VII'}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {items.slice(0, 12).map((item, idx) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`jarvis-node-${item.id}`}
                    onClick={() => onSelectItem(item, idx)}
                    className="rounded-lg border px-2.5 py-2 text-left transition cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? 'rgba(34, 211, 238, 0.22)' : 'rgba(3, 20, 44, 0.85)',
                      borderTopColor: isSelected ? '#67e8f9' : 'rgba(56, 189, 248, 0.3)',
                      borderRightColor: isSelected ? '#67e8f9' : 'rgba(56, 189, 248, 0.3)',
                      borderBottomColor: isSelected ? '#67e8f9' : 'rgba(56, 189, 248, 0.3)',
                      borderLeftColor: item.hex,
                      borderLeftWidth: '3px',
                      boxShadow: isSelected ? '0 0 18px rgba(34, 211, 238, 0.35)' : undefined,
                    }}
                  >
                    <p className="font-mono text-[9px] text-cyan-300">
                      NODE 0{idx + 1} · {isSelected ? '100%' : 'SCAN'}
                    </p>
                    <p className="font-display text-xs font-bold text-white truncate mt-0.5">
                      {item.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 mt-4 pt-2 border-t border-cyan-400/25 flex items-center justify-between font-mono text-[10px] text-cyan-300/90">
            <span>{'>>>>>>>>>> STARK TELEMETRY BUS ACTIVE'}</span>
            <span className="px-2 py-0.5 rounded border border-cyan-400/60 bg-cyan-500/20 text-white">100%</span>
          </div>
        </div>

        <StageSpotlightDock selectedItem={selectedItem} themeSwatch={themeMeta.swatch} />
      </div>
    );
  }

  /* 3. MARVEL: AVENGERS DOOMSDAY — Interactive Character Poster Hotspots */
  if (themeMeta.id === 'marvel-doomsday') {
    const activeMarvelSpot =
      MARVEL_CHARACTER_HOTSPOTS.find((s) => s.id === hoveredHotspotId) ||
      MARVEL_CHARACTER_HOTSPOTS.find((s) => s.portalIndex === selectedIndex) ||
      MARVEL_CHARACTER_HOTSPOTS[0];
    const activeMarvelItem = items[activeMarvelSpot.portalIndex % items.length] || selectedItem;

    const cycleMarvel = (delta: number) => {
      const nextIdx = (selectedIndex + delta + items.length) % items.length;
      if (items[nextIdx]) onSelectItem(items[nextIdx], nextIdx);
    };

    return (
      <div
        data-testid="interactive-stage-marvel-doomsday"
        className="w-full rounded-2xl border overflow-hidden flex flex-col justify-between"
        style={{
          backgroundColor: '#031209',
          borderColor: 'rgba(34, 197, 94, 0.45)',
          boxShadow: '0 0 42px rgba(34, 197, 94, 0.22)',
        }}
      >
        <StageHeaderBar
          themeMeta={themeMeta}
          isMuted={isMuted}
          onToggleMute={onToggleMute}
          onOpenThemes={onOpenThemes}
          rightExtra={
            <div className="hidden sm:inline-flex items-center gap-2 text-[11px] font-mono text-emerald-300">
              {isDoomsdayTakeoverActive() && (
                <span
                  data-testid="doomsday-takeover-pill"
                  className="px-2 py-0.5 rounded border border-yellow-400/50 bg-yellow-400/15 text-yellow-300 text-[10px] font-bold"
                >
                  MAIN STAGE · TILL DEC 18, 6 AM
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-yellow-400" />
                <span>HOVER CHARACTER TO LOCK PORTAL</span>
              </span>
            </div>
          }
        />

        <div className="p-4 sm:p-5 bg-gradient-to-br from-[#03140b] via-[#051d10] to-[#020905]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Interactive Full Doomsday Character Poster */}
            <div className="lg:col-span-7 flex justify-center">
              <div
                className="relative w-full max-w-[330px] aspect-[1200/1916] rounded-xl border border-emerald-400/45 overflow-hidden bg-black shadow-[0_0_34px_rgba(34,197,94,0.3)]"
                onMouseLeave={() => setHoveredHotspotId(null)}
              >
                <img
                  src="/assets/aistudio/image_057e8f51.png"
                  alt="Avengers Doomsday Interactive Character Poster"
                  className="w-full h-full object-cover select-none"
                />

                {MARVEL_CHARACTER_HOTSPOTS.map((char) => {
                  const mapped = items[char.portalIndex % items.length];
                  if (!mapped) return null;
                  const isHovered = hoveredHotspotId === char.id;
                  const isSelected = selectedItem?.id === mapped.id;
                  const lit = isHovered || isSelected;
                  const auraColor = isHovered ? '#facc15' : '#4ade80';
                  const alignClass =
                    char.left < 18
                      ? 'items-start'
                      : char.left + char.width > 82
                        ? 'items-end'
                        : 'items-center';

                  return (
                    <button
                      key={char.id}
                      type="button"
                      data-testid={`marvel-char-${char.id}`}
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
                          ? `radial-gradient(ellipse at 50% 42%, ${auraColor}66 0%, ${auraColor}28 48%, transparent 74%)`
                          : 'transparent',
                        filter: lit ? `drop-shadow(0 0 14px ${auraColor})` : undefined,
                      }}
                    >
                      {lit ? (
                        <span
                          className="px-2 py-0.5 rounded-md bg-black/90 border text-[9px] font-mono font-bold whitespace-nowrap shadow-xl"
                          style={{
                            borderColor: auraColor,
                            color: '#ffffff',
                          }}
                        >
                          {char.label} · {mapped.name}
                        </span>
                      ) : (
                        <span
                          className="w-2 h-2 rounded-full border border-white/80 opacity-80"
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

            {/* Right: Live Character Dossier */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-emerald-400/40 bg-black/65 p-5 space-y-3 shadow-[0_0_24px_rgba(34,197,94,0.16)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-yellow-300 font-bold">
                    {activeMarvelSpot.subLabel}
                  </span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-emerald-400/45 bg-emerald-500/15 text-emerald-300">
                    {activeMarvelItem?.badge || 'INCURSION'}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-extrabold text-white">
                    {activeMarvelSpot.label}
                  </h3>
                  <p className="text-xs font-mono text-emerald-300 mt-1">
                    LINKED PORTAL → <span className="text-white font-bold">{activeMarvelItem?.name}</span>
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-neutral-300">
                  {activeMarvelItem?.description}
                </p>

                <div className="pt-2 flex items-center justify-between gap-2 border-t border-emerald-500/20">
                  <span className="font-mono text-[10px] text-neutral-400">
                    12 CHARACTERS ON POSTER
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => cycleMarvel(-1)}
                      aria-label="Previous Marvel character"
                      className="p-1.5 rounded-lg border border-emerald-400/35 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => cycleMarvel(1)}
                      aria-label="Next Marvel character"
                      className="p-1.5 rounded-lg border border-emerald-400/35 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <p className="font-mono text-[11px] text-emerald-300/85 px-1">
                Move your cursor across Doctor Doom, Thor, Strange, Magneto, Cyclops, Reed &amp; the Avengers on the poster — each character glows and links directly to a UR Portal.
              </p>
            </div>
          </div>
        </div>

        <StageSpotlightDock selectedItem={selectedItem} themeSwatch={themeMeta.swatch} />
      </div>
    );
  }

  /* 4. NARUTO: HIDDEN LEAF — Pure Interactive Character Artwork (Chakra & boxes removed) */
  if (themeMeta.id === 'anime-naruto') {
    const activeNarutoSpot =
      NARUTO_CHARACTER_HOTSPOTS.find((s) => s.id === hoveredHotspotId) ||
      NARUTO_CHARACTER_HOTSPOTS.find((s) => s.portalIndex === selectedIndex) ||
      NARUTO_CHARACTER_HOTSPOTS[0];
    const activeNarutoItem = items[activeNarutoSpot.portalIndex % items.length] || selectedItem;

    return (
      <div
        data-testid="interactive-stage-anime-naruto"
        className="w-full rounded-2xl border overflow-hidden flex flex-col justify-between"
        style={{
          backgroundColor: '#120805',
          borderColor: 'rgba(249, 115, 22, 0.45)',
          boxShadow: '0 0 40px rgba(249, 115, 22, 0.22)',
        }}
      >
        <StageHeaderBar
          themeMeta={themeMeta}
          isMuted={isMuted}
          onToggleMute={onToggleMute}
          onOpenThemes={onOpenThemes}
          rightExtra={
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-orange-300">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>HOVER ANY SHINOBI CHARACTER</span>
            </span>
          }
        />

        <div className="p-4 sm:p-5 bg-gradient-to-b from-[#1a0b06] via-[#110704] to-[#080403] space-y-3">
          {/* Active Hovered/Locked Character Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border border-orange-500/35 bg-black/55 max-w-[760px] mx-auto w-full">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: activeNarutoItem?.hex || '#f97316',
                  boxShadow: `0 0 12px ${activeNarutoItem?.hex || '#f97316'}`,
                }}
              />
              <span className="font-display text-sm font-extrabold text-white truncate">
                {activeNarutoSpot.label}
              </span>
              <span className="font-mono text-[10px] text-orange-300 hidden sm:inline">
                ({activeNarutoSpot.subLabel})
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-amber-300">
              PORTAL → {activeNarutoItem?.name}
            </span>
          </div>

          {/* Full Uncropped Konoha Interactive Artwork */}
          <div
            className="relative w-full max-w-[760px] mx-auto aspect-[5/3] rounded-xl border border-orange-500/45 overflow-hidden bg-black shadow-[0_0_32px_rgba(249,115,22,0.22)]"
            onMouseLeave={() => setHoveredHotspotId(null)}
          >
            <img
              src="/assets/aistudio/image_b6ba6440.png"
              alt="Naruto Hidden Leaf village interactive cast"
              className="w-full h-full object-cover select-none"
            />

            {NARUTO_CHARACTER_HOTSPOTS.map((char) => {
              const mapped = items[char.portalIndex % items.length];
              if (!mapped) return null;
              const isHovered = hoveredHotspotId === char.id;
              const isSelected = selectedItem?.id === mapped.id;
              const lit = isHovered || isSelected;
              const glowHex = isHovered ? '#fb923c' : mapped.hex;
              const alignClass =
                char.left < 18
                  ? 'items-start'
                  : char.left + char.width > 82
                    ? 'items-end'
                    : 'items-center';

              return (
                <button
                  key={char.id}
                  type="button"
                  data-testid={`naruto-char-${char.id}`}
                  aria-label={`${char.label} — ${mapped.name}`}
                  onMouseEnter={() => setHoveredHotspotId(char.id)}
                  onFocus={() => setHoveredHotspotId(char.id)}
                  onClick={() => onSelectItem(mapped, char.portalIndex)}
                  className={`absolute rounded-full transition-all duration-200 cursor-pointer flex flex-col justify-end p-1 ${alignClass}`}
                  style={{
                    left: `${char.left}%`,
                    top: `${char.top}%`,
                    width: `${char.width}%`,
                    height: `${char.height}%`,
                    zIndex: isHovered ? 40 : char.zIndex || 20,
                    background: lit
                      ? `radial-gradient(ellipse at 50% 42%, ${glowHex}68 0%, ${glowHex}2a 50%, transparent 76%)`
                      : 'transparent',
                    filter: lit ? `drop-shadow(0 0 16px ${glowHex})` : undefined,
                  }}
                >
                  {lit ? (
                    <span
                      className="px-2 py-0.5 rounded-md bg-black/90 border text-[9px] sm:text-[10px] font-mono font-bold whitespace-nowrap shadow-xl"
                      style={{ borderColor: glowHex, color: '#ffffff' }}
                    >
                      {char.label} · {mapped.name}
                    </span>
                  ) : (
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/90 opacity-85"
                      style={{
                        backgroundColor: mapped.hex,
                        boxShadow: `0 0 10px ${mapped.hex}`,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <StageSpotlightDock selectedItem={selectedItem} themeSwatch={themeMeta.swatch} />
      </div>
    );
  }

  /* 5. FREE FIRE: EVO GUN ARMORY — Every Gun in Armory Image is Interactive (NO boxes underneath) */
  const activeGun =
    FREE_FIRE_GUN_HOTSPOTS.find((g) => g.id === hoveredHotspotId) ||
    FREE_FIRE_GUN_HOTSPOTS.find((g) => g.portalIndex === selectedIndex) ||
    FREE_FIRE_GUN_HOTSPOTS[0];
  const activeGunPortal = items[activeGun.portalIndex % items.length] || selectedItem;

  const triggerGunFire = (gunId: string, portalIdx: number) => {
    const target = items[portalIdx % items.length];
    setMuzzleFlashId(gunId);
    setShotsFired((s) => s + 3);
    if (target) {
      onSelectItem(target, portalIdx);
    } else {
      playThemeInteractionSound('free-fire-evo', portalIdx);
    }
    window.setTimeout(() => {
      setMuzzleFlashId((curr) => (curr === gunId ? null : curr));
    }, 240);
  };

  return (
    <div
      data-testid="interactive-stage-free-fire-evo"
      className="w-full rounded-2xl border overflow-hidden flex flex-col justify-between"
      style={{
        backgroundColor: '#0c0514',
        borderColor: 'rgba(168, 85, 247, 0.45)',
        boxShadow: '0 0 42px rgba(168, 85, 247, 0.22)',
      }}
    >
      <StageHeaderBar
        themeMeta={themeMeta}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onOpenThemes={onOpenThemes}
        rightExtra={
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-purple-300">
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            <span>EVO ARMORY · {shotsFired} SHOTS</span>
          </span>
        }
      />

      <div className="p-4 sm:p-5 bg-gradient-to-b from-[#130720] via-[#0b0413] to-[#06020b] space-y-3">
        {/* Compact Active Weapon Telemetry Strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 py-2 rounded-xl border border-purple-500/35 bg-black/60 max-w-[760px] mx-auto w-full">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-rose-600 text-white shrink-0">
              {activeGun.subLabel}
            </span>
            <span className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              {activeGun.label}
            </span>
            <span className="font-mono text-xs text-amber-300 shrink-0">
              → {activeGunPortal?.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-3 font-mono text-[10px]">
              <span className="text-rose-300">DMG {activeGun.dmg ?? 92}++</span>
              <span className="text-cyan-300">ROF {activeGun.rof ?? 88}++</span>
            </div>
            <button
              type="button"
              data-testid="freefire-fire-test-btn"
              onClick={() => triggerGunFire(activeGun.id, activeGun.portalIndex)}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 via-purple-600 to-amber-500 text-white font-mono text-[11px] font-extrabold tracking-wider flex items-center gap-1.5 cursor-pointer hover:brightness-110 active:scale-95 transition-all"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{muzzleFlashId ? 'FIRING!' : 'FIRE TEST'}</span>
            </button>
          </div>
        </div>

        {/* Full 4x5 Interactive Evo Armory Image — Hover & Click Any Gun directly */}
        <div
          className="relative w-full max-w-[760px] mx-auto aspect-[652/371] rounded-xl border border-purple-500/45 overflow-hidden bg-black shadow-[0_0_32px_rgba(168,85,247,0.28)]"
          onMouseLeave={() => setHoveredHotspotId(null)}
        >
          <img
            src="/assets/aistudio/image_54d250e9.png"
            alt="Free Fire Interactive 20-Gun Evo Armory"
            className="w-full h-full object-cover select-none"
          />

          {FREE_FIRE_GUN_HOTSPOTS.map((gun) => {
            const mapped = items[gun.portalIndex % items.length];
            if (!mapped) return null;
            const isHovered = hoveredHotspotId === gun.id;
            const isFlashing = muzzleFlashId === gun.id;
            const isSelected = !hoveredHotspotId && selectedItem?.id === mapped.id && gun.portalIndex < 12 && FREE_FIRE_GUN_HOTSPOTS.findIndex((g) => g.portalIndex === selectedIndex) === FREE_FIRE_GUN_HOTSPOTS.indexOf(gun);
            const lit = isHovered || isFlashing || isSelected;
            const glowColor = isFlashing ? '#fbbf24' : isHovered ? '#f43f5e' : '#c084fc';

            return (
              <button
                key={gun.id}
                type="button"
                data-testid={`freefire-gun-${gun.id}`}
                aria-label={`${gun.label} (${gun.subLabel}) — ${mapped.name}`}
                onMouseEnter={() => setHoveredHotspotId(gun.id)}
                onFocus={() => setHoveredHotspotId(gun.id)}
                onClick={() => triggerGunFire(gun.id, gun.portalIndex)}
                className="absolute rounded-md transition-all duration-150 cursor-pointer flex flex-col justify-between p-1"
                style={{
                  left: `${gun.left}%`,
                  top: `${gun.top}%`,
                  width: `${gun.width}%`,
                  height: `${gun.height}%`,
                  zIndex: isHovered || isFlashing ? 30 : 10,
                  borderWidth: lit ? '2px' : '1px',
                  borderStyle: 'solid',
                  borderColor: lit ? glowColor : 'rgba(168, 85, 247, 0.14)',
                  transform: isHovered ? 'scale(1.03)' : 'scale(1)',
                  backgroundColor: isFlashing
                    ? 'rgba(251, 191, 36, 0.32)'
                    : lit
                      ? 'rgba(168, 85, 247, 0.16)'
                      : 'transparent',
                  boxShadow: lit
                    ? `0 0 24px ${glowColor}, inset 0 0 18px ${glowColor}55`
                    : undefined,
                }}
              >
                {lit && (
                  <>
                    <span className="self-end px-1.5 py-0.5 rounded bg-black/85 font-mono text-[8px] sm:text-[9px] font-bold text-amber-300 border border-amber-400/50">
                      {gun.subLabel}
                    </span>
                    <span
                      className="w-full truncate px-1.5 py-0.5 rounded bg-black/90 border font-mono text-[8px] sm:text-[10px] font-bold text-white text-center"
                      style={{ borderColor: glowColor }}
                    >
                      {mapped.name}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <StageSpotlightDock selectedItem={selectedItem} themeSwatch={themeMeta.swatch} />
    </div>
  );
};
