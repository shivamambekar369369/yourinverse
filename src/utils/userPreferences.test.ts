import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_USER_PREFERENCES,
  loadUserPreferences,
  normalizeActiveSem,
  normalizeThemeId,
  normalizeUserName,
  saveUserPreference,
  shouldSkipSplashFromSearch,
  type StorageLike,
} from './userPreferences.ts';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('userPreferences normalizes display name, semester, and theme IDs', () => {
  assert.equal(normalizeUserName('  Shivam  '), 'Shivam');
  assert.equal(normalizeUserName('   '), 'Explorer');
  assert.equal(normalizeUserName(null), 'Explorer');

  assert.equal(normalizeActiveSem(5), 5);
  assert.equal(normalizeActiveSem('3'), 3);
  assert.equal(normalizeActiveSem(99), 1);
  assert.equal(normalizeActiveSem(0), 1);
  assert.equal(normalizeActiveSem('abc'), 1);

  assert.equal(normalizeThemeId('obsidian-gold'), 'obsidian-gold');
  assert.equal(normalizeThemeId('unknown-theme'), 'obsidian-black');
  assert.equal(normalizeThemeId(undefined), 'obsidian-black');
});

test('userPreferences loads Doomsday during Dec 18 takeover window, reverts after 6 AM, and respects manual overrides', () => {
  const beforeDec18Cutoff = new Date(2026, 11, 17, 19, 0, 0);
  const afterDec18Cutoff = new Date(2026, 11, 18, 6, 0, 0);

  const storage = createMemoryStorage();
  assert.deepEqual(loadUserPreferences(storage, beforeDec18Cutoff), {
    ...DEFAULT_USER_PREFERENCES,
    activeUniverseTheme: 'marvel-doomsday',
  });
  assert.deepEqual(loadUserPreferences(null, beforeDec18Cutoff), {
    ...DEFAULT_USER_PREFERENCES,
    activeUniverseTheme: 'marvel-doomsday',
  });
  assert.deepEqual(loadUserPreferences(storage, afterDec18Cutoff), {
    ...DEFAULT_USER_PREFERENCES,
    activeUniverseTheme: 'cosmos-galaxy',
  });

  saveUserPreference('userName', '  Aarav ', storage);
  saveUserPreference('activeSem', 4, storage);
  saveUserPreference('activeTheme', 'sakura-pulse', storage);
  saveUserPreference('activeUniverseTheme', 'piano-studio', storage);

  assert.deepEqual(loadUserPreferences(storage, beforeDec18Cutoff), {
    userName: 'Aarav',
    activeSem: 4,
    activeTheme: 'sakura-pulse',
    activeUniverseTheme: 'piano-studio',
  });
});

test('shouldSkipSplashFromSearch checks autostart=1 query flag', () => {
  assert.equal(shouldSkipSplashFromSearch('?autostart=1'), true);
  assert.equal(shouldSkipSplashFromSearch('?foo=bar&autostart=1'), true);
  assert.equal(shouldSkipSplashFromSearch('?autostart=0'), false);
  assert.equal(shouldSkipSplashFromSearch(''), false);
});
