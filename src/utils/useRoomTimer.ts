import { useCallback, useEffect, useRef, useState } from 'react';
import {
  formatResumeAt,
  secondsUntilClockTime,
} from './timekeeperLogic';

export function formatTimerClock(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const h = Math.floor(safe / 3600);
  const mm = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export type TimerTone = 'idle' | 'running' | 'warning' | 'done';
export type TimekeeperMode = 'timer' | 'watch' | 'stopwatch' | 'break';

export interface StopwatchLap {
  id: number;
  totalSec: number;
  splitSec: number;
}

export interface RoomTimer {
  mode: TimekeeperMode;
  setMode: (mode: TimekeeperMode) => void;
  label: string;
  setLabel: (label: string) => void;
  breakNote: string;
  setBreakNote: (note: string) => void;
  use24Hour: boolean;
  setUse24Hour: (v: boolean) => void;
  nowMs: number;
  endsAtClock: string;
  totalSec: number;
  remainSec: number;
  running: boolean;
  sound: boolean;
  tone: TimerTone;
  /** 0–1 share of the time already used. */
  progress: number;
  setMinutes: (mins: number, autoStart?: boolean, label?: string) => void;
  startBreak: (mins: number, label: string, note?: string) => void;
  countdownToClock: (hhmm: string, label?: string) => boolean;
  toggle: () => void;
  reset: () => void;
  addMinutes: (mins: number) => void;
  setSound: (on: boolean) => void;
  // Stopwatch state & controls
  swElapsedSec: number;
  swRunning: boolean;
  swLaps: StopwatchLap[];
  swToggle: () => void;
  swReset: () => void;
  swLap: () => void;
}

const WARNING_SEC = 120;

/**
 * Unified facilitator timekeeper: wall-clock-anchored countdown timer,
 * live normal watch, break scheduler with resume-at clock, and elapsed stopwatch with laps.
 */
export function useRoomTimer(onFinished: (label?: string) => void, initialSec = 900): RoomTimer {
  const [mode, setMode] = useState<TimekeeperMode>('timer');
  const [label, setLabel] = useState('Room Timer');
  const [breakNote, setBreakNote] = useState(
    'Grab coffee, stretch your legs, and return ready for the next block.'
  );
  const [use24Hour, setUse24Hour] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Countdown / break state
  const [totalSec, setTotalSec] = useState(initialSec);
  const [remainSec, setRemainSec] = useState(initialSec);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [sound, setSoundState] = useState(true);

  // Stopwatch state
  const [swBaseSec, setSwBaseSec] = useState(0);
  const [swStartedAt, setSwStartedAt] = useState<number | null>(null);
  const [swElapsedSec, setSwElapsedSec] = useState(0);
  const [swLaps, setSwLaps] = useState<StopwatchLap[]>([]);

  const soundRef = useRef(sound);
  soundRef.current = sound;
  const labelRef = useRef(label);
  labelRef.current = label;
  const finishedRef = useRef(onFinished);
  finishedRef.current = onFinished;

  // Normal watch ticker (updates every 500ms so seconds stay crisp)
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  const playChime = useCallback(() => {
    if (!soundRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      [0, 0.32].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime + offset);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + offset + 0.18);
        gain.gain.setValueAtTime(0.14, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.85);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.9);
      });
      window.setTimeout(() => {
        ctx.close().catch(() => undefined);
      }, 1500);
    } catch {
      // audio blocked by the browser
    }
  }, []);

  // Countdown ticker
  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemainSec(left);
      if (left <= 0) {
        setEndsAt(null);
        playChime();
        finishedRef.current(labelRef.current);
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [endsAt, playChime]);

  // Stopwatch ticker
  useEffect(() => {
    if (swStartedAt === null) return;
    const tick = () => {
      const elapsed = swBaseSec + Math.floor((Date.now() - swStartedAt) / 1000);
      setSwElapsedSec(elapsed);
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [swStartedAt, swBaseSec]);

  const running = endsAt !== null;

  const setMinutes = useCallback((mins: number, autoStart = false, nextLabel?: string) => {
    const clamped = Math.max(60, Math.min(14400, Math.round(mins * 60)));
    setTotalSec(clamped);
    setRemainSec(clamped);
    setEndsAt(autoStart ? Date.now() + clamped * 1000 : null);
    if (nextLabel) setLabel(nextLabel);
    setMode((m) => (m === 'break' ? 'timer' : m === 'watch' || m === 'stopwatch' ? 'timer' : m));
  }, []);

  const startBreak = useCallback((mins: number, nextLabel: string, note?: string) => {
    const clamped = Math.max(60, Math.min(14400, Math.round(mins * 60)));
    setMode('break');
    setLabel(nextLabel);
    if (note !== undefined) setBreakNote(note);
    setTotalSec(clamped);
    setRemainSec(clamped);
    setEndsAt(Date.now() + clamped * 1000);
  }, []);

  const countdownToClock = useCallback((hhmm: string, nextLabel?: string): boolean => {
    const sec = secondsUntilClockTime(hhmm, new Date());
    if (!sec || sec > 12 * 3600) return false;
    setTotalSec(sec);
    setRemainSec(sec);
    setEndsAt(Date.now() + sec * 1000);
    setLabel(nextLabel || `Until ${hhmm}`);
    setMode('timer');
    return true;
  }, []);

  const toggle = useCallback(() => {
    if (endsAt !== null) {
      setRemainSec(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
      setEndsAt(null);
      return;
    }
    const startFrom = remainSec <= 0 ? totalSec : remainSec;
    setRemainSec(startFrom);
    setEndsAt(Date.now() + startFrom * 1000);
  }, [endsAt, remainSec, totalSec]);

  const reset = useCallback(() => {
    setEndsAt(null);
    setRemainSec(totalSec);
  }, [totalSec]);

  const addMinutes = useCallback(
    (mins: number) => {
      const delta = Math.round(mins * 60);
      setTotalSec((t) => Math.max(60, t + delta));
      if (endsAt !== null) {
        setEndsAt(endsAt + delta * 1000);
      } else {
        setRemainSec((r) => Math.max(0, r + delta));
      }
    },
    [endsAt]
  );

  // Stopwatch controls
  const swToggle = useCallback(() => {
    if (swStartedAt !== null) {
      const elapsed = swBaseSec + Math.floor((Date.now() - swStartedAt) / 1000);
      setSwBaseSec(elapsed);
      setSwElapsedSec(elapsed);
      setSwStartedAt(null);
    } else {
      setSwStartedAt(Date.now());
    }
  }, [swStartedAt, swBaseSec]);

  const swReset = useCallback(() => {
    setSwStartedAt(null);
    setSwBaseSec(0);
    setSwElapsedSec(0);
    setSwLaps([]);
  }, []);

  const swLap = useCallback(() => {
    const current =
      swStartedAt !== null
        ? swBaseSec + Math.floor((Date.now() - swStartedAt) / 1000)
        : swBaseSec;
    setSwLaps((prev) => {
      const prevTotal = prev[0]?.totalSec ?? 0;
      return [
        {
          id: prev.length + 1,
          totalSec: current,
          splitSec: Math.max(0, current - prevTotal),
        },
        ...prev,
      ].slice(0, 12);
    });
  }, [swStartedAt, swBaseSec]);

  const tone: TimerTone =
    remainSec <= 0 ? 'done' : running ? (remainSec <= WARNING_SEC ? 'warning' : 'running') : 'idle';

  const endsAtClock = formatResumeAt(endsAt ? endsAt - remainSec * 1000 : nowMs, remainSec, use24Hour);

  return {
    mode,
    setMode,
    label,
    setLabel,
    breakNote,
    setBreakNote,
    use24Hour,
    setUse24Hour,
    nowMs,
    endsAtClock,
    totalSec,
    remainSec,
    running,
    sound,
    tone,
    progress: totalSec > 0 ? Math.min(1, Math.max(0, 1 - remainSec / totalSec)) : 0,
    setMinutes,
    startBreak,
    countdownToClock,
    toggle,
    reset,
    addMinutes,
    setSound: setSoundState,
    swElapsedSec,
    swRunning: swStartedAt !== null,
    swLaps,
    swToggle,
    swReset,
    swLap,
  };
}
