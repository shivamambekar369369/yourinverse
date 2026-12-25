import React, { useEffect, useState } from 'react';
import { Flame, Sparkles, Star } from 'lucide-react';
import { computeNewYearCountdown } from '../../utils/newYearCountdown';
import {
  StageHeaderBar,
  StageSpotlightDock,
  type InteractiveStageCommonProps,
} from './StageSpotlightDock';

interface FireworkBurst {
  id: number;
  left: string;
  top: string;
  color: string;
}

const CONFETTI_SPECKS = [
  { left: '8%', dur: '8.2s', delay: '0s', color: '#f5c542', w: 5, h: 10 },
  { left: '19%', dur: '9.4s', delay: '1.2s', color: '#fef08a', w: 4, h: 8 },
  { left: '31%', dur: '7.8s', delay: '2.4s', color: '#c084fc', w: 5, h: 9 },
  { left: '44%', dur: '8.9s', delay: '0.6s', color: '#f5c542', w: 4, h: 10 },
  { left: '58%', dur: '9.1s', delay: '1.9s', color: '#ffffff', w: 4, h: 8 },
  { left: '71%', dur: '8.4s', delay: '3.1s', color: '#fbbf24', w: 5, h: 10 },
  { left: '83%', dur: '7.6s', delay: '0.9s', color: '#c084fc', w: 4, h: 8 },
  { left: '93%', dur: '9.2s', delay: '2.2s', color: '#fde047', w: 5, h: 9 },
];

const BURST_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export const NewYearStage: React.FC<InteractiveStageCommonProps> = ({
  themeMeta,
  items,
  selectedId,
  onSelectItem,
  isMuted,
  onToggleMute,
  onOpenThemes,
}) => {
  const [countdown, setCountdown] = useState(() => computeNewYearCountdown());
  const [bursts, setBursts] = useState<FireworkBurst[]>([
    { id: 1, left: '22%', top: '28%', color: '#f5c542' },
    { id: 2, left: '76%', top: '24%', color: '#c084fc' },
  ]);
  const [activeId, setActiveId] = useState<string | null>(selectedId);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(computeNewYearCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedItem =
    items.find((i) => i.id === selectedId) ||
    items.find((i) => i.id === activeId) ||
    items[0] ||
    null;

  const spawnBurst = (color: string, leftPercent?: number, topPercent?: number) => {
    const id = Date.now() + Math.floor(Math.random() * 10000);
    const left = `${leftPercent ?? 12 + Math.floor(Math.random() * 76)}%`;
    const top = `${topPercent ?? 14 + Math.floor(Math.random() * 34)}%`;
    setBursts((prev) => [...prev.slice(-5), { id, left, top, color }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1250);
  };

  const launchFinale = () => {
    const colors = ['#f5c542', '#ffffff', '#c084fc', '#fbbf24'];
    [
      { x: 20, y: 24 },
      { x: 45, y: 18 },
      { x: 68, y: 28 },
      { x: 82, y: 20 },
    ].forEach((pos, idx) => {
      window.setTimeout(() => {
        spawnBurst(colors[idx % colors.length], pos.x, pos.y);
      }, idx * 140);
    });
  };

  const handleBeaconClick = (item: (typeof items)[number], idx: number) => {
    setActiveId(item.id);
    const lane = 12 + ((idx % 6) * 15);
    spawnBurst(idx % 2 === 0 ? '#f5c542' : item.hex, lane, 18 + (idx % 3) * 10);
    onSelectItem(item, idx);
  };

  const beaconItems = items.slice(0, 12);

  return (
    <div
      data-testid="interactive-stage-new-year"
      className="w-full rounded-2xl border overflow-hidden flex flex-col justify-between"
      style={{
        backgroundColor: '#06081a',
        borderColor: 'rgba(245, 197, 66, 0.45)',
        boxShadow: '0 0 42px rgba(245, 197, 66, 0.2), 0 0 28px rgba(192, 132, 252, 0.16)',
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
            data-testid="new-year-finale-btn"
            onClick={launchFinale}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-300/60 bg-amber-500/15 text-[11px] font-mono font-bold text-amber-200 hover:bg-amber-500/25 cursor-pointer transition whitespace-nowrap"
          >
            <Flame className="w-3 h-3" />
            <span>Launch Finale</span>
          </button>
        }
      />

      {/* Midnight Skyline Hero + Live Countdown + Firework Burst Sky */}
      <div className="relative overflow-hidden bg-[#050718]">
        <img
          src="/src/assets/images/new_year_card_1798025675167.jpg"
          alt="New Year golden fireworks over city skyline"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,8,26,0.72) 0%, rgba(10,10,32,0.82) 55%, rgba(5,6,18,0.96) 100%)',
          }}
        />

        {/* Falling Champagne Confetti */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {CONFETTI_SPECKS.map((c, idx) => (
            <span
              key={idx}
              className="new-year-confetti absolute -top-4 rounded-[2px] opacity-80"
              style={{
                left: c.left,
                width: `${c.w}px`,
                height: `${c.h}px`,
                backgroundColor: c.color,
                animationDuration: c.dur,
                animationDelay: c.delay,
              }}
            />
          ))}
        </div>

        {/* Active Animated Firework Starbursts */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {bursts.map((burst) => (
            <div
              key={burst.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: burst.left, top: burst.top }}
            >
              {BURST_ANGLES.map((deg) => (
                <span
                  key={deg}
                  className="new-year-ray absolute left-0 top-0 block w-1 h-7 rounded-full origin-bottom"
                  style={{
                    backgroundColor: burst.color,
                    boxShadow: `0 0 10px ${burst.color}`,
                    transform: `rotate(${deg}deg) translateY(-100%)`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Countdown Banner */}
        <div className="relative z-10 px-4 sm:px-6 pt-5 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-[10px] tracking-[0.22em] text-amber-300 font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>MIDNIGHT CELEBRATION · {countdown.targetYear}</span>
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#fffbeb] via-[#f5c542] to-[#e9d5ff] bg-clip-text text-transparent">
              {countdown.isNewYearDay
                ? `Happy New Year ${countdown.targetYear}!`
                : `Countdown to ${countdown.targetYear}`}
            </h3>
            <p className="text-xs text-amber-100/80 max-w-xl">
              Tap any golden firework beacon below to fire a midnight starburst, play a champagne chime, and lock onto a UR portal.
            </p>
          </div>

          <div
            data-testid="new-year-countdown-clock"
            className="inline-flex items-center gap-2 sm:gap-3 px-3.5 py-2.5 rounded-xl border border-amber-300/40 bg-black/65 backdrop-blur-md shrink-0"
            style={{ boxShadow: '0 0 24px rgba(245, 197, 66, 0.2)' }}
          >
            {countdown.isNewYearDay ? (
              <span className="font-display text-sm sm:text-base font-bold text-amber-200 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-300" />
                CHEERS TO {countdown.targetYear}
              </span>
            ) : (
              [
                { value: String(countdown.days).padStart(2, '0'), label: 'DAYS' },
                { value: String(countdown.hours).padStart(2, '0'), label: 'HRS' },
                { value: String(countdown.minutes).padStart(2, '0'), label: 'MIN' },
                { value: String(countdown.seconds).padStart(2, '0'), label: 'SEC' },
              ].map((part) => (
                <div key={part.label} className="text-center min-w-[38px]">
                  <div className="font-mono text-lg sm:text-xl font-bold leading-none text-amber-200">
                    {part.value}
                  </div>
                  <div className="font-mono text-[9px] tracking-[0.16em] text-purple-200/75 mt-1">
                    {part.label}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 12 Interactive Golden Firework Beacon Portals */}
        <div className="relative z-10 px-4 sm:px-6 pb-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {beaconItems.map((item, idx) => {
            const isSelected = selectedItem?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`new-year-beacon-${item.id}`}
                onClick={() => handleBeaconClick(item, idx)}
                className="group relative rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[96px] hover:-translate-y-1"
                style={{
                  background: isSelected
                    ? 'linear-gradient(155deg, rgba(245,197,66,0.22) 0%, rgba(16,12,42,0.9) 60%, rgba(91,33,182,0.28) 100%)'
                    : 'linear-gradient(155deg, rgba(16,14,38,0.84) 0%, rgba(8,10,26,0.92) 100%)',
                  borderColor: isSelected ? '#f5c542' : 'rgba(245, 197, 66, 0.25)',
                  boxShadow: isSelected
                    ? '0 0 24px rgba(245, 197, 66, 0.35), inset 0 0 18px rgba(192, 132, 252, 0.16)'
                    : '0 6px 16px rgba(0, 0, 0, 0.45)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/70 border"
                    style={{
                      color: isSelected ? '#fde047' : item.hex,
                      borderColor: isSelected ? 'rgba(245,197,66,0.6)' : `${item.hex}55`,
                    }}
                  >
                    {item.badge}
                  </span>
                  <Sparkles
                    className={`w-3.5 h-3.5 transition-transform duration-200 group-hover:scale-125 ${
                      isSelected ? 'text-amber-300' : 'text-amber-200/45'
                    }`}
                  />
                </div>

                <div className="mt-3">
                  <p className="font-display text-sm font-bold text-amber-50 truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-purple-200/75 truncate">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <StageSpotlightDock selectedItem={selectedItem} themeSwatch={themeMeta.swatch} />
    </div>
  );
};
