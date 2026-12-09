import React, { useMemo, useState } from 'react';
import { Check, GitCompareArrows, Plus, Search, X } from 'lucide-react';
import { SAT_TO_BOARD } from '../data/referenceData';
import { TECHNIQUE_GUIDES } from '../data/techniqueGuides';
import { TECHNIQUE_INSIGHTS } from '../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../data/techniques';
import { TechniqueCompareModal } from './TechniqueCompareModal';
import { EffortMeter } from './TechniqueInsightBits';
import type {
  ActivityTag,
  DiamondZoneId,
  Methodology,
  TechniqueFamily,
} from '../types/workshop';
import { zoneLabel } from '../utils/workshopLogic';

type DurationBand = 'all' | 'quick' | 'standard' | 'deep';

interface LibraryViewProps {
  agendaTechIds?: string[];
  onOpenTech: (techId: string) => void;
  onAddToAgenda: (techId: string) => void;
}

const countMethod = (m: Methodology) => SAT_TECHNIQUES.filter((t) => t.methodology === m).length;

const METHODOLOGY_TABS: Array<{ value: 'all' | Methodology; label: string }> = [
  { value: 'all', label: `All (${SAT_TECHNIQUES.length})` },
  { value: 'SAT', label: `SATs (${countMethod('SAT')})` },
  { value: 'Hybrid', label: `Hybrid (${countMethod('Hybrid')})` },
  { value: 'Liberating Structures', label: `Liberating Structures (${countMethod('Liberating Structures')})` },
  { value: 'Design Thinking', label: `Design Thinking (${countMethod('Design Thinking')})` },
  { value: 'Gamestorming', label: `Gamestorming (${countMethod('Gamestorming')})` },
  { value: 'Systems & Strategy', label: `Systems & Strategy (${countMethod('Systems & Strategy')})` },
  { value: 'Kaner Participatory', label: `Kaner (${countMethod('Kaner Participatory')})` },
];

export const LibraryView: React.FC<LibraryViewProps> = ({
  agendaTechIds = [],
  onOpenTech,
  onAddToAgenda,
}) => {
  const [search, setSearch] = useState('');
  const [methodology, setMethodology] = useState<'all' | Methodology>('all');
  const [activity, setActivity] = useState<'all' | ActivityTag>('all');
  const [zone, setZone] = useState<'all' | DiamondZoneId>('all');
  const [family, setFamily] = useState<'all' | TechniqueFamily>('all');
  const [durationBand, setDurationBand] = useState<DurationBand>('all');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const inAgendaSet = useMemo(() => new Set(agendaTechIds), [agendaTechIds]);

  const toggleCompare = (id: string) =>
    setCompareIds((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : ids.length >= 3 ? [...ids.slice(1), id] : [...ids, id]
    );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SAT_TECHNIQUES.filter((t) => {
      if (methodology !== 'all' && t.methodology !== methodology) return false;
      if (activity !== 'all' && !t.activities.includes(activity)) return false;
      if (zone !== 'all' && t.zone !== zone) return false;
      if (family !== 'all' && t.family !== family) return false;
      if (durationBand === 'quick' && t.duration > 30) return false;
      if (durationBand === 'standard' && (t.duration <= 30 || t.duration > 50)) return false;
      if (durationBand === 'deep' && t.duration <= 50) return false;
      const guide = TECHNIQUE_GUIDES[t.id];
      if (
        q &&
        !`${t.name} ${t.methodology} ${t.family} ${t.summary} ${t.biases.join(' ')} ${t.rumelt} ${t.remoteTip} ${
          t.hybridOrigins?.join(' ') ?? ''
        } ${TECHNIQUE_INSIGHTS[t.id]?.bestFor ?? ''} ${guide?.overview ?? ''} ${guide?.sequence.position ?? ''} ${
          guide?.workedExample.title ?? ''
        }`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, methodology, activity, zone, family, durationBand]);

  const hasActiveFilter =
    search.trim() !== '' ||
    methodology !== 'all' ||
    activity !== 'all' ||
    zone !== 'all' ||
    family !== 'all' ||
    durationBand !== 'all';

  const resetFilters = () => {
    setSearch('');
    setMethodology('all');
    setActivity('all');
    setZone('all');
    setFamily('all');
    setDurationBand('all');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#3730A3]">Learn the methods</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">Technique library</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Structured Analytic Techniques paired with Design Thinking, Systems Thinking, Liberating Structures,
            Gamestorming, Sam Kaner, and purpose-built Hybrid exercises. Open any card for its extended guide,
            sequencing handoffs, and a full worked example.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
          Showing <span className="font-bold text-slate-900">{filtered.length}</span> of{' '}
          {SAT_TECHNIQUES.length} techniques
        </div>
      </div>

      {/* Interactive Segmented Methodology Bar + Filter Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit max-w-full overflow-x-auto custom-scroll">
          {METHODOLOGY_TABS.map((tab) => {
            const active = methodology === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setMethodology(tab.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <div className="relative sm:col-span-2 lg:col-span-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Search techniques"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, bias, example…"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30 focus:border-[#3730A3]"
            />
          </div>
          <select
            aria-label="Filter by workshop activity"
            value={activity}
            onChange={(e) => setActivity(e.target.value as 'all' | ActivityTag)}
            className="lg:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
          >
            <option value="all">All Activities</option>
            <option value="framing">Problem Framing &amp; Discovery</option>
            <option value="assumptions">Challenging Assumptions</option>
            <option value="diagnosis">Competing Explanations &amp; Root Cause</option>
            <option value="stresstest">Stress-Testing &amp; Risk</option>
            <option value="foresight">Future Scenarios &amp; Early Warning</option>
            <option value="decision">Prioritizing &amp; Deciding</option>
            <option value="alignment">Alignment &amp; Dialogue</option>
          </select>
          <select
            aria-label="Filter by Diamond zone"
            value={zone}
            onChange={(e) => setZone(e.target.value as 'all' | DiamondZoneId)}
            className="lg:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
          >
            <option value="all">All Diamond Zones</option>
            <option value="divergent">Divergent Zone</option>
            <option value="groan">Groan Zone</option>
            <option value="convergent">Convergent Zone</option>
            <option value="closure">Closure Zone</option>
          </select>
          <select
            aria-label="Filter by technique family"
            value={family}
            onChange={(e) => setFamily(e.target.value as 'all' | TechniqueFamily)}
            className="lg:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
          >
            <option value="all">All Families</option>
            <option value="Exploration">Exploration</option>
            <option value="Diagnostic">Diagnostic</option>
            <option value="Reframing">Reframing</option>
            <option value="Foresight">Foresight</option>
            <option value="Decision Support">Decision Support</option>
            <option value="Participatory Format">Participatory Format</option>
          </select>
          <select
            aria-label="Filter by exercise duration"
            value={durationBand}
            onChange={(e) => setDurationBand(e.target.value as DurationBand)}
            className="lg:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
          >
            <option value="all">Any Duration</option>
            <option value="quick">Quick (≤ 30 min)</option>
            <option value="standard">Standard (35–50 min)</option>
            <option value="deep">Deep Dive (55+ min)</option>
          </select>
          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilter}
            className="lg:col-span-1 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 transition-colors cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Cards Grid — Clean Zero-Pill Typographic Metadata */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">
            No techniques match your current filter combination.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((t) => {
            const hasBoard = Boolean(SAT_TO_BOARD[t.id]);
            const insight = TECHNIQUE_INSIGHTS[t.id];
            const comparing = compareIds.includes(t.id);
            const inAgenda = inAgendaSet.has(t.id);
            return (
              <article
                key={t.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between transition-colors ${
                  comparing ? 'border-[#3730A3] ring-1 ring-[#3730A3]/30' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="truncate">
                      <span className="font-semibold text-slate-800">{t.methodology}</span>
                      {' · '}
                      {zoneLabel(t.zone)}
                      {hasBoard ? ' · Live Board' : ''}
                    </span>
                    <span className="font-mono font-semibold text-slate-700 tabular-nums shrink-0">
                      {t.duration}m
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">{t.name}</h3>
                    {inAgenda && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 shrink-0">
                        <Check className="w-3 h-3" />
                        In agenda
                      </span>
                    )}
                  </div>
                  {t.hybridOrigins && t.hybridOrigins.length > 0 && (
                    <p className="mt-1 text-[11px] font-medium text-[#3730A3] leading-snug">
                      Hybrid · {t.hybridOrigins.join(' + ')}
                    </p>
                  )}
                  {insight ? (
                    <>
                      <p className="mt-1.5 text-xs text-slate-800 font-medium leading-relaxed">{insight.bestFor}</p>
                      <div className="mt-3 space-y-1.5 text-xs leading-snug">
                        <p className="text-slate-700">
                          <span className="font-bold text-emerald-700">+ </span>
                          {insight.strengths[0]}
                        </p>
                        <p className="text-slate-700">
                          <span className="font-bold text-amber-700">− </span>
                          {insight.limitations[0]}
                        </p>
                      </div>
                      <div className="mt-3">
                        <EffortMeter insight={insight} compact />
                      </div>
                    </>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{t.summary}</p>
                  )}
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenTech(t.id)}
                      className="text-xs font-semibold text-[#3730A3] hover:text-[#312E81] transition-colors cursor-pointer"
                    >
                      Guide &amp; example →
                    </button>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={comparing}
                        onChange={() => toggleCompare(t.id)}
                        aria-label={`Compare ${t.name}`}
                        className="rounded border-slate-300 text-[#3730A3]"
                      />
                      Compare
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToAgenda(t.id)}
                    aria-label={`Add ${t.name} to agenda`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agenda
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {compareIds.length > 0 && (
        <div className="sticky bottom-4 z-20 flex justify-center no-print">
          <div className="inline-flex items-center gap-3 rounded-full bg-slate-900 text-white pl-4 pr-1.5 py-1.5 shadow-xl">
            <span className="text-xs font-semibold">
              {compareIds.length} selected{compareIds.length < 2 ? ' — pick one more' : ''}
            </span>
            <button
              type="button"
              disabled={compareIds.length < 2}
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              Compare side by side
            </button>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              aria-label="Clear comparison"
              className="p-1.5 rounded-full text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {compareOpen && (
        <TechniqueCompareModal
          ids={compareIds}
          onClose={() => setCompareOpen(false)}
          onRemove={(id) => setCompareIds((ids) => ids.filter((x) => x !== id))}
          onOpenTech={onOpenTech}
          onAdd={onAddToAgenda}
        />
      )}
    </div>
  );
};

