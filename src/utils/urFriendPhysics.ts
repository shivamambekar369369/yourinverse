export interface Vec2 {
  x: number;
  y: number;
}

export interface CompanionKinematicsState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function clampToViewport(
  pos: Vec2,
  viewportWidth: number,
  viewportHeight: number,
  margin = 44,
  topMargin = margin
): Vec2 {
  const maxX = Math.max(margin, viewportWidth - margin);
  const maxY = Math.max(topMargin, viewportHeight - margin);
  return {
    x: clamp(pos.x, margin, maxX),
    y: clamp(pos.y, topMargin, maxY),
  };
}

/**
 * Computes UR FRIEND's default resting perch: bottom-right on desktop, and
 * top-right below the TopBar on narrow mobile viewports so it stays clear of the 3D Galaxy Launch dock.
 */
export function computeIdlePerch(viewportWidth: number, viewportHeight: number): Vec2 {
  const offsetX = viewportWidth < 640 ? 48 : 58;
  const offsetY = viewportWidth < 640 ? 64 : 74;
  return clampToViewport(
    { x: viewportWidth - offsetX, y: viewportHeight - offsetY },
    viewportWidth,
    viewportHeight,
    44,
    92
  );
}

/**
 * Computes a comfortable companion resting target offset from the cursor
 * so UR FRIEND hovers near the pointer without covering the click target or TopBar.
 */
export function computeCompanionTarget(
  cursor: Vec2,
  viewportWidth: number,
  viewportHeight: number,
  offset: Vec2 = { x: 68, y: 60 }
): Vec2 {
  const flipX = cursor.x + offset.x > viewportWidth - 54 ? -offset.x : offset.x;
  const flipY = cursor.y + offset.y > viewportHeight - 64 ? -offset.y : offset.y;
  return clampToViewport(
    { x: cursor.x + flipX, y: cursor.y + flipY },
    viewportWidth,
    viewportHeight,
    46,
    92
  );
}

/**
 * Advances spring-damper physics one frame (dtSeconds clamped for stability).
 */
export function stepSpringFollower(
  state: CompanionKinematicsState,
  target: Vec2,
  dtSeconds: number,
  stiffness = 78,
  damping = 14
): CompanionKinematicsState {
  const dt = clamp(dtSeconds, 0.001, 0.05);
  const dx = target.x - state.x;
  const dy = target.y - state.y;

  const ax = dx * stiffness - state.vx * damping;
  const ay = dy * stiffness - state.vy * damping;

  const vx = state.vx + ax * dt;
  const vy = state.vy + ay * dt;

  return {
    x: state.x + vx * dt,
    y: state.y + vy * dt,
    vx,
    vy,
  };
}

/**
 * Maps cursor delta relative to companion center into clamped pupil offsets inside the visor.
 */
export function computeEyePupilOffset(
  companionCenter: Vec2,
  cursor: Vec2,
  maxRadius = 4.2
): Vec2 {
  const dx = cursor.x - companionCenter.x;
  const dy = cursor.y - companionCenter.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.001) return { x: 0, y: 0 };

  const scale = Math.min(1, dist / 140) * maxRadius;
  return {
    x: (dx / dist) * scale,
    y: (dy / dist) * scale,
  };
}

/**
 * Computes aerodynamic lean/bank angle in degrees from horizontal velocity.
 */
export function computeBodyTiltDeg(vx: number, maxTiltDeg = 18): number {
  return clamp(vx * 0.032, -maxTiltDeg, maxTiltDeg);
}

/**
 * Computes subtle head/body lean toward the cursor while anchored in the bottom-right corner.
 */
export function computeCornerLookTiltDeg(
  companionCenter: Vec2,
  cursor: Vec2,
  maxTiltDeg = 10
): number {
  const dx = cursor.x - companionCenter.x;
  return clamp((dx / 650) * maxTiltDeg, -maxTiltDeg, maxTiltDeg);
}

/**
 * Checks whether the cursor is close enough to "pet" / interact directly with UR FRIEND.
 */
export function isCursorNearCompanion(
  companionCenter: Vec2,
  cursor: Vec2,
  thresholdPx = 56
): boolean {
  return Math.hypot(cursor.x - companionCenter.x, cursor.y - companionCenter.y) <= thresholdPx;
}
