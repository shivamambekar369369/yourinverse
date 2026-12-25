import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  clamp,
  computeCornerLookTiltDeg,
  computeEyePupilOffset,
  computeIdlePerch,
  isCursorNearCompanion,
  stepSpringFollower,
  type CompanionKinematicsState,
  type Vec2,
} from '../utils/urFriendPhysics';
import { pickFreshStudentLine } from '../utils/urFriendMemes';
import { registerCompanionTap } from '../utils/urFriendSecret';

interface UrFriendCompanionProps {
  hidden?: boolean;
  onTripleTap?: () => void;
}

export const UrFriendCompanion: React.FC<UrFriendCompanionProps> = ({
  hidden = false,
  onTripleTap,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bodyTiltRef = useRef<HTMLDivElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const thrusterRef = useRef<SVGPathElement | null>(null);

  const [isBlinking, setIsBlinking] = useState(false);
  const [isHappy, setIsHappy] = useState(false);
  const [isNearCursor, setIsNearCursor] = useState(false);
  const [accentHex, setAccentHex] = useState('#a855f7');
  const [reactionText, setReactionText] = useState<string | null>(null);

  const cursorRef = useRef<Vec2>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.72 : 900,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.68 : 560,
  });
  const initialPerch =
    typeof window !== 'undefined'
      ? computeIdlePerch(window.innerWidth || 1280, window.innerHeight || 720)
      : { x: 1100, y: 680 };
  const kinematicsRef = useRef<CompanionKinematicsState>({
    x: initialPerch.x,
    y: initialPerch.y,
    vx: 0,
    vy: 0,
  });
  const hasPointerMovedRef = useRef(false);
  const isHoveringPortalRef = useRef(false);
  const happyUntilRef = useRef(0);
  const spinDegRef = useRef(0);
  const spinVelRef = useRef(0);
  const reactionTimerRef = useRef<number | null>(null);
  const lastMemeIndexRef = useRef<number | null>(null);
  const seenMemeIndicesRef = useRef<number[]>([]);
  const tapTimestampsRef = useRef<number[]>([]);

  const showBriefReaction = useCallback((text: string, durationMs = 4600) => {
    setReactionText(text);
    if (reactionTimerRef.current !== null) {
      window.clearTimeout(reactionTimerRef.current);
    }
    reactionTimerRef.current = window.setTimeout(() => {
      setReactionText(null);
      reactionTimerRef.current = null;
    }, durationMs);
  }, []);

  const triggerMemeDrop = useCallback(
    (spin = false) => {
      const picked = pickFreshStudentLine(
        seenMemeIndicesRef.current,
        lastMemeIndexRef.current
      );
      lastMemeIndexRef.current = picked.index;
      seenMemeIndicesRef.current = picked.seenIndices;
      if (spin) {
        happyUntilRef.current = performance.now() + 950;
        spinVelRef.current = 720;
        setIsHappy(true);
      }
      showBriefReaction(picked.text, 4800);
    },
    [showBriefReaction]
  );

  // Natural periodic eye blink
  useEffect(() => {
    if (hidden) return;
    let blinkTimeout: number | null = null;
    let cancelled = false;

    const scheduleBlink = () => {
      const waitMs = 2800 + Math.random() * 2600;
      blinkTimeout = window.setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(true);
        window.setTimeout(() => {
          if (!cancelled) setIsBlinking(false);
        }, 135);
        scheduleBlink();
      }, waitMs);
    };

    scheduleBlink();
    return () => {
      cancelled = true;
      if (blinkTimeout !== null) window.clearTimeout(blinkTimeout);
    };
  }, [hidden]);

  // Periodic fresh student-life Gen-Z texts when idle
  useEffect(() => {
    if (hidden) return;
    let cancelled = false;
    let nextMemeTimeout: number | null = null;

    // Share a fresh student line shortly after entering Home
    const initialTimeout = window.setTimeout(() => {
      if (!cancelled && !isHoveringPortalRef.current && reactionTimerRef.current === null) {
        triggerMemeDrop(false);
      }
    }, 2400);

    const scheduleNextMeme = () => {
      const delayMs = 6800 + Math.random() * 3000;
      nextMemeTimeout = window.setTimeout(() => {
        if (cancelled) return;
        if (!isHoveringPortalRef.current && reactionTimerRef.current === null) {
          triggerMemeDrop(false);
        }
        scheduleNextMeme();
      }, delayMs);
    };

    scheduleNextMeme();

    return () => {
      cancelled = true;
      window.clearTimeout(initialTimeout);
      if (nextMemeTimeout !== null) window.clearTimeout(nextMemeTimeout);
    };
  }, [hidden, triggerMemeDrop]);

  // Main physics + eye-tracking + cursor interaction loop (strictly anchored in bottom-right corner)
  useEffect(() => {
    if (hidden) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;

    const handlePointerMove = (e: PointerEvent) => {
      hasPointerMovedRef.current = true;
      cursorRef.current = { x: e.clientX, y: e.clientY };

      const targetEl = e.target as HTMLElement | null;
      const portalAnchor = targetEl?.closest?.('[data-ur-portal-name]') as HTMLElement | null;
      if (portalAnchor) {
        isHoveringPortalRef.current = true;
        const portalColor = portalAnchor.getAttribute('data-ur-portal-color');
        const portalName = portalAnchor.getAttribute('data-ur-portal-name');
        if (portalColor) setAccentHex(portalColor);
        if (portalName && reactionTimerRef.current === null) {
          setReactionText(`Enter ${portalName}?`);
        }
      } else {
        if (isHoveringPortalRef.current) {
          isHoveringPortalRef.current = false;
          if (reactionTimerRef.current === null) {
            setReactionText(null);
          }
        }
        setAccentHex('#a855f7');
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      const k = kinematicsRef.current;

      const near =
        !coarsePointer &&
        hasPointerMovedRef.current &&
        isCursorNearCompanion({ x: k.x, y: k.y }, cursorRef.current, 68);

      setIsNearCursor((prev) => (prev === near ? prev : near));

      const cornerAnchor = computeIdlePerch(vw, vh);
      // Subtle magnetic lean toward cursor while staying strictly anchored in the bottom-right corner
      const target: Vec2 =
        !coarsePointer && hasPointerMovedRef.current
          ? {
              x: cornerAnchor.x + clamp((cursorRef.current.x - cornerAnchor.x) * 0.015, -8, 8),
              y: cornerAnchor.y + clamp((cursorRef.current.y - cornerAnchor.y) * 0.015, -8, 8),
            }
          : cornerAnchor;

      const nextState = prefersReducedMotion
        ? { x: target.x, y: target.y, vx: 0, vy: 0 }
        : stepSpringFollower(k, target, dt, 64, 14);
      kinematicsRef.current = nextState;

      // Hover micro-bob
      const bobY = prefersReducedMotion ? 0 : Math.sin(now * 0.0042) * 3.5;

      // Spin impulse on click/tap
      if (Math.abs(spinVelRef.current) > 4) {
        spinDegRef.current += spinVelRef.current * dt;
        spinVelRef.current *= Math.pow(0.06, dt);
      } else {
        spinDegRef.current *= Math.pow(0.01, dt);
        spinVelRef.current = 0;
      }

      if (happyUntilRef.current > 0 && now > happyUntilRef.current) {
        happyUntilRef.current = 0;
        setIsHappy(false);
      }

      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(${(nextState.x - 34).toFixed(1)}px, ${(
          nextState.y -
          36 +
          bobY
        ).toFixed(1)}px, 0)`;
      }

      const speed = Math.hypot(nextState.vx, nextState.vy);
      const tiltDeg = prefersReducedMotion
        ? 0
        : hasPointerMovedRef.current
          ? computeCornerLookTiltDeg({ x: nextState.x, y: nextState.y }, cursorRef.current, 10)
          : 0;

      if (bodyTiltRef.current) {
        const totalRot = tiltDeg + spinDegRef.current;
        const scale = near || now < happyUntilRef.current ? 1.07 : 1;
        bodyTiltRef.current.style.transform = `rotate(${totalRot.toFixed(2)}deg) scale(${scale})`;
      }

      // Dynamic pupil tracking inside visor
      const pupil = computeEyePupilOffset(
        { x: nextState.x, y: nextState.y },
        cursorRef.current,
        3.8
      );
      if (leftPupilRef.current) {
        leftPupilRef.current.setAttribute(
          'transform',
          `translate(${pupil.x.toFixed(2)}, ${pupil.y.toFixed(2)})`
        );
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.setAttribute(
          'transform',
          `translate(${pupil.x.toFixed(2)}, ${pupil.y.toFixed(2)})`
        );
      }

      // Dynamic thruster plume intensity
      if (thrusterRef.current) {
        const boost = clamp(speed / 550, 0, 1);
        const flameLen = 6 + boost * 13 + Math.sin(now * 0.025) * 1.5;
        thrusterRef.current.setAttribute(
          'd',
          `M 28 54 Q 34 ${(54 + flameLen).toFixed(1)} 40 54 Z`
        );
        thrusterRef.current.setAttribute('opacity', (0.42 + boost * 0.55).toFixed(2));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      if (reactionTimerRef.current !== null) {
        window.clearTimeout(reactionTimerRef.current);
      }
    };
  }, [hidden]);

  const handleCompanionTap = () => {
    if (onTripleTap) {
      const result = registerCompanionTap(tapTimestampsRef.current, Date.now(), 3, 2200);
      tapTimestampsRef.current = result.timestamps;
      if (result.triggered) {
        happyUntilRef.current = performance.now() + 950;
        spinVelRef.current = 900;
        setIsHappy(true);
        showBriefReaction('Unlocked hidden themes ✨', 2400);
        onTripleTap();
        return;
      }
    }
    triggerMemeDrop(true);
  };

  if (hidden) return null;

  return (
    <div
      ref={rootRef}
      data-testid="ur-friend-character"
      aria-label="UR FRIEND interactive cursor companion"
      className="fixed top-0 left-0 z-[55] pointer-events-none select-none will-change-transform"
      style={{
        width: '68px',
      }}
    >
      {/* Contextual Speech / Student Gen-Z Bubble (right-aligned, grows cleanly upward) */}
      {reactionText && (
        <div
          data-testid="ur-friend-bubble"
          className="pointer-events-none absolute bottom-[88px] right-0 w-max max-w-[205px] sm:max-w-[240px] whitespace-normal px-3 py-2 rounded-xl border bg-black/95 text-[11px] leading-snug text-white shadow-2xl"
          style={{
            borderColor: `${accentHex}88`,
            boxShadow: `0 8px 24px rgba(0,0,0,0.85), 0 0 18px ${accentHex}44`,
          }}
        >
          {reactionText}
        </div>
      )}

      {/* Interactive Bottom-Right UR FRIEND Button */}
      <button
        type="button"
        onClick={handleCompanionTap}
        aria-label="UR FRIEND companion — tap for a random student meme"
        className="pointer-events-auto cursor-pointer block bg-transparent border-0 p-0 focus:outline-none"
      >
        <div
          ref={bodyTiltRef}
          className="relative flex flex-col items-center transition-transform duration-75 will-change-transform"
        >
          <svg
            width="68"
            height="68"
            viewBox="0 0 68 68"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              filter: `drop-shadow(0 8px 16px rgba(0, 0, 0, 0.78)) drop-shadow(0 0 14px ${accentHex}55)`,
            }}
          >
            <defs>
              <radialGradient id="urFriendShell" cx="34%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="28%" stopColor="#1e293b" />
                <stop offset="72%" stopColor="#090b12" />
                <stop offset="100%" stopColor="#020307" />
              </radialGradient>

              <linearGradient id="urFriendVisor" x1="16" y1="18" x2="52" y2="46" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#141824" />
                <stop offset="50%" stopColor="#05070c" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              <linearGradient id="urFriendGlassSheen" x1="20" y1="20" x2="42" y2="34" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
                <stop offset="60%" stopColor="rgba(255,255,255,0.06)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>

              <linearGradient id="urFriendPod" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="45%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              <linearGradient id="urFriendFlame" x1="34" y1="54" x2="34" y2="68" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="38%" stopColor={accentHex} />
                <stop offset="100%" stopColor="rgba(168,85,247,0)" />
              </linearGradient>
            </defs>

            {/* Bottom Plasma Thruster Glow */}
            <path
              ref={thrusterRef}
              d="M 28 54 Q 34 62 40 54 Z"
              fill="url(#urFriendFlame)"
              opacity="0.55"
            />

            {/* Top Antenna Sensor */}
            <line x1="34" y1="7" x2="34" y2="14" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
            <circle cx="34" cy="6" r="2.6" fill={accentHex} />
            <circle cx="33.3" cy="5.2" r="0.9" fill="#ffffff" opacity="0.9" />

            {/* Articulated Left & Right Stabilizer Pods */}
            <rect x="6" y="26" width="7" height="16" rx="3.5" fill="url(#urFriendPod)" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
            <rect x="55" y="26" width="7" height="16" rx="3.5" fill="url(#urFriendPod)" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
            <circle cx="9.5" cy="34" r="1.4" fill={accentHex} />
            <circle cx="58.5" cy="34" r="1.4" fill={accentHex} />

            {/* Main 3D-Shaded Chassis Sphere */}
            <ellipse
              cx="34"
              cy="34"
              rx="23"
              ry="21.5"
              fill="url(#urFriendShell)"
              stroke="rgba(255,255,255,0.24)"
              strokeWidth="1"
            />

            {/* Subtle Rim Light Arc */}
            <path
              d="M 16 23 A 20 19 0 0 1 51 22"
              stroke={accentHex}
              strokeWidth="1.2"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />

            {/* Curved Obsidian Visor */}
            <rect
              x="16"
              y="22"
              width="36"
              height="22"
              rx="11"
              fill="url(#urFriendVisor)"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.9"
            />

            {/* Realistic Visor Reflection Sheen */}
            <path
              d="M 21 24.5 C 26 22.8, 36 22.8, 44 25.2 C 37 26.8, 27 26.8, 21 24.5 Z"
              fill="url(#urFriendGlassSheen)"
            />

            {/* Expressive Cursor-Tracking Optics */}
            {isBlinking ? (
              <>
                <line x1="22" y1="33" x2="29.5" y2="33" stroke={accentHex} strokeWidth="2.2" strokeLinecap="round" />
                <line x1="38.5" y1="33" x2="46" y2="33" stroke={accentHex} strokeWidth="2.2" strokeLinecap="round" />
              </>
            ) : isHappy ? (
              <>
                <path d="M 22 34 Q 25.8 29 29.5 34" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                <path d="M 38.5 34 Q 42.2 29 46 34" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              </>
            ) : (
              <>
                <circle cx="25.5" cy="33" r="5.2" fill="rgba(255,255,255,0.06)" />
                <g ref={leftPupilRef}>
                  <circle
                    cx="25.5"
                    cy="33"
                    r={isNearCursor ? 3.5 : 3.0}
                    fill={accentHex}
                  />
                  <circle cx="25.5" cy="33" r="1.5" fill="#ffffff" />
                  <circle cx="24.4" cy="31.7" r="0.85" fill="#ffffff" opacity="0.95" />
                </g>

                <circle cx="42.5" cy="33" r="5.2" fill="rgba(255,255,255,0.06)" />
                <g ref={rightPupilRef}>
                  <circle
                    cx="42.5"
                    cy="33"
                    r={isNearCursor ? 3.5 : 3.0}
                    fill={accentHex}
                  />
                  <circle cx="42.5" cy="33" r="1.5" fill="#ffffff" />
                  <circle cx="41.4" cy="31.7" r="0.85" fill="#ffffff" opacity="0.95" />
                </g>
              </>
            )}

            {/* Lower Chassis Vent Detail */}
            <rect x="28" y="48.5" width="12" height="2.4" rx="1.2" fill="rgba(255,255,255,0.18)" />
          </svg>

          {/* Companion Name Tag */}
          <span
            className="-mt-1 px-2 py-0.5 rounded-md border bg-black/90 font-mono text-[9px] font-semibold tracking-[0.14em] whitespace-nowrap"
            style={{
              borderColor: `${accentHex}66`,
              color: '#f8fafc',
              boxShadow: `0 0 10px ${accentHex}33`,
            }}
          >
            UR FRIEND
          </span>
        </div>
      </button>
    </div>
  );
};
