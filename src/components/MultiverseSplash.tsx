import React, { useEffect, useRef, useState } from 'react';

interface MultiverseSplashProps {
  durationMs?: number;
  onComplete: () => void;
}

// Full universal glow palette matching every dimension inside UR INVERSE
const UNIVERSAL_COLORS = [
  '#ffffff', // UR Notes (White)
  '#38bdf8', // UR Seniors / Mentors (Blue)
  '#f9a8d4', // UR Supers (Baby Pink)
  '#fb923c', // UR BioNotes / TREAT (Orange)
  '#c084fc', // UR Stuffs (Purple)
  '#34d399', // UR Clubs (Green)
  '#facc15', // UR Exchange (Yellow)
  '#e6d5b8', // UR Opinions (Beige)
  '#f87171', // UR PLACE (Red)
  '#f43f8e', // UR CRUSH (Crimson Pink)
  '#22d3ee', // UR TOOLS (Cyan)
  '#a855f7', // UR Core (Violet)
];

interface WarpStar {
  x: number;
  y: number;
  z: number;
  prevZ: number;
  color: string;
  size: number;
  flashPhase: number;
  flashSpeed: number;
  isBright: boolean;
}

interface SpeedLine {
  angle: number;
  distRatio: number;
  speed: number;
  length: number;
  color: string;
  alpha: number;
  width: number;
}

interface WormholeRing {
  z: number;
  color: string;
  tilt: number;
  spin: number;
}

interface Shockwave {
  triggerAt: number;
  color: string;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export const MultiverseSplash: React.FC<MultiverseSplashProps> = ({
  durationMs = 4000,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const nebulaLayerRef = useRef<HTMLDivElement | null>(null);
  const titleStageRef = useRef<HTMLDivElement | null>(null);

  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [phase, setPhase] = useState<'warp' | 'reveal' | 'exit'>('warp');

  const triggerComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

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

    const starCount = prefersReducedMotion ? 70 : 210;
    const stars: WarpStar[] = Array.from({ length: starCount }, (_, i) => {
      const z = 80 + Math.random() * 1720;
      return {
        x: (Math.random() - 0.5) * 2600,
        y: (Math.random() - 0.5) * 1800,
        z,
        prevZ: z,
        color: UNIVERSAL_COLORS[i % UNIVERSAL_COLORS.length],
        size: 1.1 + Math.random() * 2.3,
        flashPhase: Math.random() * Math.PI * 2,
        flashSpeed: 8 + Math.random() * 14,
        isBright: i % 5 === 0,
      };
    });

    const speedLineCount = prefersReducedMotion ? 0 : 72;
    const speedLines: SpeedLine[] = Array.from({ length: speedLineCount }, (_, i) => ({
      angle: (i / speedLineCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08,
      distRatio: 0.14 + Math.random() * 0.72,
      speed: 0.9 + Math.random() * 1.45,
      length: 0.14 + Math.random() * 0.28,
      color: UNIVERSAL_COLORS[(i * 3) % UNIVERSAL_COLORS.length],
      alpha: 0.28 + Math.random() * 0.55,
      width: 0.9 + Math.random() * 1.8,
    }));

    const rings: WormholeRing[] = Array.from({ length: 10 }, (_, i) => ({
      z: 160 + i * 190,
      color: UNIVERSAL_COLORS[(i * 2) % UNIVERSAL_COLORS.length],
      tilt: (i % 2 === 0 ? 1 : -1) * 0.16 * ((i % 3) + 1),
      spin: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 4) * 0.16),
    }));

    const shockwaves: Shockwave[] = [
      { triggerAt: 0.22, color: '#38bdf8' },
      { triggerAt: 0.44, color: '#f43f8e' },
      { triggerAt: 0.58, color: '#c084fc' },
    ];

    const startMs = performance.now();
    let rafId = 0;

    const hardTimer = window.setTimeout(() => {
      triggerComplete();
    }, durationMs + 60);

    const tick = (now: number) => {
      const elapsed = now - startMs;
      const t = Math.min(elapsed / durationMs, 1);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${t})`;
      }

      if (t >= 0.85) {
        setPhase((prev) => (prev === 'exit' ? prev : 'exit'));
      } else if (t >= 0.48) {
        setPhase((prev) => (prev === 'reveal' ? prev : 'reveal'));
      }

      // Warp intensity curve: ramps fast -> peaks during time-travel core -> brakes into UR INVERSE
      const warpIntensity = prefersReducedMotion
        ? 0.08
        : t < 0.48
          ? easeInOutQuad(t / 0.48)
          : Math.max(0, 1 - easeOutCubic((t - 0.48) / 0.44));

      // Multi-harmonic camera shake during high-speed warp
      const shakeAmp = prefersReducedMotion ? 0 : warpIntensity * warpIntensity * 11;
      const sec = elapsed * 0.001;
      const shakeX =
        shakeAmp > 0.15
          ? (Math.sin(sec * 47) * 0.55 + Math.cos(sec * 73) * 0.45) * shakeAmp
          : 0;
      const shakeY =
        shakeAmp > 0.15
          ? (Math.cos(sec * 53) * 0.55 + Math.sin(sec * 89) * 0.45) * shakeAmp
          : 0;
      const rollAngle =
        prefersReducedMotion || warpIntensity < 0.05
          ? 0
          : Math.sin(sec * 11.5) * 0.022 * warpIntensity;

      if (nebulaLayerRef.current) {
        const nebScale = 1 + warpIntensity * 0.14;
        nebulaLayerRef.current.style.transform = `translate3d(${shakeX * 0.55}px, ${shakeY * 0.55}px, 0) scale(${nebScale})`;
      }
      if (titleStageRef.current && !prefersReducedMotion) {
        titleStageRef.current.style.transform = `translate3d(${shakeX * 0.32}px, ${shakeY * 0.32}px, 0)`;
      }

      if (ctx) {
        ctx.clearRect(0, 0, width, height);

        const cx = width / 2 + shakeX;
        const cy = height / 2 + shakeY;
        // Dynamic FOV punch widens perspective during peak hyper-jump
        const fov = Math.min(width, height) * (0.78 + warpIntensity * 0.36);
        const maxRadius = Math.hypot(width, height) * 0.62;
        const warpSpeed = prefersReducedMotion ? 3 : 8 + warpIntensity * 88;

        ctx.save();
        if (rollAngle !== 0) {
          ctx.translate(cx, cy);
          ctx.rotate(rollAngle);
          ctx.translate(-cx, -cy);
        }

        // Additive blending for intense universal light & speed glow
        ctx.globalCompositeOperation = 'lighter';

        // 1. Expanding Multiverse Dimension Rings
        if (!prefersReducedMotion) {
          for (let i = 0; i < rings.length; i++) {
            const ring = rings[i];
            ring.z -= warpSpeed * 0.72;
            if (ring.z < 35) {
              ring.z = 1920;
            }
            const scale = fov / ring.z;
            const rx = 250 * scale;
            const ry = 152 * scale;
            if (rx > 10 && rx < maxRadius * 1.45) {
              const alpha =
                Math.min(0.42, Math.max(0.03, (1 - ring.z / 1920) * 0.48)) *
                (0.35 + warpIntensity * 0.65) *
                (1 - Math.max(0, (t - 0.8) / 0.2));
              if (alpha > 0.01) {
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(ring.tilt + sec * ring.spin);
                ctx.strokeStyle = ring.color;
                ctx.globalAlpha = alpha;
                ctx.lineWidth = Math.max(1, 2.3 * scale);
                ctx.beginPath();
                ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            }
          }
        }

        // 2. Time-Travel Shockwave Pulses across dimensions
        if (!prefersReducedMotion) {
          for (let i = 0; i < shockwaves.length; i++) {
            const sw = shockwaves[i];
            const age = t - sw.triggerAt;
            if (age > 0 && age < 0.34) {
              const norm = age / 0.34;
              const radius = easeOutCubic(norm) * maxRadius * 1.1;
              const alpha = (1 - norm) * 0.55;
              ctx.strokeStyle = sw.color;
              ctx.globalAlpha = alpha;
              ctx.lineWidth = Math.max(1.5, (1 - norm) * 14);
              ctx.beginPath();
              ctx.arc(cx, cy, radius, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }

        // 3. Peripheral High-Velocity Speed Lines (cinema hyperspace feel)
        if (!prefersReducedMotion && warpIntensity > 0.06) {
          for (let i = 0; i < speedLines.length; i++) {
            const line = speedLines[i];
            line.distRatio += 0.022 * line.speed * (0.35 + warpIntensity * 1.4);
            if (line.distRatio > 1.25) {
              line.distRatio = 0.1 + Math.random() * 0.22;
            }
            const rInner = line.distRatio * maxRadius;
            const rOuter = (line.distRatio + line.length * (0.35 + warpIntensity)) * maxRadius;
            const cos = Math.cos(line.angle);
            const sin = Math.sin(line.angle);

            ctx.strokeStyle = line.color;
            ctx.globalAlpha =
              line.alpha * warpIntensity * Math.min(1, line.distRatio * 2.2) * (1 - Math.max(0, (t - 0.82) / 0.18));
            ctx.lineWidth = line.width * (0.7 + warpIntensity * 0.9);
            ctx.beginPath();
            ctx.moveTo(cx + cos * rInner, cy + sin * rInner);
            ctx.lineTo(cx + cos * rOuter, cy + sin * rOuter);
            ctx.stroke();
          }
        }

        // 4. 3D Hyperspace Stars + Starburst Flashing Flares
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          s.prevZ = s.z;
          s.z -= warpSpeed;
          if (s.z <= 12) {
            s.x = (Math.random() - 0.5) * 2600;
            s.y = (Math.random() - 0.5) * 1800;
            s.z = 1780;
            s.prevZ = 1780;
          }

          const sx = cx + (s.x / s.z) * fov;
          const sy = cy + (s.y / s.z) * fov;
          // Stretch motion streak artificially during peak warp for hyper-speed look
          const trailZ = Math.min(1820, s.prevZ + warpSpeed * (0.65 + warpIntensity * 2.1));
          const px = cx + (s.x / trailZ) * fov;
          const py = cy + (s.y / trailZ) * fov;

          if (sx < -80 || sx > width + 80 || sy < -80 || sy > height + 80) {
            continue;
          }

          const depthFactor = Math.min(1, Math.max(0.12, 1 - s.z / 1780));
          // High-frequency twinkling / flashing star shimmer
          const flash = prefersReducedMotion
            ? 0.85
            : 0.48 + 0.52 * Math.sin(sec * s.flashSpeed + s.flashPhase);
          const starAlpha = depthFactor * (0.55 + 0.45 * flash) * (1 - Math.max(0, (t - 0.88) / 0.12));

          ctx.strokeStyle = s.color;
          ctx.fillStyle = s.color;
          ctx.globalAlpha = starAlpha;
          ctx.lineWidth = Math.max(1, s.size * (0.55 + depthFactor * 1.25));
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          // Bright white-hot star head
          const headRadius = Math.max(0.9, s.size * depthFactor * (0.75 + flash * 0.55));
          ctx.beginPath();
          ctx.arc(sx, sy, headRadius, 0, Math.PI * 2);
          ctx.fill();

          // Starburst flash cross-spikes on bright / close stars
          if (!prefersReducedMotion && (s.isBright || depthFactor > 0.72) && flash > 0.72) {
            const spike = headRadius * (4.2 + flash * 4.5);
            ctx.strokeStyle = '#ffffff';
            ctx.globalAlpha = starAlpha * 0.75;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(sx - spike, sy);
            ctx.lineTo(sx + spike, sy);
            ctx.moveTo(sx, sy - spike);
            ctx.lineTo(sx, sy + spike);
            ctx.stroke();
          }
        }

        // 5. Arrival Singularity Flash at t ~ 0.54 (as warp snaps into UR INVERSE title)
        if (!prefersReducedMotion && t >= 0.48 && t <= 0.68) {
          const flashNorm = 1 - Math.abs(t - 0.56) / 0.12;
          if (flashNorm > 0) {
            ctx.fillStyle = `rgba(216, 180, 254, ${flashNorm * 0.22})`;
            ctx.globalAlpha = 1;
            ctx.fillRect(0, 0, width, height);
          }
        }

        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }

      if (t >= 1) {
        triggerComplete();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(hardTimer);
      window.removeEventListener('resize', resize);
    };
  }, [durationMs]);

  const titleVisible = phase === 'reveal' || phase === 'exit';
  const exiting = phase === 'exit';

  return (
    <div
      data-testid="multiverse-splash"
      className="fixed inset-0 z-50 bg-black text-white overflow-hidden select-none flex flex-col items-center justify-center transition-opacity duration-500"
      style={{ opacity: exiting ? 0 : 1 }}
    >
      {/* Universal Multi-Hue Cosmic Nebula Layer (synced with camera shake parallax) */}
      <div
        ref={nebulaLayerRef}
        className="pointer-events-none absolute -inset-12 will-change-transform"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(192,132,252,0.34) 0%, rgba(56,189,248,0.18) 22%, rgba(244,63,142,0.12) 42%, rgba(251,146,60,0.06) 60%, rgba(0,0,0,0) 76%), radial-gradient(circle at 22% 28%, rgba(34,211,238,0.14) 0%, transparent 45%), radial-gradient(circle at 78% 72%, rgba(52,211,153,0.12) 0%, transparent 45%)',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Cinema Top & Bottom Letterbox Vignettes */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-28"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.9), rgba(0,0,0,0))' }}
      />
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 h-32"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.94), rgba(0,0,0,0))' }}
      />

      {/* Center Cinematic Title Reveal */}
      <div ref={titleStageRef} className="relative z-10 px-6 text-center max-w-3xl will-change-transform">
        <p
          className="font-mono text-[11px] sm:text-xs tracking-[0.36em] uppercase text-cyan-300 transition-all duration-500"
          style={{
            opacity: titleVisible ? 1 : 0.85,
            transform: titleVisible ? 'translateY(0)' : 'translateY(6px)',
            textShadow: '0 0 22px rgba(34, 211, 238, 0.7)',
          }}
        >
          {phase === 'warp' ? 'Jumping Across Universes' : 'Entering The Multiverse'}
        </p>

        <h1
          className="mt-4 font-display text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-wide transition-all duration-700 ease-out"
          style={{
            opacity: titleVisible ? 1 : 0.16,
            transform: exiting
              ? 'scale(1.07)'
              : titleVisible
                ? 'scale(1)'
                : 'scale(0.8)',
          }}
        >
          <span
            className="glow-text-white"
            style={{ textShadow: '0 0 32px rgba(255,255,255,0.75)' }}
          >
            UR
          </span>{' '}
          <span
            className="glow-text-violet"
            style={{
              textShadow:
                '0 0 42px rgba(192,132,252,0.92), 0 0 90px rgba(168,85,247,0.65), 0 0 130px rgba(56,189,248,0.35)',
            }}
          >
            INVERSE
          </span>
        </h1>

        <p
          className="mt-4 font-mono text-xs sm:text-sm tracking-[0.24em] text-neutral-200 transition-all duration-700 delay-75"
          style={{
            opacity: titleVisible ? 1 : 0,
            transform: titleVisible ? 'translateY(0)' : 'translateY(10px)',
            textShadow: '0 0 16px rgba(168, 85, 247, 0.5)',
          }}
        >
          THE GRID · MULTIVERSE OF UR WEBSITES
        </p>
      </div>

      {/* Bottom Cinema Progress Rail + Subtle Skip */}
      <div className="fixed bottom-6 inset-x-6 sm:inset-x-10 z-20 flex items-center justify-between gap-4">
        <div className="flex-1 max-w-xs h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left rounded-full"
            style={{
              background: 'linear-gradient(90deg, #38bdf8, #c084fc, #f43f8e, #facc15)',
              transform: 'scaleX(0)',
            }}
          />
        </div>

        <button
          type="button"
          onClick={triggerComplete}
          className="text-xs font-mono text-neutral-400 hover:text-white transition cursor-pointer px-2.5 py-1 rounded-md border border-white/10 bg-black/70 whitespace-nowrap"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
};
