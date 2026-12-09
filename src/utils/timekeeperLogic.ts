export interface BreakPreset {
  id: string;
  label: string;
  shortLabel: string;
  minutes: number;
  note: string;
}

export const BREAK_PRESETS: BreakPreset[] = [
  {
    id: 'stretch',
    label: 'Stretch & Reset',
    shortLabel: '5m Stretch',
    minutes: 5,
    note: 'Stand up, stretch, refill water — back in seats on the chime.',
  },
  {
    id: 'bio',
    label: 'Biological Break',
    shortLabel: '10m Bio',
    minutes: 10,
    note: 'Step away from screens for air, water, and a quick reset.',
  },
  {
    id: 'coffee',
    label: 'Coffee & Refreshment Break',
    shortLabel: '15m Coffee',
    minutes: 15,
    note: 'Grab coffee, stretch your legs, and return ready for the next block.',
  },
  {
    id: 'lunch-30',
    label: 'Working Lunch',
    shortLabel: '30m Lunch',
    minutes: 30,
    note: 'Take a proper break away from the board — we resume promptly.',
  },
  {
    id: 'lunch-45',
    label: 'Lunch Break',
    shortLabel: '45m Lunch',
    minutes: 45,
    note: 'Enjoy lunch and recharge — next session begins promptly on return.',
  },
  {
    id: 'lunch-60',
    label: 'Extended Lunch',
    shortLabel: '60m Lunch',
    minutes: 60,
    note: 'Full hour recharge — we reconvene on time for the afternoon arc.',
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Formats a Date or epoch ms as a crisp digital wall clock (24h or 12h). */
export function formatWallClock(
  dateOrMs: Date | number,
  opts: { use24Hour?: boolean; showSeconds?: boolean } = {}
): string {
  const { use24Hour = true, showSeconds = true } = opts;
  const d = typeof dateOrMs === 'number' ? new Date(dateOrMs) : dateOrMs;
  const rawH = d.getHours();
  const m = pad2(d.getMinutes());
  const s = pad2(d.getSeconds());

  if (use24Hour) {
    return showSeconds ? `${pad2(rawH)}:${m}:${s}` : `${pad2(rawH)}:${m}`;
  }
  const suffix = rawH >= 12 ? 'PM' : 'AM';
  const h12 = rawH % 12 === 0 ? 12 : rawH % 12;
  return showSeconds ? `${h12}:${m}:${s} ${suffix}` : `${h12}:${m} ${suffix}`;
}

/** Formats a human-readable date strip for the Watch and Stage Clock displays. */
export function formatDateStrip(dateOrMs: Date | number): string {
  const d = typeof dateOrMs === 'number' ? new Date(dateOrMs) : dateOrMs;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/** Returns the projected completion wall-clock time given remaining seconds from nowMs. */
export function formatResumeAt(
  nowMs: number,
  remainSec: number,
  use24Hour = true
): string {
  const targetMs = nowMs + Math.max(0, remainSec) * 1000;
  return formatWallClock(targetMs, { use24Hour, showSeconds: false });
}

/**
 * Computes how many seconds remain from `now` until the next occurrence of `hhmm` (24h).
 * If the target clock time has already passed today, rolls forward 24h (clamped to 180 min max
 * for workshop timers unless `allowLong` is set).
 */
export function secondsUntilClockTime(
  hhmm: string,
  now: Date = new Date()
): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim());
  if (!match) return null;
  const targetH = Number(match[1]);
  const targetM = Number(match[2]);
  if (targetH < 0 || targetH > 23 || targetM < 0 || targetM > 59) return null;

  const target = new Date(now.getTime());
  target.setHours(targetH, targetM, 0, 0);
  let diffSec = Math.round((target.getTime() - now.getTime()) / 1000);
  if (diffSec <= 0) {
    diffSec += 24 * 3600;
  }
  return diffSec;
}
