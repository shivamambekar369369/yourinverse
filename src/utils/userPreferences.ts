import { DIMENSION_THEMES } from '../data/database.ts';
import {
  DEFAULT_UNIVERSE_THEME_ID,
  getDefaultUniverseThemeId,
  isDoomsdayTakeoverActive,
  normalizeUniverseThemeId,
} from './interactiveThemes.ts';

export interface LocalUserPreferences {
  userName: string;
  activeSem: number;
  activeTheme: string;
  activeUniverseTheme: string;
}

export const PREF_STORAGE_KEYS = {
  userName: 'ur_inverse_user_name',
  activeSem: 'ur_inverse_active_sem',
  activeTheme: 'ur_inverse_active_theme',
  activeUniverseTheme: 'ur_inverse_universe_theme',
  doomsdayManualOverride: 'ur_inverse_doomsday_dec18_manual',
} as const;

export const DEFAULT_USER_PREFERENCES: LocalUserPreferences = {
  userName: 'Explorer',
  activeSem: 1,
  activeTheme: 'obsidian-black',
  activeUniverseTheme: DEFAULT_UNIVERSE_THEME_ID,
};

const VALID_THEME_IDS = new Set(DIMENSION_THEMES.map((t) => t.id));

export function normalizeUserName(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_USER_PREFERENCES.userName;
  const trimmed = raw.trim().slice(0, 60);
  return trimmed.length >= 1 ? trimmed : DEFAULT_USER_PREFERENCES.userName;
}

export function normalizeActiveSem(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return DEFAULT_USER_PREFERENCES.activeSem;
  const rounded = Math.round(num);
  return rounded >= 1 && rounded <= 8 ? rounded : DEFAULT_USER_PREFERENCES.activeSem;
}

export function normalizeThemeId(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_USER_PREFERENCES.activeTheme;
  const trimmed = raw.trim();
  return VALID_THEME_IDS.has(trimmed) ? trimmed : DEFAULT_USER_PREFERENCES.activeTheme;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadUserPreferences(
  storage?: StorageLike | null,
  now: Date = new Date()
): LocalUserPreferences {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  const fallbackUniverseTheme = getDefaultUniverseThemeId(now);

  if (!target) {
    return {
      ...DEFAULT_USER_PREFERENCES,
      activeUniverseTheme: fallbackUniverseTheme,
    };
  }

  try {
    const manualOverride = target.getItem(PREF_STORAGE_KEYS.doomsdayManualOverride) === '1';
    const rawUniverse = target.getItem(PREF_STORAGE_KEYS.activeUniverseTheme);

    let resolvedUniverseTheme: string;
    if (isDoomsdayTakeoverActive(now)) {
      resolvedUniverseTheme = manualOverride
        ? normalizeUniverseThemeId(rawUniverse)
        : fallbackUniverseTheme;
    } else {
      resolvedUniverseTheme =
        rawUniverse && manualOverride
          ? normalizeUniverseThemeId(rawUniverse)
          : DEFAULT_UNIVERSE_THEME_ID;
    }

    return {
      userName: normalizeUserName(target.getItem(PREF_STORAGE_KEYS.userName)),
      activeSem: normalizeActiveSem(target.getItem(PREF_STORAGE_KEYS.activeSem)),
      activeTheme: normalizeThemeId(target.getItem(PREF_STORAGE_KEYS.activeTheme)),
      activeUniverseTheme: resolvedUniverseTheme,
    };
  } catch {
    return {
      ...DEFAULT_USER_PREFERENCES,
      activeUniverseTheme: fallbackUniverseTheme,
    };
  }
}

export function saveUserPreference(
  key: keyof LocalUserPreferences,
  value: string | number,
  storage?: StorageLike | null
): void {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!target) return;

  try {
    if (key === 'userName') {
      target.setItem(PREF_STORAGE_KEYS.userName, normalizeUserName(value));
    } else if (key === 'activeSem') {
      target.setItem(PREF_STORAGE_KEYS.activeSem, String(normalizeActiveSem(value)));
    } else if (key === 'activeTheme') {
      target.setItem(PREF_STORAGE_KEYS.activeTheme, normalizeThemeId(value));
    } else if (key === 'activeUniverseTheme') {
      target.setItem(
        PREF_STORAGE_KEYS.activeUniverseTheme,
        normalizeUniverseThemeId(value)
      );
      target.setItem(PREF_STORAGE_KEYS.doomsdayManualOverride, '1');
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function shouldSkipSplashFromSearch(search: string): boolean {
  try {
    const params = new URLSearchParams(search);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}
