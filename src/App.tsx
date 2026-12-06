/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Compass,
  FileDown,
  Menu,
  MessageSquareWarning,
  ParkingSquare,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { AgendaBuilderView } from './components/AgendaBuilderView';
import { GroanZoneView } from './components/GroanZoneView';
import { GuidedWizardModal, type AiStarterKitPayload } from './components/GuidedWizardModal';
import { LibraryView } from './components/LibraryView';
import { LiveBoardsView } from './components/LiveBoardsView';
import { ParkingLotDrawer } from './components/ParkingLotDrawer';
import { PdfStudioView } from './components/PdfStudioView';
import { TechniqueModal } from './components/TechniqueModal';
import { WorkshopOsView } from './components/WorkshopOsView';
import {
  ACH_SAMPLE,
  BLUEPRINTS,
  BOWTIE_SAMPLE,
  CONVERGENCE_SAMPLE,
  DEFAULT_PDF_META,
  FUTURES_SAMPLE,
  INDICATORS_SAMPLE,
  KAC_SAMPLE,
  PARKING_LOT_SAMPLE,
  PCFF_SAMPLE,
  PREMORTEM_SAMPLE,
  RISK_TO_SCRIPT,
} from './data/referenceData';
import { SAT_TECHNIQUES } from './data/techniques';
import type {
  AgendaItem,
  BoardId,
  TabId,
  WizardConfig,
  WizardGoal,
  WizardGroupSize,
  WorkshopAgenda,
  WorkspaceSnapshot,
} from './types/workshop';
import {
  generateFacilitatorPacketPdf,
  generateParticipantWorkbookPdf,
  generateSingleTechPdf,
  generateSynthesisReportPdf,
  generateWallPostersPdf,
} from './utils/pdfEngine';
import {
  buildAgendaMarkdown,
  buildFullSynthesisMarkdown,
  generateTailoredAgendaItems,
} from './utils/workshopLogic';

const STORAGE_KEY = 'sat_workshop_studio_v4';

function createBlueprintAgenda(bpId: string): WorkshopAgenda {
  const bp = BLUEPRINTS.find((b) => b.id === bpId) ?? BLUEPRINTS[0];
  return {
    title: bp.title,
    startTime: bp.startTime,
    question: bp.question,
    participants: bp.participants,
    items: bp.items.map((it, idx) => ({ ...it, uid: `bp_${bp.id}_${idx}` })),
  };
}

function createInitialWorkspace(): WorkspaceSnapshot {
  return {
    version: 4,
    pdfMeta: { ...DEFAULT_PDF_META },
    agenda: createBlueprintAgenda('strategy-sprint'),
    ach: JSON.parse(JSON.stringify(ACH_SAMPLE)),
    kac: JSON.parse(JSON.stringify(KAC_SAMPLE)),
    premortem: JSON.parse(JSON.stringify(PREMORTEM_SAMPLE)),
    futures: JSON.parse(JSON.stringify(FUTURES_SAMPLE)),
    convergence: JSON.parse(JSON.stringify(CONVERGENCE_SAMPLE)),
    bowtie: JSON.parse(JSON.stringify(BOWTIE_SAMPLE)),
    pcff: JSON.parse(JSON.stringify(PCFF_SAMPLE)),
    indicators: JSON.parse(JSON.stringify(INDICATORS_SAMPLE)),
    parkingLot: JSON.parse(JSON.stringify(PARKING_LOT_SAMPLE)),
  };
}

function loadInitialWorkspace(): WorkspaceSnapshot {
  const defaults = createInitialWorkspace();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const d = JSON.parse(raw);
    return {
      version: 4,
      pdfMeta: d.pdfMeta ? { ...defaults.pdfMeta, ...d.pdfMeta } : defaults.pdfMeta,
      agenda: d.agenda && Array.isArray(d.agenda.items) ? d.agenda : defaults.agenda,
      ach: d.ach && Array.isArray(d.ach.hypotheses) ? d.ach : defaults.ach,
      kac: Array.isArray(d.kac) ? d.kac : defaults.kac,
      premortem: d.premortem && Array.isArray(d.premortem.items) ? d.premortem : defaults.premortem,
      futures: d.futures && Array.isArray(d.futures.quadrants) ? d.futures : defaults.futures,
      convergence:
        d.convergence && Array.isArray(d.convergence.hnw) ? d.convergence : defaults.convergence,
      bowtie: d.bowtie && Array.isArray(d.bowtie.left) ? d.bowtie : defaults.bowtie,
      pcff: d.pcff && Array.isArray(d.pcff.pros) ? d.pcff : defaults.pcff,
      indicators: Array.isArray(d.indicators) ? d.indicators : defaults.indicators,
      parkingLot: Array.isArray(d.parkingLot) ? d.parkingLot : defaults.parkingLot,
    };
  } catch {
    return defaults;
  }
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'framework', label: 'Workshop OS', icon: Compass },
  { id: 'library', label: 'Library (36)', icon: BookOpen },
  { id: 'builder', label: 'Agenda & Runner', icon: CalendarClock },
  { id: 'scripts', label: 'Groan Zone', icon: MessageSquareWarning },
  { id: 'sandbox', label: 'Live Boards (8)', icon: Presentation },
  { id: 'pdfstudio', label: 'PDF Studio', icon: FileDown },
];

const TAB_BREADCRUMB: Record<TabId, string> = {
  framework: 'Workshop OS',
  library: 'Technique Library',
  builder: 'Agenda & Live Runner',
  scripts: 'Groan Zone & Biases',
  sandbox: 'Live Workshop Boards',
  pdfstudio: 'PDF & Export Studio',
};

function formatTimerClock(sec: number): string {
  const safe = Math.max(0, sec);
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function App() {
  const [ws, setWs] = useState<WorkspaceSnapshot>(() => loadInitialWorkspace());
  const [activeTab, setActiveTab] = useState<TabId>('framework');
  const [activeBoard, setActiveBoard] = useState<BoardId>('ach');
  const [projectionMode, setProjectionMode] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [modalTechId, setModalTechId] = useState<string | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [parkingOpen, setParkingOpen] = useState(false);
  const [selectedSituation, setSelectedSituation] = useState('filibuster');

  // Runner state
  const [runnerOpen, setRunnerOpen] = useState(false);
  const [runnerIdx, setRunnerIdx] = useState(0);
  const [runnerCheckedSteps, setRunnerCheckedSteps] = useState<Record<string, boolean>>({});

  // Timer state
  const [timerExpanded, setTimerExpanded] = useState(false);
  const [timerTotalSec, setTimerTotalSec] = useState(900);
  const [timerRemainSec, setTimerRemainSec] = useState(900);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSound, setTimerSound] = useState(true);
  const [customMin, setCustomMin] = useState('12');

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimeout = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimeout.current) window.clearTimeout(toastTimeout.current);
    toastTimeout.current = window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

  // Persist workspace
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ws));
    } catch {
      // ignore quota errors
    }
  }, [ws]);

  const playChime = useCallback(() => {
    if (!timerSound) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.9);
    } catch {
      // audio blocked
    }
  }, [timerSound]);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemainSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playChime();
          notify('Time is up — transition to debrief.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, playChime, notify]);

  const setTimerMinutes = useCallback((mins: number, autoStart = false) => {
    const clamped = Math.max(60, Math.min(10800, Math.round(mins * 60)));
    setTimerTotalSec(clamped);
    setTimerRemainSec(clamped);
    setTimerRunning(autoStart);
  }, []);

  const copyText = useCallback(
    (text: string, msg: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => notify(msg))
          .catch(() => notify('Unable to access clipboard'));
      } else {
        notify('Clipboard unavailable in this browser');
      }
    },
    [notify]
  );

  const navigateTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
    if (tab !== 'sandbox') setProjectionMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addSatToAgenda = useCallback(
    (techId: string) => {
      const t = SAT_TECHNIQUES.find((x) => x.id === techId);
      if (!t) return;
      setWs((prev) => ({
        ...prev,
        agenda: {
          ...prev.agenda,
          items: [
            ...prev.agenda.items,
            {
              uid: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              type: 'sat',
              techId: t.id,
              title: t.name,
              zone: t.zone,
              duration: t.duration,
              notes: t.summary,
            },
          ],
        },
      }));
      notify(`Added “${t.name}” to Agenda`);
    },
    [notify]
  );

  const loadBlueprint = useCallback(
    (bpId: string) => {
      const bp = BLUEPRINTS.find((b) => b.id === bpId) ?? BLUEPRINTS[0];
      setWs((prev) => ({ ...prev, agenda: createBlueprintAgenda(bp.id) }));
      setRunnerIdx(0);
      setRunnerCheckedSteps({});
      notify(`Loaded blueprint: ${bp.name}`);
    },
    [notify]
  );

  const handleQuickGenerate = useCallback(
    (goal: WizardGoal, duration: 90 | 210 | 360, groupSize: WizardGroupSize) => {
      const items = generateTailoredAgendaItems(
        { goal, duration, groupSize, roomRisk: 'groupthink' },
        SAT_TECHNIQUES,
        `q_${Date.now()}`
      );
      const titles: Record<WizardGoal, [string, string]> = {
        strategy: [
          'Strategic Formulation Workshop (Rumelt Kernel × SATs)',
          'What is our core strategic diagnosis, guiding policy, and coherent action set?',
        ],
        diagnosis: [
          'Diagnostic Inquiry Workshop (ACH & Debiasing)',
          'Which competing explanation best accounts for the evidence—and what could refute it?',
        ],
        stresstest: [
          'Plan Stress-Test & Antifragility Clinic',
          'How could our current plan fail spectacularly, and what fixes & tripwires protect it?',
        ],
        alignment: [
          'Multi-Stakeholder Alignment & Counterpart Lab',
          'How do we bridge competing frames and build a sustainable agreement everyone backs?',
        ],
        foresight: [
          'Strategic Foresight & 2×2 Scenario Lab',
          'What distinct futures could emerge over the next 3–5 years, and what no-regret moves prepare us?',
        ],
        appraisal: [
          'Policy Option Appraisal Clinic',
          'Which policy option balances strategic leverage, risks, and implementation feasibility?',
        ],
      };
      const [title, question] = titles[goal];
      const grpLabel =
        groupSize === 'small'
          ? '4–8 participants'
          : groupSize === 'medium'
          ? '9–16 participants'
          : '17–35+ participants';

      setWs((prev) => ({
        ...prev,
        agenda: { title, startTime: '09:00', question, participants: grpLabel, items },
      }));
      setRunnerIdx(0);
      setRunnerCheckedSteps({});
      navigateTab('builder');
      notify('Generated tailored SAT + Participatory agenda');
    },
    [navigateTab, notify]
  );

  const handleWizardApply = useCallback(
    (config: WizardConfig, items: AgendaItem[], aiStarter?: AiStarterKitPayload | null) => {
      const grpLabel =
        config.groupSize === 'small'
          ? '4–8 participants'
          : config.groupSize === 'medium'
          ? '9–16 participants'
          : '17–35+ participants';

      setSelectedSituation(RISK_TO_SCRIPT[config.roomRisk] ?? 'groupthink');

      setWs((prev) => {
        const next: WorkspaceSnapshot = {
          ...prev,
          pdfMeta: {
            ...prev.pdfMeta,
            org: config.org || prev.pdfMeta.org,
            decisionRule: config.decisionRule,
            bluf: aiStarter?.bluf ? String(aiStarter.bluf) : prev.pdfMeta.bluf,
          },
          agenda: {
            title: config.topic || 'Tailored SAT Workshop',
            startTime: config.startTime || '09:00',
            question: config.focalQuestion || config.roughChallenge,
            participants: grpLabel,
            items,
          },
          ach: {
            ...prev.ach,
            title: config.focalQuestion || prev.ach.title,
          },
          premortem: {
            ...prev.premortem,
            plan: config.topic || prev.premortem.plan,
          },
          pcff: {
            ...prev.pcff,
            proposal: config.topic || prev.pcff.proposal,
          },
        };

        if (aiStarter) {
          if (Array.isArray(aiStarter.assumptions) && aiStarter.assumptions.length > 0) {
            next.kac = aiStarter.assumptions.map((a, i) => ({
              id: `aik_${Date.now()}_${i}`,
              text: String(a.text || ''),
              status:
                a.status === 'solid' || a.status === 'caveated' || a.status === 'fragile'
                  ? a.status
                  : 'fragile',
              opposite: String(a.opposite || ''),
            }));
          }
          if (Array.isArray(aiStarter.hypotheses) && aiStarter.hypotheses.length >= 2) {
            const hyps = aiStarter.hypotheses.slice(0, 5).map(String);
            const evs =
              Array.isArray(aiStarter.evidence) && aiStarter.evidence.length > 0
                ? aiStarter.evidence.map(String)
                : ['E1: Initial observation from pre-workshop brief'];
            next.ach = {
              title: config.focalQuestion || prev.ach.title,
              hypotheses: hyps,
              evidence: evs.map((ev, i) => ({
                id: `aie_${Date.now()}_${i}`,
                text: ev,
                excluded: false,
                ratings: hyps.map(() => '0'),
              })),
            };
          }
          if (Array.isArray(aiStarter.premortemCauses) && aiStarter.premortemCauses.length > 0) {
            next.premortem = {
              plan: config.topic || prev.premortem.plan,
              items: aiStarter.premortemCauses.map((p, i) => ({
                id: `aip_${Date.now()}_${i}`,
                cause: String(p.cause || ''),
                votes: 1,
                fragility: p.fragility === 'catastrophic' ? 'catastrophic' : 'recoverable',
                fix: String(p.fix || ''),
                signpost: String(p.signpost || ''),
              })),
            };
          }
          if (aiStarter.bowtieEvent) {
            next.bowtie = { ...prev.bowtie, event: String(aiStarter.bowtieEvent) };
          }
          if (Array.isArray(aiStarter.indicators) && aiStarter.indicators.length > 0) {
            next.indicators = aiStarter.indicators.map((ind, i) => ({
              id: `aii_${Date.now()}_${i}`,
              signal: String(ind.signal || ''),
              scenario: String(ind.scenario || 'Key Risk'),
              status: 'watching',
              owner: 'TBD',
              cadence: String(ind.cadence || 'Monthly'),
              triggerAction: String(ind.trigger || ''),
            }));
          }
        }

        if (config.hasOutsiders === 'no') {
          const note = 'Invite 1–2 independent “outsiders” from another unit to disrupt groupthink';
          if (!next.parkingLot.some((p) => p.text === note)) {
            next.parkingLot = [
              {
                id: `pl_out_${Date.now()}`,
                text: note,
                tag: 'Action Item',
                owner: 'Facilitator',
                done: false,
              },
              ...next.parkingLot,
            ];
          }
        }

        return next;
      });
      setRunnerIdx(0);
      setRunnerCheckedSteps({});
      notify('Applied tailored workshop & synced live boards');
    },
    [notify]
  );

  const exportJson = useCallback(() => {
    const payload = JSON.stringify({ ...ws, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sat_workshop_kit.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Saved sat_workshop_kit.json');
  }, [ws, notify]);

  const importJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const d = JSON.parse(String(reader.result));
          setWs((prev) => ({
            version: 4,
            pdfMeta: d.pdfMeta ? { ...prev.pdfMeta, ...d.pdfMeta } : prev.pdfMeta,
            agenda: d.agenda && Array.isArray(d.agenda.items) ? d.agenda : prev.agenda,
            ach: d.ach && Array.isArray(d.ach.hypotheses) ? d.ach : prev.ach,
            kac: Array.isArray(d.kac) ? d.kac : prev.kac,
            premortem:
              d.premortem && Array.isArray(d.premortem.items) ? d.premortem : prev.premortem,
            futures: d.futures && Array.isArray(d.futures.quadrants) ? d.futures : prev.futures,
            convergence:
              d.convergence && Array.isArray(d.convergence.hnw) ? d.convergence : prev.convergence,
            bowtie: d.bowtie && Array.isArray(d.bowtie.left) ? d.bowtie : prev.bowtie,
            pcff: d.pcff && Array.isArray(d.pcff.pros) ? d.pcff : prev.pcff,
            indicators: Array.isArray(d.indicators) ? d.indicators : prev.indicators,
            parkingLot: Array.isArray(d.parkingLot) ? d.parkingLot : prev.parkingLot,
          }));
          notify('Loaded workshop kit from JSON');
        } catch {
          notify('Invalid workshop JSON file');
        }
      };
      reader.readAsText(file);
    },
    [notify]
  );

  const pushKacToAch = useCallback(() => {
    const fragile = ws.kac.filter((k) => k.status === 'fragile');
    if (fragile.length === 0) {
      notify('No Fragile assumptions to send');
      return;
    }
    let added = 0;
    setWs((prev) => {
      const existing = new Set(prev.ach.evidence.map((e) => e.text));
      const additions = fragile
        .map((f, idx) => {
          const lbl = `A (KAC): ${f.text}`;
          if (existing.has(lbl)) return null;
          added += 1;
          return {
            id: `e_kac_${Date.now()}_${idx}`,
            text: lbl,
            excluded: false,
            ratings: prev.ach.hypotheses.map(() => '0' as const),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      return {
        ...prev,
        ach: { ...prev.ach, evidence: [...prev.ach.evidence, ...additions] },
      };
    });
    setActiveBoard('ach');
    notify(added > 0 ? `Sent ${added} fragile assumption(s) to ACH` : 'Fragile assumptions already in ACH');
  }, [ws.kac, notify]);

  const pushPremortemToIndicators = useCallback(() => {
    const withSignpost = ws.premortem.items.filter((p) => p.signpost.trim() !== '');
    if (withSignpost.length === 0) {
      notify('Add at least one signpost on Premortem rows first');
      return;
    }
    let added = 0;
    setWs((prev) => {
      const existing = new Set(prev.indicators.map((i) => i.signal));
      const newOnes = withSignpost
        .map((p, idx) => {
          const sig = p.signpost.trim();
          if (existing.has(sig)) return null;
          added += 1;
          return {
            id: `ind_pm_${Date.now()}_${idx}`,
            signal: sig,
            scenario: `Premortem: ${p.cause.slice(0, 48)}`,
            status: 'watching' as const,
            owner: 'Lead',
            cadence: 'Monthly',
            triggerAction: p.fix || 'Review contingency plan immediately',
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      return {
        ...prev,
        indicators: [...newOnes, ...prev.indicators],
      };
    });
    setActiveBoard('indicators');
    notify(
      added > 0
        ? `Sent ${added} Premortem signpost(s) to Indicators Board`
        : 'All Premortem signposts are already tracked'
    );
  }, [ws.premortem.items, notify]);

  const openParkingCount = ws.parkingLot.filter((p) => !p.done).length;

  const initialWizardConfig: WizardConfig = {
    topic: ws.agenda.title,
    org: ws.pdfMeta.org,
    roughChallenge:
      'Partner adoption and compliance reporting have been uneven, and we need a clear 3-year strategic policy with strong risk controls.',
    focalQuestion: ws.agenda.question,
    goal: 'strategy',
    roomRisk: 'groupthink',
    hasOutsiders: 'yes',
    groupSize: 'medium',
    duration: 210,
    startTime: ws.agenda.startTime || '09:00',
    decisionRule: ws.pdfMeta.decisionRule,
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Left Workspace Sidebar (Hidden in Projection Mode) */}
      {!projectionMode && (
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 no-print z-30">
          {/* Brand */}
          <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-display text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
              SAT Workshop Studio
            </span>
          </div>

          {/* Primary Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scroll" aria-label="Main sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'builder' && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      {ws.agenda.items.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Facilitator Timer & Parking Lot Dock */}
          <div className="p-3 border-t border-slate-200 space-y-2.5 bg-[#F8FAFC]">
            <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setTimerExpanded((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
                >
                  <Timer className="w-3.5 h-3.5 text-[#3730A3]" />
                  <span>Room Timer</span>
                </button>
                <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {formatTimerClock(timerRemainSec)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (timerRemainSec === 0) setTimerRemainSec(timerTotalSec);
                    setTimerRunning((r) => !r);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {timerRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  aria-label="Reset room timer"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerRemainSec(timerTotalSec);
                  }}
                  className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={timerSound ? 'Mute timer chime' : 'Enable timer chime'}
                  onClick={() => setTimerSound((s) => !s)}
                  className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  {timerSound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>
              </div>
              {timerExpanded && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="grid grid-cols-5 gap-1">
                    {[5, 10, 15, 20, 30].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTimerMinutes(m)}
                        className="py-1 rounded border border-slate-200 hover:bg-slate-100 text-[11px] font-mono font-semibold text-slate-700 cursor-pointer"
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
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
                      type="button"
                      onClick={() => {
                        const n = parseInt(customMin, 10);
                        if (Number.isFinite(n) && n >= 1) setTimerMinutes(n);
                      }}
                      className="flex-1 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      Set Min
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setParkingOpen(true)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ParkingSquare className="w-4 h-4 text-amber-700" />
                Parking Lot
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {openParkingCount} open
              </span>
            </button>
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
          <div className="w-64 bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
              <span className="font-display text-sm font-bold text-slate-900">
                SAT Workshop Studio
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-200 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileSidebarOpen(false);
                  setParkingOpen(true);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800"
              >
                <span>Parking Lot</span>
                <span className="font-mono tabular-nums">{openParkingCount} open</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className={`flex-1 flex flex-col min-w-0 ${projectionMode ? '' : 'lg:pl-64'}`}>
        {/* Top Bar — Clean 3_saas_dashboard Contract: Breadcrumb Left + 1 Primary Action Right */}
        {!projectionMode && (
          <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
                <span className="font-display font-bold text-slate-900 truncate lg:hidden">
                  <span className="sm:hidden">SAT Studio</span>
                  <span className="hidden sm:inline">SAT Workshop Studio</span>
                </span>
                <span className="text-slate-400 hidden lg:inline">/</span>
                <span className="font-semibold text-slate-800 whitespace-nowrap hidden sm:inline">
                  {TAB_BREADCRUMB[activeTab]}
                </span>
                <span className="text-slate-300 hidden xl:inline">·</span>
                <span className="text-slate-500 truncate hidden xl:inline max-w-[360px]">
                  {ws.agenda.title}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setParkingOpen(true)}
                aria-label={`Open Parking Lot (${openParkingCount} open)`}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 whitespace-nowrap"
              >
                <ParkingSquare className="w-3.5 h-3.5 text-amber-700" />
                <span className="font-mono tabular-nums">{openParkingCount}</span>
              </button>
              <button
                type="button"
                onClick={() => setWizardOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>
                  <span className="hidden sm:inline">Guided </span>Wizard
                </span>
              </button>
            </div>
          </header>
        )}

        {/* Active View Viewport */}
        <main
          className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 ${
            projectionMode ? 'max-w-[1600px]' : 'max-w-6xl'
          }`}
        >
          {activeTab === 'framework' && (
            <WorkshopOsView
              onNavigateTab={navigateTab}
              onOpenTech={setModalTechId}
              onOpenWizard={() => setWizardOpen(true)}
              onQuickGenerate={handleQuickGenerate}
            />
          )}

          {activeTab === 'library' && (
            <LibraryView onOpenTech={setModalTechId} onAddToAgenda={addSatToAgenda} />
          )}

          {activeTab === 'builder' && (
            <AgendaBuilderView
              agenda={ws.agenda}
              runnerOpen={runnerOpen}
              runnerIdx={runnerIdx}
              runnerCheckedSteps={runnerCheckedSteps}
              onUpdateAgenda={(updater) =>
                setWs((prev) => ({ ...prev, agenda: updater(prev.agenda) }))
              }
              onLoadBlueprint={loadBlueprint}
              onAddSat={addSatToAgenda}
              onOpenTech={setModalTechId}
              onToggleRunner={() => setRunnerOpen((o) => !o)}
              onSetRunnerIdx={setRunnerIdx}
              onToggleRunnerStep={(key) =>
                setRunnerCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
              }
              onStartModuleTimer={(mins) => {
                setTimerExpanded(true);
                setTimerMinutes(mins, true);
                notify(`Room timer started for ${mins} minutes`);
              }}
              onLaunchBoard={(b) => {
                setActiveBoard(b);
                navigateTab('sandbox');
              }}
              onDownloadFacilitatorPdf={() => {
                const fn = generateFacilitatorPacketPdf(ws);
                notify(`Downloaded ${fn}`);
              }}
              onCopyMarkdown={() =>
                copyText(buildAgendaMarkdown(ws.agenda, ws.pdfMeta), 'Copied Agenda Markdown!')
              }
              onExportJson={exportJson}
              onImportJson={importJson}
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
              onToggleProjection={() => setProjectionMode((p) => !p)}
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
              onExportSynthesisPdf={() => {
                const fn = generateSynthesisReportPdf(ws);
                notify(`Downloaded ${fn}`);
              }}
              onCopyFullReport={() =>
                copyText(buildFullSynthesisMarkdown(ws), 'Copied Full Workshop Report (.md)!')
              }
              onNotify={notify}
            />
          )}

          {activeTab === 'pdfstudio' && (
            <PdfStudioView
              pdfMeta={ws.pdfMeta}
              onUpdatePdfMeta={(u) => setWs((p) => ({ ...p, pdfMeta: u(p.pdfMeta) }))}
              onDownloadFacilitator={() => {
                const fn = generateFacilitatorPacketPdf(ws);
                notify(`Downloaded ${fn}`);
              }}
              onDownloadWorkbook={() => {
                const fn = generateParticipantWorkbookPdf(ws);
                notify(`Downloaded ${fn}`);
              }}
              onDownloadSynthesis={() => {
                const fn = generateSynthesisReportPdf(ws);
                notify(`Downloaded ${fn}`);
              }}
              onDownloadSingleTech={(id) => {
                const tech = SAT_TECHNIQUES.find((t) => t.id === id);
                if (!tech) return;
                const fn = generateSingleTechPdf(tech, ws.pdfMeta.org);
                notify(`Downloaded ${fn}`);
              }}
              onDownloadPosters={() => {
                const fn = generateWallPostersPdf(ws.pdfMeta.org);
                notify(`Downloaded ${fn}`);
              }}
              onCopyFullReport={() =>
                copyText(buildFullSynthesisMarkdown(ws), 'Copied Full Synthesis Report (.md)!')
              }
              onExportJson={exportJson}
              onImportJson={importJson}
              onResetDemo={() => {
                setWs(createInitialWorkspace());
                setRunnerIdx(0);
                setRunnerCheckedSteps({});
                notify('Workspace restored to default demo kit');
              }}
            />
          )}
        </main>
      </div>

      {/* Modals & Drawers */}
      <TechniqueModal
        techId={modalTechId}
        onClose={() => setModalTechId(null)}
        onSelectTech={setModalTechId}
        onAddToAgenda={addSatToAgenda}
        onDownloadPdf={(id) => {
          const tech = SAT_TECHNIQUES.find((t) => t.id === id);
          if (!tech) return;
          const fn = generateSingleTechPdf(tech, ws.pdfMeta.org);
          notify(`Downloaded ${fn}`);
        }}
        onLaunchBoard={(board) => {
          setActiveBoard(board);
          navigateTab('sandbox');
        }}
      />

      <GuidedWizardModal
        open={wizardOpen}
        initialConfig={initialWizardConfig}
        onClose={() => setWizardOpen(false)}
        onApply={handleWizardApply}
        onNavigateTab={navigateTab}
        onLaunchBoard={(b) => {
          setActiveBoard(b);
          navigateTab('sandbox');
        }}
        onLaunchRunner={() => {
          setRunnerOpen(true);
          setRunnerIdx(0);
          navigateTab('builder');
        }}
        onDownloadPdf={() => {
          const fn = generateFacilitatorPacketPdf(ws);
          notify(`Downloaded ${fn}`);
        }}
      />

      <ParkingLotDrawer
        open={parkingOpen}
        items={ws.parkingLot}
        onClose={() => setParkingOpen(false)}
        onAdd={(text, tag, owner) => {
          setWs((prev) => ({
            ...prev,
            parkingLot: [
              { id: `pl_${Date.now()}`, text, tag, owner, done: false },
              ...prev.parkingLot,
            ],
          }));
        }}
        onToggle={(id) =>
          setWs((prev) => ({
            ...prev,
            parkingLot: prev.parkingLot.map((it) =>
              it.id === id ? { ...it, done: !it.done } : it
            ),
          }))
        }
        onDelete={(id) =>
          setWs((prev) => ({
            ...prev,
            parkingLot: prev.parkingLot.filter((it) => it.id !== id),
          }))
        }
        onCopyMarkdown={() => {
          const md =
            '## Workshop Parking Lot & Actions\n' +
            ws.parkingLot
              .map(
                (p) =>
                  `- [${p.done ? 'x' : ' '}] **${p.tag}**${p.owner ? ` (${p.owner})` : ''}: ${p.text}`
              )
              .join('\n');
          copyText(md, 'Copied Parking Lot Markdown!');
        }}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-lg flex items-center gap-2 no-print"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
