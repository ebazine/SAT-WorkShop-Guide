import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Coffee,
  Flag,
  Maximize2,
  Minimize2,
  ParkingSquare,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
  Watch,
  X,
} from 'lucide-react';
import {
  BREAK_PRESETS,
  formatDateStrip,
  formatWallClock,
} from '../utils/timekeeperLogic';
import {
  formatTimerClock,
  type RoomTimer,
  type TimekeeperMode,
  type TimerTone,
} from '../utils/useRoomTimer';

const TONE_TEXT: Record<TimerTone, string> = {
  idle: 'text-slate-900',
  running: 'text-[#3730A3]',
  warning: 'text-amber-600',
  done: 'text-rose-600',
};

const TONE_BAR: Record<TimerTone, string> = {
  idle: 'bg-slate-300',
  running: 'bg-[#4F46E5]',
  warning: 'bg-amber-500',
  done: 'bg-rose-500',
};

const PRESETS = [3, 5, 10, 15, 20, 30];

const MODE_TABS: Array<{ id: TimekeeperMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'timer', label: 'Timer', icon: Timer },
  { id: 'watch', label: 'Watch', icon: Clock },
  { id: 'stopwatch', label: 'Stop', icon: Watch },
  { id: 'break', label: 'Break', icon: Coffee },
];

interface RoomTimerCardProps {
  timer: RoomTimer;
  onOpenStage?: () => void;
}

/** Compact multi-mode timekeeper (Timer, Wall Watch, Stopwatch, Break Scheduler) for sidebar & drawer. */
export const RoomTimerCard: React.FC<RoomTimerCardProps> = ({ timer, onOpenStage }) => {
  const [expanded, setExpanded] = useState(false);
  const [customMin, setCustomMin] = useState('12');
  const [targetClock, setTargetClock] = useState('12:00');
  const [targetError, setTargetError] = useState(false);

  const wallTimeShort = formatWallClock(timer.nowMs, {
    use24Hour: timer.use24Hour,
    showSeconds: false,
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      {/* Header row with live wall clock + stage screen trigger */}
      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
        >
          {timer.mode === 'break' ? (
            <Coffee className="w-3.5 h-3.5 text-amber-600" />
          ) : timer.mode === 'watch' ? (
            <Clock className="w-3.5 h-3.5 text-[#3730A3]" />
          ) : timer.mode === 'stopwatch' ? (
            <Watch className="w-3.5 h-3.5 text-teal-600" />
          ) : (
            <Timer className="w-3.5 h-3.5 text-[#3730A3]" />
          )}
          <span>Timekeeper</span>
          {expanded ? <ChevronUp className="w-3 h-3 text-slate-400" /> : <ChevronDown className="w-3 h-3 text-slate-400" />}
        </button>

        <div className="flex items-center gap-1.5">
          {timer.mode !== 'watch' && (
            <span
              className="font-mono text-[11px] font-medium text-slate-400 tabular-nums"
              title="Current local time"
            >
              {wallTimeShort}
            </span>
          )}
          {onOpenStage && (
            <button
              type="button"
              onClick={onOpenStage}
              aria-label="Project fullscreen stage clock"
              title="Project fullscreen clock / break screen"
              className="p-1 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher */}
      <div
        className="grid grid-cols-4 gap-0.5 p-0.5 rounded-lg bg-slate-100"
        role="tablist"
        aria-label="Timekeeper mode"
      >
        {MODE_TABS.map((tab) => {
          const active = timer.mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => timer.setMode(tab.id)}
              className={`py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* MODE 1: COUNTDOWN TIMER */}
      {timer.mode === 'timer' && (
        <>
          <div className="flex items-baseline justify-between gap-2">
            <div
              className={`font-mono text-[26px] leading-none font-bold tabular-nums tracking-tight ${TONE_TEXT[timer.tone]}`}
              aria-live="off"
            >
              {formatTimerClock(timer.remainSec)}
            </div>
            <div className="text-right leading-tight">
              {timer.tone === 'done' ? (
                <span className="text-[10px] font-bold uppercase tracking-wide text-rose-600">
                  Time’s up
                </span>
              ) : timer.tone === 'warning' ? (
                <span className="text-[10px] font-bold uppercase tracking-wide text-amber-600">
                  Wrap up
                </span>
              ) : (
                <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                  Ends {timer.endsAtClock}
                </span>
              )}
            </div>
          </div>

          <div
            className="h-1 w-full rounded-full bg-slate-100 overflow-hidden"
            role="progressbar"
            aria-label="Timer progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(timer.progress * 100)}
          >
            <div
              className={`h-full ${TONE_BAR[timer.tone]} transition-[width] duration-300`}
              style={{ width: `${timer.progress * 100}%` }}
            />
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={timer.toggle}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {timer.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {timer.running ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              aria-label="Add one minute"
              title="Add 1 minute"
              onClick={() => timer.addMinutes(1)}
              className="px-1.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 text-[11px] font-mono font-semibold cursor-pointer"
            >
              +1
            </button>
            <button
              type="button"
              aria-label="Reset room timer"
              title="Reset"
              onClick={timer.reset}
              className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label={timer.sound ? 'Mute timer chime' : 'Enable timer chime'}
              title={timer.sound ? 'Chime on' : 'Chime off'}
              onClick={() => timer.setSound(!timer.sound)}
              className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
            >
              {timer.sound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

          {expanded && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="grid grid-cols-6 gap-1">
                {PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => timer.setMinutes(m, false, `${m} min Timer`)}
                    className={`py-1 rounded border text-[10px] font-mono font-semibold cursor-pointer ${
                      timer.totalSec === m * 60
                        ? 'border-[#3730A3] bg-indigo-50 text-[#3730A3]'
                        : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
              <form
                className="flex gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  const n = parseInt(customMin, 10);
                  if (Number.isFinite(n) && n >= 1) timer.setMinutes(n, false, `${n} min Timer`);
                }}
              >
                <input
                  type="number"
                  min={1}
                  max={240}
                  aria-label="Custom timer minutes"
                  value={customMin}
                  onChange={(e) => setCustomMin(e.target.value)}
                  className="w-14 px-2 py-1 rounded border border-slate-200 text-xs font-mono text-center tabular-nums"
                />
                <button
                  type="submit"
                  className="flex-1 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  Set min
                </button>
              </form>
            </div>
          )}
        </>
      )}

      {/* MODE 2: NORMAL WALL WATCH */}
      {timer.mode === 'watch' && (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="font-mono text-[23px] leading-none font-bold tabular-nums tracking-tight text-slate-900">
              {formatWallClock(timer.nowMs, { use24Hour: timer.use24Hour, showSeconds: true })}
            </div>
            <button
              type="button"
              onClick={() => timer.setUse24Hour(!timer.use24Hour)}
              className="px-1.5 py-0.5 rounded border border-slate-200 hover:bg-slate-100 text-[10px] font-mono font-semibold text-slate-600 cursor-pointer"
              title="Switch 12-hour / 24-hour clock"
            >
              {timer.use24Hour ? '24h' : '12h'}
            </button>
          </div>
          <p className="text-[11px] text-slate-500">{formatDateStrip(timer.nowMs)}</p>

          <form
            className="pt-2 border-t border-slate-100 space-y-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              const ok = timer.countdownToClock(targetClock, `Until ${targetClock}`);
              setTargetError(!ok);
            }}
          >
            <label htmlFor="watch-target" className="block text-[10px] font-semibold text-slate-500">
              Count down to clock time
            </label>
            <div className="flex gap-1.5">
              <input
                id="watch-target"
                type="time"
                value={targetClock}
                onChange={(e) => {
                  setTargetClock(e.target.value);
                  setTargetError(false);
                }}
                className="flex-1 px-2 py-1 rounded border border-slate-200 text-xs font-mono tabular-nums"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
              >
                Start
              </button>
            </div>
            {targetError && (
              <p className="text-[10px] text-rose-600">Pick a time within the next 12 hours.</p>
            )}
          </form>
        </div>
      )}

      {/* MODE 3: STOPWATCH */}
      {timer.mode === 'stopwatch' && (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="font-mono text-[26px] leading-none font-bold tabular-nums tracking-tight text-teal-700">
              {formatTimerClock(timer.swElapsedSec)}
            </div>
            <span className="text-[10px] font-medium text-slate-400">
              {timer.swRunning ? 'Elapsed' : timer.swElapsedSec > 0 ? 'Paused' : 'Ready'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={timer.swToggle}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {timer.swRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {timer.swRunning ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={timer.swLap}
              disabled={timer.swElapsedSec === 0}
              aria-label="Record split lap"
              title="Lap / split"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              <Flag className="w-3 h-3" />
              Lap
            </button>
            <button
              type="button"
              onClick={timer.swReset}
              aria-label="Reset stopwatch"
              title="Reset"
              className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {timer.swLaps.length > 0 && (
            <div className="pt-2 border-t border-slate-100 max-h-24 overflow-y-auto custom-scroll space-y-1">
              {timer.swLaps.slice(0, 4).map((lap) => (
                <div
                  key={lap.id}
                  className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600"
                >
                  <span className="text-slate-400">Lap {lap.id}</span>
                  <span>+{formatTimerClock(lap.splitSec)}</span>
                  <span className="font-semibold text-slate-800">{formatTimerClock(lap.totalSec)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 4: BREAK SCHEDULER */}
      {timer.mode === 'break' && (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <div
              className={`font-mono text-[26px] leading-none font-bold tabular-nums tracking-tight ${
                timer.tone === 'done' ? 'text-rose-600' : 'text-amber-700'
              }`}
            >
              {formatTimerClock(timer.remainSec)}
            </div>
            <span className="text-[11px] font-mono font-semibold text-amber-700 tabular-nums">
              Back {timer.endsAtClock}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1">
            {BREAK_PRESETS.slice(0, 6).map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => timer.startBreak(bp.minutes, bp.label, bp.note)}
                className="py-1 px-1 rounded border border-amber-200 bg-amber-50/60 hover:bg-amber-100 text-[10px] font-semibold text-amber-950 transition-colors cursor-pointer truncate"
                title={`Start ${bp.label} (${bp.minutes} min)`}
              >
                {bp.shortLabel}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={timer.toggle}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
            >
              {timer.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {timer.running ? 'Pause' : 'Resume'}
            </button>
            {onOpenStage && (
              <button
                type="button"
                onClick={onOpenStage}
                className="px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Project
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface StageClockModalProps {
  open: boolean;
  timer: RoomTimer;
  workshopTitle: string;
  onClose: () => void;
}

/** Fullscreen high-contrast stage clock for projecting Breaks, Timers, Normal Watch, or Stopwatch to the room. */
export const StageClockModal: React.FC<StageClockModalProps> = ({
  open,
  timer,
  workshopTitle,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isBreak = timer.mode === 'break';
  const isWatch = timer.mode === 'watch';
  const isStopwatch = timer.mode === 'stopwatch';

  const bigDisplay = isWatch
    ? formatWallClock(timer.nowMs, { use24Hour: timer.use24Hour, showSeconds: true })
    : isStopwatch
    ? formatTimerClock(timer.swElapsedSec)
    : formatTimerClock(timer.remainSec);

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#0B1120] text-white flex flex-col justify-between p-6 sm:p-10 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Room stage clock"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            {workshopTitle || 'SAT Workshop Studio'}
          </p>
          <p className="text-sm text-slate-300 mt-0.5">{formatDateStrip(timer.nowMs)}</p>
        </div>

        <div className="flex items-center gap-3">
          {!isWatch && (
            <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 font-mono text-sm font-semibold tabular-nums text-slate-200">
              Now {formatWallClock(timer.nowMs, { use24Hour: timer.use24Hour, showSeconds: false })}
            </div>
          )}
          <div className="inline-flex rounded-lg bg-white/5 border border-white/10 p-0.5">
            {MODE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => timer.setMode(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  timer.mode === tab.id ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Exit stage clock"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center Stage Readout */}
      <div className="flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto w-full space-y-6">
        <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-indigo-300">
          {isBreak && <Coffee className="w-5 h-5 text-amber-300" />}
          <span className={isBreak ? 'text-amber-300' : isStopwatch ? 'text-teal-300' : 'text-indigo-300'}>
            {isWatch ? 'Local Room Time' : isStopwatch ? 'Elapsed Time' : timer.label}
          </span>
        </div>

        <div
          className={`font-mono font-bold tabular-nums tracking-tight leading-none ${
            isWatch ? 'text-6xl sm:text-8xl md:text-[116px]' : 'text-7xl sm:text-9xl md:text-[148px]'
          } ${
            !isWatch && !isStopwatch && timer.tone === 'done'
              ? 'text-rose-400'
              : !isWatch && !isStopwatch && (timer.tone === 'warning' || isBreak)
              ? 'text-amber-300'
              : isStopwatch
              ? 'text-teal-300'
              : 'text-white'
          }`}
        >
          {bigDisplay}
        </div>

        {!isWatch && !isStopwatch && (
          <div className="w-full max-w-2xl space-y-4">
            <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-[width] duration-300 ${
                  isBreak ? 'bg-amber-400' : TONE_BAR[timer.tone]
                }`}
                style={{ width: `${timer.progress * 100}%` }}
              />
            </div>

            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-white/8 border border-white/15 text-base sm:text-xl font-semibold">
              <span className="text-slate-400">{isBreak ? 'We resume at' : 'Ends at'}</span>
              <span className="font-mono font-bold text-white tabular-nums">{timer.endsAtClock}</span>
            </div>

            {isBreak && (
              <div className="pt-2 max-w-2xl mx-auto">
                <input
                  type="text"
                  aria-label="Break message displayed to the room"
                  value={timer.breakNote}
                  onChange={(e) => timer.setBreakNote(e.target.value)}
                  className="w-full text-center bg-transparent border-b border-white/15 focus:border-amber-300 focus:outline-none py-2 text-base sm:text-lg text-slate-200"
                />
              </div>
            )}
          </div>
        )}

        {isStopwatch && timer.swLaps.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {timer.swLaps.slice(0, 6).map((lap) => (
              <div
                key={lap.id}
                className="px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 font-mono text-xs tabular-nums"
              >
                <span className="text-slate-400">Lap {lap.id}: </span>
                <span className="text-teal-300 font-bold">{formatTimerClock(lap.totalSec)}</span>
                <span className="text-slate-400"> (+{formatTimerClock(lap.splitSec)})</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          {isBreak &&
            BREAK_PRESETS.slice(0, 5).map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => timer.startBreak(bp.minutes, bp.label, bp.note)}
                className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-semibold text-amber-200 cursor-pointer"
              >
                {bp.shortLabel}
              </button>
            ))}
          {timer.mode === 'timer' &&
            [5, 10, 15, 20, 30].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => timer.setMinutes(m, true, `${m} min Sprint`)}
                className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-mono font-semibold text-slate-200 cursor-pointer"
              >
                {m}m
              </button>
            ))}
          {isWatch && (
            <button
              type="button"
              onClick={() => timer.setUse24Hour(!timer.use24Hour)}
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
            >
              Switch to {timer.use24Hour ? '12-hour' : '24-hour'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isWatch && !isStopwatch && (
            <>
              <button
                type="button"
                onClick={timer.toggle}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold cursor-pointer"
              >
                {timer.running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {timer.running ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => timer.addMinutes(1)}
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono font-semibold cursor-pointer"
              >
                +1m
              </button>
              <button
                type="button"
                onClick={() => timer.addMinutes(5)}
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono font-semibold cursor-pointer"
              >
                +5m
              </button>
              <button
                type="button"
                onClick={timer.reset}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/15 cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => timer.setSound(!timer.sound)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/15 cursor-pointer"
                aria-label={timer.sound ? 'Mute chime' : 'Enable chime'}
              >
                {timer.sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </>
          )}
          {isStopwatch && (
            <>
              <button
                type="button"
                onClick={timer.swToggle}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold cursor-pointer"
              >
                {timer.swRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {timer.swRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={timer.swLap}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                Lap
              </button>
              <button
                type="button"
                onClick={timer.swReset}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/15 cursor-pointer"
                aria-label="Reset stopwatch"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface PresenterTimerProps {
  timer: RoomTimer;
  currentModule?: { title: string; index: number; total: number } | null;
  openParkingCount: number;
  onOpenParking: () => void;
  onOpenStage?: () => void;
  onExitProjection: () => void;
}

/** Large floating timer shown while boards are projected (the sidebar is hidden then). */
export const PresenterTimer: React.FC<PresenterTimerProps> = ({
  timer,
  currentModule,
  openParkingCount,
  onOpenParking,
  onOpenStage,
  onExitProjection,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const wallShort = formatWallClock(timer.nowMs, {
    use24Hour: timer.use24Hour,
    showSeconds: false,
  });

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="fixed bottom-5 right-5 z-40 no-print inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-slate-900/95 text-white shadow-xl ring-1 ring-white/10 cursor-pointer"
        aria-label="Expand presenter timer"
      >
        <span className={`w-2 h-2 rounded-full ${TONE_BAR[timer.tone]}`} />
        <span className="font-mono text-lg font-bold tabular-nums">
          {timer.mode === 'watch'
            ? wallShort
            : timer.mode === 'stopwatch'
            ? formatTimerClock(timer.swElapsedSec)
            : formatTimerClock(timer.remainSec)}
        </span>
      </button>
    );
  }

  const ring =
    timer.tone === 'done'
      ? 'ring-rose-500/70'
      : timer.tone === 'warning' || timer.mode === 'break'
      ? 'ring-amber-400/70'
      : 'ring-white/10';

  return (
    <div
      className={`fixed bottom-5 right-5 z-40 no-print w-[310px] rounded-2xl bg-slate-900/95 text-white shadow-2xl ring-2 ${ring} backdrop-blur p-4 space-y-3`}
      role="region"
      aria-label="Presenter timer"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
            {timer.mode === 'break' ? `Break · Back ${timer.endsAtClock}` : 'Room timer'}
          </span>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">· {wallShort}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {onOpenStage && (
            <button
              type="button"
              onClick={onOpenStage}
              aria-label="Open fullscreen stage clock"
              title="Fullscreen stage clock"
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse presenter timer"
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onExitProjection}
            aria-label="Exit projection mode"
            title="Exit projection (Esc)"
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        className={`font-mono text-6xl font-bold tabular-nums leading-none tracking-tight ${
          timer.tone === 'done'
            ? 'text-rose-400'
            : timer.tone === 'warning' || timer.mode === 'break'
            ? 'text-amber-300'
            : 'text-white'
        }`}
      >
        {formatTimerClock(timer.remainSec)}
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full ${timer.mode === 'break' ? 'bg-amber-400' : TONE_BAR[timer.tone]} transition-[width] duration-300`}
          style={{ width: `${timer.progress * 100}%` }}
        />
      </div>

      {currentModule && (
        <p className="text-xs text-slate-300 leading-snug">
          <span className="font-mono text-slate-500 tabular-nums">
            {currentModule.index + 1}/{currentModule.total}
          </span>{' '}
          {currentModule.title}
        </p>
      )}

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={timer.toggle}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold cursor-pointer"
        >
          {timer.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {timer.running ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          onClick={() => timer.addMinutes(1)}
          aria-label="Add one minute"
          className="inline-flex items-center gap-0.5 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3 h-3" />1m
        </button>
        <button
          type="button"
          onClick={() => timer.startBreak(15, 'Coffee Break')}
          aria-label="Start 15 minute coffee break"
          title="Quick 15m coffee break"
          className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-amber-300 cursor-pointer"
        >
          <Coffee className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onOpenParking}
          aria-label={`Open Parking Lot (${openParkingCount} open)`}
          title="Parking Lot"
          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
        >
          <ParkingSquare className="w-3.5 h-3.5 text-amber-300" />
          <span className="font-mono tabular-nums">{openParkingCount}</span>
        </button>
      </div>
    </div>
  );
};
