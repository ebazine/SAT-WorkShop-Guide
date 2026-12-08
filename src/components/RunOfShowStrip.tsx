import React, { useMemo } from 'react';
import type { WorkshopAgenda } from '../types/workshop';
import { addMinutesToClock, analyzeAgenda, formatMinutes, zoneLabel } from '../utils/workshopLogic';
import { ALL_ZONES, ZONE_STYLE } from './zoneStyles';

interface RunOfShowStripProps {
  agenda: WorkshopAgenda;
  /** Highlight the module currently being run. */
  activeIdx?: number | null;
  /** Position of the "now" marker as a percentage, or null to hide it. */
  nowPct?: number | null;
  onSelect?: (uid: string, idx: number) => void;
  hint?: string;
  title?: string;
  compact?: boolean;
}

function clockToMinutes(hhmm: string): number {
  const [h, m] = (hhmm || '09:00').split(':').map((x) => parseInt(x, 10));
  return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
}

/** Zone-coloured, proportional timeline of an agenda. */
export const RunOfShowStrip: React.FC<RunOfShowStripProps> = ({
  agenda,
  activeIdx = null,
  nowPct = null,
  onSelect,
  hint,
  title = 'Run of show',
  compact = false,
}) => {
  const diag = useMemo(() => analyzeAgenda(agenda), [agenda]);
  const startMin = clockToMinutes(agenda.startTime);

  const hourTicks = useMemo(() => {
    if (diag.totalMinutes <= 0) return [] as Array<{ pct: number; label: string }>;
    const ticks: Array<{ pct: number; label: string }> = [];
    const firstHour = Math.ceil(startMin / 60) * 60;
    for (let t = firstHour; t <= startMin + diag.totalMinutes; t += 60) {
      const pct = ((t - startMin) / diag.totalMinutes) * 100;
      if (pct > 9 && pct < 91) ticks.push({ pct, label: addMinutesToClock('00:00', t) });
    }
    return ticks;
  }, [startMin, diag.totalMinutes]);

  return (
    <section
      className={compact ? '' : 'bg-white border border-slate-200 rounded-xl p-4 sm:p-5'}
      aria-label="Run of show timeline"
    >
      <div className={`flex flex-wrap items-baseline justify-between gap-2 ${nowPct !== null ? 'mb-6' : 'mb-3'}`}>
        <h2 className="font-display text-sm font-bold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500 tabular-nums">
          <span className="font-mono font-semibold text-slate-800">{agenda.startTime}</span> →{' '}
          <span className="font-mono font-semibold text-slate-800">{diag.endClock}</span> ·{' '}
          {formatMinutes(diag.totalMinutes)}
          {hint ? ` · ${hint}` : ''}
        </p>
      </div>
      <div className="relative">
        <div className="flex h-11 rounded-lg overflow-hidden gap-[2px] bg-white">
          {agenda.items.length === 0 && (
            <div className="w-full h-full rounded-lg border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
              No modules scheduled yet
            </div>
          )}
          {agenda.items.map((it, idx) => {
            const style = ZONE_STYLE[it.zone] ?? ZONE_STYLE.break;
            const pct = diag.totalMinutes > 0 ? (it.duration / diag.totalMinutes) * 100 : 0;
            const isActive = activeIdx === idx;
            const content = (
              <>
                {pct > 9 && (
                  <span className="block text-[10px] font-semibold leading-tight truncate">
                    {it.title.replace(/\s*\(.*\)\s*$/, '')}
                  </span>
                )}
                {pct > 6 && <span className="block text-[10px] font-mono opacity-80 tabular-nums">{it.duration}m</span>}
              </>
            );
            const cls = `relative h-full min-w-[6px] px-1.5 text-left overflow-hidden ${style.bar} ${style.barText} ${
              isActive ? 'ring-2 ring-inset ring-slate-900' : ''
            }`;
            return onSelect ? (
              <button
                key={it.uid}
                type="button"
                onClick={() => onSelect(it.uid, idx)}
                title={`${it.title} · ${it.duration} min · ${zoneLabel(it.zone)}`}
                aria-label={`${it.title}, ${it.duration} minutes`}
                className={`${cls} cursor-pointer transition-[filter] hover:brightness-95`}
                style={{ flexGrow: it.duration, flexBasis: 0 }}
              >
                {content}
              </button>
            ) : (
              <div
                key={it.uid}
                title={`${it.title} · ${it.duration} min · ${zoneLabel(it.zone)}`}
                className={cls}
                style={{ flexGrow: it.duration, flexBasis: 0 }}
              >
                {content}
              </div>
            );
          })}
        </div>
        {nowPct !== null && (
          <div
            className="absolute -top-1.5 -bottom-1.5 w-0.5 bg-rose-500 rounded pointer-events-none"
            style={{ left: `${nowPct}%` }}
            aria-hidden="true"
          >
            <span className="absolute -top-4 -translate-x-1/2 text-[9px] font-bold text-rose-600 uppercase">now</span>
          </div>
        )}
      </div>
      <div className="relative h-4 mt-1.5 text-[10px] font-mono text-slate-400 tabular-nums">
        <span className="absolute left-0">{agenda.startTime}</span>
        {hourTicks.map((t) => (
          <span key={`${t.label}-${t.pct}`} className="absolute -translate-x-1/2 hidden sm:inline" style={{ left: `${t.pct}%` }}>
            {t.label}
          </span>
        ))}
        <span className="absolute right-0">{diag.endClock}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
        {ALL_ZONES.map((z) => (
          <span key={z} className="inline-flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-sm ${ZONE_STYLE[z].dot}`} />
            {zoneLabel(z)}
          </span>
        ))}
      </div>
    </section>
  );
};
