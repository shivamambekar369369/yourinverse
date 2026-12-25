import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FREE_FIRE_GUN_HOTSPOTS,
  GTA_VI_CHARACTER_HOTSPOTS,
  MARVEL_CHARACTER_HOTSPOTS,
  NARUTO_CHARACTER_HOTSPOTS,
  type InteractiveHotspot,
} from './stageHotspots.ts';

function assertHotspotsValid(list: InteractiveHotspot[], name: string) {
  assert.ok(list.length >= 12, `${name} should define at least 12 hotspots`);
  const coveredPortalIndices = new Set<number>();
  for (const spot of list) {
    assert.ok(spot.label.trim().length > 0, `${spot.id} missing label`);
    assert.ok(spot.left >= 0 && spot.left < 100, `${spot.id} invalid left`);
    assert.ok(spot.top >= 0 && spot.top < 100, `${spot.id} invalid top`);
    assert.ok(spot.left + spot.width <= 100.5, `${spot.id} exceeds width 100%`);
    assert.ok(spot.top + spot.height <= 100.5, `${spot.id} exceeds height 100%`);
    assert.ok(spot.portalIndex >= 0 && spot.portalIndex < 12, `${spot.id} portalIndex out of bounds`);
    coveredPortalIndices.add(spot.portalIndex);
  }
  assert.equal(coveredPortalIndices.size, 12, `${name} must cover all 12 portals`);
}

describe('stageHotspots interactive region definitions', () => {
  it('maps all 20 Free Fire armory guns cleanly to all 12 portals', () => {
    assert.equal(FREE_FIRE_GUN_HOTSPOTS.length, 20);
    assertHotspotsValid(FREE_FIRE_GUN_HOTSPOTS, 'FREE_FIRE_GUN_HOTSPOTS');
  });

  it('maps 12 Naruto characters directly in Konoha artwork to all 12 portals', () => {
    assert.equal(NARUTO_CHARACTER_HOTSPOTS.length, 12);
    assertHotspotsValid(NARUTO_CHARACTER_HOTSPOTS, 'NARUTO_CHARACTER_HOTSPOTS');
  });

  it('maps 12 Marvel Avengers: Doomsday characters in poster to all 12 portals', () => {
    assert.equal(MARVEL_CHARACTER_HOTSPOTS.length, 12);
    assertHotspotsValid(MARVEL_CHARACTER_HOTSPOTS, 'MARVEL_CHARACTER_HOTSPOTS');
  });

  it('maps 12 GTA VI Vice City cast & landmarks in poster to all 12 portals', () => {
    assert.equal(GTA_VI_CHARACTER_HOTSPOTS.length, 12);
    assertHotspotsValid(GTA_VI_CHARACTER_HOTSPOTS, 'GTA_VI_CHARACTER_HOTSPOTS');
  });
});
