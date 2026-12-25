import React, { useState } from 'react';
import { Gift, RotateCcw, Sparkles } from 'lucide-react';
import {
  StageHeaderBar,
  StageSpotlightDock,
  type InteractiveStageCommonProps,
} from './StageSpotlightDock';

const SNOWFLAKES = [
  { left: '4%', delay: '0s', dur: '7s', size: 4 },
  { left: '11%', delay: '1.8s', dur: '8.5s', size: 5 },
  { left: '19%', delay: '0.6s', dur: '6.5s', size: 3 },
  { left: '27%', delay: '3.1s', dur: '9s', size: 5 },
  { left: '36%', delay: '1.1s', dur: '7.4s', size: 4 },
  { left: '44%', delay: '2.5s', dur: '8.2s', size: 6 },
  { left: '53%', delay: '0.4s', dur: '6.8s', size: 4 },
  { left: '61%', delay: '3.6s', dur: '9.4s', size: 5 },
  { left: '69%', delay: '1.5s', dur: '7.2s', size: 3 },
  { left: '78%', delay: '2.2s', dur: '8.1s', size: 5 },
  { left: '86%', delay: '0.9s', dur: '6.9s', size: 4 },
  { left: '94%', delay: '2.9s', dur: '8.7s', size: 5 },
];

const SKY_FALLING_GIFTS = [
  { left: '16%', delay: '0s', dur: '5.5s', color: '#ef4444', ribbon: '#facc15' },
  { left: '34%', delay: '1.4s', dur: '6.2s', color: '#10b981', ribbon: '#fde047' },
  { left: '52%', delay: '2.7s', dur: '5.8s', color: '#3b82f6', ribbon: '#ffffff' },
  { left: '70%', delay: '0.8s', dur: '6.4s', color: '#a855f7', ribbon: '#facc15' },
  { left: '85%', delay: '3.4s', dur: '5.9s', color: '#f97316', ribbon: '#fef08a' },
];

export const ChristmasUniverseStage: React.FC<InteractiveStageCommonProps> = ({
  themeMeta,
  items,
  selectedId,
  onSelectItem,
  isMuted,
  onToggleMute,
  onOpenThemes,
}) => {
  const [dropWave, setDropWave] = useState(0);
  const [hoveredGiftId, setHoveredGiftId] = useState<string | null>(null);
  const [unwrappedId, setUnwrappedId] = useState<string | null>(null);

  const selectedItem = items.find((i) => i.id === selectedId) || items[0] || null;
  const activeGiftItem =
    items.find((i) => i.id === hoveredGiftId) || selectedItem || items[0] || null;

  const triggerDropWave = () => {
    setDropWave((w) => w + 1);
  };

  const handleGiftClick = (item: (typeof items)[number], idx: number) => {
    setUnwrappedId(item.id);
    onSelectItem(item, idx);
    window.setTimeout(() => {
      setUnwrappedId((curr) => (curr === item.id ? null : curr));
    }, 650);
  };

  const giftItems = items.slice(0, 12);

  return (
    <div
      data-testid="interactive-stage-santa-christmas"
      className="w-full rounded-2xl border overflow-hidden flex flex-col justify-between"
      style={{
        backgroundColor: '#05140d',
        borderColor: 'rgba(239, 68, 68, 0.45)',
        boxShadow: '0 0 42px rgba(239, 68, 68, 0.2), 0 0 28px rgba(34, 197, 94, 0.14)',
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
            data-testid="santa-redrop-btn"
            onClick={triggerDropWave}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-400/50 bg-red-600/20 text-[11px] font-mono font-bold text-amber-300 hover:bg-red-600/35 cursor-pointer transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Drop Gifts</span>
          </button>
        }
      />

      {/* Animated Winter Sky + Flying Santa Sleigh + Dropping Gift Portals */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#041016] via-[#071f17] to-[#0a2a1d] px-4 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
        {/* Winter Full Moon & Northern Aurora Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-5 sm:right-10 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-100 via-yellow-200 to-amber-300 opacity-85"
          style={{ boxShadow: '0 0 42px rgba(254, 240, 138, 0.48)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.22),transparent_70%)]"
        />

        {/* Continuous Falling Snowflakes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {SNOWFLAKES.map((flake, i) => (
            <span
              key={i}
              className="santa-snowflake absolute -top-3 rounded-full bg-white/85"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDuration: flake.dur,
                animationDelay: flake.delay,
              }}
            />
          ))}

          {/* Continuous Background Twinkling Gifts Dropping from Santa's Sleigh */}
          {SKY_FALLING_GIFTS.map((parcel, idx) => (
            <div
              key={idx}
              className="santa-sky-parcel absolute top-10 w-5 h-5 rounded-sm border border-white/50 shadow-lg opacity-85"
              style={{
                left: parcel.left,
                backgroundColor: parcel.color,
                animationDuration: parcel.dur,
                animationDelay: parcel.delay,
              }}
            >
              <span
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1"
                style={{ backgroundColor: parcel.ribbon }}
              />
              <span
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1"
                style={{ backgroundColor: parcel.ribbon }}
              />
            </div>
          ))}
        </div>

        {/* Santa Claus + Reindeer Sleigh Gliding Across Winter Sky */}
        <div className="relative h-28 sm:h-32 overflow-hidden mb-3" aria-hidden="true">
          <div className="santa-sleigh-flight absolute top-1 flex items-center gap-2 select-none">
            <svg viewBox="0 0 320 82" className="w-60 sm:w-80 h-20 drop-shadow-[0_0_18px_rgba(250,204,21,0.55)]">
              {/* Golden Sparkle Trail */}
              <circle cx="14" cy="48" r="2.5" fill="#fde047" opacity="0.7" />
              <circle cx="28" cy="42" r="3" fill="#facc15" opacity="0.85" />
              <circle cx="44" cy="50" r="2" fill="#ffffff" opacity="0.75" />

              {/* Santa Sleigh Body */}
              <path
                d="M52 54 C62 66, 118 66, 134 52 L126 36 L68 38 Z"
                fill="#dc2626"
                stroke="#facc15"
                strokeWidth="2.5"
              />
              {/* Sleigh Gold Runners */}
              <path
                d="M46 66 L142 66 Q152 66 152 56"
                fill="none"
                stroke="#facc15"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <line x1="74" y1="59" x2="74" y2="66" stroke="#facc15" strokeWidth="2.5" />
              <line x1="118" y1="58" x2="118" y2="66" stroke="#facc15" strokeWidth="2.5" />

              {/* Toy Sack Overflowing in Back */}
              <ellipse cx="78" cy="34" rx="16" ry="13" fill="#15803d" stroke="#fde047" strokeWidth="1.5" />
              <rect x="69" y="21" width="9" height="9" fill="#3b82f6" stroke="#fff" strokeWidth="1" />
              <rect x="81" y="20" width="9" height="9" fill="#facc15" stroke="#dc2626" strokeWidth="1" />

              {/* Santa Claus */}
              <circle cx="106" cy="24" r="9" fill="#fed7aa" />
              <path d="M97 26 Q106 39 115 26 Z" fill="#ffffff" />
              <path d="M97 20 Q106 6 116 19 Z" fill="#dc2626" />
              <circle cx="116" cy="14" r="3.2" fill="#ffffff" />
              <rect x="96" y="32" width="20" height="12" rx="4" fill="#dc2626" />

              {/* Golden Reins */}
              <path d="M132 42 Q178 48 220 38" fill="none" stroke="#fde047" strokeWidth="1.4" strokeDasharray="3 2" />
              <path d="M132 42 Q212 52 274 36" fill="none" stroke="#fde047" strokeWidth="1.4" strokeDasharray="3 2" />

              {/* Reindeer 1 */}
              <g transform="translate(198, 22)">
                <ellipse cx="22" cy="24" rx="14" ry="7" fill="#92400e" />
                <circle cx="34" cy="14" r="5" fill="#92400e" />
                <path d="M32 10 L29 2 M35 10 L38 2" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="14" y1="30" x2="10" y2="41" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="29" y1="30" x2="36" y2="40" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
              </g>

              {/* Lead Reindeer Rudolph with Glowing Red Nose */}
              <g transform="translate(254, 18)">
                <ellipse cx="22" cy="24" rx="14" ry="7" fill="#a16207" />
                <circle cx="35" cy="14" r="5.5" fill="#a16207" />
                <circle cx="41" cy="14" r="3.5" fill="#ef4444" />
                <path d="M32 10 L29 1 M36 10 L40 1" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="14" y1="30" x2="9" y2="41" stroke="#854d0e" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="30" y1="30" x2="37" y2="39" stroke="#854d0e" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </svg>
          </div>

          {/* Active Gift Target Status Ribbon */}
          <div className="absolute bottom-0 inset-x-0 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl border border-emerald-400/35 bg-black/55 backdrop-blur-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Gift className="w-4 h-4 text-red-400 shrink-0" />
              <span className="font-mono text-[10px] tracking-widest text-amber-300 font-bold">
                SANTA GIFT DELIVERY
              </span>
              <span className="text-xs font-display font-bold text-white truncate">
                {activeGiftItem?.name}
              </span>
            </div>
            <span className="font-mono text-[10px] text-emerald-300">
              CLICK ANY DROPPED GIFT TO OPEN PORTAL
            </span>
          </div>
        </div>

        {/* 12 Animated Portal Gift Boxes Dropped onto Snowy Drift */}
        <div
          key={dropWave}
          className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 pt-2"
        >
          {giftItems.map((item, idx) => {
            const isSelected = selectedItem?.id === item.id;
            const isHovered = hoveredGiftId === item.id;
            const isJustUnwrapped = unwrappedId === item.id;
            const ribbonHex = isSelected || isHovered ? '#facc15' : '#fef08a';

            return (
              <button
                key={item.id}
                type="button"
                data-testid={`santa-gift-${item.id}`}
                onMouseEnter={() => setHoveredGiftId(item.id)}
                onMouseLeave={() => setHoveredGiftId(null)}
                onClick={() => handleGiftClick(item, idx)}
                className="santa-gift-drop group relative rounded-xl border p-3 pt-4 text-left transition-transform cursor-pointer flex flex-col justify-between min-h-[104px]"
                style={{
                  animationDelay: `${idx * 75}ms`,
                  background: isSelected
                    ? `linear-gradient(155deg, ${item.hex}44 0%, #2a0a10 55%, #071e14 100%)`
                    : `linear-gradient(155deg, ${item.hex}24 0%, #15090d 62%, #061710 100%)`,
                  borderColor: isJustUnwrapped
                    ? '#fde047'
                    : isSelected || isHovered
                      ? item.hex
                      : 'rgba(255, 255, 255, 0.16)',
                  boxShadow:
                    isSelected || isHovered
                      ? `0 0 26px ${item.hex}66, inset 0 0 18px rgba(250, 204, 21, 0.22)`
                      : '0 8px 18px rgba(0, 0, 0, 0.45)',
                  transform: isJustUnwrapped
                    ? 'scale(1.04) translateY(-3px)'
                    : isHovered
                      ? 'translateY(-3px)'
                      : undefined,
                }}
              >
                {/* Vertical & Horizontal Gift Wrap Ribbons */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 right-5 w-2 opacity-65"
                  style={{ backgroundColor: ribbonHex }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-2.5 h-1.5 opacity-65"
                  style={{ backgroundColor: ribbonHex }}
                />

                {/* Gift Bow on Lid */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-2 right-3.5 flex items-center gap-0.5 transition-transform duration-200 ${
                    isHovered || isSelected ? '-translate-y-1 -rotate-6 scale-110' : ''
                  }`}
                >
                  <span
                    className="w-3 h-2.5 rounded-full border border-amber-200"
                    style={{ backgroundColor: '#ef4444' }}
                  />
                  <span
                    className="w-3 h-2.5 rounded-full border border-amber-200 -ml-1"
                    style={{ backgroundColor: '#ef4444' }}
                  />
                </div>

                <div className="relative z-10 flex items-center justify-between gap-2 pr-6">
                  <span
                    className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/75 border"
                    style={{
                      color: item.hex,
                      borderColor: `${item.hex}66`,
                    }}
                  >
                    {isJustUnwrapped ? 'UNWRAPPED!' : item.badge}
                  </span>
                  <Sparkles
                    className={`w-3.5 h-3.5 transition-opacity ${
                      isSelected || isHovered ? 'text-amber-300 opacity-100' : 'text-amber-200/40 opacity-75'
                    }`}
                  />
                </div>

                <div className="relative z-10 mt-3 pr-5">
                  <p className="font-display text-sm font-extrabold text-white truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-emerald-200/80 truncate">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Soft Snow Drift Bottom Sill */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-4 h-2.5 w-full rounded-full bg-gradient-to-r from-emerald-200/20 via-white/45 to-emerald-200/20 blur-[1px]"
        />
      </div>

      <StageSpotlightDock selectedItem={selectedItem} themeSwatch={themeMeta.swatch} />
    </div>
  );
};
