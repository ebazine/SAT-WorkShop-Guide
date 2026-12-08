import { useCallback, useEffect, useRef, useState } from 'react';

export function formatTimerClock(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const h = Math.floor(safe / 3600);
  const mm = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export type TimerTone = 'idle' | 'running' | 'warning' | 'done';

export interface RoomTimer {
  totalSec: number;
  remainSec: number;
  running: boolean;
  sound: boolean;
  tone: TimerTone;
  /** 0–1 share of the time already used. */
  progress: number;
  setMinutes: (mins: number, autoStart?: boolean) => void;
  toggle: () => void;
  reset: () => void;
  addMinutes: (mins: number) => void;
  setSound: (on: boolean) => void;
}

const WARNING_SEC = 120;

/**
 * Countdown anchored to a wall-clock end time, so it stays accurate even when the
 * browser throttles timers in a background tab or the laptop sleeps briefly.
 */
export function useRoomTimer(onFinished: () => void, initialSec = 900): RoomTimer {
  const [totalSec, setTotalSec] = useState(initialSec);
  const [remainSec, setRemainSec] = useState(initialSec);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [sound, setSoundState] = useState(true);
  const soundRef = useRef(sound);
  soundRef.current = sound;
  const finishedRef = useRef(onFinished);
  finishedRef.current = onFinished;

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

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemainSec(left);
      if (left <= 0) {
        setEndsAt(null);
        playChime();
        finishedRef.current();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [endsAt, playChime]);

  const running = endsAt !== null;

  const setMinutes = useCallback((mins: number, autoStart = false) => {
    const clamped = Math.max(60, Math.min(10800, Math.round(mins * 60)));
    setTotalSec(clamped);
    setRemainSec(clamped);
    setEndsAt(autoStart ? Date.now() + clamped * 1000 : null);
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

  const tone: TimerTone =
    remainSec <= 0 ? 'done' : running ? (remainSec <= WARNING_SEC ? 'warning' : 'running') : 'idle';

  return {
    totalSec,
    remainSec,
    running,
    sound,
    tone,
    progress: totalSec > 0 ? Math.min(1, Math.max(0, 1 - remainSec / totalSec)) : 0,
    setMinutes,
    toggle,
    reset,
    addMinutes,
    setSound: setSoundState,
  };
}
