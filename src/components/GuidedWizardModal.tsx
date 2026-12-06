import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileDown,
  Loader2,
  PlayCircle,
  Presentation,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { GOAL_TO_BOARD } from '../data/referenceData';
import { SAT_TECHNIQUES } from '../data/techniques';
import type {
  AgendaItem,
  BoardId,
  TabId,
  WizardConfig,
  WizardGoal,
  WizardGroupSize,
  WizardRoomRisk,
} from '../types/workshop';
import {
  addMinutesToClock,
  formatMinutes,
  generateTailoredAgendaItems,
  zoneLabel,
} from '../utils/workshopLogic';

export interface AiStarterKitPayload {
  assumptions?: Array<{ text: string; status: string; opposite: string }>;
  hypotheses?: string[];
  evidence?: string[];
  premortemCauses?: Array<{ cause: string; fragility: string; fix: string; signpost: string }>;
  bowtieEvent?: string;
  indicators?: Array<{ signal: string; scenario: string; cadence: string; trigger: string }>;
  bluf?: string;
}

interface GuidedWizardModalProps {
  open: boolean;
  initialConfig: WizardConfig;
  onClose: () => void;
  onApply: (config: WizardConfig, items: AgendaItem[], aiStarter?: AiStarterKitPayload | null) => void;
  onNavigateTab: (tab: TabId) => void;
  onLaunchBoard: (board: BoardId) => void;
  onLaunchRunner: () => void;
  onDownloadPdf: () => void;
}

const STEPS = [
  { n: 1, label: '1. Context & Question' },
  { n: 2, label: '2. Goal & Room Risks' },
  { n: 3, label: '3. Time & Governance' },
  { n: 4, label: '4. Blueprint & AI Prep' },
  { n: 5, label: '5. Guided App Tour' },
  { n: 6, label: '6. Launchpad' },
];

const GOALS: Array<{ id: WizardGoal; title: string; sub: string }> = [
  { id: 'strategy', title: 'Formulate Strategy', sub: 'Rumelt Kernel · Outside-In · KAC · 2×2 Futures' },
  { id: 'diagnosis', title: 'Diagnose Ambiguous Problem', sub: 'ACH · Chronologies · Argument Map · Self-Critique' },
  { id: 'stresstest', title: 'Stress-Test Plan & Risks', sub: 'TRIZ · Premortem · Bowtie Analysis · Signposts' },
  { id: 'alignment', title: 'Align Conflicted Stakeholders', sub: 'World Café · Fishbowl · Red Hat · Adversarial Collab' },
  { id: 'foresight', title: 'Foresight & Scenarios', sub: 'Futures Wheel · 2×2 · Cone · Opportunities Incubator' },
  { id: 'appraisal', title: 'Appraise Policy Option', sub: 'SWOT Match · Pros-Cons-Faults-Fixes · Force Field' },
];

const RISKS: Array<{ id: WizardRoomRisk; title: string; sub: string }> = [
  { id: 'groupthink', title: 'Groupthink / Over-Enthusiasm', sub: 'Triggers Premortem, TRIZ & Omand safe-space check' },
  { id: 'dominance', title: 'Senior / Loud Voice Dominating', sub: 'Triggers Nominal Group Technique (NGT) & NVC Script' },
  { id: 'deadlock', title: 'Two Deadlocked Camps', sub: 'Triggers Adversarial Collaboration & ACH externalization' },
  { id: 'mirroring', title: 'Mirror-Imaging / Blind Spots', sub: 'Triggers Red Hat Analysis & Outside-In Thinking' },
  { id: 'deception', title: 'Unreliable Data / Gaming Risk', sub: 'Triggers Deception Detection (MOM) & ACH Sensitivity' },
];

export const GuidedWizardModal: React.FC<GuidedWizardModalProps> = ({
  open,
  initialConfig,
  onClose,
  onApply,
  onNavigateTab,
  onLaunchBoard,
  onLaunchRunner,
  onDownloadPdf,
}) => {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState<WizardConfig>(initialConfig);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [alternatives, setAlternatives] = useState<string[]>([]);
  const [aiStarter, setAiStarter] = useState<AiStarterKitPayload | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setAiError(null);
    setAiStatus(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const previewItems = useMemo(
    () =>
      generateTailoredAgendaItems(
        {
          goal: config.goal,
          duration: config.duration,
          groupSize: config.groupSize,
          roomRisk: config.roomRisk,
        },
        SAT_TECHNIQUES,
        'gw'
      ),
    [config.goal, config.duration, config.groupSize, config.roomRisk]
  );

  if (!open) return null;

  const totalPreviewMin = previewItems.reduce((sum, it) => sum + it.duration, 0);
  const matchedBoard = GOAL_TO_BOARD[config.goal] ?? 'ach';

  const sharpenQuestion = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiStatus(null);
    try {
      const res = await fetch('/api/ai/sharpen-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: config.topic, challenge: config.roughChallenge }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not sharpen question.');
      if (data.focalQuestion) {
        setConfig((c) => ({ ...c, focalQuestion: data.focalQuestion }));
        setAlternatives(Array.isArray(data.alternatives) ? data.alternatives : []);
        setAiStatus(
          data.magicalOpener
            ? `Sharpened! Suggested Magical Opener: “${data.magicalOpener}”`
            : 'Focal question sharpened.'
        );
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  const generateAiBoards = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiStatus(null);
    try {
      const res = await fetch('/api/ai/generate-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: config.topic,
          focalQuestion: config.focalQuestion,
          goal: config.goal,
          roomRisk: config.roomRisk,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not generate starter boards.');
      setAiStarter(data);
      setAiStatus(
        'Generated tailored Key Assumptions, ACH Hypotheses, Premortem Risks, Bowtie Event, Indicators, and BLUF.'
      );
      onApply(config, previewItems, data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleNext = () => {
    if (step === 4) {
      onApply(config, previewItems, aiStarter);
    }
    if (step < 6) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  let clockCursor = 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gw-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 text-amber-300 flex items-center justify-center shrink-0">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h3 id="gw-modal-title" className="font-display text-base font-bold">
                Guided Workshop &amp; Studio Wizard
              </h3>
              <p className="text-xs text-slate-300">
                Tailor your SAT format string, pre-fill interactive boards, and launch cleanly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Guided Wizard"
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-3 bg-[#F8FAFC] border-b border-slate-200 overflow-x-auto custom-scroll">
          <div className="flex items-center gap-1.5 min-w-max">
            {STEPS.map((st) => {
              const active = st.n === step;
              const done = st.n < step;
              return (
                <button
                  key={st.n}
                  type="button"
                  onClick={() => setStep(st.n)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#3730A3] text-white'
                      : done
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scroll flex-1 space-y-5 text-sm">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Step 1: What workshop are you designing?
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Describe your topic and context to craft a neutral, inquiry-oriented focal
                  question.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="gw-topic" className="block text-xs font-medium text-slate-600 mb-1">
                    Workshop Title / Topic
                  </label>
                  <input
                    id="gw-topic"
                    type="text"
                    value={config.topic}
                    onChange={(e) => setConfig((c) => ({ ...c, topic: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="gw-org" className="block text-xs font-medium text-slate-600 mb-1">
                    Organization / Unit
                  </label>
                  <input
                    id="gw-org"
                    type="text"
                    value={config.org}
                    onChange={(e) => setConfig((c) => ({ ...c, org: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="gw-challenge" className="block text-xs font-medium text-slate-600 mb-1">
                  Describe the Challenge or Context (2–3 sentences)
                </label>
                <textarea
                  id="gw-challenge"
                  rows={3}
                  value={config.roughChallenge}
                  onChange={(e) => setConfig((c) => ({ ...c, roughChallenge: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800"
                />
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="gw-focal" className="text-xs font-bold text-slate-900">
                    Shared Focal Analytic Question
                  </label>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={sharpenQuestion}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    {aiLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    {aiLoading ? 'Sharpening...' : 'Sharpen with AI'}
                  </button>
                </div>
                <input
                  id="gw-focal"
                  type="text"
                  value={config.focalQuestion}
                  onChange={(e) => setConfig((c) => ({ ...c, focalQuestion: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900"
                />
                {aiStatus && <p className="text-xs text-emerald-800 font-medium">{aiStatus}</p>}
                {aiError && <p className="text-xs text-rose-700 font-medium">{aiError}</p>}
                {alternatives.length > 0 && (
                  <div className="pt-1 space-y-1">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Alternative angles (click to use):
                    </p>
                    {alternatives.map((alt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setConfig((c) => ({ ...c, focalQuestion: alt }))}
                        className="block w-full text-left text-xs text-[#3730A3] hover:underline cursor-pointer"
                      >
                        • {alt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Step 2: Primary objective &amp; biggest room risk
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  We pair your objective with debiasing SATs and pre-select the matching Groan Zone
                  rescue script.
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Primary Objective</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, goal: g.id }))}
                      className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        config.goal === g.id
                          ? 'border-[#3730A3] bg-indigo-50/70'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{g.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{g.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Biggest Cognitive / Group Risk Expected
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {RISKS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, roomRisk: r.id }))}
                      className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        config.roomRisk === r.id
                          ? 'border-rose-600 bg-rose-50/60'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{r.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{r.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-amber-50/70 border border-amber-200">
                <p className="text-xs text-amber-950">
                  <strong>Outsider Check (Heuer &amp; Pherson):</strong> Have you invited 1–2
                  independent “outsiders” from outside the core unit?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, hasOutsiders: 'yes' }))}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      config.hasOutsiders === 'yes'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-amber-300 text-amber-950'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, hasOutsiders: 'no' }))}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      config.hasOutsiders === 'no'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-amber-300 text-amber-950'
                    }`}
                  >
                    Not yet (add action item)
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Step 3: Logistics, Biological Pacing &amp; Decision Rule
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Biological breaks are scheduled automatically every 60–90 minutes, and your
                  decision rule is stamped onto all PDF handouts.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="gw-dur" className="block text-xs font-medium text-slate-600 mb-1">
                    Available Time
                  </label>
                  <select
                    id="gw-dur"
                    value={config.duration}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, duration: Number(e.target.value) as 90 | 210 | 360 }))
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900"
                  >
                    <option value={90}>Rapid Clinic (90 min)</option>
                    <option value={210}>Half-Day Sprint (3.5 hrs)</option>
                    <option value={360}>Full-Day Deep Dive (6 hrs)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="gw-group" className="block text-xs font-medium text-slate-600 mb-1">
                    Group Size
                  </label>
                  <select
                    id="gw-group"
                    value={config.groupSize}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, groupSize: e.target.value as WizardGroupSize }))
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900"
                  >
                    <option value="small">Small Team (4–8 people)</option>
                    <option value="medium">Medium Group (9–16 people)</option>
                    <option value="large">Large Room (17–35+ people)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="gw-start" className="block text-xs font-medium text-slate-600 mb-1">
                    Workshop Start Clock
                  </label>
                  <input
                    id="gw-start"
                    type="time"
                    value={config.startTime}
                    onChange={(e) => setConfig((c) => ({ ...c, startTime: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-xs font-mono text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="gw-rule" className="block text-xs font-medium text-slate-600 mb-1">
                    Pre-Agreed Decision Rule (Sam Kaner)
                  </label>
                  <select
                    id="gw-rule"
                    value={config.decisionRule}
                    onChange={(e) => setConfig((c) => ({ ...c, decisionRule: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900"
                  >
                    <option value="Consultative — Sponsor Decides After Input">
                      Consultative (Sponsor Decides)
                    </option>
                    <option value="Consent / Gradients of Agreement (No Blocks)">
                      Consent / Gradients of Agreement
                    </option>
                    <option value="Unanimous Consensus">Unanimous Consensus</option>
                    <option value="Majority Vote">Majority Vote</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-base font-bold text-slate-900">
                    Step 4: Your Tailored SAT + Participatory Blueprint
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Review your timed format string ({formatMinutes(totalPreviewMin)}). Optionally
                    pre-fill Live Boards with topic-specific starter content via AI.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={generateAiBoards}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {aiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {aiLoading ? 'Generating Starter Kit...' : 'Pre-Fill Live Boards with AI'}
                </button>
              </div>
              {aiStatus && (
                <p className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                  {aiStatus}
                </p>
              )}
              {aiError && (
                <p className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {aiError}
                </p>
              )}
              <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                {previewItems.map((it, idx) => {
                  const s = addMinutesToClock(config.startTime, clockCursor);
                  clockCursor += it.duration;
                  const e = addMinutesToClock(config.startTime, clockCursor);
                  return (
                    <div
                      key={it.uid}
                      className={`px-4 py-3 flex items-center justify-between gap-3 text-xs ${
                        it.type === 'break' ? 'bg-slate-50' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums w-24 shrink-0">
                          {s}–{e}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 w-20 shrink-0">
                          {zoneLabel(it.zone)}
                        </span>
                        <span className="font-semibold text-slate-900 truncate">
                          {idx + 1}. {it.title}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#3730A3] tabular-nums shrink-0">
                        {it.duration}m
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Step 5: Guided Workflow Across the Studio
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Your tailored workshop is applied! Jump directly into any stage below.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC] space-y-2.5">
                  <div className="text-xs font-bold text-slate-900">
                    1. Before the Session — Print PDFs
                  </div>
                  <p className="text-xs text-slate-600">
                    Download your Facilitator Packet, Blank Participant Workbook, and 3-Page Room
                    Wall Posters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateTab('pdfstudio');
                    }}
                    className="px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Open PDF Studio →
                  </button>
                </div>
                <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC] space-y-2.5">
                  <div className="text-xs font-bold text-slate-900">
                    2. Run the Room — Live Session Runner
                  </div>
                  <p className="text-xs text-slate-600">
                    Step through modules with checkable sub-steps, remote tips, and 1-click timer
                    sync.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLaunchRunner();
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
                  >
                    Open Live Runner →
                  </button>
                </div>
                <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC] space-y-2.5">
                  <div className="text-xs font-bold text-slate-900">
                    3. Project Interactive SAT Boards
                  </div>
                  <p className="text-xs text-slate-600">
                    Capture live ACH ratings, KAC assumptions, Premortem dots, 2×2 Futures, Bowtie
                    barriers, and Indicators.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLaunchBoard(matchedBoard);
                    }}
                    className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Open Matched Board →
                  </button>
                </div>
                <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC] space-y-2.5">
                  <div className="text-xs font-bold text-slate-900">
                    4. Handle Groan Zone Friction
                  </div>
                  <p className="text-xs text-slate-600">
                    We pre-selected the de-escalation script matching your expected room risk.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateTab('scripts');
                    }}
                    className="px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    View Pre-Selected Script →
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="py-4 text-center space-y-5">
              <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
              <div>
                <h4 className="font-display text-lg font-bold text-slate-900">
                  Your SAT Workshop Kit Is Ready
                </h4>
                <p className="text-xs text-slate-600 mt-1 max-w-xl mx-auto leading-relaxed">
                  <strong>{config.topic}</strong> ({formatMinutes(totalPreviewMin)},{' '}
                  {previewItems.length} modules) is loaded across Agenda &amp; Runner, Live Boards,
                  Groan Zone Scripts, and PDF Studio.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLaunchRunner();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  Start Live Session Runner
                </button>
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  Download Facilitator PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLaunchBoard(matchedBoard);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Presentation className="w-4 h-4" />
                  Project Matched Board
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
          >
            ← Back
          </button>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Step {step} of 6
          </span>
          <button
            type="button"
            onClick={handleNext}
            className="px-5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {step === 6 ? 'Finish & Close' : step === 4 ? 'Apply & Continue →' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
};
