import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyTouchGesture,
  dampAlpha,
  getGalaxyCameraPose,
  getPlanetClickAction,
  isPlanetClickGesture,
  shouldEnableGalaxyTouchOrbit,
  stepOrbitInertia,
} from './galaxyInteraction';
import type { UpcomingProject, URPortal } from '../types/academic';

const samplePortal: URPortal = {
  id: 'ur-notes',
  name: 'UR Notes',
  subtitle: 'Clean lecture notes',
  url: 'https://urnotes.example.com',
  category: 'Study Materials',
  description: 'Notes hub',
  highlights: ['Fast PDFs'],
  glowTheme: 'blue',
  accentColor: '#38bdf8',
  dimensionCode: 'D-01',
};

const sampleUpcoming: UpcomingProject = {
  id: 'ur-love',
  name: 'UR LOVE',
  tagline: 'Interactive wishes',
  eta: 'Coming Soon',
  description: 'Love web pages',
  glowTheme: 'pink',
  accentColor: '#ec4899',
};

test('isPlanetClickGesture accepts taps within threshold and rejects orbit drags', () => {
  assert.equal(isPlanetClickGesture({ x: 100, y: 100 }, { x: 103, y: 104 }), true);
  assert.equal(isPlanetClickGesture({ x: 100, y: 100 }, { x: 106, y: 100 }), true);
  assert.equal(isPlanetClickGesture({ x: 100, y: 100 }, { x: 107, y: 100 }), false);
  assert.equal(isPlanetClickGesture({ x: 100, y: 100 }, { x: 120, y: 130 }), false);
});

test('getPlanetClickAction returns launch for live portals with valid URLs', () => {
  const result = getPlanetClickAction({ kind: 'portal', item: samplePortal });
  assert.equal(result.action, 'launch');
  assert.equal(result.id, 'ur-notes');
  if (result.action === 'launch') {
    assert.equal(result.url, 'https://urnotes.example.com/');
  }
});

test('getPlanetClickAction sanitizes unsafe portal URLs and falls back to select', () => {
  const unsafePortal: URPortal = { ...samplePortal, url: 'javascript:alert(1)' };
  const result = getPlanetClickAction({ kind: 'portal', item: unsafePortal });
  assert.deepEqual(result, { action: 'select', id: 'ur-notes' });
});

test('getPlanetClickAction returns select for upcoming planets without redirecting', () => {
  const result = getPlanetClickAction({ kind: 'upcoming', item: sampleUpcoming });
  assert.deepEqual(result, { action: 'select', id: 'ur-love' });
});

test('getGalaxyCameraPose frames closer when maximized', () => {
  const normal = getGalaxyCameraPose(false);
  const full = getGalaxyCameraPose(true);
  assert.ok(full.z < normal.z);
  assert.equal(full.fov, normal.fov);
});

test('shouldEnableGalaxyTouchOrbit yields embedded mobile drag to page scroll unless orbit mode or maximized', () => {
  assert.equal(
    shouldEnableGalaxyTouchOrbit({ isMaximized: false, isCoarseOrMobile: true, touchOrbitEnabled: false }),
    false
  );
  assert.equal(
    shouldEnableGalaxyTouchOrbit({ isMaximized: false, isCoarseOrMobile: true, touchOrbitEnabled: true }),
    true
  );
  assert.equal(
    shouldEnableGalaxyTouchOrbit({ isMaximized: true, isCoarseOrMobile: true, touchOrbitEnabled: false }),
    true
  );
  assert.equal(
    shouldEnableGalaxyTouchOrbit({ isMaximized: false, isCoarseOrMobile: false, touchOrbitEnabled: false }),
    true
  );
});

test('classifyTouchGesture separates undecided jitter, vertical scroll, and horizontal orbit drags', () => {
  assert.equal(classifyTouchGesture(3, 4), 'undecided');
  assert.equal(classifyTouchGesture(0, 18), 'scroll');
  assert.equal(classifyTouchGesture(8, 12), 'scroll');
  assert.equal(classifyTouchGesture(10, 10), 'scroll');
  assert.equal(classifyTouchGesture(14, 10), 'orbit');
  assert.equal(classifyTouchGesture(-22, 6), 'orbit');
});

test('dampAlpha delivers identical smoothing at 60Hz and 120Hz and clamps huge dt spikes', () => {
  const step60 = 1 - dampAlpha(8, 1 / 60);
  const step120Twice = Math.pow(1 - dampAlpha(8, 1 / 120), 2);
  assert.ok(Math.abs(step60 - step120Twice) < 1e-12);
  assert.equal(dampAlpha(8, 0), 0);
  assert.equal(dampAlpha(8, -1), 0);
  assert.equal(dampAlpha(8, 10), dampAlpha(8, 0.05));
});

test('stepOrbitInertia decays velocity smoothly and snaps tiny residuals to zero', () => {
  const decayed = stepOrbitInertia({ az: 2.0, pol: -1.0 }, 0.016, 6.5);
  assert.ok(decayed.az > 0 && decayed.az < 2.0);
  assert.ok(decayed.pol < 0 && decayed.pol > -1.0);
  const settled = stepOrbitInertia({ az: 0.00009, pol: -0.00005 }, 0.016, 6.5);
  assert.deepEqual(settled, { az: 0, pol: 0 });
});
