import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Minimize2,
  ParkingSquare,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatTimerClock, type RoomTimer, type TimerTone } from '../utils/useRoomTimer';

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

const PRESETS = [5, 10, 15, 20, 30];

interface RoomTimerCardProps {
  timer: RoomTimer;
}

/** Compact timer for the sidebar and mobile drawer. */
export const RoomTimerCard: React.FC<RoomTimerCardProps> = ({ timer }) => {
  const [expanded, setExpanded] = useState(false);
  const [customMin, setCustomMin] = useState('12');

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <Timer className="w-3.5 h-3.5 text-[#3730A3]" />
          Room Timer
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
        {timer.tone === 'done' && (
          <span className="text-[10px] font-bold uppercase tracking-wide text-rose-600">Time’s up</span>
        )}
        {timer.tone === 'warning' && (
          <span className="text-[10px] font-bold uppercase tracking-wide text-amber-600">Wrap up</span>
        )}
      </div>

      <div
        className={`font-mono text-[28px] leading-none font-bold tabular-nums tracking-tight ${TONE_TEXT[timer.tone]} ${
          timer.tone === 'done' ? 'animate-pulse' : ''
        }`}
        aria-live="off"
      >
        {formatTimerClock(timer.remainSec)}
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

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={timer.toggle}
          className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors cursor-pointer"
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
          <div className="grid grid-cols-5 gap-1">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => timer.setMinutes(m)}
                className={`py-1 rounded border text-[11px] font-mono font-semibold cursor-pointer ${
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
              if (Number.isFinite(n) && n >= 1) timer.setMinutes(n);
            }}
          >
            <input
              type="number"
              min={1}
              max={180}
              aria-label="Custom timer minutes"
              value={customMin}
              onChange={(e) => setCustomMin(e.target.value)}
              className="w-16 px-2 py-1 rounded border border-slate-200 text-xs font-mono text-center tabular-nums"
            />
            <button
              type="submit"
              className="flex-1 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              Set minutes
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

interface PresenterTimerProps {
  timer: RoomTimer;
  currentModule?: { title: string; index: number; total: number } | null;
  openParkingCount: number;
  onOpenParking: () => void;
  onExitProjection: () => void;
}

/** Large floating timer shown while boards are projected (the sidebar is hidden then). */
export const PresenterTimer: React.FC<PresenterTimerProps> = ({
  timer,
  currentModule,
  openParkingCount,
  onOpenParking,
  onExitProjection,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className={`fixed bottom-5 right-5 z-40 no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900/95 text-white shadow-xl ring-1 ring-white/10 cursor-pointer`}
        aria-label="Expand presenter timer"
      >
        <span className={`w-2 h-2 rounded-full ${TONE_BAR[timer.tone]}`} />
        <span className="font-mono text-lg font-bold tabular-nums">
          {formatTimerClock(timer.remainSec)}
        </span>
      </button>
    );
  }

  const ring =
    timer.tone === 'done'
      ? 'ring-rose-500/70'
      : timer.tone === 'warning'
      ? 'ring-amber-400/70'
      : 'ring-white/10';

  return (
    <div
      className={`fixed bottom-5 right-5 z-40 no-print w-[300px] rounded-2xl bg-slate-900/95 text-white shadow-2xl ring-2 ${ring} backdrop-blur p-4 space-y-3`}
      role="region"
      aria-label="Presenter timer"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Room timer
        </span>
        <div className="flex items-center gap-1">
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
            ? 'text-rose-400 animate-pulse'
            : timer.tone === 'warning'
            ? 'text-amber-300'
            : 'text-white'
        }`}
      >
        {formatTimerClock(timer.remainSec)}
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full ${TONE_BAR[timer.tone]} transition-[width] duration-300`}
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
          onClick={timer.reset}
          aria-label="Reset room timer"
          className="p-2 rounded-lg bg-white/10 hover:bg-white/15 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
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
