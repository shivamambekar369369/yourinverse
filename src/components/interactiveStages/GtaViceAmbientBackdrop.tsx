import React from 'react';

const BOKEH_PARTICLES = [
  { left: '12%', top: '24%', size: 6, dur: '9s', delay: '0s', color: '#ff4fa3' },
  { left: '28%', top: '62%', size: 4, dur: '11s', delay: '1.6s', color: '#fb923c' },
  { left: '49%', top: '34%', size: 5, dur: '10s', delay: '0.8s', color: '#f472b6' },
  { left: '68%', top: '72%', size: 6, dur: '12s', delay: '2.1s', color: '#fb923c' },
  { left: '84%', top: '28%', size: 4, dur: '9.5s', delay: '1.1s', color: '#c084fc' },
  { left: '91%', top: '64%', size: 5, dur: '10.5s', delay: '2.7s', color: '#ff4fa3' },
];

export const GtaViceAmbientBackdrop: React.FC = () => (
  <div
    data-testid="gta-vi-ambient-backdrop"
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
  >
    {/* Slow Parallax Vice City Sunset Skyline */}
    <img
      src="/src/assets/images/gta_vice_backdrop_1797508758117.jpg"
      alt=""
      referrerPolicy="no-referrer"
      className="gta-horizon-drift absolute inset-0 w-full h-full object-cover opacity-[0.28]"
    />

    {/* Multi-stop Twilight Plum to Sunset Coral Scrim for crisp WCAG AA readability */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 18%, rgba(255, 79, 163, 0.14) 0%, rgba(251, 146, 60, 0.08) 32%, rgba(18, 7, 34, 0.84) 72%, rgba(12, 4, 24, 0.94) 100%)',
      }}
    />

    {/* Swaying Tropical Palm Silhouettes framing Top Corners */}
    <svg
      viewBox="0 0 280 240"
      className="gta-palm-sway-left absolute -top-6 -left-8 w-56 sm:w-72 h-48 sm:h-64 opacity-45"
      fill="#090312"
    >
      <path d="M10 10 Q95 28 168 84 Q112 68 58 64 Q110 108 152 162 Q94 128 48 102 Q74 156 88 214 Q44 158 18 112 Q8 166 2 228 L0 0 Z" />
      <path d="M22 4 Q124 8 216 42 Q152 44 98 48 Q166 78 228 124 Q158 98 92 84 Z" opacity="0.85" />
    </svg>

    <svg
      viewBox="0 0 280 240"
      className="gta-palm-sway-right absolute -top-6 -right-8 w-56 sm:w-72 h-48 sm:h-64 opacity-45"
      fill="#090312"
    >
      <path d="M270 10 Q185 28 112 84 Q168 68 222 64 Q170 108 128 162 Q186 128 232 102 Q206 156 192 214 Q236 158 262 112 Q272 166 278 228 L280 0 Z" />
      <path d="M258 4 Q156 8 64 42 Q128 44 182 48 Q114 78 52 124 Q122 98 188 84 Z" opacity="0.85" />
    </svg>

    {/* Warm Sunset Bokeh Shimmer */}
    {BOKEH_PARTICLES.map((p, idx) => (
      <span
        key={idx}
        className="gta-bokeh-float absolute rounded-full blur-[1px]"
        style={{
          left: p.left,
          top: p.top,
          width: `${p.size}px`,
          height: `${p.size}px`,
          backgroundColor: p.color,
          animationDuration: p.dur,
          animationDelay: p.delay,
        }}
      />
    ))}
  </div>
);
