import React, { useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { TECHNIQUE_GUIDES } from '../data/techniqueGuides';
import { EFFORT_LABELS, TECHNIQUE_INSIGHTS } from '../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../data/techniques';
import { zoneLabel } from '../utils/workshopLogic';

interface TechniqueCompareModalProps {
  ids: string[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onOpenTech: (id: string) => void;
  onAdd: (id: string) => void;
  addLabel?: string;
  isAdded?: (id: string) => boolean;
}

/** Side-by-side comparison of 2–3 techniques on the same criteria. */
export const TechniqueCompareModal: React.FC<TechniqueCompareModalProps> = ({
  ids,
  onClose,
  onRemove,
  onOpenTech,
  onAdd,
  addLabel = 'Add to agenda',
  isAdded,
}) => {
  const techs = ids
    .map((id) => SAT_TECHNIQUES.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  useEffect(() => {
    if (techs.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [techs.length, onClose]);

  if (techs.length === 0) return null;

  const rows: Array<{ label: string; render: (id: string) => React.ReactNode }> = [
    { label: 'Best for', render: (id) => TECHNIQUE_INSIGHTS[id]?.bestFor },
    {
      label: 'Time & group',
      render: (id) => {
        const t = SAT_TECHNIQUES.find((x) => x.id === id)!;
        return (
          <span>
            <span className="font-mono font-semibold tabular-nums">{t.duration} min</span> · {t.groupSize}
          </span>
        );
      },
    },
    { label: 'Diamond phase', render: (id) => zoneLabel(SAT_TECHNIQUES.find((x) => x.id === id)!.zone) },
    {
      label: 'Effort',
      render: (id) => {
        const i = TECHNIQUE_INSIGHTS[id];
        if (!i) return null;
        return (
          <ul className="space-y-0.5">
            <li>{EFFORT_LABELS.prep[i.prep - 1]}</li>
            <li>{EFFORT_LABELS.skill[i.skill - 1]}</li>
            <li>{EFFORT_LABELS.energy[i.energy - 1]}</li>
          </ul>
        );
      },
    },
    {
      label: 'Strengths',
      render: (id) => (
        <ul className="list-disc pl-4 space-y-1">
          {TECHNIQUE_INSIGHTS[id]?.strengths.map((s) => <li key={s}>{s}</li>)}
        </ul>
      ),
    },
    {
      label: 'Limitations',
      render: (id) => (
        <ul className="list-disc pl-4 space-y-1">
          {TECHNIQUE_INSIGHTS[id]?.limitations.map((s) => <li key={s}>{s}</li>)}
        </ul>
      ),
    },
    {
      label: 'Avoid when',
      render: (id) => (
        <ul className="list-disc pl-4 space-y-1">
          {TECHNIQUE_INSIGHTS[id]?.avoidWhen.map((s) => <li key={s}>{s}</li>)}
        </ul>
      ),
    },
    {
      label: 'Sequence role',
      render: (id) => {
        const g = TECHNIQUE_GUIDES[id];
        if (!g) return null;
        return (
          <div className="space-y-1">
            <div className="font-semibold text-slate-900">{g.sequence.position}</div>
            <div className="text-slate-600">{g.sequence.handoffNote}</div>
          </div>
        );
      },
    },
    {
      label: 'Worked example',
      render: (id) => {
        const g = TECHNIQUE_GUIDES[id];
        if (!g) return null;
        return (
          <div className="space-y-1">
            <div className="font-semibold text-slate-900">{g.workedExample.title}</div>
            <div className="text-slate-600">{g.workedExample.outcome}</div>
          </div>
        );
      },
    },
    {
      label: 'Biases countered',
      render: (id) => SAT_TECHNIQUES.find((x) => x.id === id)!.biases.join(', '),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[55] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Compare techniques"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl ring-1 ring-slate-900/10 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Compare techniques</h2>
            <p className="text-xs text-slate-500">Same questions, side by side. Pick the one that fits your room.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-auto custom-scroll">
          <table className="w-full text-xs text-slate-700 border-collapse min-w-[640px]">
            <thead className="sticky top-0 bg-white z-10">
              <tr>
                <th className="w-32 p-3 border-b border-slate-200" />
                {techs.map((t) => (
                  <th key={t.id} className="p-3 border-b border-slate-200 text-left align-top">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenTech(t.id)}
                        className="font-display text-sm font-bold text-slate-900 hover:text-[#3730A3] text-left cursor-pointer"
                      >
                        {t.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(t.id)}
                        aria-label={`Remove ${t.name} from comparison`}
                        className="p-1 rounded text-slate-400 hover:text-slate-800 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] font-normal text-slate-500 mt-0.5">{t.methodology}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="align-top">
                  <th scope="row" className="p-3 border-b border-slate-100 text-left text-[11px] font-semibold text-slate-500">
                    {row.label}
                  </th>
                  {techs.map((t) => (
                    <td key={t.id} className="p-3 border-b border-slate-100 leading-snug">
                      {row.render(t.id)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th className="p-3" />
                {techs.map((t) => {
                  const added = isAdded?.(t.id) ?? false;
                  return (
                    <td key={t.id} className="p-3">
                      <button
                        type="button"
                        disabled={added}
                        onClick={() => onAdd(t.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold disabled:bg-emerald-600 disabled:opacity-90 cursor-pointer"
                      >
                        {!added && <Plus className="w-3.5 h-3.5" />}
                        {added ? 'In your plan' : addLabel}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
