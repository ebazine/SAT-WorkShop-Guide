/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronsUpDown,
  Compass,
  FileDown,
  Info,
  Keyboard,
  Menu,
  MessageCircleQuestion,
  MessageSquareWarning,
  ParkingSquare,
  Presentation,
  Redo2,
  Search,
  Undo2,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { AgendaBuilderView } from './components/AgendaBuilderView';
import { BrandLogo } from './components/BrandLogo';
import { CoachPanel } from './components/CoachPanel';
import { CommandPalette, type PaletteCommand } from './components/CommandPalette';
import { GroanZoneView } from './components/GroanZoneView';
import { LibraryView } from './components/LibraryView';
import { LiveBoardsView } from './components/LiveBoardsView';
import { ParkingLotDrawer } from './components/ParkingLotDrawer';
import { ParticipantsBreakoutsView } from './components/ParticipantsBreakoutsView';
import { PdfStudioView } from './components/PdfStudioView';
import { PresenterTimer, RoomTimerCard, StageClockModal } from './components/RoomTimerPanels';
import { MOD_KEY, ShortcutsModal } from './components/ShortcutsModal';
import { TechniqueModal } from './components/TechniqueModal';
import { WorkshopManagerModal } from './components/WorkshopManagerModal';
import { WorkshopOsView } from './components/WorkshopOsView';
import { SetupStudio } from './components/setup/SetupStudio';
import { BLUEPRINTS, BOARD_COUNT } from './data/referenceData';
import { SETUP_STEPS } from './data/setupGuide';
import { SAT_TECHNIQUES } from './data/techniques';
import type {
  AiStarterKitPayload,
  BoardId,
  CoachMessage,
  CoachSuggestion,
  SavedWorkshop,
  TabId,
  SetupStepId,
  WorkshopLibrary,
  WorkspaceSnapshot,
} from './types/workshop';
import { loadCoachLog, saveCoachLog, trimMessages } from './utils/coachStore';
import { useHistoryState } from './utils/history';
import { applySuggestion, describeSuggestion } from './utils/setupLogic';
import { applyStarterKit } from './utils/starterKit';
import {
  generateFacilitatorPacketPdf,
  generateParticipantWorkbookPdf,
  generateSingleTechPdf,
  generateSynthesisReportPdf,
  generateWallPostersPdf,
} from './utils/pdfEngine';
import { useRoomTimer } from './utils/useRoomTimer';
import {
  buildCalendarIcs,
  buildParticipantInviteText,
} from './utils/facilitatorTools';
import {
  buildAgendaMarkdown,
  buildFullSynthesisMarkdown,
  formatMinutes,
} from './utils/workshopLogic';
import {
  createBlankWorkspace,
  createBlueprintAgenda,
  createDemoWorkspace,
  createSavedWorkshop,
  loadLibrary,
  makeId,
  normalizeWorkspace,
  saveLibrary,
  totalAgendaMinutes,
  upsertActive,
} from './utils/workspaceStore';
import { AiKeyControl } from './components/AiKeyDialog';
import { STATIC_HOSTING } from './ai/staticApi';

type IconType = React.ComponentType<{ className?: string }>;

const NAV_GROUPS: Array<{ label: string; items: Array<{ id: TabId; label: string; icon: IconType }> }> = [
  {
    label: '1 · Set up',
    items: [{ id: 'setup', label: 'Guided setup', icon: Wand2 }],
  },
  {
    label: '2 · Learn',
    items: [
      { id: 'framework', label: 'How it works', icon: Compass },
      { id: 'library', label: 'Technique library', icon: BookOpen },
    ],
  },
  {
    label: '3 · Run',
    items: [
      { id: 'builder', label: 'Agenda & runner', icon: CalendarClock },
      { id: 'people', label: 'People & breakouts', icon: Users },
      { id: 'sandbox', label: 'Live boards', icon: Presentation },
      { id: 'scripts', label: 'Difficult moments', icon: MessageSquareWarning },
    ],
  },
  {
    label: '4 · Deliver',
    items: [{ id: 'pdfstudio', label: 'Reports & PDFs', icon: FileDown }],
  },
];

const TAB_ORDER: TabId[] = [
  'setup',
  'framework',
  'library',
  'builder',
  'people',
  'sandbox',
  'scripts',
  'pdfstudio',
];

const TAB_BREADCRUMB: Record<TabId, string> = {
  setup: 'Guided setup',
  framework: 'How it works',
  library: 'Technique library',
  builder: 'Agenda & live runner',
  people: 'Participants & breakouts',
  sandbox: 'Live workshop boards',
  scripts: 'Difficult moments in the room',
  pdfstudio: 'Reports & PDFs',
};

const BOARD_NAMES: Record<BoardId, string> = {
  ach: 'ACH Matrix',
  kac: 'Key Assumptions Check',
  premortem: 'Premortem & Fragility',
  futures: '2×2 Alternative Futures',
  convergence: 'How-Now-Wow & Gradients',
  bowtie: 'Bowtie Analysis',
  pcff: 'Pros-Cons-Faults-Fixes',
  indicators: 'Indicators & Signposts',
  retro: 'Keep · Develop · Stop · Start',
};

type ToastTone = 'success' | 'info' | 'error';
interface ToastState {
  id: number;
  msg: string;
  tone: ToastTone;
  action?: { label: string; run: () => void };
}
interface NotifyOptions {
  tone?: ToastTone;
  action?: { label: string; run: () => void };
}

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function downloadJson(payload: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadTextFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || 'workshop'
  );
}

export default function App() {
  const [library, setLibrary] = useState<WorkshopLibrary>(() => loadLibrary(safeStorage()));
  const history = useHistoryState<WorkspaceSnapshot>(
    () => (library.workshops.find((w) => w.id === library.activeId) ?? library.workshops[0]).data
  );
  const ws = history.value;
  const setWs = history.set;

  const [activeTab, setActiveTab] = useState<TabId>('setup');
  const [setupStep, setSetupStep] = useState<SetupStepId>('purpose');
  const [coachDrawerOpen, setCoachDrawerOpen] = useState(false);
  const [coachLog, setCoachLog] = useState(loadCoachLog);
  const [activeBoard, setActiveBoard] = useState<BoardId>('ach');
  const [projectionMode, setProjectionMode] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [modalTechId, setModalTechId] = useState<string | null>(null);
  const [parkingOpen, setParkingOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [stageClockOpen, setStageClockOpen] = useState(false);
  const [selectedSituation, setSelectedSituation] = useState('filibuster');
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved');

  // Runner state
  const [runnerOpen, setRunnerOpen] = useState(false);
  const [runnerIdx, setRunnerIdx] = useState(0);
  const [runnerCheckedSteps, setRunnerCheckedSteps] = useState<Record<string, boolean>>({});

  // Toast
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimeout = useRef<number | null>(null);

  const notify = useCallback((msg: string, opts: NotifyOptions = {}) => {
    const id = Date.now();
    setToast({ id, msg, tone: opts.tone ?? 'success', action: opts.action });
    if (toastTimeout.current) window.clearTimeout(toastTimeout.current);
    toastTimeout.current = window.setTimeout(
      () => setToast((t) => (t?.id === id ? null : t)),
      opts.action ? 6000 : 3000
    );
  }, []);

  const { undo, redo, reset: resetHistory } = history;
  const notifyUndoable = useCallback(
    (msg: string) => notify(msg, { action: { label: 'Undo', run: undo } }),
    [notify, undo]
  );

  const timer = useRoomTimer(
    useCallback(
      (finishedLabel?: string) =>
        notify(
          finishedLabel && /break/i.test(finishedLabel)
            ? `${finishedLabel} finished — welcome the room back.`
            : 'Time is up — transition to debrief.',
          { tone: 'info' }
        ),
      [notify]
    )
  );

  // Keep the library in sync with the active workshop (skip when nothing changed, e.g. after switching).
  useEffect(() => {
    setLibrary((lib) => {
      const active = lib.workshops.find((w) => w.id === lib.activeId);
      if (!active || active.data === ws) return lib;
      return upsertActive(lib, ws);
    });
  }, [ws]);

  // Persist (debounced) whenever the library changes.
  useEffect(() => {
    setSaveState('saving');
    const id = window.setTimeout(() => {
      setSaveState(saveLibrary(safeStorage(), library) ? 'saved' : 'error');
    }, 350);
    return () => window.clearTimeout(id);
  }, [library]);

  const copyText = useCallback(
    (text: string, msg: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => notify(msg))
          .catch(() => notify('Unable to access clipboard', { tone: 'error' }));
      } else {
        notify('Clipboard unavailable in this browser', { tone: 'error' });
      }
    },
    [notify]
  );

  const exitProjection = useCallback(() => {
    setProjectionMode(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
  }, []);

  const navigateTab = useCallback(
    (tab: TabId) => {
      setActiveTab(tab);
      setMobileSidebarOpen(false);
      if (tab !== 'sandbox') exitProjection();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [exitProjection]
  );

  const enterProjection = useCallback(() => {
    setActiveTab('sandbox');
    setProjectionMode(true);
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen().catch(() => undefined);
    }
    window.scrollTo({ top: 0 });
  }, []);

  const toggleProjection = useCallback(() => {
    if (projectionMode) exitProjection();
    else enterProjection();
  }, [projectionMode, enterProjection, exitProjection]);

  // Leaving browser fullscreen (e.g. with Esc) also leaves projection mode.
  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setProjectionMode(false);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const resetRunner = useCallback(() => {
    setRunnerIdx(0);
    setRunnerCheckedSteps({});
  }, []);

  // ---------- Workshop library ----------
  const openWorkshop = useCallback(
    (id: string, msg?: string) => {
      const target = library.workshops.find((w) => w.id === id);
      if (!target) return;
      setLibrary((lib) => ({ ...lib, activeId: id }));
      resetHistory(target.data);
      resetRunner();
      setRunnerOpen(false);
      setManagerOpen(false);
      notify(msg ?? `Opened “${target.data.agenda.title || 'Untitled Workshop'}”`);
    },
    [library.workshops, resetHistory, resetRunner, notify]
  );

  const addAndOpenWorkshop = useCallback(
    (data: WorkspaceSnapshot, msg: string, tab: TabId = 'builder') => {
      const w = createSavedWorkshop(data);
      setLibrary((lib) => ({ activeId: w.id, workshops: [...lib.workshops, w] }));
      resetHistory(w.data);
      resetRunner();
      setRunnerOpen(false);
      setManagerOpen(false);
      navigateTab(tab);
      notify(msg);
    },
    [resetHistory, resetRunner, navigateTab, notify]
  );

  const duplicateWorkshop = useCallback(
    (id: string) => {
      const src = id === library.activeId ? ws : library.workshops.find((w) => w.id === id)?.data;
      if (!src) return;
      const copy: WorkspaceSnapshot = JSON.parse(JSON.stringify(src));
      copy.agenda.title = `${copy.agenda.title || 'Untitled Workshop'} (copy)`;
      addAndOpenWorkshop(copy, 'Duplicated workshop', activeTab);
    },
    [library, ws, addAndOpenWorkshop, activeTab]
  );

  const deleteWorkshop = useCallback(
    (id: string) => {
      if (library.workshops.length <= 1) return;
      const idx = library.workshops.findIndex((w) => w.id === id);
      const removed = library.workshops[idx];
      if (!removed) return;
      const removedSnapshot: SavedWorkshop =
        id === library.activeId ? { ...removed, data: ws } : removed;
      const remaining = library.workshops.filter((w) => w.id !== id);
      if (id === library.activeId) {
        const next = [...remaining].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
        setLibrary({ activeId: next.id, workshops: remaining });
        resetHistory(next.data);
        resetRunner();
        setRunnerOpen(false);
      } else {
        setLibrary((lib) => ({ ...lib, workshops: lib.workshops.filter((w) => w.id !== id) }));
      }
      notify(`Deleted “${removed.data.agenda.title || 'Untitled Workshop'}”`, {
        action: {
          label: 'Undo',
          run: () =>
            setLibrary((lib) => {
              if (lib.workshops.some((w) => w.id === removedSnapshot.id)) return lib;
              const workshops = [...lib.workshops];
              workshops.splice(Math.min(idx, workshops.length), 0, removedSnapshot);
              return { ...lib, workshops };
            }),
        },
      });
    },
    [library, ws, resetHistory, resetRunner, notify]
  );

  const readJsonFile = (file: File, onData: (d: unknown) => void, onError: () => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onData(JSON.parse(String(reader.result)));
      } catch {
        onError();
      }
    };
    reader.onerror = onError;
    reader.readAsText(file);
  };

  const importAsNewWorkshop = useCallback(
    (file: File) =>
      readJsonFile(
        file,
        (d) => addAndOpenWorkshop(normalizeWorkspace(d, createBlankWorkspace()), `Imported “${file.name}”`),
        () => notify('That file is not a valid workshop kit', { tone: 'error' })
      ),
    [addAndOpenWorkshop, notify]
  );

  // ---------- Workspace actions ----------
  const addSatToAgenda = useCallback(
    (techId: string) => {
      const t = SAT_TECHNIQUES.find((x) => x.id === techId);
      if (!t) return;
      setWs(
        (prev) => ({
          ...prev,
          agenda: {
            ...prev.agenda,
            items: [
              ...prev.agenda.items,
              {
                uid: makeId('item'),
                type: 'sat',
                techId: t.id,
                title: t.name,
                zone: t.zone,
                duration: t.duration,
                notes: t.summary,
              },
            ],
          },
        }),
        { checkpoint: true }
      );
      notifyUndoable(`Added “${t.name}” to the agenda`);
    },
    [setWs, notifyUndoable]
  );

  const deleteAgendaItem = useCallback(
    (idx: number) => {
      const item = ws.agenda.items[idx];
      if (!item) return;
      setWs(
        (prev) => ({ ...prev, agenda: { ...prev.agenda, items: prev.agenda.items.filter((_, i) => i !== idx) } }),
        { checkpoint: true }
      );
      notifyUndoable(`Removed “${item.title}”`);
    },
    [ws.agenda.items, setWs, notifyUndoable]
  );

  const loadBlueprint = useCallback(
    (bpId: string) => {
      const bp = BLUEPRINTS.find((b) => b.id === bpId) ?? BLUEPRINTS[0];
      setWs((prev) => ({ ...prev, agenda: createBlueprintAgenda(bp.id) }), { checkpoint: true });
      resetRunner();
      notifyUndoable(`Loaded blueprint: ${bp.name}`);
    },
    [setWs, resetRunner, notifyUndoable]
  );

  // ---------- Coach conversation (kept per workshop, outside undo history) ----------
  useEffect(() => {
    const id = window.setTimeout(() => saveCoachLog(coachLog), 300);
    return () => window.clearTimeout(id);
  }, [coachLog]);

  const activeId = library.activeId;
  const coachMessages = coachLog[activeId] ?? [];
  const appendCoachMessage = useCallback(
    (msg: CoachMessage) =>
      setCoachLog((log) => ({ ...log, [activeId]: trimMessages([...(log[activeId] ?? []), msg]) })),
    [activeId]
  );
  const updateCoachSuggestion = useCallback(
    (messageId: string, suggestionId: string, status: CoachSuggestion['status']) =>
      setCoachLog((log) => ({
        ...log,
        [activeId]: (log[activeId] ?? []).map((m) =>
          m.id === messageId
            ? { ...m, suggestions: m.suggestions?.map((sg) => (sg.id === suggestionId ? { ...sg, status } : sg)) }
            : m
        ),
      })),
    [activeId]
  );
  const clearCoach = useCallback(() => setCoachLog((log) => ({ ...log, [activeId]: [] })), [activeId]);
  const applyCoachSuggestion = useCallback(
    (sg: CoachSuggestion): boolean => {
      const next = applySuggestion(ws, sg, SAT_TECHNIQUES);
      if (!next) {
        notify('That suggestion could not be applied', { tone: 'error' });
        return false;
      }
      setWs(next, { checkpoint: true });
      notifyUndoable(`Applied: ${describeSuggestion(sg, SAT_TECHNIQUES)}`);
      return true;
    },
    [ws, setWs, notify, notifyUndoable]
  );

  const handleStarterKit = useCallback(
    (kit: AiStarterKitPayload) => {
      setWs((prev) => applyStarterKit(prev, kit), { checkpoint: true });
      notifyUndoable('Drafted starter content on the live boards');
    },
    [setWs, notifyUndoable]
  );

  const exportJson = useCallback(() => {
    const filename = `sat_workshop_${slugify(ws.agenda.title)}.json`;
    downloadJson({ ...ws, exportedAt: new Date().toISOString() }, filename);
    notify(`Saved ${filename}`);
  }, [ws, notify]);

  const copyParticipantInvite = useCallback(() => {
    copyText(buildParticipantInviteText(ws), 'Copied participant pre-read invite');
  }, [ws, copyText]);

  const downloadCalendarIcs = useCallback(() => {
    const filename = `${slugify(ws.agenda.title)}_invite.ics`;
    downloadTextFile(buildCalendarIcs(ws), filename, 'text/calendar;charset=utf-8');
    notify(`Downloaded ${filename}`);
  }, [ws, notify]);

  const importJson = useCallback(
    (file: File) =>
      readJsonFile(
        file,
        (d) => {
          setWs((prev) => normalizeWorkspace(d, prev), { checkpoint: true });
          notifyUndoable('Loaded workshop kit into this workshop');
        },
        () => notify('Invalid workshop JSON file', { tone: 'error' })
      ),
    [setWs, notify, notifyUndoable]
  );

  const pushKacToAch = useCallback(() => {
    const fragile = ws.kac.filter((k) => k.status === 'fragile');
    if (fragile.length === 0) {
      notify('No Fragile assumptions to send', { tone: 'info' });
      return;
    }
    const existing = new Set(ws.ach.evidence.map((e) => e.text));
    const additions = fragile
      .map((f) => `A (KAC): ${f.text}`)
      .filter((lbl) => !existing.has(lbl))
      .map((lbl, idx) => ({
        id: `e_kac_${Date.now()}_${idx}`,
        text: lbl,
        excluded: false,
        ratings: ws.ach.hypotheses.map(() => '0' as const),
      }));
    setActiveBoard('ach');
    if (additions.length === 0) {
      notify('Fragile assumptions are already in ACH', { tone: 'info' });
      return;
    }
    setWs(
      (prev) => ({ ...prev, ach: { ...prev.ach, evidence: [...prev.ach.evidence, ...additions] } }),
      { checkpoint: true }
    );
    notifyUndoable(`Sent ${additions.length} fragile assumption(s) to ACH`);
  }, [ws.kac, ws.ach, setWs, notify, notifyUndoable]);

  const pushPremortemToIndicators = useCallback(() => {
    const withSignpost = ws.premortem.items.filter((p) => p.signpost.trim() !== '');
    if (withSignpost.length === 0) {
      notify('Add at least one signpost on Premortem rows first', { tone: 'info' });
      return;
    }
    const existing = new Set(ws.indicators.map((i) => i.signal));
    const newOnes = withSignpost
      .filter((p) => !existing.has(p.signpost.trim()))
      .map((p, idx) => ({
        id: `ind_pm_${Date.now()}_${idx}`,
        signal: p.signpost.trim(),
        scenario: `Premortem: ${p.cause.slice(0, 48)}`,
        status: 'watching' as const,
        owner: 'Lead',
        cadence: 'Monthly',
        triggerAction: p.fix || 'Review contingency plan immediately',
      }));
    setActiveBoard('indicators');
    if (newOnes.length === 0) {
      notify('All Premortem signposts are already tracked', { tone: 'info' });
      return;
    }
    setWs((prev) => ({ ...prev, indicators: [...newOnes, ...prev.indicators] }), { checkpoint: true });
    notifyUndoable(`Sent ${newOnes.length} Premortem signpost(s) to Indicators`);
  }, [ws.premortem.items, ws.indicators, setWs, notify, notifyUndoable]);

  const sendRetroToParkingLot = useCallback(() => {
    const candidates = ws.retro.cards.filter((c) => c.column === 'develop' || c.column === 'start');
    if (candidates.length === 0) {
      notify('Add Develop or Start cards first', { tone: 'info' });
      return;
    }
    const existing = new Set(ws.parkingLot.map((p) => p.text));
    const newOnes = candidates
      .map((c) => ({ c, text: `${c.column === 'start' ? 'Start' : 'Develop'}: ${c.text}` }))
      .filter(({ text }) => !existing.has(text))
      .map(({ c, text }, idx) => ({
        id: `pl_retro_${Date.now()}_${idx}`,
        text,
        tag: 'Action Item' as const,
        owner: c.owner,
        done: false,
      }));
    if (newOnes.length === 0) {
      notify('Those cards are already in the Parking Lot', { tone: 'info' });
      return;
    }
    setWs((prev) => ({ ...prev, parkingLot: [...newOnes, ...prev.parkingLot] }), { checkpoint: true });
    notifyUndoable(`Added ${newOnes.length} action(s) to the Parking Lot`);
  }, [ws.retro.cards, ws.parkingLot, setWs, notify, notifyUndoable]);

  const resetToDemo = useCallback(() => {
    setWs(createDemoWorkspace(), { checkpoint: true });
    resetRunner();
    notifyUndoable('This workshop was reset to the demo kit');
  }, [setWs, resetRunner, notifyUndoable]);

  const downloadPdf = useCallback(
    (kind: 'facilitator' | 'workbook' | 'synthesis' | 'posters') => {
      const fn =
        kind === 'facilitator'
          ? generateFacilitatorPacketPdf(ws)
          : kind === 'workbook'
          ? generateParticipantWorkbookPdf(ws)
          : kind === 'synthesis'
          ? generateSynthesisReportPdf(ws)
          : generateWallPostersPdf(ws);
      notify(`Downloaded ${fn}`);
    },
    [ws, notify]
  );

  const downloadTechPdf = useCallback(
    (id: string) => {
      const tech = SAT_TECHNIQUES.find((t) => t.id === id);
      if (!tech) return;
      notify(`Downloaded ${generateSingleTechPdf(tech, ws.pdfMeta.org)}`);
    },
    [ws.pdfMeta.org, notify]
  );

  const launchBoard = useCallback(
    (b: BoardId) => {
      setActiveBoard(b);
      navigateTab('sandbox');
    },
    [navigateTab]
  );

  const startModuleTimer = useCallback(
    (mins: number, label?: string, isBreak = false) => {
      if (isBreak) {
        timer.startBreak(mins, label || 'Workshop Break');
        notify(`Break timer started for ${mins} minutes`);
      } else {
        timer.setMinutes(mins, true, label || `${mins} min Module`);
        notify(`Room timer started for ${mins} minutes`);
      }
    },
    [timer, notify]
  );

  const anyModalOpen =
    paletteOpen ||
    coachDrawerOpen ||
    parkingOpen ||
    managerOpen ||
    shortcutsOpen ||
    stageClockOpen ||
    mobileSidebarOpen ||
    modalTechId !== null;

  // Close Coach or Mobile navigation drawers cleanly on Escape regardless of focus location.
  useEffect(() => {
    if (!coachDrawerOpen && !mobileSidebarOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (coachDrawerOpen) setCoachDrawerOpen(false);
      else if (mobileSidebarOpen) setMobileSidebarOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [coachDrawerOpen, mobileSidebarOpen]);

  // ---------- Global keyboard shortcuts ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && key === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        return;
      }
      const typing = isTypingTarget(e.target);
      if (mod && !e.altKey && (key === 'z' || key === 'y')) {
        if (typing || anyModalOpen) return; // let fields keep their native undo
        e.preventDefault();
        if (key === 'y' || e.shiftKey) redo();
        else undo();
        return;
      }
      if (typing || mod || e.altKey || anyModalOpen) return;
      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (key === 't') {
        timer.toggle();
      } else if (key === 'p') {
        setParkingOpen(true);
      } else if (key === 'f') {
        toggleProjection();
      } else if (e.key === 'Escape' && projectionMode) {
        exitProjection();
      } else if (/^[1-8]$/.test(e.key)) {
        navigateTab(TAB_ORDER[Number(e.key) - 1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [anyModalOpen, undo, redo, timer, toggleProjection, projectionMode, exitProjection, navigateTab]);

  // ---------- Command palette ----------
  const commands = useMemo<PaletteCommand[]>(() => {
    const list: PaletteCommand[] = [
      {
        id: 'a-coach',
        group: 'Actions',
        label: 'Ask the workshop coach',
        keywords: 'ai help question chat',
        run: () => {
          if (activeTab === 'setup') {
            const inlineInput = document.getElementById('coach-input-inline') as HTMLTextAreaElement | null;
            if (inlineInput && inlineInput.offsetParent !== null) {
              inlineInput.focus();
              return;
            }
          }
          setCoachDrawerOpen(true);
        },
      },
      ...SETUP_STEPS.map((st) => ({
        id: `s-${st.id}`,
        group: 'Go to',
        label: `Setup step ${st.number}: ${st.label}`,
        hint: st.question,
        keywords: 'guided setup wizard design',
        run: () => {
          setSetupStep(st.id);
          navigateTab('setup');
        },
      })),
      { id: 'a-workshops', group: 'Actions', label: 'My workshops…', keywords: 'switch open manage library', run: () => setManagerOpen(true) },
      {
        id: 'a-new',
        group: 'Actions',
        label: 'New blank workshop',
        keywords: 'create start fresh empty',
        run: () => addAndOpenWorkshop(createBlankWorkspace(), 'Created a blank workshop'),
      },
      {
        id: 'a-timer',
        group: 'Actions',
        label: timer.running ? 'Pause room timer' : 'Start room timer',
        shortcut: 'T',
        run: timer.toggle,
      },
      {
        id: 'a-stage-clock',
        group: 'Actions',
        label: 'Project fullscreen stage clock / break screen',
        keywords: 'clock watch break screen fullscreen timer',
        run: () => setStageClockOpen(true),
      },
      {
        id: 'a-break-15',
        group: 'Actions',
        label: 'Start 15 min coffee break & project screen',
        keywords: 'coffee break bio pause rest',
        run: () => {
          timer.startBreak(15, 'Coffee & Refreshment Break');
          setStageClockOpen(true);
        },
      },
      {
        id: 'a-watch-mode',
        group: 'Actions',
        label: 'Switch timekeeper to normal wall watch',
        keywords: 'clock watch current time',
        run: () => {
          timer.setMode('watch');
          setStageClockOpen(true);
        },
      },
      {
        id: 'a-stopwatch-mode',
        group: 'Actions',
        label: 'Switch timekeeper to stopwatch',
        keywords: 'stopwatch elapsed laps',
        run: () => timer.setMode('stopwatch'),
      },
      ...[5, 10, 15, 20, 30].map((m) => ({
        id: `a-timer-${m}`,
        group: 'Actions',
        label: `Set room timer to ${m} minutes`,
        keywords: 'countdown clock',
        searchOnly: true,
        run: () => timer.setMinutes(m),
      })),
      { id: 'a-parking', group: 'Actions', label: 'Open Parking Lot', shortcut: 'P', run: () => setParkingOpen(true) },
      {
        id: 'a-project',
        group: 'Actions',
        label: projectionMode ? 'Exit projection mode' : 'Project boards fullscreen',
        shortcut: 'F',
        keywords: 'present beamer screen',
        run: toggleProjection,
      },
      {
        id: 'a-runner',
        group: 'Actions',
        label: 'Launch live runner',
        keywords: 'run session facilitate',
        run: () => {
          setRunnerOpen(true);
          navigateTab('builder');
        },
      },
      { id: 'a-undo', group: 'Actions', label: 'Undo last change', shortcut: `${MOD_KEY} Z`, run: undo },
      { id: 'a-redo', group: 'Actions', label: 'Redo', shortcut: `${MOD_KEY} ⇧ Z`, run: redo },
      { id: 'a-pdf-fac', group: 'Actions', label: 'Download Facilitator Packet (PDF)', keywords: 'export', run: () => downloadPdf('facilitator') },
      { id: 'a-pdf-wb', group: 'Actions', label: 'Download Participant Workbook (PDF)', keywords: 'export handout', run: () => downloadPdf('workbook') },
      { id: 'a-pdf-syn', group: 'Actions', label: 'Download Synthesis Report (PDF)', keywords: 'export report', run: () => downloadPdf('synthesis') },
      { id: 'a-pdf-post', group: 'Actions', label: 'Download Wall Posters (PDF)', keywords: 'export print', run: () => downloadPdf('posters') },
      { id: 'a-invite', group: 'Actions', label: 'Copy participant pre-read invite', keywords: 'email brief share', run: copyParticipantInvite },
      { id: 'a-ics', group: 'Actions', label: 'Download calendar invite (.ics)', keywords: 'calendar schedule outlook google', run: downloadCalendarIcs },
      {
        id: 'a-md',
        group: 'Actions',
        label: 'Copy full report as Markdown',
        keywords: 'export clipboard',
        run: () => copyText(buildFullSynthesisMarkdown(ws), 'Copied full workshop report (.md)'),
      },
      { id: 'a-json', group: 'Actions', label: 'Save kit (.json backup)', keywords: 'export download', run: exportJson },
      { id: 'a-keys', group: 'Actions', label: 'Keyboard shortcuts', shortcut: '?', run: () => setShortcutsOpen(true) },
      ...TAB_ORDER.map((tab, i) => ({
        id: `g-${tab}`,
        group: 'Go to',
        label: TAB_BREADCRUMB[tab],
        shortcut: String(i + 1),
        run: () => navigateTab(tab),
      })),
      ...(Object.keys(BOARD_NAMES) as BoardId[]).map((b, i) => ({
        id: `b-${b}`,
        group: 'Live boards',
        label: `${i + 1}. ${BOARD_NAMES[b]}`,
        keywords: 'board canvas',
        run: () => launchBoard(b),
      })),
      ...library.workshops
        .filter((w) => w.id !== library.activeId)
        .map((w) => ({
          id: `w-${w.id}`,
          group: 'Workshops',
          label: `Open “${w.data.agenda.title || 'Untitled Workshop'}”`,
          hint: `${w.data.agenda.items.length} modules · ${formatMinutes(totalAgendaMinutes(w.data))}`,
          keywords: 'workshop switch',
          run: () => openWorkshop(w.id),
        })),
      ...SAT_TECHNIQUES.map((t) => ({
        id: `t-${t.id}`,
        group: 'Techniques',
        label: t.name,
        hint: `${t.methodology} · ${t.family} · ${t.duration} min`,
        keywords: `${t.biases.join(' ')} ${t.activities.join(' ')} technique method`,
        run: () => setModalTechId(t.id),
      })),
    ];
    return list;
  }, [
    activeTab,
    timer,
    projectionMode,
    toggleProjection,
    navigateTab,
    undo,
    redo,
    downloadPdf,
    copyText,
    ws,
    exportJson,
    copyParticipantInvite,
    downloadCalendarIcs,
    launchBoard,
    library,
    openWorkshop,
    addAndOpenWorkshop,
  ]);

  const openParkingCount = ws.parkingLot.filter((p) => !p.done).length;
  const presentPeopleCount = ws.roster.participants.filter((p) => p.present).length;
  const agendaMinutes = totalAgendaMinutes(ws);


  const navBadge = (id: TabId): string | null => {
    if (id === 'library') return String(SAT_TECHNIQUES.length);
    if (id === 'builder') return String(ws.agenda.items.length);
    if (id === 'people') return String(presentPeopleCount);
    if (id === 'sandbox') return String(BOARD_COUNT);
    return null;
  };

  const renderNav = (variant: 'desktop' | 'mobile') => (
    <nav className="space-y-5" aria-label="Main sections">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            {group.label}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const badge = navBadge(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`group w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-300' : 'text-slate-400 group-hover:text-slate-600'}`} />
                    <span>{item.label}</span>
                  </span>
                  {badge !== null && (
                    <span
                      className={`min-w-[22px] text-center rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                        active ? 'bg-white/15 text-slate-100' : 'bg-slate-100 text-slate-500 group-hover:bg-white'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {variant === 'mobile' && <div className="h-1" />}
    </nav>
  );

  const workshopSwitcher = (
    <button
      type="button"
      onClick={() => {
        setMobileSidebarOpen(false);
        setManagerOpen(true);
      }}
      className="w-full text-left rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-slate-300 px-3 py-2.5 transition-colors cursor-pointer group"
      aria-label="Switch or manage workshops"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
          Workshop {library.workshops.length > 1 ? `· ${library.workshops.length} saved` : ''}
        </span>
        <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700" />
      </span>
      <span className="mt-0.5 block text-[13px] font-bold text-slate-900 truncate">
        {ws.agenda.title || 'Untitled Workshop'}
      </span>
      <span className="block text-[11px] text-slate-500 tabular-nums">
        {ws.agenda.items.length} modules · {formatMinutes(agendaMinutes)}
        {ws.pdfMeta.date ? ` · ${ws.pdfMeta.date}` : ''}
      </span>
    </button>
  );

  const parkingButton = (
    <button
      type="button"
      onClick={() => {
        setMobileSidebarOpen(false);
        setParkingOpen(true);
      }}
      className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
    >
      <span className="inline-flex items-center gap-2">
        <ParkingSquare className="w-4 h-4 text-amber-700" />
        Parking Lot
      </span>
      <span
        className={`font-mono text-[11px] tabular-nums rounded-md px-1.5 py-0.5 ${
          openParkingCount > 0 ? 'bg-amber-100 text-amber-800' : 'text-slate-500'
        }`}
      >
        {openParkingCount} open
      </span>
    </button>
  );

  const ToastIcon = toast?.tone === 'error' ? AlertTriangle : toast?.tone === 'info' ? Info : CheckCircle2;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Sidebar (hidden in projection mode) */}
      {!projectionMode && (
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 no-print z-30">
          <div className="h-16 px-4 border-b border-slate-200 flex items-center gap-2.5 shrink-0">
            <BrandLogo size={34} className="shrink-0 shadow-xs rounded-[10px]" />
            <div className="leading-tight min-w-0">
              <span className="block font-display text-sm font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                SAT Workshop Studio
              </span>
              <span className="block text-[10px] font-medium text-slate-500 truncate">
                Facilitator command center
              </span>
            </div>
          </div>

          <div className="px-3 pt-3 space-y-2 shrink-0">
            {workshopSwitcher}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-xs text-slate-500 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="flex-1 text-left">Search or jump to…</span>
              <kbd className="font-mono text-[10px] text-slate-400 border border-slate-200 rounded px-1">
                {MOD_KEY} K
              </kbd>
            </button>
          </div>

          <div className="flex-1 px-3 py-4 overflow-y-auto custom-scroll">{renderNav('desktop')}</div>

          <div className="p-3 border-t border-slate-200 space-y-2 bg-[#F8FAFC] shrink-0">
            <RoomTimerCard timer={timer} onOpenStage={() => setStageClockOpen(true)} />
            {parkingButton}
          </div>
        </aside>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-900/50 backdrop-blur-[2px] flex no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileSidebarOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={30} className="shrink-0" />
                <span className="font-display text-sm font-extrabold tracking-tight text-slate-900">
                  SAT Workshop Studio
                </span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scroll p-3 space-y-4">
              {workshopSwitcher}
              {renderNav('mobile')}
            </div>
            <div className="p-3 border-t border-slate-200 space-y-2 bg-[#F8FAFC] shrink-0">
              <RoomTimerCard
                timer={timer}
                onOpenStage={() => {
                  setMobileSidebarOpen(false);
                  setStageClockOpen(true);
                }}
              />
              {parkingButton}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className={`flex-1 flex flex-col min-w-0 ${projectionMode ? '' : 'lg:pl-64'}`}>
        {!projectionMode && (
          <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0 leading-tight">
                <div className="text-[11px] font-medium text-slate-400 truncate max-w-[52vw] sm:max-w-[420px]">
                  {ws.agenda.title || 'Untitled Workshop'}
                </div>
                <div className="text-sm font-bold font-display text-slate-900 whitespace-nowrap truncate">
                  {TAB_BREADCRUMB[activeTab]}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {STATIC_HOSTING && <AiKeyControl />}
              <span
                className={`hidden md:inline-flex items-center gap-1 text-[11px] font-medium mr-1 ${
                  saveState === 'error' ? 'text-rose-600' : 'text-slate-400'
                }`}
                role="status"
                aria-live="polite"
                title={
                  saveState === 'error'
                    ? 'Browser storage is full or blocked — use Save kit (.json) to keep a copy'
                    : 'Changes are saved in this browser'
                }
              >
                {saveState === 'error' ? (
                  <>
                    <AlertTriangle className="w-3 h-3" /> Not saved
                  </>
                ) : saveState === 'saving' ? (
                  'Saving…'
                ) : (
                  <>
                    <Check className="w-3 h-3" /> Saved
                  </>
                )}
              </span>
              <div className="hidden sm:inline-flex rounded-lg border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={undo}
                  disabled={!history.canUndo}
                  aria-label="Undo"
                  title={`Undo (${MOD_KEY}+Z)`}
                  className="p-2 text-slate-600 hover:text-slate-950 hover:bg-slate-50 rounded-l-lg disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={!history.canRedo}
                  aria-label="Redo"
                  title={`Redo (${MOD_KEY}+Shift+Z)`}
                  className="p-2 text-slate-600 hover:text-slate-950 hover:bg-slate-50 rounded-r-lg border-l border-slate-200 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Search and commands"
                className="lg:hidden p-2 rounded-lg border border-slate-200 bg-white text-slate-600"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShortcutsOpen(true)}
                aria-label="Keyboard shortcuts"
                title="Keyboard shortcuts (?)"
                className="hidden lg:inline-flex p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <Keyboard className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setParkingOpen(true)}
                aria-label={`Open Parking Lot (${openParkingCount} open)`}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 whitespace-nowrap"
              >
                <ParkingSquare className="w-3.5 h-3.5 text-amber-700" />
                <span className="font-mono tabular-nums">{openParkingCount}</span>
              </button>
              {activeTab !== 'setup' ? (
                <button
                  type="button"
                  onClick={() => setCoachDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                >
                  <MessageCircleQuestion className="w-3.5 h-3.5" />
                  <span>
                    Ask the coach
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigateTab('builder')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CalendarClock className="w-3.5 h-3.5" />
                  Open agenda editor
                </button>
              )}
            </div>
          </header>
        )}

        <main
          className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 ${
            projectionMode ? 'max-w-[1600px] pb-44' : activeTab === 'setup' ? 'max-w-[1480px]' : 'max-w-6xl'
          }`}
        >
          {activeTab === 'setup' && (
            <SetupStudio
              ws={ws}
              setWs={setWs}
              step={setupStep}
              onStepChange={setSetupStep}
              coachMessages={coachMessages}
              onCoachAppend={appendCoachMessage}
              onCoachUpdateSuggestion={updateCoachSuggestion}
              onCoachApply={applyCoachSuggestion}
              onCoachClear={clearCoach}
              onOpenTech={setModalTechId}
              onOpenEditor={() => navigateTab('builder')}
              onLaunchRunner={() => {
                setRunnerOpen(true);
                setRunnerIdx(0);
                navigateTab('builder');
              }}
              onOpenBoards={() => navigateTab('sandbox')}
              onDownload={(kind) => downloadPdf(kind)}
              onApplyStarterKit={handleStarterKit}
              notify={(msg, tone) => notify(msg, { tone })}
              notifyUndoable={notifyUndoable}
            />
          )}

          {activeTab === 'framework' && <WorkshopOsView onNavigateTab={navigateTab} onOpenTech={setModalTechId} />}

          {activeTab === 'library' && (
            <LibraryView
              agendaTechIds={ws.agenda.items.map((i) => i.techId).filter((id): id is string => Boolean(id))}
              onOpenTech={setModalTechId}
              onAddToAgenda={addSatToAgenda}
            />
          )}

          {activeTab === 'builder' && (
            <AgendaBuilderView
              workshopId={library.activeId}
              agenda={ws.agenda}
              workshopDate={ws.pdfMeta.date}
              runnerOpen={runnerOpen}
              runnerIdx={runnerIdx}
              runnerCheckedSteps={runnerCheckedSteps}
              onUpdateAgenda={(updater) => setWs((prev) => ({ ...prev, agenda: updater(prev.agenda) }))}
              onDeleteItem={deleteAgendaItem}
              onLoadBlueprint={loadBlueprint}
              onAddSat={addSatToAgenda}
              onOpenTech={setModalTechId}
              onToggleRunner={() => setRunnerOpen((o) => !o)}
              onSetRunnerIdx={setRunnerIdx}
              onToggleRunnerStep={(key) => setRunnerCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))}
              onStartModuleTimer={startModuleTimer}
              onLaunchBoard={launchBoard}
              onDownloadFacilitatorPdf={() => downloadPdf('facilitator')}
              onCopyMarkdown={() => copyText(buildAgendaMarkdown(ws.agenda, ws.pdfMeta), 'Copied agenda Markdown')}
              onCopyPackingList={(md) => copyText(md, 'Copied room & materials prep checklist')}
              onExportJson={exportJson}
              onImportJson={importJson}
            />
          )}

          {activeTab === 'people' && (
            <ParticipantsBreakoutsView
              roster={ws.roster}
              timer={timer}
              workshopTitle={ws.agenda.title}
              onUpdateRoster={(updater) =>
                setWs((prev) => ({ ...prev, roster: updater(prev.roster) }))
              }
              onStartBreakoutTimer={(mins, label) => startModuleTimer(mins, label, false)}
              onCopyText={copyText}
              onNotify={(msg) => notify(msg)}
            />
          )}

          {activeTab === 'scripts' && (
            <GroanZoneView
              selectedSituation={selectedSituation}
              onSelectSituation={setSelectedSituation}
              onCopyText={copyText}
            />
          )}

          {activeTab === 'sandbox' && (
            <LiveBoardsView
              activeBoard={activeBoard}
              projectionMode={projectionMode}
              onToggleProjection={toggleProjection}
              onSelectBoard={setActiveBoard}
              ach={ws.ach}
              onUpdateAch={(u) => setWs((p) => ({ ...p, ach: u(p.ach) }))}
              kac={ws.kac}
              onUpdateKac={(u) => setWs((p) => ({ ...p, kac: u(p.kac) }))}
              onPushKacToAch={pushKacToAch}
              premortem={ws.premortem}
              onUpdatePremortem={(u) => setWs((p) => ({ ...p, premortem: u(p.premortem) }))}
              onPushPremortemToIndicators={pushPremortemToIndicators}
              futures={ws.futures}
              onUpdateFutures={(u) => setWs((p) => ({ ...p, futures: u(p.futures) }))}
              convergence={ws.convergence}
              onUpdateConvergence={(u) => setWs((p) => ({ ...p, convergence: u(p.convergence) }))}
              bowtie={ws.bowtie}
              onUpdateBowtie={(u) => setWs((p) => ({ ...p, bowtie: u(p.bowtie) }))}
              pcff={ws.pcff}
              onUpdatePcff={(u) => setWs((p) => ({ ...p, pcff: u(p.pcff) }))}
              indicators={ws.indicators}
              onUpdateIndicators={(u) => setWs((p) => ({ ...p, indicators: u(p.indicators) }))}
              retro={ws.retro}
              onUpdateRetro={(u) => setWs((p) => ({ ...p, retro: u(p.retro) }))}
              onSendRetroToParkingLot={sendRetroToParkingLot}
              onExportSynthesisPdf={() => downloadPdf('synthesis')}
              onCopyFullReport={() => copyText(buildFullSynthesisMarkdown(ws), 'Copied full workshop report (.md)')}
              onNotify={(msg) =>
                /^(Loaded|Started|Cleared)\b/.test(msg) ? notifyUndoable(msg) : notify(msg, { tone: 'info' })
              }
            />
          )}

          {activeTab === 'pdfstudio' && (
            <PdfStudioView
              pdfMeta={ws.pdfMeta}
              onUpdatePdfMeta={(u) => setWs((p) => ({ ...p, pdfMeta: u(p.pdfMeta) }))}
              onDownloadFacilitator={() => downloadPdf('facilitator')}
              onDownloadWorkbook={() => downloadPdf('workbook')}
              onDownloadSynthesis={() => downloadPdf('synthesis')}
              onDownloadSingleTech={downloadTechPdf}
              onDownloadPosters={() => downloadPdf('posters')}
              onCopyParticipantInvite={copyParticipantInvite}
              onDownloadCalendarIcs={downloadCalendarIcs}
              onCopyFullReport={() => copyText(buildFullSynthesisMarkdown(ws), 'Copied full synthesis report (.md)')}
              onExportJson={exportJson}
              onImportJson={importJson}
              onResetDemo={resetToDemo}
            />
          )}
        </main>
      </div>

      {/* Presenter timer while projecting (the sidebar timer is hidden then) */}
      {projectionMode && (
        <PresenterTimer
          timer={timer}
          currentModule={(() => {
            if (!runnerOpen || ws.agenda.items.length === 0) return null;
            const safeIdx = Math.max(0, Math.min(runnerIdx, ws.agenda.items.length - 1));
            return { title: ws.agenda.items[safeIdx].title, index: safeIdx, total: ws.agenda.items.length };
          })()}
          openParkingCount={openParkingCount}
          onOpenParking={() => setParkingOpen(true)}
          onOpenStage={() => setStageClockOpen(true)}
          onExitProjection={exitProjection}
        />
      )}

      {/* Fullscreen Stage Clock / Break Screen */}
      <StageClockModal
        open={stageClockOpen}
        timer={timer}
        workshopTitle={ws.agenda.title}
        onClose={() => setStageClockOpen(false)}
      />

      {/* Modals & Drawers */}
      <TechniqueModal
        techId={modalTechId}
        onClose={() => setModalTechId(null)}
        onSelectTech={setModalTechId}
        onAddToAgenda={addSatToAgenda}
        onDownloadPdf={downloadTechPdf}
        onLaunchBoard={launchBoard}
      />


      <ParkingLotDrawer
        open={parkingOpen}
        items={ws.parkingLot}
        onClose={() => setParkingOpen(false)}
        onAdd={(text, tag, owner) =>
          setWs(
            (prev) => ({
              ...prev,
              parkingLot: [{ id: makeId('pl'), text, tag, owner, done: false }, ...prev.parkingLot],
            }),
            { checkpoint: true }
          )
        }
        onToggle={(id) =>
          setWs((prev) => ({
            ...prev,
            parkingLot: prev.parkingLot.map((it) => (it.id === id ? { ...it, done: !it.done } : it)),
          }))
        }
        onDelete={(id) => {
          const item = ws.parkingLot.find((p) => p.id === id);
          setWs((prev) => ({ ...prev, parkingLot: prev.parkingLot.filter((it) => it.id !== id) }), {
            checkpoint: true,
          });
          if (item) notifyUndoable('Removed Parking Lot item');
        }}
        onCopyMarkdown={() => {
          const md =
            '## Workshop Parking Lot & Actions\n' +
            ws.parkingLot
              .map((p) => `- [${p.done ? 'x' : ' '}] **${p.tag}**${p.owner ? ` (${p.owner})` : ''}: ${p.text}`)
              .join('\n');
          copyText(md, 'Copied Parking Lot Markdown');
        }}
      />

      <WorkshopManagerModal
        open={managerOpen}
        workshops={library.workshops.map((w) => (w.id === library.activeId ? { ...w, data: ws } : w))}
        activeId={library.activeId}
        onClose={() => setManagerOpen(false)}
        onOpen={(id) => (id === library.activeId ? setManagerOpen(false) : openWorkshop(id))}
        onCreateBlank={() => addAndOpenWorkshop(createBlankWorkspace(), 'Created a blank workshop')}
        onCreateDemo={() => addAndOpenWorkshop(createDemoWorkspace(), 'Created a workshop from the demo kit')}
        onDuplicate={duplicateWorkshop}
        onDelete={deleteWorkshop}
        onImportAsNew={importAsNewWorkshop}
      />

      {coachDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Workshop coach"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCoachDrawerOpen(false);
          }}
        >
          <div className="w-full sm:w-[420px] h-full shadow-2xl">
            <CoachPanel
              ws={ws}
              step={activeTab === 'setup' ? setupStep : 'general'}
              messages={coachMessages}
              onAppend={appendCoachMessage}
              onUpdateSuggestion={updateCoachSuggestion}
              onApplySuggestion={applyCoachSuggestion}
              onClear={clearCoach}
              variant="drawer"
              onClose={() => setCoachDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <CommandPalette open={paletteOpen} commands={commands} onClose={() => setPaletteOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] max-w-[92vw] pl-4 pr-2 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl ring-1 ring-white/10 flex items-center gap-3 no-print"
        >
          <ToastIcon
            className={`w-4 h-4 shrink-0 ${
              toast.tone === 'error' ? 'text-rose-400' : toast.tone === 'info' ? 'text-sky-300' : 'text-emerald-400'
            }`}
          />
          <span className="py-1">{toast.msg}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.run();
                setToast(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-indigo-200 font-bold cursor-pointer"
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss"
            className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
