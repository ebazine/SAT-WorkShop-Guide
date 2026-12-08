import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, MessageCircleQuestion } from 'lucide-react';
import { GOAL_OPTIONS, SETUP_STEPS, STEP_ORDER } from '../../data/setupGuide';
import type {
  AiStarterKitPayload,
  CoachMessage,
  CoachSuggestion,
  PdfMeta,
  SetupStepId,
  WorkshopAgenda,
  WorkshopBrief,
  WorkspaceSnapshot,
} from '../../types/workshop';
import type { SetOptions } from '../../utils/history';
import { assessReadiness, stepCompletion } from '../../utils/setupLogic';
import { formatMinutes } from '../../utils/workshopLogic';
import { CoachPanel } from '../CoachPanel';
import { AgendaStep, MethodsStep, OutcomesStep, PeopleStep, PurposeStep, ReadyStep, type StepProps } from './SetupSteps';
import { WhyCallout } from './ui';

interface SetupStudioProps {
  ws: WorkspaceSnapshot;
  setWs: (updater: (prev: WorkspaceSnapshot) => WorkspaceSnapshot, opts?: SetOptions) => void;
  step: SetupStepId;
  onStepChange: (step: SetupStepId) => void;
  coachMessages: CoachMessage[];
  onCoachAppend: (msg: CoachMessage) => void;
  onCoachUpdateSuggestion: (messageId: string, suggestionId: string, status: CoachSuggestion['status']) => void;
  onCoachApply: (s: CoachSuggestion) => boolean;
  onCoachClear: () => void;
  onOpenTech: (id: string) => void;
  onOpenEditor: () => void;
  onLaunchRunner: () => void;
  onOpenBoards: () => void;
  onDownload: (kind: 'facilitator' | 'workbook') => void;
  onApplyStarterKit: (kit: AiStarterKitPayload) => void;
  notify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
  notifyUndoable: (msg: string) => void;
}

function stepSummary(id: SetupStepId, ws: WorkspaceSnapshot): string {
  const b = ws.brief;
  switch (id) {
    case 'purpose':
      return b.goal ? GOAL_OPTIONS.find((g) => g.id === b.goal)?.title ?? '' : 'Goal & focal question';
    case 'people':
      return b.groupSize === 'small' ? '4–8 people' : b.groupSize === 'medium' ? '9–16 people' : '17+ people';
    case 'outcomes':
      return b.outcomes.length ? `${b.outcomes.length} outcome${b.outcomes.length === 1 ? '' : 's'}` : 'What must exist at the end';
    case 'methods':
      return b.shortlist.length ? `${b.shortlist.length} technique${b.shortlist.length === 1 ? '' : 's'}` : 'Choose techniques';
    case 'agenda':
      return ws.agenda.items.length ? formatMinutes(ws.agenda.items.reduce((s, i) => s + i.duration, 0)) : 'Timing & breaks';
    case 'ready': {
      const c = assessReadiness(ws);
      return `${c.filter((x) => x.ok).length}/${c.length} checks`;
    }
    default:
      return '';
  }
}

export const SetupStudio: React.FC<SetupStudioProps> = (props) => {
  const { ws, setWs, step, onStepChange } = props;
  const [coachSheetOpen, setCoachSheetOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const done = stepCompletion(ws);
  const doneCount = STEP_ORDER.filter((s) => done[s]).length;
  const guide = SETUP_STEPS.find((s) => s.id === step)!;
  const idx = STEP_ORDER.indexOf(step);

  const goTo = (s: SetupStepId) => {
    onStepChange(s);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (!coachSheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCoachSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [coachSheetOpen]);

  const stepProps: StepProps = {
    ws,
    updateBrief: (patch: Partial<WorkshopBrief>, checkpoint?: boolean) =>
      setWs((p) => ({ ...p, brief: { ...p.brief, ...patch } }), { checkpoint }),
    updateAgenda: (patch: Partial<WorkshopAgenda>, checkpoint?: boolean) =>
      setWs((p) => ({ ...p, agenda: { ...p.agenda, ...patch } }), { checkpoint }),
    updateMeta: (patch: Partial<PdfMeta>) => setWs((p) => ({ ...p, pdfMeta: { ...p.pdfMeta, ...patch } })),
    goTo,
    onOpenTech: props.onOpenTech,
    notify: props.notify,
    notifyUndoable: props.notifyUndoable,
  };

  const coach = (variant: 'inline' | 'drawer') => (
    <CoachPanel
      ws={ws}
      step={step}
      messages={props.coachMessages}
      onAppend={props.onCoachAppend}
      onUpdateSuggestion={props.onCoachUpdateSuggestion}
      onApplySuggestion={props.onCoachApply}
      onClear={props.onCoachClear}
      variant={variant}
      onClose={variant === 'drawer' ? () => setCoachSheetOpen(false) : undefined}
    />
  );

  const railItem = (s: (typeof SETUP_STEPS)[number], layout: 'vertical' | 'horizontal') => {
    const active = s.id === step;
    const complete = done[s.id];
    const bubble = (
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
          active
            ? 'bg-[#3730A3] text-white'
            : complete
            ? 'bg-emerald-600 text-white'
            : 'bg-white text-slate-500 ring-1 ring-slate-300'
        }`}
      >
        {complete && !active ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : s.number}
      </span>
    );
    if (layout === 'horizontal') {
      return (
        <button
          key={s.id}
          type="button"
          onClick={() => goTo(s.id)}
          aria-current={active ? 'step' : undefined}
          className={`shrink-0 inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
            active ? 'border-[#3730A3] bg-indigo-50 text-[#3730A3]' : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          {bubble}
          <span className="text-left leading-tight">
            <span className="block">{s.label}</span>
            <span className="block text-[10px] font-medium text-slate-500">{stepSummary(s.id, ws)}</span>
          </span>
        </button>
      );
    }
    return (
      <li key={s.id} className="relative">
        <button
          type="button"
          onClick={() => goTo(s.id)}
          aria-current={active ? 'step' : undefined}
          className={`w-full flex items-start gap-3 rounded-lg px-2.5 py-2.5 text-left cursor-pointer ${
            active ? 'bg-white shadow-sm ring-1 ring-slate-200' : 'hover:bg-white/70'
          }`}
        >
          {bubble}
          <span className="min-w-0 leading-tight">
            <span className={`block text-[13px] font-bold ${active ? 'text-slate-900' : 'text-slate-700'}`}>{s.label}</span>
            <span className="block text-[11px] text-slate-500 truncate mt-0.5">{stepSummary(s.id, ws)}</span>
          </span>
        </button>
      </li>
    );
  };

  let body: React.ReactNode;
  switch (step) {
    case 'purpose':
      body = <PurposeStep {...stepProps} />;
      break;
    case 'people':
      body = <PeopleStep {...stepProps} />;
      break;
    case 'outcomes':
      body = <OutcomesStep {...stepProps} />;
      break;
    case 'methods':
      body = <MethodsStep {...stepProps} />;
      break;
    case 'agenda':
      body = <AgendaStep {...stepProps} onOpenEditor={props.onOpenEditor} />;
      break;
    case 'ready':
      body = (
        <ReadyStep
          {...stepProps}
          onDownload={props.onDownload}
          onLaunchRunner={props.onLaunchRunner}
          onOpenBoards={props.onOpenBoards}
          onApplyStarterKit={props.onApplyStarterKit}
        />
      );
      break;
  }

  const next = STEP_ORDER[idx + 1];
  const prev = STEP_ORDER[idx - 1];
  const nextGuide = next ? SETUP_STEPS.find((s) => s.id === next) : null;

  return (
    <div ref={topRef} className="scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-medium text-[#3730A3]">Guided setup</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">Set up your workshop</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Six short steps. Each explains why it matters, and the coach asks you questions as you go.
          </p>
        </div>
        <div className="shrink-0 w-full md:w-56">
          <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
            <span>Progress</span>
            <span className="tabular-nums">
              {doneCount} of {STEP_ORDER.length} steps
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden" aria-hidden="true">
            <div className="h-full bg-emerald-500 transition-[width]" style={{ width: `${(doneCount / STEP_ORDER.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <nav aria-label="Setup steps" className="2xl:hidden -mx-1 px-1 mb-4 flex gap-1.5 overflow-x-auto custom-scroll pb-1">
        {SETUP_STEPS.map((s) => railItem(s, 'horizontal'))}
      </nav>

      <div className="grid gap-6 items-start lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] 2xl:grid-cols-[200px_minmax(0,1fr)_380px]">
        <nav aria-label="Setup steps" className="hidden 2xl:block sticky top-20">
          <ol className="space-y-1">{SETUP_STEPS.map((s) => railItem(s, 'vertical'))}</ol>
        </nav>

        <div className="min-w-0 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
            <header className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">
                Step {guide.number} of {SETUP_STEPS.length} · {guide.label}
              </p>
              <h2 className="font-display text-xl sm:text-[22px] font-bold text-slate-900 leading-snug">{guide.question}</h2>
              <WhyCallout why={guide.why} source={guide.source} />
            </header>
            {body}
          </div>

          <div className="flex items-center justify-between gap-3">
            {prev ? (
              <button
                type="button"
                onClick={() => goTo(prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
            ) : (
              <span />
            )}
            {nextGuide ? (
              <button
                type="button"
                onClick={() => goTo(nextGuide.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
              >
                Next: {nextGuide.label}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={props.onLaunchRunner}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                Start the live runner
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <aside className="hidden lg:block sticky top-20 h-[calc(100vh-6.5rem)] min-h-[420px]">{coach('inline')}</aside>
      </div>

      {/* Coach on small screens: floating button + bottom sheet */}
      <button
        type="button"
        onClick={() => setCoachSheetOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#3730A3] text-white text-xs font-bold shadow-xl no-print cursor-pointer"
      >
        <MessageCircleQuestion className="w-4 h-4" />
        Coach
      </button>
      {coachSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-900/40 flex items-end no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Workshop coach"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCoachSheetOpen(false);
          }}
        >
          <div className="w-full h-[85vh] rounded-t-2xl overflow-hidden bg-white">{coach('drawer')}</div>
        </div>
      )}
    </div>
  );
};
