import React, { useMemo, useState } from 'react';
import {
  ArrowRightCircle,
  Copy,
  Eye,
  EyeOff,
  FileDown,
  Maximize2,
  Minimize2,
  Trash2,
} from 'lucide-react';
import { ACH_SAMPLE } from '../data/referenceData';
import type {
  AchRating,
  AchState,
  BoardId,
  BowtieState,
  ConvergenceState,
  FuturesState,
  HnwBucket,
  IndicatorItem,
  IndicatorStatus,
  KacCard,
  KacStatus,
  PcffState,
  PremortemState,
  RetroState,
} from '../types/workshop';
import {
  cycleAchRating,
  evaluateAch,
  evaluateGradients,
  formatPenalty,
} from '../utils/workshopLogic';
import { RetroBoard } from './RetroBoard';

interface LiveBoardsViewProps {
  activeBoard: BoardId;
  projectionMode: boolean;
  onToggleProjection: () => void;
  onSelectBoard: (board: BoardId) => void;
  ach: AchState;
  onUpdateAch: (updater: (prev: AchState) => AchState) => void;
  kac: KacCard[];
  onUpdateKac: (updater: (prev: KacCard[]) => KacCard[]) => void;
  onPushKacToAch: () => void;
  premortem: PremortemState;
  onUpdatePremortem: (updater: (prev: PremortemState) => PremortemState) => void;
  onPushPremortemToIndicators: () => void;
  futures: FuturesState;
  onUpdateFutures: (updater: (prev: FuturesState) => FuturesState) => void;
  convergence: ConvergenceState;
  onUpdateConvergence: (updater: (prev: ConvergenceState) => ConvergenceState) => void;
  bowtie: BowtieState;
  onUpdateBowtie: (updater: (prev: BowtieState) => BowtieState) => void;
  pcff: PcffState;
  onUpdatePcff: (updater: (prev: PcffState) => PcffState) => void;
  indicators: IndicatorItem[];
  onUpdateIndicators: (updater: (prev: IndicatorItem[]) => IndicatorItem[]) => void;
  retro: RetroState;
  onUpdateRetro: (updater: (prev: RetroState) => RetroState) => void;
  onSendRetroToParkingLot: () => void;
  onExportSynthesisPdf: () => void;
  onCopyFullReport: () => void;
  onNotify: (msg: string) => void;
}

const BOARD_TABS: Array<{ id: BoardId; label: string }> = [
  { id: 'ach', label: '1. ACH Matrix' },
  { id: 'kac', label: '2. Key Assumptions' },
  { id: 'premortem', label: '3. Premortem' },
  { id: 'futures', label: '4. 2×2 Futures' },
  { id: 'convergence', label: '5. How-Now-Wow & Gradients' },
  { id: 'bowtie', label: '6. Bowtie' },
  { id: 'pcff', label: '7. Pros-Cons-Faults-Fixes' },
  { id: 'indicators', label: '8. Indicators & Signposts' },
  { id: 'retro', label: '9. Keep · Develop · Stop · Start' },
];

const KAC_CYCLE: KacStatus[] = ['solid', 'caveated', 'fragile'];
const HNW_CYCLE: HnwBucket[] = ['now', 'wow', 'how'];
const IND_CYCLE: IndicatorStatus[] = ['watching', 'emerging', 'triggered'];

function achCellStyle(val: AchRating): string {
  switch (val) {
    case '++':
      return 'bg-emerald-100 text-emerald-950 font-bold border-emerald-300';
    case '+':
      return 'bg-emerald-50 text-emerald-800 font-semibold border-emerald-200';
    case '-':
      return 'bg-amber-100 text-amber-950 font-bold border-amber-300';
    case '--':
      return 'bg-rose-100 text-rose-950 font-bold border-rose-300';
    case 'N/A':
      return 'bg-slate-50 text-slate-400 border-slate-200';
    default:
      return 'bg-white text-slate-600 border-slate-200';
  }
}

export const LiveBoardsView: React.FC<LiveBoardsViewProps> = ({
  activeBoard,
  projectionMode,
  onToggleProjection,
  onSelectBoard,
  ach,
  onUpdateAch,
  kac,
  onUpdateKac,
  onPushKacToAch,
  premortem,
  onUpdatePremortem,
  onPushPremortemToIndicators,
  futures,
  onUpdateFutures,
  convergence,
  onUpdateConvergence,
  bowtie,
  onUpdateBowtie,
  pcff,
  onUpdatePcff,
  indicators,
  onUpdateIndicators,
  retro,
  onUpdateRetro,
  onSendRetroToParkingLot,
  onExportSynthesisPdf,
  onCopyFullReport,
  onNotify,
}) => {
  // Local form states
  const [newEvidence, setNewEvidence] = useState('');
  const [kacText, setKacText] = useState('');
  const [kacOpposite, setKacOpposite] = useState('');
  const [pmCause, setPmCause] = useState('');
  const [hnwText, setHnwText] = useState('');
  const [hnwBucket, setHnwBucket] = useState<HnwBucket>('wow');
  const [btCause, setBtCause] = useState('');
  const [btPrev, setBtPrev] = useState('');
  const [btCons, setBtCons] = useState('');
  const [btRec, setBtRec] = useState('');
  const [pcffPro, setPcffPro] = useState('');
  const [pcffFault, setPcffFault] = useState('');
  const [pcffCon, setPcffCon] = useState('');
  const [pcffFix, setPcffFix] = useState('');
  const [indSignal, setIndSignal] = useState('');
  const [indScenario, setIndScenario] = useState('');
  const [indOwner, setIndOwner] = useState('');
  const [indCadence, setIndCadence] = useState('Monthly');
  const [indTrigger, setIndTrigger] = useState('');

  const achResult = useMemo(() => evaluateAch(ach), [ach]);
  const gradResult = useMemo(
    () => evaluateGradients(convergence.gradVotes),
    [convergence.gradVotes]
  );

  const sortedPremortem = useMemo(
    () => [...premortem.items].sort((a, b) => b.votes - a.votes),
    [premortem.items]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-medium text-[#3730A3]">
            Projection-Ready Live Canvases
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Live Workshop Boards ({BOARD_TABS.length})
          </h1>
          {!projectionMode && (
            <p className="text-sm text-slate-600 mt-1">
              Project these interactive boards live in the room. Every edit auto-saves and
              feeds directly into your Synthesis PDF.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleProjection}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              projectionMode
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
            }`}
          >
            {projectionMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                Exit Projection Mode
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                Project Fullscreen
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onExportSynthesisPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            Synthesis PDF
          </button>
          <button
            type="button"
            onClick={onCopyFullReport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Markdown
          </button>
        </div>
      </div>

      {/* Board Sub-Tabs */}
      <div
        className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg no-print"
        role="tablist"
        aria-label="Live Workshop Boards"
      >
        {BOARD_TABS.map((b) => {
          const active = activeBoard === b.id;
          const countMap: Record<BoardId, number> = {
            ach: ach.evidence.length,
            kac: kac.length,
            premortem: premortem.items.length,
            futures: futures.quadrants.filter((q) => q.title.trim() || q.story.trim()).length,
            convergence: convergence.hnw.length,
            bowtie: bowtie.left.length + bowtie.right.length,
            pcff: pcff.pros.length + pcff.cons.length,
            indicators: indicators.length,
            retro: retro.cards.length,
          };
          const count = countMap[b.id];
          return (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectBoard(b.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{b.label}</span>
              {count > 0 && (
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    active ? 'text-[#3730A3]' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* BOARD 1: ACH MATRIX */}
      {activeBoard === 'ach' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Analysis of Competing Hypotheses (ACH) Matrix
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Score horizontally row-by-row. Click the eye icon on any evidence row to run a live
                sensitivity test.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => {
                  onUpdateAch(() => JSON.parse(JSON.stringify(ACH_SAMPLE)));
                  onNotify('Loaded sample ACH case');
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Load Sample
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateAch(() => ({
                    title: 'Untitled Focal Question',
                    hypotheses: ['H1: Primary Theory', 'H2: Alternative A', 'H3: Alternative B'],
                    evidence: [
                      {
                        id: `e_${Date.now()}`,
                        text: 'E1: First key piece of evidence',
                        excluded: false,
                        ratings: ['0', '0', '0'],
                      },
                    ],
                  }));
                  onNotify('Started blank ACH matrix');
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Start Blank
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end no-print">
            <div className="md:col-span-5">
              <label htmlFor="ach-title" className="block text-xs font-medium text-slate-600 mb-1">
                Focal Question
              </label>
              <input
                id="ach-title"
                type="text"
                value={ach.title}
                onChange={(e) => onUpdateAch((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900"
              />
            </div>
            <div className="md:col-span-5">
              <label htmlFor="ach-new-ev" className="block text-xs font-medium text-slate-600 mb-1">
                Add Evidence, Gap, or Key Assumption
              </label>
              <input
                id="ach-new-ev"
                type="text"
                value={newEvidence}
                onChange={(e) => setNewEvidence(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newEvidence.trim()) {
                    e.preventDefault();
                    onUpdateAch((p) => ({
                      ...p,
                      evidence: [
                        ...p.evidence,
                        {
                          id: `e_${Date.now()}`,
                          text: newEvidence.trim(),
                          excluded: false,
                          ratings: p.hypotheses.map(() => '0'),
                        },
                      ],
                    }));
                    setNewEvidence('');
                  }
                }}
                placeholder="e.g., Partner survey shows 68% cited reporting burden"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900"
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!newEvidence.trim()) return;
                  onUpdateAch((p) => ({
                    ...p,
                    evidence: [
                      ...p.evidence,
                      {
                        id: `e_${Date.now()}`,
                        text: newEvidence.trim(),
                        excluded: false,
                        ratings: p.hypotheses.map(() => '0'),
                      },
                    ],
                  }));
                  setNewEvidence('');
                }}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                + Row
              </button>
              <button
                type="button"
                onClick={() => {
                  if (ach.hypotheses.length >= 6) {
                    onNotify('ACH works best with 3–6 mutually exclusive hypotheses');
                    return;
                  }
                  const n = ach.hypotheses.length + 1;
                  onUpdateAch((p) => ({
                    ...p,
                    hypotheses: [...p.hypotheses, `H${n}: Hypothesis ${n}`],
                    evidence: p.evidence.map((ev) => ({ ...ev, ratings: [...ev.ratings, '0'] })),
                  }));
                }}
                className="px-3 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                + Hypo
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Click any matrix cell to cycle:{' '}
            <strong className="text-emerald-800">++ Highly Consistent</strong> ·{' '}
            <strong className="text-emerald-700">+ Consistent</strong> ·{' '}
            <span>0 Neutral</span> · <strong className="text-amber-800">- Inconsistent (-1)</strong>{' '}
            · <strong className="text-rose-800">-- Highly Inconsistent (-2)</strong> ·{' '}
            <span>N/A</span>
          </p>

          <div className="overflow-x-auto custom-scroll border border-slate-200 rounded-lg">
            <table className={`w-full text-left border-collapse ${projectionMode ? 'text-sm' : 'text-xs'}`}>
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-700">
                  <th className="py-2.5 px-2 font-semibold w-10 text-center">Sens.</th>
                  <th className="py-2.5 px-3 font-semibold min-w-[230px]">
                    Evidence, Gaps &amp; Key Assumptions
                  </th>
                  <th className="py-2.5 px-2 font-semibold text-center w-20">Diag.</th>
                  {ach.hypotheses.map((h, hIdx) => (
                    <th key={hIdx} className="py-2.5 px-2 font-semibold text-center min-w-[130px]">
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="text"
                          aria-label={`Hypothesis ${hIdx + 1} title`}
                          value={h}
                          onChange={(e) => {
                            const val = e.target.value;
                            onUpdateAch((p) => ({
                              ...p,
                              hypotheses: p.hypotheses.map((item, i) => (i === hIdx ? val : item)),
                            }));
                          }}
                          className="w-full text-center bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#3730A3] focus:outline-none text-xs font-bold text-slate-900"
                        />
                        {ach.hypotheses.length > 2 && (
                          <button
                            type="button"
                            aria-label={`Delete hypothesis ${h}`}
                            onClick={() =>
                              onUpdateAch((p) => ({
                                ...p,
                                hypotheses: p.hypotheses.filter((_, i) => i !== hIdx),
                                evidence: p.evidence.map((ev) => ({
                                  ...ev,
                                  ratings: ev.ratings.filter((_, i) => i !== hIdx),
                                })),
                              }))
                            }
                            className="text-slate-400 hover:text-rose-600 font-bold shrink-0 cursor-pointer"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ach.evidence.map((ev, rIdx) => {
                  const isDiag = achResult.rowDiagnosticity[rIdx];
                  return (
                    <tr
                      key={ev.id}
                      className={ev.excluded ? 'opacity-45 bg-slate-50' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-2 px-2 text-center">
                        <button
                          type="button"
                          aria-label={
                            ev.excluded
                              ? `Include "${ev.text}" in sensitivity test`
                              : `Exclude "${ev.text}" from sensitivity test`
                          }
                          onClick={() =>
                            onUpdateAch((p) => ({
                              ...p,
                              evidence: p.evidence.map((row, i) =>
                                i === rIdx ? { ...row, excluded: !row.excluded } : row
                              ),
                            }))
                          }
                          className="p-1.5 rounded hover:bg-slate-200 text-slate-500 cursor-pointer"
                        >
                          {ev.excluded ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>
                      <td
                        className={`py-2.5 px-3 font-medium text-slate-800 ${
                          ev.excluded ? 'line-through' : ''
                        }`}
                      >
                        {ev.text}
                      </td>
                      <td className="py-2.5 px-2 text-center font-medium">
                        <span
                          className={
                            isDiag ? 'text-[#3730A3] font-semibold' : 'text-slate-400'
                          }
                        >
                          {isDiag ? 'High' : 'None'}
                        </span>
                      </td>
                      {ev.ratings.map((val, cIdx) => (
                        <td key={cIdx} className="py-2 px-2 text-center">
                          <button
                            type="button"
                            aria-label={`Rate ${ev.text} against ${ach.hypotheses[cIdx]}: currently ${val}`}
                            onClick={() =>
                              onUpdateAch((p) => ({
                                ...p,
                                evidence: p.evidence.map((row, i) =>
                                  i === rIdx
                                    ? {
                                        ...row,
                                        ratings: row.ratings.map((r, j) =>
                                          j === cIdx ? cycleAchRating(r) : r
                                        ),
                                      }
                                    : row
                                ),
                              }))
                            }
                            className={`w-14 py-1.5 rounded-md border font-mono text-xs transition-transform active:scale-95 cursor-pointer ${achCellStyle(
                              val
                            )}`}
                          >
                            {val}
                          </button>
                        </td>
                      ))}
                      <td className="py-2 px-1 text-center">
                        <button
                          type="button"
                          aria-label={`Remove evidence row "${ev.text}"`}
                          onClick={() =>
                            onUpdateAch((p) => ({
                              ...p,
                              evidence: p.evidence.filter((_, i) => i !== rIdx),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600 font-bold text-sm px-1 cursor-pointer"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-slate-900 text-white font-semibold">
                  <td colSpan={3} className="py-3 px-3 text-xs">
                    Inconsistency Score (Lower = Stronger Survivor)
                  </td>
                  {achResult.scores.map((sc, idx) => (
                    <td key={idx} className="py-3 px-2 text-center font-mono tabular-nums">
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-xs ${
                          sc === achResult.minScore
                            ? 'bg-emerald-600 text-white'
                            : sc === achResult.maxScore && achResult.maxScore > achResult.minScore
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {formatPenalty(sc)}
                      </span>
                    </td>
                  ))}
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="text-slate-900">Tentative Leader (Fewest Inconsistencies): </strong>
              <span className="font-bold text-emerald-700">
                {achResult.leaders.join(' / ') || 'None'}
              </span>{' '}
              <span className="font-mono text-slate-600 tabular-nums">
                (penalty: {formatPenalty(achResult.minScore)})
              </span>
            </div>
            <div className="text-slate-500 tabular-nums">
              {achResult.diagnosticRowCount} diagnostic rows · {achResult.excludedRowCount} excluded
              for sensitivity
            </div>
          </div>
        </section>
      )}

      {/* BOARD 2: KEY ASSUMPTIONS CHECK */}
      {activeBoard === 'kac' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Key Assumptions Check (KAC) Board
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sort tacit beliefs into Solid, Caveated, or Fragile — and push Fragile assumptions
                directly into your ACH matrix.
              </p>
            </div>
            <button
              type="button"
              onClick={onPushKacToAch}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer no-print"
            >
              <ArrowRightCircle className="w-3.5 h-3.5" />
              Send Fragile Assumptions → ACH
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!kacText.trim()) return;
              onUpdateKac((p) => [
                {
                  id: `k_${Date.now()}`,
                  text: kacText.trim(),
                  status: 'caveated',
                  opposite: kacOpposite.trim(),
                },
                ...p,
              ]);
              setKacText('');
              setKacOpposite('');
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end no-print"
          >
            <div className="md:col-span-6">
              <label htmlFor="kac-text" className="block text-xs font-medium text-slate-600 mb-1">
                New Working Assumption
              </label>
              <input
                id="kac-text"
                type="text"
                value={kacText}
                onChange={(e) => setKacText(e.target.value)}
                placeholder="e.g., Partner finance staff will remain stable through Q4"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div className="md:col-span-4">
              <label htmlFor="kac-opp" className="block text-xs font-medium text-slate-600 mb-1">
                What If Opposite Is True? (Impact)
              </label>
              <input
                id="kac-opp"
                type="text"
                value={kacOpposite}
                onChange={(e) => setKacOpposite(e.target.value)}
                placeholder="e.g., Audit delays and 2-quarter disbursement freeze"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                + Add Card
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                {
                  key: 'solid' as KacStatus,
                  title: 'Solid (Evidence-Backed)',
                  tone: 'border-emerald-200 bg-emerald-50/40',
                  textTone: 'text-emerald-900',
                },
                {
                  key: 'caveated' as KacStatus,
                  title: 'Supported with Caveats',
                  tone: 'border-amber-200 bg-amber-50/40',
                  textTone: 'text-amber-900',
                },
                {
                  key: 'fragile' as KacStatus,
                  title: 'Unsupported / Key Uncertainty',
                  tone: 'border-rose-200 bg-rose-50/40',
                  textTone: 'text-rose-900',
                },
              ] as const
            ).map((bucket) => {
              const cards = kac.filter((c) => c.status === bucket.key);
              return (
                <div key={bucket.key} className={`rounded-xl border ${bucket.tone} p-4 space-y-3`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className={`text-xs font-bold ${bucket.textTone}`}>{bucket.title}</h4>
                    <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                      {cards.length}
                    </span>
                  </div>
                  {cards.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No assumptions here.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {cards.map((card) => (
                        <div
                          key={card.id}
                          className="bg-white rounded-lg border border-slate-200 p-3.5 space-y-2"
                        >
                          <p className="text-xs font-semibold text-slate-900 leading-snug">
                            {card.text}
                          </p>
                          {card.opposite && (
                            <p className="text-[11px] text-slate-500">
                              <strong className="text-slate-700">If opposite: </strong>
                              {card.opposite}
                            </p>
                          )}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateKac((p) =>
                                  p.map((x) =>
                                    x.id === card.id
                                      ? {
                                          ...x,
                                          status:
                                            KAC_CYCLE[
                                              (KAC_CYCLE.indexOf(x.status) + 1) % KAC_CYCLE.length
                                            ],
                                        }
                                      : x
                                  )
                                )
                              }
                              className="text-[11px] font-semibold text-[#3730A3] hover:underline cursor-pointer"
                            >
                              Move Bucket →
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete assumption "${card.text}"`}
                              onClick={() => onUpdateKac((p) => p.filter((x) => x.id !== card.id))}
                              className="text-slate-400 hover:text-rose-600 text-xs font-bold cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* BOARD 3: PREMORTEM & FRAGILITY */}
      {activeBoard === 'premortem' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Premortem &amp; Taleb Fragility Stress-Test Board
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Collect failure histories, run Dotmocracy (+1), toggle nonlinear fragility, and push
                signposts straight to Board 8.
              </p>
            </div>
            <button
              type="button"
              onClick={onPushPremortemToIndicators}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer no-print"
            >
              <ArrowRightCircle className="w-3.5 h-3.5" />
              Send Signposts → Indicators
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pmCause.trim()) return;
              onUpdatePremortem((p) => ({
                ...p,
                items: [
                  ...p.items,
                  {
                    id: `p_${Date.now()}`,
                    cause: pmCause.trim(),
                    votes: 1,
                    fragility: 'recoverable',
                    fix: '',
                    signpost: '',
                  },
                ],
              }));
              setPmCause('');
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end no-print"
          >
            <div className="md:col-span-5">
              <label htmlFor="pm-plan" className="block text-xs font-medium text-slate-600 mb-1">
                Plan / Strategy Being Stress-Tested
              </label>
              <input
                id="pm-plan"
                type="text"
                value={premortem.plan}
                onChange={(e) => onUpdatePremortem((p) => ({ ...p, plan: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900"
              />
            </div>
            <div className="md:col-span-5">
              <label htmlFor="pm-cause" className="block text-xs font-medium text-slate-600 mb-1">
                Add Failure Cause (“We failed because...”)
              </label>
              <input
                id="pm-cause"
                type="text"
                value={pmCause}
                onChange={(e) => setPmCause(e.target.value)}
                placeholder="e.g., Key ministry champion rotated out 3 months before launch"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full px-3 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
              >
                + Add Failure
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
            {sortedPremortem.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-400">No failure causes added yet.</p>
            ) : (
              sortedPremortem.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <button
                      type="button"
                      aria-label={`Add dot vote to "${item.cause}" (currently ${item.votes})`}
                      onClick={() =>
                        onUpdatePremortem((p) => ({
                          ...p,
                          items: p.items.map((x) =>
                            x.id === item.id ? { ...x, votes: x.votes + 1 } : x
                          ),
                        }))
                      }
                      className="shrink-0 w-14 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:border-[#3730A3] hover:bg-indigo-50 text-center transition-colors cursor-pointer"
                    >
                      <div className="font-mono text-sm font-bold text-[#3730A3] tabular-nums leading-none">
                        {item.votes}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 mt-1">+1 Dot</div>
                    </button>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {item.cause}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePremortem((p) => ({
                              ...p,
                              items: p.items.map((x) =>
                                x.id === item.id
                                  ? {
                                      ...x,
                                      fragility:
                                        x.fragility === 'catastrophic'
                                          ? 'recoverable'
                                          : 'catastrophic',
                                    }
                                  : x
                              ),
                            }))
                          }
                          className={`text-xs font-semibold underline underline-offset-2 cursor-pointer ${
                            item.fragility === 'catastrophic'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {item.fragility === 'catastrophic'
                            ? 'Catastrophic / Nonlinear'
                            : 'Recoverable'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          aria-label={`Preventive fix for ${item.cause}`}
                          value={item.fix}
                          onChange={(e) =>
                            onUpdatePremortem((p) => ({
                              ...p,
                              items: p.items.map((x) =>
                                x.id === item.id ? { ...x, fix: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Preventive Fix..."
                          className="px-2.5 py-1.5 rounded-md border border-slate-200 text-xs text-slate-800"
                        />
                        <input
                          type="text"
                          aria-label={`Early warning signpost for ${item.cause}`}
                          value={item.signpost}
                          onChange={(e) =>
                            onUpdatePremortem((p) => ({
                              ...p,
                              items: p.items.map((x) =>
                                x.id === item.id ? { ...x, signpost: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder="Early Warning Signpost..."
                          className="px-2.5 py-1.5 rounded-md border border-slate-200 text-xs text-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete failure cause "${item.cause}"`}
                    onClick={() =>
                      onUpdatePremortem((p) => ({
                        ...p,
                        items: p.items.filter((x) => x.id !== item.id),
                      }))
                    }
                    className="self-end lg:self-center p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* BOARD 4: 2x2 ALTERNATIVE FUTURES */}
      {activeBoard === 'futures' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Alternative Futures (2×2 Quadrant Crunching™) Canvas
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Define two independent critical uncertainties, craft 4 distinct worlds, and capture
              No-Regret Actions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] p-4 rounded-lg border border-slate-200">
            <div>
              <label htmlFor="fut-x" className="block text-xs font-medium text-slate-600 mb-1">
                X-Axis Critical Uncertainty (Left ↔ Right)
              </label>
              <input
                id="fut-x"
                type="text"
                value={futures.axisX}
                onChange={(e) => onUpdateFutures((p) => ({ ...p, axisX: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="fut-y" className="block text-xs font-medium text-slate-600 mb-1">
                Y-Axis Critical Uncertainty (Bottom ↕ Top)
              </label>
              <input
                id="fut-y"
                type="text"
                value={futures.axisY}
                onChange={(e) => onUpdateFutures((p) => ({ ...p, axisY: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {futures.quadrants.map((q, idx) => {
              const borders = [
                'border-amber-200 bg-amber-50/35',
                'border-emerald-200 bg-emerald-50/35',
                'border-rose-200 bg-rose-50/35',
                'border-indigo-200 bg-indigo-50/35',
              ];
              return (
                <div key={q.id} className={`rounded-xl border ${borders[idx]} p-4 space-y-2.5`}>
                  <p className="text-[11px] font-semibold text-slate-600">{q.label}</p>
                  <input
                    type="text"
                    aria-label={`${q.label} headline`}
                    value={q.title}
                    onChange={(e) =>
                      onUpdateFutures((p) => ({
                        ...p,
                        quadrants: p.quadrants.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-sm font-bold text-slate-900"
                  />
                  <textarea
                    rows={2}
                    aria-label={`${q.label} story`}
                    value={q.story}
                    onChange={(e) =>
                      onUpdateFutures((p) => ({
                        ...p,
                        quadrants: p.quadrants.map((item, i) =>
                          i === idx ? { ...item, story: e.target.value } : item
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-700"
                  />
                  <input
                    type="text"
                    aria-label={`${q.label} signposts`}
                    value={q.signposts}
                    onChange={(e) =>
                      onUpdateFutures((p) => ({
                        ...p,
                        quadrants: p.quadrants.map((item, i) =>
                          i === idx ? { ...item, signposts: e.target.value } : item
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-600"
                  />
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
            <label htmlFor="fut-noregret" className="block text-xs font-bold text-emerald-950">
              No-Regret Actions (Robust Across All 4 Worlds)
            </label>
            <textarea
              id="fut-noregret"
              rows={2}
              value={futures.noRegret}
              onChange={(e) => onUpdateFutures((p) => ({ ...p, noRegret: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-emerald-200 bg-white text-xs text-slate-800"
            />
          </div>
        </section>
      )}

      {/* BOARD 5: HOW-NOW-WOW & GRADIENTS OF AGREEMENT */}
      {activeBoard === 'convergence' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="pb-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                How-Now-Wow Idea Selector (Gamestorming)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Break the Creative Paradox by sorting options into Now (Familiar &amp; Easy), Wow
                (Original &amp; Feasible), and How (Original &amp; Moonshot).
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!hnwText.trim()) return;
                onUpdateConvergence((p) => ({
                  ...p,
                  hnw: [...p.hnw, { id: `h_${Date.now()}`, text: hnwText.trim(), bucket: hnwBucket }],
                }));
                setHnwText('');
              }}
              className="flex flex-wrap gap-2 no-print"
            >
              <input
                type="text"
                aria-label="New strategic option"
                value={hnwText}
                onChange={(e) => setHnwText(e.target.value)}
                placeholder="Add a strategic option or initiative..."
                className="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
              <select
                aria-label="How-Now-Wow bucket"
                value={hnwBucket}
                onChange={(e) => setHnwBucket(e.target.value as HnwBucket)}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
              >
                <option value="wow">WOW (Original &amp; Feasible)</option>
                <option value="now">NOW (Familiar &amp; Quick Win)</option>
                <option value="how">HOW (Original &amp; Long-Term)</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                + Add Option
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                [
                  { key: 'now' as HnwBucket, title: 'NOW · Familiar & Quick Win', cls: 'border-sky-200 bg-sky-50/35' },
                  { key: 'wow' as HnwBucket, title: 'WOW · Original & Feasible', cls: 'border-emerald-200 bg-emerald-50/40' },
                  { key: 'how' as HnwBucket, title: 'HOW · Original & Moonshot', cls: 'border-indigo-200 bg-indigo-50/35' },
                ] as const
              ).map((col) => {
                const list = convergence.hnw.filter((x) => x.bucket === col.key);
                return (
                  <div key={col.key} className={`rounded-xl border ${col.cls} p-4 space-y-2.5`}>
                    <div className="flex items-baseline justify-between">
                      <h4 className="text-xs font-bold text-slate-900">{col.title}</h4>
                      <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                        {list.length}
                      </span>
                    </div>
                    {list.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">No options yet.</p>
                    ) : (
                      list.map((item) => (
                        <div
                          key={item.id}
                          className="bg-white rounded-lg border border-slate-200 p-3 text-xs space-y-2"
                        >
                          <p className="font-semibold text-slate-800">{item.text}</p>
                          <div className="flex justify-between pt-1.5 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateConvergence((p) => ({
                                  ...p,
                                  hnw: p.hnw.map((x) =>
                                    x.id === item.id
                                      ? {
                                          ...x,
                                          bucket:
                                            HNW_CYCLE[
                                              (HNW_CYCLE.indexOf(x.bucket) + 1) % HNW_CYCLE.length
                                            ],
                                        }
                                      : x
                                  ),
                                }))
                              }
                              className="text-[11px] font-semibold text-[#3730A3] hover:underline cursor-pointer"
                            >
                              Move Bucket →
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete option "${item.text}"`}
                              onClick={() =>
                                onUpdateConvergence((p) => ({
                                  ...p,
                                  hnw: p.hnw.filter((x) => x.id !== item.id),
                                }))
                              }
                              className="text-slate-400 hover:text-rose-600 font-bold cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Gradients of Agreement Live Poll (Sam Kaner)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Surface lukewarm buy-in or reservations before closing instead of forcing binary
                  Yes/No votes.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateConvergence((p) => ({ ...p, gradVotes: [0, 0, 0, 0, 0] }))
                }
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Reset Votes
              </button>
            </div>

            <div>
              <label htmlFor="grad-prop" className="block text-xs font-medium text-slate-600 mb-1">
                Proposal Under Consideration
              </label>
              <input
                id="grad-prop"
                type="text"
                value={convergence.gradProposal}
                onChange={(e) =>
                  onUpdateConvergence((p) => ({ ...p, gradProposal: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {[
                { n: 1, title: 'Wholehearted', sub: 'Full endorsement', cls: 'border-emerald-300 bg-emerald-50/70 text-emerald-950' },
                { n: 2, title: 'Support w/ Res.', sub: 'Minor reservations', cls: 'border-teal-300 bg-teal-50/70 text-teal-950' },
                { n: 3, title: 'Lukewarm', sub: 'Mixed / abstain', cls: 'border-amber-300 bg-amber-50/70 text-amber-950' },
                { n: 4, title: 'Concerns', sub: 'Need changes', cls: 'border-orange-300 bg-orange-50/70 text-orange-950' },
                { n: 5, title: 'Block', sub: 'Cannot support', cls: 'border-rose-300 bg-rose-50/70 text-rose-950' },
              ].map((level, idx) => (
                <button
                  key={level.n}
                  type="button"
                  onClick={() =>
                    onUpdateConvergence((p) => {
                      const next: [number, number, number, number, number] = [...p.gradVotes];
                      next[idx] += 1;
                      return { ...p, gradVotes: next };
                    })
                  }
                  className={`p-3.5 rounded-lg border ${level.cls} text-center hover:brightness-95 transition cursor-pointer`}
                >
                  <div className="font-mono text-2xl font-bold tabular-nums">
                    {convergence.gradVotes[idx]}
                  </div>
                  <div className="text-xs font-bold mt-1">
                    {level.n}. {level.title}
                  </div>
                  <div className="text-[11px] opacity-80">{level.sub}</div>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700">
              {gradResult.totalVotes > 0 && (
                <span className="font-semibold text-slate-900 tabular-nums mr-2">
                  {gradResult.totalVotes} votes ({gradResult.strongSupportPct}% strong support):
                </span>
              )}
              <span
                className={
                  gradResult.status === 'blocked'
                    ? 'font-bold text-rose-700'
                    : gradResult.status === 'ready'
                    ? 'font-semibold text-emerald-700'
                    : 'text-slate-700'
                }
              >
                {gradResult.message}
              </span>
            </div>
          </section>
        </div>
      )}

      {/* BOARD 6: BOWTIE ANALYSIS */}
      {activeBoard === 'bowtie' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Bowtie Analysis Board (Pherson &amp; Heuer)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Place a disruptive Risk (or Opportunity) Event at the center knot; map Causes &amp;
                Preventive Barriers on the left, Consequences &amp; Recovery on the right.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateBowtie((p) => ({
                  ...p,
                  mode: p.mode === 'risk' ? 'opportunity' : 'risk',
                }))
              }
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer no-print"
            >
              Mode: {bowtie.mode === 'risk' ? 'Risk Event (Switch to Opportunity)' : 'Opportunity Event (Switch to Risk)'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-white">
            <label htmlFor="bt-event" className="block text-xs font-semibold text-amber-300 mb-1.5">
              Central Knot — {bowtie.mode === 'risk' ? 'Risk Event' : 'Opportunity Event'}
            </label>
            <input
              id="bt-event"
              type="text"
              value={bowtie.event}
              onChange={(e) => onUpdateBowtie((p) => ({ ...p, event: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/35 p-4 space-y-3">
              <h4 className="text-xs font-bold text-amber-950">
                {bowtie.mode === 'risk'
                  ? 'Left Wing · Threat Causes & Preventive Barriers'
                  : 'Left Wing · Enabling Trends & Accelerators'}
              </h4>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!btCause.trim()) return;
                  onUpdateBowtie((p) => ({
                    ...p,
                    left: [
                      ...p.left,
                      { id: `bl_${Date.now()}`, cause: btCause.trim(), barrier: btPrev.trim() },
                    ],
                  }));
                  setBtCause('');
                  setBtPrev('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 no-print"
              >
                <input
                  type="text"
                  aria-label="Bowtie cause or threat"
                  value={btCause}
                  onChange={(e) => setBtCause(e.target.value)}
                  placeholder="Cause / Threat..."
                  className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                />
                <input
                  type="text"
                  aria-label="Bowtie preventive barrier"
                  value={btPrev}
                  onChange={(e) => setBtPrev(e.target.value)}
                  placeholder="Preventive Barrier / Accelerator..."
                  className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  + Add
                </button>
              </form>
              <div className="space-y-2">
                {bowtie.left.map((it) => (
                  <div
                    key={it.id}
                    className="bg-white rounded-lg border border-amber-200 p-3 text-xs flex items-start justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-slate-900">{it.cause}</p>
                      <p className="text-[11px] font-semibold text-emerald-700">
                        {bowtie.mode === 'risk' ? 'Barrier: ' : 'Accelerator: '}
                        {it.barrier || 'None — Control Gap'}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete cause "${it.cause}"`}
                      onClick={() =>
                        onUpdateBowtie((p) => ({
                          ...p,
                          left: p.left.filter((x) => x.id !== it.id),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600 font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/35 p-4 space-y-3">
              <h4 className="text-xs font-bold text-indigo-950">
                {bowtie.mode === 'risk'
                  ? 'Right Wing · Consequences & Recovery Barriers'
                  : 'Right Wing · Positive Outcomes & Amplifiers'}
              </h4>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!btCons.trim()) return;
                  onUpdateBowtie((p) => ({
                    ...p,
                    right: [
                      ...p.right,
                      {
                        id: `br_${Date.now()}`,
                        consequence: btCons.trim(),
                        barrier: btRec.trim(),
                      },
                    ],
                  }));
                  setBtCons('');
                  setBtRec('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 no-print"
              >
                <input
                  type="text"
                  aria-label="Bowtie consequence"
                  value={btCons}
                  onChange={(e) => setBtCons(e.target.value)}
                  placeholder="Consequence..."
                  className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                />
                <input
                  type="text"
                  aria-label="Bowtie recovery barrier"
                  value={btRec}
                  onChange={(e) => setBtRec(e.target.value)}
                  placeholder="Recovery Barrier / Amplifier..."
                  className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  + Add
                </button>
              </form>
              <div className="space-y-2">
                {bowtie.right.map((it) => (
                  <div
                    key={it.id}
                    className="bg-white rounded-lg border border-indigo-200 p-3 text-xs flex items-start justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-slate-900">{it.consequence}</p>
                      <p className="text-[11px] font-semibold text-[#3730A3]">
                        {bowtie.mode === 'risk' ? 'Recovery: ' : 'Amplifier: '}
                        {it.barrier || 'None — Control Gap'}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete consequence "${it.consequence}"`}
                      onClick={() =>
                        onUpdateBowtie((p) => ({
                          ...p,
                          right: p.right.filter((x) => x.id !== it.id),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600 font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BOARD 7: PROS-CONS-FAULTS-AND-FIXES */}
      {activeBoard === 'pcff' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Pros-Cons-Faults-and-Fixes Board
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Switch to Fault the Pros when a room is over-enthusiastic, or Fix the Cons when
                prematurely negative.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg no-print">
              {(
                [
                  ['both', 'Full Matrix'],
                  ['faults', 'Fault the Pros'],
                  ['fixes', 'Fix the Cons'],
                ] as const
              ).map(([m, lbl]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdatePcff((p) => ({ ...p, mode: m }))}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    pcff.mode === m
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="pcff-prop" className="block text-xs font-medium text-slate-600 mb-1">
              Proposed Policy / Option Being Appraised
            </label>
            <input
              id="pcff-prop"
              type="text"
              value={pcff.proposal}
              onChange={(e) => onUpdatePcff((p) => ({ ...p, proposal: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pcff.mode !== 'fixes' && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/35 p-4 space-y-3">
                <h4 className="text-xs font-bold text-emerald-950">
                  Pros &amp; Faults (Challenge Over-Enthusiasm)
                </h4>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!pcffPro.trim()) return;
                    onUpdatePcff((p) => ({
                      ...p,
                      pros: [
                        ...p.pros,
                        { id: `pr_${Date.now()}`, pro: pcffPro.trim(), fault: pcffFault.trim() },
                      ],
                    }));
                    setPcffPro('');
                    setPcffFault('');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 no-print"
                >
                  <input
                    type="text"
                    aria-label="Pro benefit"
                    value={pcffPro}
                    onChange={(e) => setPcffPro(e.target.value)}
                    placeholder="Pro / Expected Benefit..."
                    className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="text"
                    aria-label="Fault challenging the pro"
                    value={pcffFault}
                    onChange={(e) => setPcffFault(e.target.value)}
                    placeholder="Fault (Why it may fail)..."
                    className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 px-2.5 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Add
                  </button>
                </form>
                <div className="space-y-2">
                  {pcff.pros.map((it) => (
                    <div
                      key={it.id}
                      className="bg-white rounded-lg border border-emerald-200 p-3 text-xs flex items-start justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-emerald-950">+ {it.pro}</p>
                        <p className="text-[11px] text-rose-700 font-medium">
                          <strong>Fault: </strong>
                          {it.fault || 'Unchallenged'}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete pro "${it.pro}"`}
                        onClick={() =>
                          onUpdatePcff((p) => ({
                            ...p,
                            pros: p.pros.filter((x) => x.id !== it.id),
                          }))
                        }
                        className="text-slate-400 hover:text-rose-600 font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {pcff.mode !== 'faults' && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/35 p-4 space-y-3">
                <h4 className="text-xs font-bold text-rose-950">
                  Cons &amp; Fixes (Neutralize Negativity)
                </h4>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!pcffCon.trim()) return;
                    onUpdatePcff((p) => ({
                      ...p,
                      cons: [
                        ...p.cons,
                        { id: `cn_${Date.now()}`, con: pcffCon.trim(), fix: pcffFix.trim() },
                      ],
                    }));
                    setPcffCon('');
                    setPcffFix('');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 no-print"
                >
                  <input
                    type="text"
                    aria-label="Con drawback"
                    value={pcffCon}
                    onChange={(e) => setPcffCon(e.target.value)}
                    placeholder="Con / Drawback..."
                    className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="text"
                    aria-label="Fix neutralizing the con"
                    value={pcffFix}
                    onChange={(e) => setPcffFix(e.target.value)}
                    placeholder="Fix (How to neutralize)..."
                    className="sm:col-span-5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 px-2.5 py-1.5 rounded-md bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Add
                  </button>
                </form>
                <div className="space-y-2">
                  {pcff.cons.map((it) => (
                    <div
                      key={it.id}
                      className="bg-white rounded-lg border border-rose-200 p-3 text-xs flex items-start justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-rose-950">- {it.con}</p>
                        <p className="text-[11px] text-emerald-700 font-medium">
                          <strong>Fix: </strong>
                          {it.fix || 'No fix yet'}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete con "${it.con}"`}
                        onClick={() =>
                          onUpdatePcff((p) => ({
                            ...p,
                            cons: p.cons.filter((x) => x.id !== it.id),
                          }))
                        }
                        className="text-slate-400 hover:text-rose-600 font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* BOARD 8: INDICATORS & SIGNPOSTS MATRIX (NEW!) */}
      {activeBoard === 'indicators' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Indicators &amp; Signposts Monitoring Matrix
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Turn scenarios, ACH hypotheses, and Premortem warnings into concrete, camera-testable
              signposts with owners and pre-committed trigger actions.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!indSignal.trim()) return;
              onUpdateIndicators((p) => [
                {
                  id: `ind_${Date.now()}`,
                  signal: indSignal.trim(),
                  scenario: indScenario.trim() || 'General',
                  status: 'watching',
                  owner: indOwner.trim(),
                  cadence: indCadence,
                  triggerAction: indTrigger.trim(),
                },
                ...p,
              ]);
              setIndSignal('');
              setIndScenario('');
              setIndOwner('');
              setIndTrigger('');
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end no-print"
          >
            <div className="md:col-span-4">
              <label htmlFor="ind-signal" className="block text-xs font-medium text-slate-600 mb-1">
                Observable Signpost (Camera-Testable)
              </label>
              <input
                id="ind-signal"
                type="text"
                value={indSignal}
                onChange={(e) => setIndSignal(e.target.value)}
                placeholder="e.g., 2+ partners request bridge extensions in Q2"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="ind-scen" className="block text-xs font-medium text-slate-600 mb-1">
                Linked Scenario / Risk
              </label>
              <input
                id="ind-scen"
                type="text"
                value={indScenario}
                onChange={(e) => setIndScenario(e.target.value)}
                placeholder="e.g., Quadrant 3"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="ind-owner" className="block text-xs font-medium text-slate-600 mb-1">
                Owner &amp; Cadence
              </label>
              <div className="flex gap-1.5">
                <input
                  id="ind-owner"
                  type="text"
                  value={indOwner}
                  onChange={(e) => setIndOwner(e.target.value)}
                  placeholder="Owner"
                  className="w-1/2 px-2 py-2 rounded-lg border border-slate-200 text-xs"
                />
                <select
                  aria-label="Review cadence"
                  value={indCadence}
                  onChange={(e) => setIndCadence(e.target.value)}
                  className="w-1/2 px-1.5 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Semi-Annual">Semi-Annual</option>
                </select>
              </div>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="ind-trig" className="block text-xs font-medium text-slate-600 mb-1">
                Pre-Committed Trigger Action
              </label>
              <input
                id="ind-trig"
                type="text"
                value={indTrigger}
                onChange={(e) => setIndTrigger(e.target.value)}
                placeholder="Action when triggered..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div className="md:col-span-1">
              <button
                type="submit"
                className="w-full px-3 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
              >
                + Add
              </button>
            </div>
          </form>

          <div className="overflow-x-auto custom-scroll border border-slate-200 rounded-lg">
            <table className={`w-full text-left border-collapse ${projectionMode ? 'text-sm' : 'text-xs'}`}>
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3 font-semibold w-28">Status</th>
                  <th className="py-2.5 px-3 font-semibold">Observable Signpost</th>
                  <th className="py-2.5 px-3 font-semibold">Scenario / Link</th>
                  <th className="py-2.5 px-3 font-semibold">Owner · Cadence</th>
                  <th className="py-2.5 px-3 font-semibold">Pre-Committed Trigger</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {indicators.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No indicators tracked yet. Add a signpost above or import from Premortem.
                    </td>
                  </tr>
                ) : (
                  indicators.map((ind) => {
                    const statusStyle =
                      ind.status === 'triggered'
                        ? 'text-rose-700 font-bold'
                        : ind.status === 'emerging'
                        ? 'text-amber-700 font-bold'
                        : 'text-emerald-700 font-semibold';
                    return (
                      <tr key={ind.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateIndicators((p) =>
                                p.map((x) =>
                                  x.id === ind.id
                                    ? {
                                        ...x,
                                        status:
                                          IND_CYCLE[
                                            (IND_CYCLE.indexOf(x.status) + 1) % IND_CYCLE.length
                                          ],
                                      }
                                    : x
                                )
                              )
                            }
                            className={`underline underline-offset-2 capitalize cursor-pointer ${statusStyle}`}
                          >
                            {ind.status}
                          </button>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-900">{ind.signal}</td>
                        <td className="py-3 px-3 text-slate-600">{ind.scenario}</td>
                        <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                          {ind.owner || 'Unassigned'} · {ind.cadence}
                        </td>
                        <td className="py-3 px-3 text-slate-700">{ind.triggerAction || 'TBD'}</td>
                        <td className="py-3 px-2 text-center">
                          <button
                            type="button"
                            aria-label={`Delete indicator "${ind.signal}"`}
                            onClick={() =>
                              onUpdateIndicators((p) => p.filter((x) => x.id !== ind.id))
                            }
                            className="text-slate-400 hover:text-rose-600 font-bold cursor-pointer"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* BOARD 9: KEEP · DEVELOP · STOP · START */}
      {activeBoard === 'retro' && (
        <RetroBoard
          retro={retro}
          projectionMode={projectionMode}
          onUpdate={onUpdateRetro}
          onSendToParkingLot={onSendRetroToParkingLot}
          onNotify={onNotify}
        />
      )}
    </div>
  );
};
