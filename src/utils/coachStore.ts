import type { CoachMessage } from '../types/workshop';

/**
 * Coach conversations are kept per workshop, outside the undo history, so that
 * Ctrl+Z reverts workshop changes without deleting chat messages.
 */
export const COACH_STORAGE_KEY = 'sat_workshop_studio_coach_v1';
const MAX_MESSAGES = 120;

type CoachLog = Record<string, CoachMessage[]>;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadCoachLog(): CoachLog {
  try {
    const raw = storage()?.getItem(COACH_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object') return {};
    const out: CoachLog = {};
    for (const [id, msgs] of Object.entries(parsed)) {
      if (Array.isArray(msgs)) {
        out[id] = (msgs as CoachMessage[])
          .filter((m) => m && (m.role === 'coach' || m.role === 'user') && typeof m.text === 'string')
          .slice(-MAX_MESSAGES);
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveCoachLog(log: CoachLog): void {
  try {
    storage()?.setItem(COACH_STORAGE_KEY, JSON.stringify(log));
  } catch {
    // storage full or blocked: the conversation simply is not persisted
  }
}

export function trimMessages(msgs: CoachMessage[]): CoachMessage[] {
  return msgs.slice(-MAX_MESSAGES);
}
