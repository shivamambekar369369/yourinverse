import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_UNIVERSE_THEME_ID,
  FEATURED_DOOMSDAY_THEME_ID,
  INTERACTIVE_UNIVERSE_THEMES,
  UNIVERSE_THEME_CATEGORY_LABELS,
  filterUniverseThemesByCategory,
  getDefaultUniverseThemeId,
  getUniverseThemeById,
  isDoomsdayTakeoverActive,
  normalizeUniverseThemeId,
} from './interactiveThemes.ts';

describe('interactiveThemes curated 8-theme specification', () => {
  it('defines strictly the 8 curated interactive universe themes', () => {
    assert.equal(INTERACTIVE_UNIVERSE_THEMES.length, 8);
    const ids = INTERACTIVE_UNIVERSE_THEMES.map((t) => t.id);
    assert.deepEqual(ids, [
      'piano-studio',
      'jarvis-hud',
      'marvel-doomsday',
      'anime-naruto',
      'free-fire-evo',
      'gta-vi',
      'santa-christmas',
      'new-year',
    ]);
    assert.equal(ids.includes(DEFAULT_UNIVERSE_THEME_ID), false);
  });

  it('activates Avengers Doomsday as main default strictly before Dec 18, 2026 6:00 AM and reverts to 3D Galaxy after', () => {
    const beforeWindow = new Date(2026, 11, 17, 18, 30, 0);
    const justBeforeEnd = new Date(2026, 11, 18, 5, 59, 59);
    const exactCutoff = new Date(2026, 11, 18, 6, 0, 0);
    const afterCutoff = new Date(2026, 11, 18, 9, 0, 0);

    assert.equal(isDoomsdayTakeoverActive(beforeWindow), true);
    assert.equal(isDoomsdayTakeoverActive(justBeforeEnd), true);
    assert.equal(isDoomsdayTakeoverActive(exactCutoff), false);
    assert.equal(isDoomsdayTakeoverActive(afterCutoff), false);

    assert.equal(getDefaultUniverseThemeId(beforeWindow), FEATURED_DOOMSDAY_THEME_ID);
    assert.equal(getDefaultUniverseThemeId(justBeforeEnd), FEATURED_DOOMSDAY_THEME_ID);
    assert.equal(getDefaultUniverseThemeId(exactCutoff), DEFAULT_UNIVERSE_THEME_ID);
    assert.equal(getDefaultUniverseThemeId(afterCutoff), DEFAULT_UNIVERSE_THEME_ID);
  });

  it('populates every category cleanly and supports category filtering', () => {
    const categories = ['music', 'tech', 'pop-gaming', 'holiday'] as const;
    for (const cat of categories) {
      assert.ok(UNIVERSE_THEME_CATEGORY_LABELS[cat]);
      const items = filterUniverseThemesByCategory(cat);
      assert.ok(items.length > 0, `expected themes in category ${cat}`);
    }
    assert.equal(filterUniverseThemesByCategory('all').length, 8);
    assert.equal(filterUniverseThemesByCategory('holiday').length, 2);
  });

  it('normalizes valid, legacy removed, and invalid theme IDs safely', () => {
    assert.equal(normalizeUniverseThemeId('piano-studio'), 'piano-studio');
    assert.equal(normalizeUniverseThemeId('jarvis-hud'), 'jarvis-hud');
    assert.equal(normalizeUniverseThemeId('marvel-doomsday'), 'marvel-doomsday');
    assert.equal(normalizeUniverseThemeId('anime-naruto'), 'anime-naruto');
    assert.equal(normalizeUniverseThemeId('free-fire-evo'), 'free-fire-evo');
    assert.equal(normalizeUniverseThemeId('gta-vi'), 'gta-vi');
    assert.equal(normalizeUniverseThemeId('santa-christmas'), 'santa-christmas');
    assert.equal(normalizeUniverseThemeId('new-year'), 'new-year');
    assert.equal(normalizeUniverseThemeId(DEFAULT_UNIVERSE_THEME_ID), DEFAULT_UNIVERSE_THEME_ID);

    // Removed themes gracefully fall back to Classic 3D Galaxy
    assert.equal(normalizeUniverseThemeId('gym-iron-rack'), DEFAULT_UNIVERSE_THEME_ID);
    assert.equal(normalizeUniverseThemeId('color-splash-studio'), DEFAULT_UNIVERSE_THEME_ID);
    assert.equal(normalizeUniverseThemeId(null), DEFAULT_UNIVERSE_THEME_ID);

    assert.equal(getUniverseThemeById(DEFAULT_UNIVERSE_THEME_ID), null);
    assert.equal(getUniverseThemeById('gta-vi')?.name, 'GTA VI: Vice City');
    assert.equal(getUniverseThemeById('santa-christmas')?.name, "Santa's Christmas Gift Drop");
    assert.equal(getUniverseThemeById('new-year')?.name, 'New Year 2027: Midnight Finale');
  });
});
