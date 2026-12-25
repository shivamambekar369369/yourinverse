import React from 'react';

const GOLD_SPARKLES = [
  { left: '6%', top: '18%', size: 4, dur: '6.5s', delay: '0s', color: '#fde047' },
  { left: '16%', top: '64%', size: 5, dur: '8.2s', delay: '1.1s', color: '#f5c542' },
  { left: '29%', top: '32%', size: 3, dur: '7.1s', delay: '2.2s', color: '#fef9c3' },
  { left: '42%', top: '76%', size: 4, dur: '9s', delay: '0.6s', color: '#c084fc' },
  { left: '57%', top: '24%', size: 5, dur: '7.8s', delay: '1.9s', color: '#f5c542' },
  { left: '69%', top: '58%', size: 4, dur: '8.6s', delay: '0.4s', color: '#fde047' },
  { left: '81%', top: '36%', size: 5, dur: '7.4s', delay: '2.6s', color: '#fef9c3' },
  { left: '92%', top: '72%', size: 4, dur: '8.8s', delay: '1.4s', color: '#c084fc' },
];

export const NewYearAmbientBackdrop: React.FC = () => (
  <div
    data-testid="new-year-ambient-backdrop"
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
  >
    {/* Slow Parallax Midnight Fireworks Skyline */}
    <img
      src="/src/assets/images/new_year_backdrop_1798025676547.jpg"
      alt=""
      referrerPolicy="no-referrer"
      className="new-year-sky-drift absolute inset-0 w-full h-full object-cover opacity-[0.34]"
    />

    {/* Royal Midnight Navy to Champagne Gold Readability Scrim */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 16%, rgba(245, 197, 66, 0.14) 0%, rgba(192, 132, 252, 0.08) 32%, rgba(7, 9, 26, 0.84) 70%, rgba(4, 6, 18, 0.94) 100%)',
      }}
    />

    {/* Floating Champagne & Violet Sparkle Particles */}
    {GOLD_SPARKLES.map((s, idx) => (
      <span
        key={idx}
        className="new-year-sparkle-float absolute rounded-full"
        style={{
          left: s.left,
          top: s.top,
          width: `${s.size}px`,
          height: `${s.size}px`,
          backgroundColor: s.color,
          boxShadow: `0 0 12px ${s.color}`,
          animationDuration: s.dur,
          animationDelay: s.delay,
        }}
      />
    ))}
  </div>
);
