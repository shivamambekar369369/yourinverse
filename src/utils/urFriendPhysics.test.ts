import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampToViewport,
  computeBodyTiltDeg,
  computeCompanionTarget,
  computeCornerLookTiltDeg,
  computeEyePupilOffset,
  computeIdlePerch,
  isCursorNearCompanion,
  stepSpringFollower,
} from './urFriendPhysics.ts';

test('urFriendPhysics clamps coordinates, protects TopBar, and keeps idle perch in bottom-right corner', () => {
  assert.deepEqual(clampToViewport({ x: -10, y: 1200 }, 1440, 900, 44), {
    x: 44,
    y: 856,
  });

  // Top edge protection keeps UR FRIEND clear of the 56px TopBar
  const topTarget = computeCompanionTarget({ x: 400, y: 10 }, 1440, 900);
  assert.equal(topTarget.y >= 92, true);

  const mid = computeCompanionTarget({ x: 500, y: 400 }, 1440, 900);
  assert.deepEqual(mid, { x: 568, y: 460 });

  const corner = computeCompanionTarget({ x: 1410, y: 870 }, 1440, 900);
  assert.equal(corner.x < 1410, true);
  assert.equal(corner.y < 870, true);

  const mobilePerch = computeIdlePerch(390, 844);
  assert.equal(mobilePerch.x > 300 && mobilePerch.y > 750, true);
  const desktopPerch = computeIdlePerch(1440, 900);
  assert.equal(desktopPerch.x > 1350 && desktopPerch.y > 780, true);
});

test('stepSpringFollower converges smoothly toward target and computes tilt', () => {
  let state = { x: 100, y: 100, vx: 0, vy: 0 };
  const target = { x: 300, y: 200 };

  for (let i = 0; i < 90; i++) {
    state = stepSpringFollower(state, target, 1 / 60);
  }

  assert.equal(Math.abs(state.x - target.x) < 2, true);
  assert.equal(Math.abs(state.y - target.y) < 2, true);

  assert.equal(computeBodyTiltDeg(1000, 18), 18);
  assert.equal(computeBodyTiltDeg(-1000, 18), -18);
  assert.equal(computeBodyTiltDeg(0, 18), 0);
  assert.equal(computeCornerLookTiltDeg({ x: 1380, y: 820 }, { x: 100, y: 200 }, 10), -10);
});

test('computeEyePupilOffset tracks cursor direction within maxRadius and proximity detects pet zone', () => {
  const right = computeEyePupilOffset({ x: 100, y: 100 }, { x: 400, y: 100 }, 4);
  assert.equal(right.x, 4);
  assert.equal(Math.abs(right.y) < 0.001, true);

  const zero = computeEyePupilOffset({ x: 100, y: 100 }, { x: 100, y: 100 }, 4);
  assert.deepEqual(zero, { x: 0, y: 0 });

  assert.equal(isCursorNearCompanion({ x: 100, y: 100 }, { x: 120, y: 120 }, 56), true);
  assert.equal(isCursorNearCompanion({ x: 100, y: 100 }, { x: 300, y: 300 }, 56), false);
});
