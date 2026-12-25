import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Orbit, X } from 'lucide-react';
import type { URPortal } from '../types/academic';
import { sanitizeHttpUrl } from '../utils/cmsContent';
import { inferGlowColor } from '../utils/glowStyles';

interface PortalTransitionOverlayProps {
  portal: URPortal;
  durationMs?: number;
  onCancel: () => void;
}

interface StarStreak {
  angle: number;
  z: number;
  speed: number;
  radialSpread: number;
  width: number;
  color: string;
}

interface VortexFilament {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
  color: string;
}

export const PortalTransitionOverlay: React.FC<PortalTransitionOverlayProps> = ({
  portal,
  durationMs = 2400,
  onCancel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const percentRef = useRef<HTMLSpanElement | null>(null);
  const apertureRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const redirectedRef = useRef(false);

  const [phase, setPhase] = useState<'locking' | 'wormhole' | 'jumping'>('locking');
  const [showFallbackLink, setShowFallbackLink] = useState(false);

  const glow = inferGlowColor(portal.glowTheme, portal.accentColor);
  const safeUrl = sanitizeHttpUrl(portal.url);
  const displayHost = safeUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;

    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 720;
    const dpr = prefersReducedMotion ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 720;
      if (!canvas || !ctx) return;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = [glow.hex, '#ffffff', '#c084fc', '#38bdf8', '#f472b6'];

    const starStreaks: StarStreak[] = Array.from(
      { length: prefersReducedMotion ? 32 : 110 },
      (_, i) => ({
        angle: ((i * 137.5) % 360) * (Math.PI / 180) + Math.random() * 0.14,
        z: 0.08 + Math.random() * 0.92,
        speed: 0.48 + Math.random() * 0.95,
        radialSpread: 0.38 + Math.random() * 0.72,
        width: 1.0 + Math.random() * 1.9,
        color: palette[i % palette.length],
      })
    );

    const filaments: VortexFilament[] = Array.from(
      { length: prefersReducedMotion ? 24 : 96 },
      (_, i) => ({
        angle: (i / 96) * Math.PI * 2 + Math.random() * 0.35,
        radius: 0.14 + Math.random() * 0.88,
        speed: 0.7 + Math.random() * 1.35,
        size: 1.2 + Math.random() * 2.1,
        alpha: 0.35 + Math.random() * 0.6,
        color: palette[i % palette.length],
      })
    );

    const startMs = performance.now();
    let rafId = 0;

    const performRedirect = () => {
      if (redirectedRef.current) return;
      redirectedRef.current = true;
      setPhase('jumping');
      if (safeUrl && safeUrl !== '#') {
        window.location.assign(safeUrl);
      }
    };

    const redirectTimer = window.setTimeout(performRedirect, durationMs);
    const fallbackTimer = window.setTimeout(() => {
      setShowFallbackLink(true);
    }, durationMs + 550);

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - startMs);
      const t = Math.max(0, Math.min(elapsed / durationMs, 1));
      const easeIn = Math.pow(t, 1.55);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${t})`;
      }
      if (percentRef.current) {
        percentRef.current.textContent = `${Math.round(t * 100)}%`;
      }
      if (apertureRef.current && !prefersReducedMotion) {
        const scale = 0.92 + Math.sin(t * Math.PI) * 0.14 + Math.max(0, t - 0.82) * 1.35;
        apertureRef.current.style.transform = `scale(${scale.toFixed(3)})`;
      }
      if (flashRef.current && !prefersReducedMotion) {
        const flashOpacity = t > 0.82 ? Math.min(0.42, ((t - 0.82) / 0.18) * 0.42) : 0;
        flashRef.current.style.opacity = flashOpacity.toFixed(3);
      }

      if (t >= 0.78) {
        setPhase((prev) => (prev === 'jumping' ? prev : 'jumping'));
      } else if (t >= 0.32) {
        setPhase((prev) => (prev === 'wormhole' ? prev : 'wormhole'));
      }

      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        const cx = width / 2;
        const cy = height / 2;
        const maxR = Math.hypot(width, height) * 0.58;
        const sec = elapsed * 0.001;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1. Multi-stage concentric dimensional shockwaves
        const ringCount = 7;
        for (let r = 0; r < ringCount; r++) {
          const cycle = (t * 2.1 + r / ringCount) % 1;
          const radius = 56 + Math.pow(cycle, 1.35) * maxR * 0.92;
          const alpha = (1 - cycle) * (0.28 + easeIn * 0.36);
          ctx.strokeStyle = r % 2 === 0 ? glow.hex : '#c084fc';
          ctx.globalAlpha = alpha;
          ctx.lineWidth = Math.max(1.2, (1 - cycle) * 4.8);
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 2. Rotating octagonal dimensional aperture reticle
        if (!prefersReducedMotion) {
          for (let layer = 0; layer < 2; layer++) {
            const sides = 8;
            const polyRadius = (92 + layer * 48) * (1 + easeIn * 0.42);
            const rot = sec * (layer === 0 ? 1.15 : -0.85) + t * 1.4;
            ctx.strokeStyle = layer === 0 ? glow.hex : '#38bdf8';
            ctx.globalAlpha = 0.24 + easeIn * 0.25;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let s = 0; s <= sides; s++) {
              const theta = rot + (s / sides) * Math.PI * 2;
              const px = cx + Math.cos(theta) * polyRadius;
              const py = cy + Math.sin(theta) * polyRadius;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        }

        // 3. Radial 3D depth hyperspace streaks accelerating past camera
        if (!prefersReducedMotion) {
          for (let i = 0; i < starStreaks.length; i++) {
            const s = starStreaks[i];
            s.z -= 0.013 * s.speed * (0.7 + easeIn * 3.1);
            if (s.z <= 0.04) {
              s.z = 0.95 + Math.random() * 0.08;
            }
            const perspective1 = (1 - s.z) * s.radialSpread;
            const tailZ = Math.min(1.05, s.z + 0.08 + easeIn * 0.16);
            const perspective2 = Math.max(0.02, (1 - tailZ) * s.radialSpread);
            const rOuter = perspective1 * maxR;
            const rInner = perspective2 * maxR;

            const x1 = cx + Math.cos(s.angle) * rInner;
            const y1 = cy + Math.sin(s.angle) * rInner;
            const x2 = cx + Math.cos(s.angle) * rOuter;
            const y2 = cy + Math.sin(s.angle) * rOuter;

            ctx.strokeStyle = s.color;
            ctx.globalAlpha = Math.min(0.95, (1 - s.z) * 0.92);
            ctx.lineWidth = s.width * (0.65 + (1 - s.z) * 1.35);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }

          // 4. Swirling orbital wormhole filaments
          for (let i = 0; i < filaments.length; i++) {
            const f = filaments[i];
            f.angle += 0.028 * f.speed * (1 + easeIn * 2.4);
            f.radius += 0.01 * f.speed * (0.35 + easeIn * 1.9);
            if (f.radius > 1.2) {
              f.radius = 0.1 + Math.random() * 0.18;
            }
            const r1 = f.radius * maxR * 0.72;
            const r2 = (f.radius + 0.045 + easeIn * 0.09) * maxR * 0.72;
            const x1 = cx + Math.cos(f.angle) * r1;
            const y1 = cy + Math.sin(f.angle) * r1;
            const x2 = cx + Math.cos(f.angle + 0.08) * r2;
            const y2 = cy + Math.sin(f.angle + 0.08) * r2;

            ctx.strokeStyle = f.color;
            ctx.globalAlpha = f.alpha * Math.min(1, f.radius * 2) * 0.78;
            ctx.lineWidth = f.size;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }

        // 5. Center singularity bloom
        const coreR = 84 + Math.sin(sec * 8) * 7 + easeIn * 54;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR * 2.3);
        grad.addColorStop(0, '#ffffffaa');
        grad.addColorStop(0.24, `${glow.hex}99`);
        grad.addColorStop(0.55, `${glow.hex}26`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(redirectTimer);
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('resize', resize);
    };
  }, [durationMs, glow.hex, safeUrl]);

  return (
    <div
      data-testid="portal-transition-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Entering ${portal.name} portal`}
      className="fixed inset-0 z-[70] bg-black text-white flex flex-col items-center justify-center overflow-hidden select-none"
    >
      {/* Dimensional Glow Backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${glow.softBgRgba} 0%, rgba(168, 85, 247, 0.16) 34%, rgba(0, 0, 0, 0.96) 76%)`,
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Final Jump Bloom Overlay */}
      <div
        ref={flashRef}
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background: `radial-gradient(circle at 50% 50%, #ffffff, ${glow.hex} 45%, transparent 80%)`,
        }}
      />

      {/* Center Portal Aperture Card */}
      <div
        ref={apertureRef}
        className="relative z-10 px-6 text-center max-w-xl flex flex-col items-center will-change-transform"
      >
        <div className="relative w-32 h-32 flex items-center justify-center mb-6">
          <div
            className="absolute inset-0 rounded-full border-2 border-dashed animate-spin"
            style={{
              borderColor: `${glow.hex}aa`,
              animationDuration: '2.8s',
              boxShadow: `0 0 42px ${glow.shadowRgba}`,
            }}
          />
          <div
            className="absolute inset-2.5 rounded-full border-2 animate-spin"
            style={{
              borderTopColor: glow.hex,
              borderRightColor: '#c084fc',
              borderBottomColor: 'rgba(255, 255, 255, 0.25)',
              borderLeftColor: 'rgba(255, 255, 255, 0.25)',
              animationDuration: '1.35s',
              animationDirection: 'reverse',
            }}
          />
          <div
            className="absolute inset-5 rounded-full border animate-spin"
            style={{
              borderTopColor: 'rgba(255, 255, 255, 0.14)',
              borderRightColor: 'rgba(255, 255, 255, 0.14)',
              borderBottomColor: '#ffffff',
              borderLeftColor: 'rgba(255, 255, 255, 0.14)',
              animationDuration: '0.95s',
            }}
          />
          <div
            className="w-16 h-16 rounded-full border flex items-center justify-center bg-black/90"
            style={{
              borderColor: glow.hex,
              boxShadow: `0 0 32px ${glow.shadowRgba}`,
            }}
          >
            <Orbit className="w-7 h-7" style={{ color: glow.hex }} />
          </div>
        </div>

        <p
          className="font-mono text-[11px] tracking-[0.28em] uppercase"
          style={{ color: glow.hex }}
        >
          {portal.dimensionCode} ·{' '}
          {phase === 'locking'
            ? 'LOCKING COORDINATES'
            : phase === 'wormhole'
              ? 'OPENING WORMHOLE'
              : 'INITIATING JUMP'}
        </p>

        <h2
          className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight"
          style={{
            color: '#ffffff',
            textShadow: `0 0 36px ${glow.shadowRgba}`,
          }}
        >
          {portal.name}
        </h2>

        <p className="mt-1.5 text-sm text-neutral-300">{portal.subtitle}</p>

        <div className="mt-3 flex items-center gap-2">
          <span className="font-mono text-xs px-3 py-1 rounded-lg border border-white/15 bg-black/80 text-neutral-300">
            {displayHost}
          </span>
          <span
            ref={percentRef}
            className="font-mono text-xs font-semibold tabular-nums px-2.5 py-1 rounded-lg border border-white/15 bg-black/80"
            style={{ color: glow.hex }}
          >
            0%
          </span>
        </div>

        {showFallbackLink && safeUrl !== '#' && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href={safeUrl}
              target="_top"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold bg-black hover:bg-neutral-950 transition"
              style={{ borderColor: glow.hex, color: glow.hex }}
            >
              <span>Continue to {portal.name}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* Bottom Progress Bar + Cancel */}
      <div className="fixed bottom-6 inset-x-6 sm:inset-x-10 z-20 flex items-center justify-between gap-4">
        <div className="flex-1 max-w-sm h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            ref={progressRef}
            className="h-full w-full origin-left rounded-full"
            style={{
              background: `linear-gradient(90deg, ${glow.hex}, #c084fc, #ffffff)`,
              transform: 'scaleX(0)',
            }}
          />
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-300 hover:text-white transition cursor-pointer px-3 py-1.5 rounded-lg border border-white/15 bg-black/85"
        >
          <X className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>
      </div>
    </div>
  );
};
