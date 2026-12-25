import React, { useState } from 'react';
import { Music2 } from 'lucide-react';
import {
  StageHeaderBar,
  StageSpotlightDock,
  type InteractiveStageCommonProps,
} from './StageSpotlightDock';

const PIANO_NOTE_NAMES = [
  'C4',
  'D4',
  'E4',
  'F4',
  'G4',
  'A4',
  'B4',
  'C5',
  'D5',
  'E5',
  'F5',
  'G5',
];

const BLACK_KEY_PATTERN = [
  { label: 'C#4', afterWhiteIdx: 0 },
  { label: 'D#4', afterWhiteIdx: 1 },
  { label: 'F#4', afterWhiteIdx: 3 },
  { label: 'G#4', afterWhiteIdx: 4 },
  { label: 'A#4', afterWhiteIdx: 5 },
  { label: 'C#5', afterWhiteIdx: 7 },
  { label: 'D#5', afterWhiteIdx: 8 },
];

export const MusicUniverseStage: React.FC<InteractiveStageCommonProps> = ({
  themeMeta,
  items,
  selectedId,
  onSelectItem,
  isMuted,
  onToggleMute,
  onOpenThemes,
}) => {
  const [pressedIdx, setPressedIdx] = useState<number | null>(null);
  const selectedItem = items.find((i) => i.id === selectedId) || items[0] || null;

  const triggerIdx = (idx: number) => {
    const target = items[idx % items.length];
    if (!target) return;
    setPressedIdx(idx);
    onSelectItem(target, idx);
    window.setTimeout(() => {
      setPressedIdx((curr) => (curr === idx ? null : curr));
    }, 260);
  };

  const whiteKeys = items.slice(0, 12);

  return (
    <div
      data-testid="interactive-stage-piano-studio"
      className="w-full rounded-2xl border overflow-hidden flex flex-col justify-between"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
        boxShadow: '0 0 36px rgba(234, 179, 8, 0.16)',
      }}
    >
      <StageHeaderBar
        themeMeta={themeMeta}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onOpenThemes={onOpenThemes}
        rightExtra={
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-amber-300">
            <Music2 className="w-3.5 h-3.5" />
            <span>C4 – G5 GRAND</span>
          </span>
        }
      />

      {/* Piano Lid & Keyboard Bed */}
      <div className="p-4 sm:p-6 bg-gradient-to-b from-[#17131d] via-[#0c0a10] to-[#060508]">
        {/* Felt Red Fallboard Accent */}
        <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-rose-900 via-rose-600 to-rose-900 mb-3 opacity-85" />
        <p className="sm:hidden font-mono text-[10px] text-amber-300/80 mb-2">
          Swipe keys horizontally to reach all 12 portals →
        </p>

        <div className="relative overflow-x-auto pb-2">
          <div className="relative flex min-w-[680px] h-52 sm:h-60 select-none gap-1">
            {whiteKeys.map((item, idx) => {
              const isSelected = selectedItem?.id === item.id;
              const isPressed = pressedIdx === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`piano-key-${item.id}`}
                  onClick={() => triggerIdx(idx)}
                  className="relative flex-1 rounded-b-xl border-x border-b flex flex-col items-center justify-between py-3 px-1 transition-all duration-100 cursor-pointer"
                  style={{
                    background: isPressed
                      ? 'linear-gradient(180deg, #fde68a 0%, #facc15 100%)'
                      : isSelected
                        ? 'linear-gradient(180deg, #fefce8 0%, #fef08a 100%)'
                        : 'linear-gradient(180deg, #ffffff 0%, #e5e7eb 100%)',
                    borderColor: isSelected ? item.hex : '#9ca3af',
                    transform: isPressed ? 'translateY(4px)' : 'translateY(0px)',
                    boxShadow: isSelected
                      ? `0 6px 22px ${item.hex}66, inset 0 -4px 0 rgba(0,0,0,0.18)`
                      : 'inset 0 -5px 0 rgba(0,0,0,0.16)',
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full mt-24 sm:mt-28 shrink-0"
                    style={{ backgroundColor: item.hex }}
                  />
                  <div className="text-center w-full">
                    <p className="font-mono text-[10px] font-bold text-neutral-700">
                      {PIANO_NOTE_NAMES[idx]}
                    </p>
                    <p className="text-[10px] font-extrabold text-neutral-950 truncate px-0.5 leading-tight mt-0.5">
                      {item.name.replace(/^UR\s+/i, '')}
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Staggered Ebony Black Keys Overlay */}
            {BLACK_KEY_PATTERN.map((bk, bIdx) => {
              if (bk.afterWhiteIdx >= whiteKeys.length - 1) return null;
              const pctLeft = ((bk.afterWhiteIdx + 0.68) / whiteKeys.length) * 100;
              const mappedItem = items[(bk.afterWhiteIdx + 5) % items.length];
              return (
                <button
                  key={bk.label}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerIdx(bIdx + 12);
                  }}
                  title={`${bk.label} · ${mappedItem?.name || ''}`}
                  className="absolute top-0 h-[56%] w-[4.4%] rounded-b-lg border border-neutral-800 bg-gradient-to-b from-neutral-800 via-neutral-950 to-black hover:from-neutral-700 active:translate-y-1 transition-transform flex flex-col items-center justify-end pb-2 z-10 cursor-pointer shadow-lg"
                  style={{ left: `${pctLeft}%` }}
                >
                  <span className="font-mono text-[9px] text-amber-300/80">{bk.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <StageSpotlightDock selectedItem={selectedItem} themeSwatch={themeMeta.swatch} />
    </div>
  );
};
