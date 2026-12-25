export interface CompanionTapResult {
  triggered: boolean;
  timestamps: number[];
  count: number;
}

/**
 * Tracks rapid taps on the UR FRIEND companion within a rolling window.
 * When `requiredTaps` taps occur within `windowMs`, it triggers the hidden
 * universe themes unlock and clears the rolling buffer.
 */
export function registerCompanionTap(
  previousTimestamps: number[],
  nowMs: number,
  requiredTaps = 3,
  windowMs = 1500
): CompanionTapResult {
  const fresh = previousTimestamps.filter((ts) => nowMs - ts >= 0 && nowMs - ts <= windowMs);
  const next = [...fresh, nowMs];
  if (next.length >= requiredTaps) {
    return {
      triggered: true,
      timestamps: [],
      count: requiredTaps,
    };
  }
  return {
    triggered: false,
    timestamps: next,
    count: next.length,
  };
}
