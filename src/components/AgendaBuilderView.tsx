import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  FileDown,
  Loader2,
  PlayCircle,
  Presentation,
  Printer,
  Sparkles,
  Timer,
  Trash2,
  Upload,
} from 'lucide-react';
import { BLUEPRINTS, SAT_TO_BOARD } from '../data/referenceData';
import { SAT_TECHNIQUES } from '../data/techniques';
import type { AgendaItem, BoardId, DiamondZoneId, WorkshopAgenda } from '../types/workshop';
import {
  addMinutesToClock,
  analyzeAgenda,
  formatMinutes,
  zoneLabel,
} from '../utils/workshopLogic';

interface AgendaCritique {
  verdict: string;
  strengths: string[];
  risks: string[];
  suggestions: string[];
}

interface AgendaBuilderViewProps {
  agenda: WorkshopAgenda;
  runnerOpen: boolean;
  runnerIdx: number;
  runnerCheckedSteps: Record<string, boolean>;
  onUpdateAgenda: (updater: (prev: WorkshopAgenda) => WorkshopAgenda) => void;
  onLoadBlueprint: (bpId: string) => void;
  onAddSat: (techId: string) => void;
  onOpenTech: (techId: string) => void;
  onToggleRunner: () => void;
  onSetRunnerIdx: (idx: number) => void;
  onToggleRunnerStep: (key: string) => void;
  onStartModuleTimer: (minutes: number) => void;
  onLaunchBoard: (boardId: BoardId) => void;
  onDownloadFacilitatorPdf: () => void;
  onCopyMarkdown: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}

const ZONE_BAR_COLORS: Record<DiamondZoneId, string> = {
  divergent: 'bg-amber-500',
  groan: 'bg-[#3730A3]',
  convergent: 'bg-teal-600',
  closure: 'bg-emerald-600',
};

const ZONE_ORDER: DiamondZoneId[] = ['divergent', 'groan', 'convergent', 'closure'];

export const AgendaBuilderView: React.FC<AgendaBuilderViewProps> = ({
  agenda,
  runnerOpen,
  runnerIdx,
  runnerCheckedSteps,
  onUpdateAgenda,
  onLoadBlueprint,
  onAddSat,
  onOpenTech,
  onToggleRunner,
  onSetRunnerIdx,
  onToggleRunnerStep,
  onStartModuleTimer,
  onLaunchBoard,
  onDownloadFacilitatorPdf,
  onCopyMarkdown,
  onExportJson,
  onImportJson,
}) => {
  const [selectedTechId, setSelectedTechId] = useState(SAT_TECHNIQUES[0].id);
  const [preflight, setPreflight] = useState<Record<string, boolean>>({});
  const [critique, setCritique] = useState<AgendaCritique | null>(null);
  const [critiqueLoading, setCritiqueLoading] = useState(false);
  const [critiqueError, setCritiqueError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const diag = useMemo(() => analyzeAgenda(agenda), [agenda]);

  const safeRunnerIdx = Math.max(0, Math.min(runnerIdx, Math.max(0, agenda.items.length - 1)));
  const activeItem = agenda.items[safeRunnerIdx];
  const activeTech = activeItem?.techId
    ? SAT_TECHNIQUES.find((t) => t.id === activeItem.techId) ?? null
    : null;
  const activeBoard = activeItem?.techId ? SAT_TO_BOARD[activeItem.techId] : undefined;

  const activeOffsetMin = useMemo(() => {
    return agenda.items.slice(0, safeRunnerIdx).reduce((sum, it) => sum + it.duration, 0);
  }, [agenda.items, safeRunnerIdx]);

  const addQuickBlock = (item: Omit<AgendaItem, 'uid'>, prepend = false) => {
    const created: AgendaItem = {
      ...item,
      uid: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    onUpdateAgenda((prev) => ({
      ...prev,
      items: prepend ? [created, ...prev.items] : [...prev.items, created],
    }));
  };

  const adjustDuration = (idx: number, delta: number) => {
    onUpdateAgenda((prev) => ({
      ...prev,
      items: prev.items.map((it, i) =>
        i === idx ? { ...it, duration: Math.max(5, it.duration + delta) } : it
      ),
    }));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= agenda.items.length) return;
    onUpdateAgenda((prev) => {
      const next = [...prev.items];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, items: next };
    });
  };

  const deleteItem = (idx: number) => {
    onUpdateAgenda((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const updateNotes = (idx: number, notes: string) => {
    onUpdateAgenda((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, notes } : it)),
    }));
  };

  const runAiAudit = async () => {
    setCritiqueLoading(true);
    setCritiqueError(null);
    try {
      const res = await fetch('/api/ai/critique-agenda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: agenda.title,
          question: agenda.question,
          participants: agenda.participants,
          items: agenda.items.map((i) => ({
            title: i.title,
            duration: i.duration,
            zone: i.zone,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not complete agenda audit.');
      }
      setCritique(data);
    } catch (err) {
      setCritiqueError(err instanceof Error ? err.message : 'Unable to reach AI audit service.');
    } finally {
      setCritiqueLoading(false);
    }
  };

  let runningMinutes = 0;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 no-print">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#3730A3]">Format Strings &amp; Live Cockpit</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Agenda Builder &amp; Live Session Runner
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Sequence SATs and participatory methods, monitor biological pacing, run the room live,
            and export a timed Facilitator Packet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleRunner}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" />
            {runnerOpen ? 'Hide Live Runner' : 'Launch Live Runner'}
          </button>
          <button
            type="button"
            onClick={onDownloadFacilitatorPdf}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            Facilitator PDF
          </button>
          <button
            type="button"
            onClick={onCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Markdown
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Save Kit
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Load Kit
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJson(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Live Session Runner Cockpit */}
      {runnerOpen && activeItem && (
        <section
          aria-label="Live Session Runner Cockpit"
          className="bg-slate-900 text-white rounded-xl p-6 space-y-5 no-print"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-display font-bold text-amber-300">Live Session Runner</span>
              <span className="text-slate-400">·</span>
              <span className="font-mono text-slate-200 tabular-nums">
                Module {safeRunnerIdx + 1} of {agenda.items.length}
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-mono text-slate-300 tabular-nums">
                {addMinutesToClock(agenda.startTime, activeOffsetMin)} –{' '}
                {addMinutesToClock(agenda.startTime, activeOffsetMin + activeItem.duration)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onStartModuleTimer(activeItem.duration)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5" />
                Start {activeItem.duration}m Timer
              </button>
              {activeBoard && (
                <button
                  type="button"
                  onClick={() => onLaunchBoard(activeBoard)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Presentation className="w-3.5 h-3.5" />
                  Project Board
                </button>
              )}
              <button
                type="button"
                disabled={safeRunnerIdx === 0}
                onClick={() => onSetRunnerIdx(safeRunnerIdx - 1)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
              >
                ← Prev
              </button>
              <button
                type="button"
                disabled={safeRunnerIdx >= agenda.items.length - 1}
                onClick={() => onSetRunnerIdx(safeRunnerIdx + 1)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
              >
                Next →
              </button>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-400 transition-all"
              style={{ width: `${Math.round(((safeRunnerIdx + 1) / agenda.items.length) * 100)}%` }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-2.5">
              <p className="text-xs font-medium text-slate-400">
                {zoneLabel(activeItem.zone)} ·{' '}
                <span className="font-mono text-amber-300 tabular-nums">{activeItem.duration} min</span>
              </p>
              <h3 className="font-display text-xl font-bold text-white">{activeItem.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{activeItem.notes}</p>
              {activeTech && (
                <div className="pt-3 border-t border-slate-800 space-y-1.5 text-xs text-slate-300">
                  <p>
                    <strong className="text-white">Materials: </strong>
                    {activeTech.materials}
                  </p>
                  <p>
                    <strong className="text-indigo-300">Remote / Hybrid: </strong>
                    {activeTech.remoteTip}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-slate-800/70 rounded-lg p-4 border border-slate-700 space-y-2">
              <p className="text-xs font-semibold text-indigo-300">
                {activeTech ? 'Facilitation Sub-Steps (Check off live)' : 'Facilitator Focus'}
              </p>
              {activeTech ? (
                <div className="space-y-1.5">
                  {activeTech.steps.map((step, sIdx) => {
                    const key = `${activeItem.uid}_${sIdx}`;
                    const checked = Boolean(runnerCheckedSteps[key]);
                    return (
                      <label
                        key={key}
                        className={`flex items-start gap-2.5 p-2 rounded-md hover:bg-slate-800 cursor-pointer transition-colors ${
                          checked ? 'opacity-50 line-through' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleRunnerStep(key)}
                          className="mt-0.5 rounded border-slate-500 text-indigo-400"
                        />
                        <div className="text-xs">
                          <span className="font-semibold text-white">
                            {sIdx + 1}. {step.title}
                          </span>{' '}
                          <span className="font-mono text-[11px] text-amber-300 tabular-nums">
                            ({step.min}m)
                          </span>
                          <p className="text-slate-300 mt-0.5 leading-snug">{step.prompt}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-300 leading-relaxed">
                  Guide the room cleanly through this transition or biological reset block. Capture
                  lingering questions in the Parking Lot drawer so you return on time.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Ready-Made Blueprints */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 no-print">
        <p className="text-xs font-semibold text-slate-700 mb-3">
          Load a Ready-Made SAT + Methodology Blueprint
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2.5">
          {BLUEPRINTS.map((bp) => (
            <button
              key={bp.id}
              type="button"
              onClick={() => onLoadBlueprint(bp.id)}
              className="text-left p-3 rounded-lg border border-slate-200 hover:border-[#3730A3] hover:bg-slate-50 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{bp.name}</span>
                  <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums shrink-0">
                    {bp.durationLabel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug">{bp.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Main Split: Agenda Editor + Diagnostics Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Metadata Form */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-6">
              <label htmlFor="agenda-title" className="block text-xs font-medium text-slate-600 mb-1">
                Workshop Title
              </label>
              <input
                id="agenda-title"
                type="text"
                value={agenda.title}
                onChange={(e) => onUpdateAgenda((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="agenda-start" className="block text-xs font-medium text-slate-600 mb-1">
                Start Time
              </label>
              <input
                id="agenda-start"
                type="time"
                value={agenda.startTime}
                onChange={(e) => onUpdateAgenda((p) => ({ ...p, startTime: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="agenda-size" className="block text-xs font-medium text-slate-600 mb-1">
                Group Size
              </label>
              <input
                id="agenda-size"
                type="text"
                value={agenda.participants}
                onChange={(e) => onUpdateAgenda((p) => ({ ...p, participants: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
              />
            </div>
            <div className="sm:col-span-12">
              <label htmlFor="agenda-question" className="block text-xs font-medium text-slate-600 mb-1">
                Focal Analytic Question (Single Shared Target)
              </label>
              <input
                id="agenda-question"
                type="text"
                value={agenda.question}
                onChange={(e) => onUpdateAgenda((p) => ({ ...p, question: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
              />
            </div>
          </div>

          {/* Quick Add Bar */}
          <div className="bg-slate-100 rounded-xl p-3 flex flex-wrap items-center gap-2 no-print">
            <select
              aria-label="Select technique to add"
              value={selectedTechId}
              onChange={(e) => setSelectedTechId(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800"
            >
              {SAT_TECHNIQUES.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.methodology}] {t.name} ({t.duration}m)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onAddSat(selectedTechId)}
              className="px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              + Add Module
            </button>
            <button
              type="button"
              onClick={() =>
                addQuickBlock({
                  type: 'break',
                  title: 'Biological Break (Light, Air & Coffee)',
                  zone: 'break',
                  duration: 15,
                  notes: 'Strict reset every 60–90 minutes.',
                })
              }
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              + 15m Break
            </button>
            <button
              type="button"
              onClick={() =>
                addQuickBlock(
                  {
                    type: 'opening',
                    title: 'Opening: Magical Question & 1-2-4-All',
                    zone: 'divergent',
                    duration: 15,
                    notes: 'Connect participants to purpose and engage 100% of voices.',
                  },
                  true
                )
              }
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              + Opening
            </button>
            <button
              type="button"
              onClick={() =>
                addQuickBlock({
                  type: 'closing',
                  title: 'Closing: Coherent Actions & Plus/Delta (+ / Δ)',
                  zone: 'closure',
                  duration: 15,
                  notes: 'Confirm owners, deadlines, and debrief.',
                })
              }
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              + Closing
            </button>
          </div>

          {/* Agenda Items List */}
          {agenda.items.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
              Your agenda is empty. Load a blueprint or add modules above.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {agenda.items.map((item, idx) => {
                const startClock = addMinutesToClock(agenda.startTime, runningMinutes);
                runningMinutes += item.duration;
                const endClock = addMinutesToClock(agenda.startTime, runningMinutes);
                const isBreak = item.type === 'break';
                const isActiveRunner = runnerOpen && safeRunnerIdx === idx;

                return (
                  <div
                    key={item.uid}
                    className={`print-break p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                      isActiveRunner
                        ? 'bg-indigo-50/50'
                        : isBreak
                        ? 'bg-slate-50/70'
                        : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="w-20 shrink-0 pt-0.5 font-mono tabular-nums">
                        <div className="text-xs font-bold text-slate-900">{startClock}</div>
                        <div className="text-[11px] text-slate-500">{endClock}</div>
                        <div className="text-[11px] font-semibold text-[#3730A3] mt-0.5">
                          {item.duration} min
                        </div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-700">
                            {zoneLabel(item.zone)}
                          </span>
                          {isActiveRunner && (
                            <>
                              <span>·</span>
                              <span className="font-semibold text-[#3730A3]">Active in Runner</span>
                            </>
                          )}
                        </div>
                        <h4 className="font-display text-sm font-bold text-slate-900">
                          {item.title}
                        </h4>
                        <input
                          type="text"
                          aria-label={`Facilitator notes for ${item.title}`}
                          value={item.notes}
                          onChange={(e) => updateNotes(idx, e.target.value)}
                          placeholder="Add facilitator focus or custom prompt..."
                          className="w-full text-xs text-slate-600 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-[#3730A3] focus:outline-none py-0.5"
                        />
                        <div className="pt-1 flex flex-wrap items-center gap-4 text-xs no-print">
                          {item.techId && (
                            <button
                              type="button"
                              onClick={() => onOpenTech(item.techId!)}
                              className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
                            >
                              Script &amp; PDF →
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (!runnerOpen) onToggleRunner();
                              onSetRunnerIdx(idx);
                            }}
                            className="font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                          >
                            Run from here
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 no-print self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => adjustDuration(idx, -5)}
                        aria-label={`Decrease duration of ${item.title} by 5 minutes`}
                        className="px-2 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-mono font-semibold text-slate-700 cursor-pointer"
                      >
                        -5m
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustDuration(idx, 5)}
                        aria-label={`Increase duration of ${item.title} by 5 minutes`}
                        className="px-2 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-mono font-semibold text-slate-700 cursor-pointer"
                      >
                        +5m
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        aria-label={`Move ${item.title} up`}
                        className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === agenda.items.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        aria-label={`Move ${item.title} down`}
                        className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(idx)}
                        aria-label={`Remove ${item.title}`}
                        className="p-1.5 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sticky Diagnostics Column */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5 sticky top-20">
            <div>
              <p className="text-xs font-medium text-[#3730A3]">Live Diagnostics</p>
              <h3 className="font-display text-base font-bold text-slate-900">
                Workshop Health Check
              </h3>
            </div>

            <div className="grid grid-cols-2 divide-x divide-slate-200 border border-slate-200 rounded-lg">
              <div className="p-3">
                <div className="text-[11px] font-medium text-slate-500">Total Time</div>
                <div className="font-display text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                  {formatMinutes(diag.totalMinutes)}
                </div>
                <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                  Ends {diag.endClock}
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] font-medium text-slate-500">Modules</div>
                <div className="font-display text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                  {agenda.items.length}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  Max streak {diag.maxConsecutiveWork}m
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Diamond Zone Balance</span>
                <span className="text-[11px] font-normal text-slate-500">Work time</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
                {ZONE_ORDER.map((z) => {
                  const pct = diag.zonePercentages[z];
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={z}
                      className={`${ZONE_BAR_COLORS[z]} h-full`}
                      style={{ width: `${pct}%` }}
                    />
                  );
                })}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                {ZONE_ORDER.map((z) => (
                  <div key={z} className="flex items-center justify-between">
                    <span className="text-slate-600">{zoneLabel(z)}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {diag.zonePercentages[z]}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {diag.warnings.map((w, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg text-xs leading-relaxed border ${
                    w.type === 'warn'
                      ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                      : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  }`}
                >
                  {w.text}
                </div>
              ))}
            </div>

            {/* AI Agenda Audit */}
            <div className="pt-4 border-t border-slate-100 space-y-3 no-print">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">AI Facilitation Audit</span>
                <button
                  type="button"
                  disabled={critiqueLoading || agenda.items.length === 0}
                  onClick={runAiAudit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {critiqueLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {critiqueLoading ? 'Auditing...' : 'Audit Agenda'}
                </button>
              </div>
              {critiqueError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                  {critiqueError}
                </p>
              )}
              {critique && (
                <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-2.5 text-xs">
                  <p className="font-semibold text-slate-900">{critique.verdict}</p>
                  {critique.risks.length > 0 && (
                    <div>
                      <p className="font-semibold text-amber-900">Watch Out For</p>
                      <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-700">
                        {critique.risks.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {critique.suggestions.length > 0 && (
                    <div>
                      <p className="font-semibold text-[#3730A3]">Recommended Tweaks</p>
                      <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-700">
                        {critique.suggestions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Pre-Flight Checklist */}
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-900 mb-2.5">Pre-Flight Checklist</p>
              <div className="space-y-2 text-xs text-slate-700">
                {[
                  ['q', 'Focal question written and visible at top of wall'],
                  ['out', '1–2 independent “outsiders” invited to disrupt groupthink'],
                  ['mat', 'Index cards, thick dark markers (6-ft legibility), sticky dots'],
                  ['rule', 'Decision rule agreed with sponsor beforehand'],
                ].map(([k, label]) => (
                  <label key={k} className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(preflight[k])}
                      onChange={(e) => setPreflight((p) => ({ ...p, [k]: e.target.checked }))}
                      className="mt-0.5 rounded border-slate-300 text-[#3730A3]"
                    />
                    <span className={preflight[k] ? 'line-through text-slate-400' : ''}>
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
