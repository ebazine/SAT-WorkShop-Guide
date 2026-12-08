import React from 'react';
import { Ban, CircleCheck, CircleMinus } from 'lucide-react';
import { EFFORT_LABELS, type TechniqueInsight } from '../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../data/techniques';

const DIMENSIONS: Array<{ key: 'prep' | 'skill' | 'energy'; label: string }> = [
  { key: 'prep', label: 'Preparation' },
  { key: 'skill', label: 'Facilitation' },
  { key: 'energy', label: 'Room energy' },
];

/** Three small 1–3 dot meters: preparation, facilitation skill and room energy. */
export const EffortMeter: React.FC<{ insight: TechniqueInsight; compact?: boolean }> = ({ insight, compact }) => (
  <dl className={compact ? 'flex flex-wrap gap-x-3 gap-y-1' : 'space-y-1.5'}>
    {DIMENSIONS.map(({ key, label }) => {
      const level = insight[key];
      return (
        <div key={key} className="flex items-center gap-2 text-[11px]" title={`${label}: ${EFFORT_LABELS[key][level - 1]}`}>
          <dt className={`text-slate-500 ${compact ? '' : 'w-20'}`}>{label}</dt>
          <dd className="flex items-center gap-1.5">
            <span className="flex gap-0.5" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`w-1.5 h-3 rounded-sm ${n <= level ? 'bg-slate-700' : 'bg-slate-200'}`}
                />
              ))}
            </span>
            {!compact && <span className="text-slate-700">{EFFORT_LABELS[key][level - 1]}</span>}
            {compact && <span className="sr-only">{EFFORT_LABELS[key][level - 1]}</span>}
          </dd>
        </div>
      );
    })}
  </dl>
);

/** Strengths and limitations side by side, plus "avoid when". */
export const ProsCons: React.FC<{ insight: TechniqueInsight; limit?: number; showAvoid?: boolean }> = ({
  insight,
  limit,
  showAvoid = true,
}) => {
  const pros = limit ? insight.strengths.slice(0, limit) : insight.strengths;
  const cons = limit ? insight.limitations.slice(0, limit) : insight.limitations;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800 mb-1.5">Strengths</p>
          <ul className="space-y-1.5">
            {pros.map((p) => (
              <li key={p} className="flex items-start gap-1.5 text-xs text-slate-800 leading-snug">
                <CircleCheck className="w-3.5 h-3.5 mt-px text-emerald-600 shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800 mb-1.5">Limitations</p>
          <ul className="space-y-1.5">
            {cons.map((c) => (
              <li key={c} className="flex items-start gap-1.5 text-xs text-slate-800 leading-snug">
                <CircleMinus className="w-3.5 h-3.5 mt-px text-amber-600 shrink-0" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {showAvoid && (
        <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-rose-800 mb-1.5">Avoid it when</p>
          <ul className="space-y-1.5">
            {insight.avoidWhen.map((a) => (
              <li key={a} className="flex items-start gap-1.5 text-xs text-slate-800 leading-snug">
                <Ban className="w-3.5 h-3.5 mt-px text-rose-500 shrink-0" />
                {a}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

/** "Try instead" list linking to alternative techniques. */
export const Alternatives: React.FC<{ insight: TechniqueInsight; onOpen: (id: string) => void }> = ({
  insight,
  onOpen,
}) => (
  <ul className="space-y-1.5">
    {insight.alternatives.map((a) => {
      const t = SAT_TECHNIQUES.find((x) => x.id === a.id);
      if (!t) return null;
      return (
        <li key={a.id} className="text-xs text-slate-700 leading-snug">
          <button
            type="button"
            onClick={() => onOpen(a.id)}
            className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            {t.name}
          </button>{' '}
          — if {a.when}.
        </li>
      );
    })}
  </ul>
);
