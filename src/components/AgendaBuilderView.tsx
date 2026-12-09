import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  ClipboardCheck,
  Copy,
  CopyPlus,
  Download,
  FileDown,
  FolderInput,
  GripVertical,
  Loader2,
  PlayCircle,
  Presentation,
  Printer,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import { BLUEPRINTS, SAT_TO_BOARD } from '../data/referenceData';
import { TECHNIQUE_GUIDES } from '../data/techniqueGuides';
import { SAT_TECHNIQUES } from '../data/techniques';
import type { AgendaItem, AgendaZoneId, BoardId, DiamondZoneId, WorkshopAgenda } from '../types/workshop';
import {
  buildPrepChecklist,
  computeHandoffCue,
  formatPackingListMarkdown,
} from '../utils/facilitatorTools';
import {
  addMinutesToClock,
  analyzeAgenda,
  computeScheduleDrift,
  formatMinutes,
  zoneLabel,
} from '../utils/workshopLogic';
import { localIsoDate } from '../utils/workspaceStore';
import { MenuButton } from './MenuButton';
import { RunOfShowStrip } from './RunOfShowStrip';
import { ALL_ZONES, ZONE_STYLE } from './zoneStyles';

interface AgendaCritique {
  verdict: string;
  strengths: string[];
  risks: string[];
  suggestions: string[];
}

interface AgendaBuilderViewProps {
  workshopId: string;
  agenda: WorkshopAgenda;
  workshopDate: string;
  runnerOpen: boolean;
  runnerIdx: number;
  runnerCheckedSteps: Record<string, boolean>;
  onUpdateAgenda: (updater: (prev: WorkshopAgenda) => WorkshopAgenda) => void;
  onDeleteItem: (idx: number) => void;
  onLoadBlueprint: (bpId: string) => void;
  onAddSat: (techId: string) => void;
  onOpenTech: (techId: string) => void;
  onToggleRunner: () => void;
  onSetRunnerIdx: (idx: number) => void;
  onToggleRunnerStep: (key: string) => void;
  onStartModuleTimer: (minutes: number, label?: string, isBreak?: boolean) => void;
  onLaunchBoard: (boardId: BoardId) => void;
  onDownloadFacilitatorPdf: () => void;
  onCopyMarkdown: () => void;
  onCopyPackingList: (markdown: string) => void;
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

function newUid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function useNowMinutes(): number {
  const read = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  };
  const [now, setNow] = useState(read);
  useEffect(() => {
    const id = window.setInterval(() => setNow(read()), 20000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function clockToMinutes(hhmm: string): number {
  const [h, m] = (hhmm || '09:00').split(':').map((x) => parseInt(x, 10));
  return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
}

function readPrepChecks(workshopId: string): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(`sat_prep_v1_${workshopId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const AgendaBuilderView: React.FC<AgendaBuilderViewProps> = ({
  workshopId,
  agenda,
  workshopDate,
  runnerOpen,
  runnerIdx,
  runnerCheckedSteps,
  onUpdateAgenda,
  onDeleteItem,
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
  onCopyPackingList,
  onExportJson,
  onImportJson,
}) => {
  const [selectedTechId, setSelectedTechId] = useState(SAT_TECHNIQUES[0].id);
  const [preflight, setPreflight] = useState<Record<string, boolean>>(() =>
    readPrepChecks(workshopId)
  );
  const [critique, setCritique] = useState<AgendaCritique | null>(null);
  const [critiqueLoading, setCritiqueLoading] = useState(false);
  const [critiqueError, setCritiqueError] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{ idx: number; pos: 'before' | 'after' } | null>(null);
  const [flashUid, setFlashUid] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nowMinutes = useNowMinutes();

  useEffect(() => {
    setPreflight(readPrepChecks(workshopId));
  }, [workshopId]);

  const togglePrepCheck = (key: string, checked: boolean) => {
    setPreflight((prev) => {
      const next = { ...prev, [key]: checked };
      try {
        window.localStorage.setItem(`sat_prep_v1_${workshopId}`, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const diag = useMemo(() => analyzeAgenda(agenda), [agenda]);
  const prepList = useMemo(() => buildPrepChecklist(agenda, SAT_TECHNIQUES), [agenda]);
  const totalPrepCount = prepList.core.length + prepList.materials.length;
  const donePrepCount =
    prepList.core.filter((c) => Boolean(preflight[c.id])).length +
    prepList.materials.filter((m) => Boolean(preflight[m.id])).length;

  const safeRunnerIdx = Math.max(0, Math.min(runnerIdx, Math.max(0, agenda.items.length - 1)));
  const activeItem = agenda.items[safeRunnerIdx];
  const nextItem = agenda.items[safeRunnerIdx + 1];
  const activeTech = activeItem?.techId
    ? SAT_TECHNIQUES.find((t) => t.id === activeItem.techId) ?? null
    : null;
  const activeBoard = activeItem?.techId ? SAT_TO_BOARD[activeItem.techId] : undefined;
  const activeHandoff = useMemo(
    () => computeHandoffCue(agenda, safeRunnerIdx, TECHNIQUE_GUIDES),
    [agenda, safeRunnerIdx]
  );

  const activeOffsetMin = useMemo(() => {
    return agenda.items.slice(0, safeRunnerIdx).reduce((sum, it) => sum + it.duration, 0);
  }, [agenda.items, safeRunnerIdx]);

  const todayIso = localIsoDate();
  const isWorkshopDay = !workshopDate || workshopDate === todayIso;
  const drift = isWorkshopDay ? computeScheduleDrift(agenda, safeRunnerIdx, nowMinutes) : null;

  const startMin = clockToMinutes(agenda.startTime);
  const nowPct =
    isWorkshopDay && diag.totalMinutes > 0 && nowMinutes >= startMin && nowMinutes <= startMin + diag.totalMinutes
      ? ((nowMinutes - startMin) / diag.totalMinutes) * 100
      : null;


  const addQuickBlock = (item: Omit<AgendaItem, 'uid'>, prepend = false) => {
    const created: AgendaItem = { ...item, uid: newUid('blk') };
    onUpdateAgenda((prev) => ({
      ...prev,
      items: prepend ? [created, ...prev.items] : [...prev.items, created],
    }));
  };

  const patchItem = (idx: number, patch: Partial<AgendaItem>) => {
    onUpdateAgenda((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  };

  const setDuration = (idx: number, minutes: number) => {
    if (!Number.isFinite(minutes)) return;
    patchItem(idx, { duration: Math.max(5, Math.min(480, Math.round(minutes))) });
  };

  const moveItem = (from: number, to: number) => {
    if (from === to || to < 0 || to >= agenda.items.length) return;
    onUpdateAgenda((prev) => {
      const next = [...prev.items];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return { ...prev, items: next };
    });
  };

  const duplicateItem = (idx: number) => {
    onUpdateAgenda((prev) => {
      const next = [...prev.items];
      next.splice(idx + 1, 0, { ...prev.items[idx], uid: newUid('dup') });
      return { ...prev, items: next };
    });
  };

  const focusItem = (uid: string, idx: number) => {
    document.getElementById(`agenda-item-${uid}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setFlashUid(uid);
    window.setTimeout(() => setFlashUid((cur) => (cur === uid ? null : cur)), 1400);
    if (runnerOpen) onSetRunnerIdx(idx);
  };

  const handleDrop = () => {
    if (dragIdx === null || !dropTarget) return;
    let target = dropTarget.pos === 'before' ? dropTarget.idx : dropTarget.idx + 1;
    if (dragIdx < target) target -= 1;
    moveItem(dragIdx, target);
    setDragIdx(null);
    setDropTarget(null);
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
      const data = await res.json().catch(() => ({}));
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
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 no-print">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#3730A3]">Format Strings &amp; Live Cockpit</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">Agenda &amp; Live Runner</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Sequence SATs and participatory methods, check the pacing, run the room live, and export
            a timed Facilitator Packet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleRunner}
            disabled={agenda.items.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40"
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
          <MenuButton
            label="Export"
            items={[
              { label: 'Copy agenda as Markdown', icon: Copy, onSelect: onCopyMarkdown },
              { label: 'Print agenda', icon: Printer, onSelect: () => window.print() },
              { label: 'Save kit (.json)', icon: Download, onSelect: onExportJson },
              {
                label: 'Load kit into this workshop…',
                icon: FolderInput,
                onSelect: () => fileInputRef.current?.click(),
              },
            ]}
          />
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
          className="bg-slate-900 text-white rounded-xl p-6 space-y-5 no-print shadow-lg shadow-slate-900/10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-display font-bold text-amber-300">Live Session Runner</span>
              <span className="text-slate-500">·</span>
              <span className="font-mono text-slate-200 tabular-nums">
                Module {safeRunnerIdx + 1} of {agenda.items.length}
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono text-slate-300 tabular-nums">
                {addMinutesToClock(agenda.startTime, activeOffsetMin)} –{' '}
                {addMinutesToClock(agenda.startTime, activeOffsetMin + activeItem.duration)}
              </span>
              {drift && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-semibold ${
                    drift.status === 'behind'
                      ? 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30'
                      : drift.status === 'ahead'
                      ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30'
                      : 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
                  }`}
                  title={`Planned end ${drift.plannedEndClock} · projected end ${drift.projectedEndClock}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      drift.status === 'behind'
                        ? 'bg-rose-400'
                        : drift.status === 'ahead'
                        ? 'bg-sky-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                  {drift.status === 'behind'
                    ? `${drift.minutes} min behind · ends ~${drift.projectedEndClock}`
                    : drift.status === 'ahead'
                    ? `${Math.abs(drift.minutes)} min ahead`
                    : 'On schedule'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800/80 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setDuration(safeRunnerIdx, activeItem.duration - 5)}
                  disabled={activeItem.duration <= 5}
                  aria-label="Trim 5 minutes from active module"
                  title="Shorten active module by 5 min"
                  className="px-2 py-1.5 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold disabled:opacity-35 cursor-pointer"
                >
                  −5m
                </button>
                <span className="px-2 py-1.5 font-mono text-[11px] font-semibold text-amber-300 border-x border-slate-700 tabular-nums">
                  {activeItem.duration}m
                </span>
                <button
                  type="button"
                  onClick={() => setDuration(safeRunnerIdx, activeItem.duration + 5)}
                  aria-label="Add 5 minutes to active module"
                  title="Extend active module by 5 min"
                  className="px-2 py-1.5 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold cursor-pointer"
                >
                  +5m
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  onStartModuleTimer(
                    activeItem.duration,
                    activeItem.title,
                    activeItem.type === 'break'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5" />
                {activeItem.type === 'break'
                  ? `Start ${activeItem.duration}m Break`
                  : `Start ${activeItem.duration}m Timer`}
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

          <div className="flex w-full h-1.5 rounded-full bg-slate-800 overflow-hidden gap-px">
            {agenda.items.map((it, i) => (
              <div
                key={it.uid}
                className={`h-full ${i <= safeRunnerIdx ? 'bg-indigo-400' : 'bg-slate-700'}`}
                style={{ flexGrow: it.duration, flexBasis: 0 }}
              />
            ))}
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
              {activeHandoff && (
                <div className="mt-2 p-3 rounded-lg bg-indigo-950/70 border border-indigo-400/25 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                    <span className="inline-flex items-center gap-1">
                      <ArrowRight className="w-3 h-3" />
                      Artifact handoff cue
                    </span>
                    {activeHandoff.nextIsRecommended && (
                      <span className="text-emerald-300">Recommended pair</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{activeHandoff.handoffNote}</p>
                </div>
              )}
              {nextItem && (
                <button
                  type="button"
                  onClick={() => onSetRunnerIdx(safeRunnerIdx + 1)}
                  className="mt-2 w-full text-left p-3 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700/70 cursor-pointer group"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Up next ·{' '}
                    {addMinutesToClock(agenda.startTime, activeOffsetMin + activeItem.duration)}
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2 text-xs font-semibold text-slate-200">
                    {nextItem.title}
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white shrink-0" />
                  </span>
                </button>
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

      {/* Run-of-show timeline */}
      {agenda.items.length > 0 && (
        <RunOfShowStrip
          agenda={agenda}
          activeIdx={runnerOpen ? safeRunnerIdx : null}
          nowPct={nowPct}
          onSelect={focusItem}
          hint="click a block to jump to it"
        />
      )}

      {/* Ready-Made Blueprints */}
      <details className="group bg-white border border-slate-200 rounded-xl no-print" open={agenda.items.length === 0}>
        <summary className="list-none cursor-pointer px-4 py-3 flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 hover:text-slate-950">
          <span className="inline-flex items-center gap-2">
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 transition-transform group-open:rotate-90" />
            Start from a ready-made blueprint
            <span className="font-normal text-slate-400">({BLUEPRINTS.length})</span>
          </span>
          <span className="font-normal text-[11px] text-slate-400 hidden sm:inline">
            Replaces the current agenda — you can undo
          </span>
        </summary>
        <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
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
      </details>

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
              <textarea
                id="agenda-question"
                rows={2}
                value={agenda.question}
                onChange={(e) => onUpdateAgenda((p) => ({ ...p, question: e.target.value }))}
                placeholder="One neutral, inquiry-oriented question the whole room works on"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-800 resize-y focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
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
              + Break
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
            <button
              type="button"
              onClick={() =>
                addQuickBlock({
                  type: 'custom',
                  title: 'Custom module',
                  zone: 'convergent',
                  duration: 20,
                  notes: '',
                })
              }
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              + Custom
            </button>
          </div>

          {/* Agenda Items List */}
          {agenda.items.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
              Your agenda is empty. Start from a blueprint or add modules above.
            </div>
          ) : (
            <ol
              className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden"
              onDragOver={(e) => {
                if (dragIdx !== null) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop();
              }}
            >
              {agenda.items.map((item, idx) => {
                const startClock = addMinutesToClock(agenda.startTime, runningMinutes);
                runningMinutes += item.duration;
                const endClock = addMinutesToClock(agenda.startTime, runningMinutes);
                const isBreak = item.type === 'break';
                const isActiveRunner = runnerOpen && safeRunnerIdx === idx;
                const style = ZONE_STYLE[item.zone] ?? ZONE_STYLE.break;
                const showBefore = dropTarget?.idx === idx && dropTarget.pos === 'before' && dragIdx !== null;
                const showAfter = dropTarget?.idx === idx && dropTarget.pos === 'after' && dragIdx !== null;

                return (
                  <li
                    key={item.uid}
                    id={`agenda-item-${item.uid}`}
                    data-row
                    onDragOver={(e) => {
                      if (dragIdx === null) return;
                      e.preventDefault();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                      if (dropTarget?.idx !== idx || dropTarget.pos !== pos) setDropTarget({ idx, pos });
                    }}
                    className={`print-break relative p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                      flashUid === item.uid
                        ? 'bg-amber-50'
                        : isActiveRunner
                        ? 'bg-indigo-50/70'
                        : isBreak
                        ? 'bg-slate-50/70'
                        : 'bg-white'
                    } ${dragIdx === idx ? 'opacity-40' : ''}`}
                  >
                    {showBefore && <div className="absolute left-0 right-0 -top-px h-0.5 bg-[#4F46E5]" />}
                    {showAfter && <div className="absolute left-0 right-0 -bottom-px h-0.5 bg-[#4F46E5]" />}

                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span
                        draggable
                        onDragStart={(e) => {
                          setDragIdx(idx);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', String(idx));
                          const row = (e.currentTarget as HTMLElement).closest('[data-row]');
                          if (row) e.dataTransfer.setDragImage(row as Element, 24, 24);
                        }}
                        onDragEnd={() => {
                          setDragIdx(null);
                          setDropTarget(null);
                        }}
                        title="Drag to reorder"
                        aria-hidden="true"
                        className="mt-0.5 p-0.5 rounded text-slate-300 hover:text-slate-600 hover:bg-slate-100 cursor-grab active:cursor-grabbing no-print"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>

                      <div className="w-16 shrink-0 pt-0.5 font-mono tabular-nums">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                          <span className={`w-2 h-2 rounded-xs shrink-0 ${style.dot}`} aria-hidden="true" />
                          <span>{startClock}</span>
                        </div>
                        <div className="pl-3.5 text-[11px] text-slate-500">{endClock}</div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <label className="sr-only" htmlFor={`zone-${item.uid}`}>
                            Diamond zone for {item.title}
                          </label>
                          <select
                            id={`zone-${item.uid}`}
                            value={item.zone}
                            onChange={(e) => patchItem(idx, { zone: e.target.value as AgendaZoneId })}
                            className={`appearance-none rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#3730A3] ${style.chip}`}
                          >
                            {ALL_ZONES.map((z) => (
                              <option key={z} value={z}>
                                {zoneLabel(z)}
                              </option>
                            ))}
                          </select>
                          {isActiveRunner && (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#3730A3]">
                              <PlayCircle className="w-3 h-3" />
                              Active in runner
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          aria-label={`Title of module ${idx + 1}`}
                          value={item.title}
                          onChange={(e) => patchItem(idx, { title: e.target.value })}
                          className="w-full font-display text-sm font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-[#3730A3] focus:outline-none py-0.5"
                        />
                        <input
                          type="text"
                          aria-label={`Facilitator notes for ${item.title}`}
                          value={item.notes}
                          onChange={(e) => patchItem(idx, { notes: e.target.value })}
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

                    <div className="flex items-center gap-2 shrink-0 no-print self-end sm:self-center">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setDuration(idx, item.duration - 5)}
                          aria-label={`Decrease duration of ${item.title} by 5 minutes`}
                          className="px-2 py-1.5 hover:bg-slate-50 text-xs font-mono font-semibold text-slate-600 cursor-pointer"
                        >
                          −5
                        </button>
                        <label className="sr-only" htmlFor={`dur-${item.uid}`}>
                          Duration in minutes for {item.title}
                        </label>
                        <input
                          id={`dur-${item.uid}`}
                          type="number"
                          min={5}
                          max={480}
                          step={5}
                          value={item.duration}
                          onChange={(e) => setDuration(idx, Number(e.target.value))}
                          className="w-11 py-1.5 text-center text-xs font-mono font-bold text-[#3730A3] tabular-nums border-x border-slate-200 focus:outline-none focus:bg-indigo-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() => setDuration(idx, item.duration + 5)}
                          aria-label={`Increase duration of ${item.title} by 5 minutes`}
                          className="px-2 py-1.5 hover:bg-slate-50 text-xs font-mono font-semibold text-slate-600 cursor-pointer"
                        >
                          +5
                        </button>
                      </div>
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, idx - 1)}
                          aria-label={`Move ${item.title} up`}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === agenda.items.length - 1}
                          onClick={() => moveItem(idx, idx + 1)}
                          aria-label={`Move ${item.title} down`}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateItem(idx)}
                          aria-label={`Duplicate ${item.title}`}
                          title="Duplicate"
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 cursor-pointer"
                        >
                          <CopyPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(idx)}
                          aria-label={`Remove ${item.title}`}
                          title="Remove"
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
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
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <span className={`w-2 h-2 rounded-sm ${ZONE_STYLE[z].dot}`} />
                      {zoneLabel(z)}
                    </span>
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
                  {critique.strengths?.length > 0 && (
                    <div>
                      <p className="font-semibold text-emerald-800">Strengths</p>
                      <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-700">
                        {critique.strengths.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {critique.risks?.length > 0 && (
                    <div>
                      <p className="font-semibold text-amber-900">Watch Out For</p>
                      <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-700">
                        {critique.risks.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {critique.suggestions?.length > 0 && (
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

            {/* Room & Materials Prep Checklist (persisted per workshop) */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <ClipboardCheck className="w-3.5 h-3.5 text-[#3730A3]" />
                  <p className="text-xs font-bold text-slate-900">Room &amp; Materials Prep</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {donePrepCount}/{totalPrepCount}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onCopyPackingList(formatPackingListMarkdown(agenda, SAT_TECHNIQUES, preflight))
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer no-print"
                    title="Copy full prep & materials checklist"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                {prepList.core.map((task) => (
                  <label key={task.id} className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(preflight[task.id])}
                      onChange={(e) => togglePrepCheck(task.id, e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#3730A3]"
                    />
                    <span className={preflight[task.id] ? 'line-through text-slate-400' : ''}>
                      {task.label}
                    </span>
                  </label>
                ))}
              </div>

              {prepList.materials.length > 0 && (
                <div className="pt-2.5 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Supplies from your agenda ({prepList.materials.length})
                  </p>
                  <div className="space-y-2 text-xs text-slate-700 max-h-48 overflow-y-auto custom-scroll pr-1">
                    {prepList.materials.map((mat) => (
                      <label key={mat.id} className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(preflight[mat.id])}
                          onChange={(e) => togglePrepCheck(mat.id, e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-[#3730A3]"
                        />
                        <span className="min-w-0 leading-snug">
                          <span className={preflight[mat.id] ? 'line-through text-slate-400' : 'text-slate-800'}>
                            {mat.label}
                          </span>
                          <span className="block text-[10px] text-slate-400 truncate">
                            {mat.usedBy.join(' · ')}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
