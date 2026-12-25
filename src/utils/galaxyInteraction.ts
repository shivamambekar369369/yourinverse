import type { UpcomingProject, URPortal } from '../types/academic';
import { sanitizeHttpUrl } from './cmsContent';

export type GalaxyTargetItem =
  | { kind: 'portal'; item: URPortal }
  | { kind: 'upcoming'; item: UpcomingProject };

export interface Point2D {
  x: number;
  y: number;
}

export interface GalaxyCameraPose {
  x: number;
  y: number;
  z: number;
  fov: number;
}

export type PlanetClickAction =
  | { action: 'launch'; id: string; url: string; portal: URPortal }
  | { action: 'select'; id: string };

/**
 * Returns true when pointer down -> pointer up stayed within click jitter tolerance
 * so dragging to orbit the 3D galaxy never triggers a planet redirect.
 */
export function isPlanetClickGesture(
  down: Point2D,
  up: Point2D,
  thresholdPx = 6
): boolean {
  const dx = up.x - down.x;
  const dy = up.y - down.y;
  return dx * dx + dy * dy <= thresholdPx * thresholdPx;
}

/**
 * Decides whether clicking an orbiting galaxy node should redirect to the live portal
 * or simply spotlight the upcoming project in the dock.
 */
export function getPlanetClickAction(target: GalaxyTargetItem): PlanetClickAction {
  if (target.kind === 'portal') {
    const safeUrl = sanitizeHttpUrl(target.item.url);
    if (safeUrl && safeUrl !== '#') {
      return {
        action: 'launch',
        id: target.item.id,
        url: safeUrl,
        portal: { ...target.item, url: safeUrl },
      };
    }
  }
  return {
    action: 'select',
    id: target.item.id,
  };
}

/**
 * Default framing poses for standard embedded vs. maximized full-screen 3D galaxy views.
 */
export function getGalaxyCameraPose(isMaximized: boolean): GalaxyCameraPose {
  if (isMaximized) {
    return { x: 0, y: 14.5, z: 36, fov: 48 };
  }
  return { x: 0, y: 16.5, z: 39, fov: 48 };
}

export interface GalaxyOrbitModeInput {
  isMaximized: boolean;
  isCoarseOrMobile: boolean;
  touchOrbitEnabled: boolean;
}

/**
 * Allows vertical page scrolling on mobile/touch when the 3D galaxy is embedded
 * by keeping OrbitControls touch capture disabled until the user maximizes or
 * explicitly toggles Orbit mode.
 */
export function shouldEnableGalaxyTouchOrbit({
  isMaximized,
  isCoarseOrMobile,
  touchOrbitEnabled,
}: GalaxyOrbitModeInput): boolean {
  if (isMaximized) return true;
  if (!isCoarseOrMobile) return true;
  return touchOrbitEnabled;
}

export type TouchGestureKind = 'undecided' | 'orbit' | 'scroll';

/**
 * Classifies a 1-finger touch drag on the embedded mobile 3D galaxy once movement
 * passes `thresholdPx`: horizontal/diagonal drags orbit the 3D scene while
 * predominantly vertical swipes yield to native 120fps page scrolling.
 */
export function classifyTouchGesture(
  dx: number,
  dy: number,
  thresholdPx = 8
): TouchGestureKind {
  if (Math.hypot(dx, dy) < thresholdPx) return 'undecided';
  if (Math.abs(dx) > Math.abs(dy) * 1.15) return 'orbit';
  return 'scroll';
}

/**
 * Frame-rate independent exponential smoothing factor so animations feel identical
 * at 60Hz, 90Hz, 120Hz, and 144Hz.
 */
export function dampAlpha(lambda: number, dtSeconds: number): number {
  const clampedDt = Math.max(0, Math.min(dtSeconds, 0.05));
  return 1 - Math.exp(-lambda * clampedDt);
}

export interface OrbitVelocity {
  az: number;
  pol: number;
}

/**
 * Applies smooth exponential decay to camera orbit inertia velocity.
 */
export function stepOrbitInertia(
  vel: OrbitVelocity,
  dtSeconds: number,
  damping = 6.5
): OrbitVelocity {
  const clampedDt = Math.max(0, Math.min(dtSeconds, 0.05));
  const decay = Math.exp(-damping * clampedDt);
  const az = vel.az * decay;
  const pol = vel.pol * decay;
  return {
    az: Math.abs(az) < 1e-4 ? 0 : az,
    pol: Math.abs(pol) < 1e-4 ? 0 : pol,
  };
}
