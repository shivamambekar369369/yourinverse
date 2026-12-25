export interface NewYearCountdownState {
  targetYear: number;
  isNewYearDay: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label: string;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

/**
 * Computes live countdown to midnight on January 1st of the upcoming year.
 * During Jan 1 itself, celebrates New Year's Day directly.
 */
export function computeNewYearCountdown(now: Date = new Date()): NewYearCountdownState {
  const year = now.getFullYear();
  if (now.getMonth() === 0 && now.getDate() === 1) {
    return {
      targetYear: year,
      isNewYearDay: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      label: `HAPPY NEW YEAR ${year}`,
    };
  }

  const targetYear = year + 1;
  const targetMs = new Date(targetYear, 0, 1, 0, 0, 0, 0).getTime();
  const diffMs = Math.max(0, targetMs - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    targetYear,
    isNewYearDay: false,
    days,
    hours,
    minutes,
    seconds,
    label: `${days}d ${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s`,
  };
}
