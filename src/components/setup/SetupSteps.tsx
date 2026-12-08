import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  FileDown,
  GitCompareArrows,
  Loader2,
  PlayCircle,
  Plus,
  Presentation,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  DECISION_RULES,
  DURATION_OPTIONS,
  FOCAL_QUESTION_EXAMPLES,
  FORMAT_OPTIONS,
  GOAL_OPTIONS,
  GROUP_SIZE_OPTIONS,
  OUTCOME_OPTIONS,
  PHASES,
  RISK_OPTIONS,
  SETUP_STEPS,
} from '../../data/setupGuide';
import { TECHNIQUE_INSIGHTS } from '../../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../../data/techniques';
import type {
  AgendaItem,
  AiStarterKitPayload,
  PdfMeta,
  SetupStepId,
  Technique,
  WorkshopAgenda,
  WorkshopBrief,
  WorkspaceSnapshot,
} from '../../types/workshop';
import {
  assessFocalQuestion,
  assessReadiness,
  buildAgendaFromShortlist,
  materialsFor,
  phaseCoverage,
  pickRecommended,
  recommendTechniques,
  type RankedTechnique,
} from '../../utils/setupLogic';
import { analyzeAgenda, formatMinutes, generateTailoredAgendaItems, zoneLabel } from '../../utils/workshopLogic';
import { RunOfShowStrip } from '../RunOfShowStrip';
import { TechniqueCompareModal } from '../TechniqueCompareModal';
import { EffortMeter, ProsCons } from '../TechniqueInsightBits';
import { ZONE_STYLE } from '../zoneStyles';
import { ChoiceCard, Field, StepSection, inputClass } from './ui';

export interface StepProps {
  ws: WorkspaceSnapshot;
  updateBrief: (patch: Partial<WorkshopBrief>, checkpoint?: boolean) => void;
  updateAgenda: (patch: Partial<WorkshopAgenda>, checkpoint?: boolean) => void;
  updateMeta: (patch: Partial<PdfMeta>) => void;
  goTo: (step: SetupStepId) => void;
  onOpenTech: (id: string) => void;
  notify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
  notifyUndoable: (msg: string) => void;
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

async function postJson(url: string, body: unknown): Promise<{ ok: boolean; status: number; data: any }> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ error: 'The AI service is not available on this server.' }));
    return { ok: res.ok && !data?.error, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: 'Could not reach the server.' } };
  }
}

// ---------------------------------------------------------------------------
// 1. Purpose
// ---------------------------------------------------------------------------

export const PurposeStep: React.FC<StepProps> = ({ ws, updateBrief, updateAgenda, updateMeta }) => {
  const b = ws.brief;
  const checks = assessFocalQuestion(ws.agenda.question);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiIdeas, setAiIdeas] = useState<{ focal: string; alternatives: string[]; opener: string } | null>(null);
  const [showExamples, setShowExamples] = useState(false);

  const sharpen = async () => {
    setAiLoading(true);
    setAiError(null);
    const { ok, data } = await postJson('/api/ai/sharpen-question', {
      topic: ws.agenda.title,
      challenge: [b.context, ws.agenda.question].filter(Boolean).join('\nDraft question: '),
    });
    setAiLoading(false);
    if (!ok) {
      setAiError(
        `${data?.error || 'The AI could not answer.'} You can still work through the checks below, or ask the coach.`
      );
      return;
    }
    setAiIdeas({
      focal: String(data.focalQuestion || ''),
      alternatives: Array.isArray(data.alternatives) ? data.alternatives.map(String) : [],
      opener: String(data.magicalOpener || ''),
    });
  };

  return (
    <div className="space-y-8">
      <StepSection title="Name the workshop">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Workshop title" htmlFor="su-title">
            <input
              id="su-title"
              className={inputClass}
              value={ws.agenda.title}
              onChange={(e) => updateAgenda({ title: e.target.value })}
              placeholder="e.g. Partner reporting: what is really going on?"
            />
          </Field>
          <Field label="Organisation or unit" htmlFor="su-org" optional>
            <input
              id="su-org"
              className={inputClass}
              value={ws.pdfMeta.org}
              onChange={(e) => updateMeta({ org: e.target.value })}
            />
          </Field>
        </div>
      </StepSection>

      <StepSection
        title="What is going on?"
        intro="Describe the situation in a few sentences, as you would to a colleague. The coach uses this to ask sharper questions."
      >
        <textarea
          aria-label="Background to the workshop"
          rows={4}
          className={inputClass}
          value={b.context}
          onChange={(e) => updateBrief({ context: e.target.value })}
          placeholder="What has happened, who is affected, and why does it need a workshop now?"
        />
      </StepSection>

      <StepSection title="What kind of workshop is this?" intro="Pick the closest match. It shapes which techniques are recommended in step 4.">
        <div role="radiogroup" aria-label="Workshop goal" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {GOAL_OPTIONS.map((g) => (
            <ChoiceCard
              key={g.id}
              selected={b.goal === g.id}
              onClick={() => updateBrief({ goal: b.goal === g.id ? null : g.id }, true)}
              title={g.title}
              description={g.plain}
              meta={g.example}
            />
          ))}
        </div>
      </StepSection>

      <StepSection
        title="Your focal question"
        intro="The one question the whole room works on, all day. Write a first draft — it does not need to be perfect yet."
      >
        <textarea
          aria-label="Focal question"
          rows={3}
          className={`${inputClass} font-semibold`}
          value={ws.agenda.question}
          onChange={(e) => updateAgenda({ question: e.target.value })}
          placeholder="e.g. What best explains … and what should we change first?"
        />
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5" aria-label="Question checks">
          {checks.map((c) => (
            <li key={c.label} className="text-xs">
              <span className={`inline-flex items-center gap-1.5 font-semibold ${c.ok ? 'text-emerald-700' : 'text-slate-500'}`}>
                {c.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                {c.label}
              </span>
              {!c.ok && ws.agenda.question.trim() && <span className="block pl-5 text-slate-500">{c.tip}</span>}
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={sharpen}
            disabled={aiLoading || (!ws.agenda.title.trim() && !b.context.trim() && !ws.agenda.question.trim())}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Suggest better wording
          </button>
          <button
            type="button"
            onClick={() => setShowExamples((v) => !v)}
            aria-expanded={showExamples}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Weak vs strong examples
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showExamples ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {aiError && <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">{aiError}</p>}
        {aiIdeas && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#3730A3]">AI suggestions — pick one or keep yours</p>
            {[aiIdeas.focal, ...aiIdeas.alternatives].filter(Boolean).map((q) => (
              <div key={q} className="flex items-start justify-between gap-3 bg-white rounded-lg border border-slate-200 p-3">
                <p className="text-xs font-semibold text-slate-900 leading-snug">{q}</p>
                <button
                  type="button"
                  onClick={() => updateAgenda({ question: q }, true)}
                  className="shrink-0 px-2.5 py-1 rounded-md bg-[#3730A3] text-white text-[11px] font-semibold cursor-pointer"
                >
                  Use this
                </button>
              </div>
            ))}
            {aiIdeas.opener && (
              <p className="text-xs text-slate-600">
                <strong className="text-slate-800">Opening question idea:</strong> {aiIdeas.opener}
              </p>
            )}
          </div>
        )}

        {showExamples && (
          <div className="space-y-2.5">
            {FOCAL_QUESTION_EXAMPLES.map((ex) => (
              <div key={ex.weak} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1.5">
                <p className="flex items-start gap-2">
                  <X className="w-3.5 h-3.5 mt-px text-rose-500 shrink-0" />
                  <span className="text-slate-500 line-through decoration-rose-300">{ex.weak}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 mt-px text-emerald-600 shrink-0" />
                  <span className="font-semibold text-slate-900">{ex.strong}</span>
                </p>
                <p className="pl-5 text-slate-500">{ex.lesson}</p>
              </div>
            ))}
          </div>
        )}
      </StepSection>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. People
// ---------------------------------------------------------------------------

export const PeopleStep: React.FC<StepProps> = ({ ws, updateBrief, updateAgenda }) => {
  const b = ws.brief;
  return (
    <div className="space-y-8">
      <StepSection title="Who will be there?" intro="Roles matter more than names: who brings which knowledge, and who will act on the result?">
        <input
          aria-label="Who will be in the room"
          className={inputClass}
          value={ws.agenda.participants}
          onChange={(e) => updateAgenda({ participants: e.target.value })}
          placeholder="e.g. 8 programme officers, 2 controllers, the Head of Unit"
        />
      </StepSection>

      <StepSection title="How many people?">
        <div role="radiogroup" aria-label="Group size" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {GROUP_SIZE_OPTIONS.map((g) => (
            <ChoiceCard
              key={g.id}
              selected={b.groupSize === g.id}
              onClick={() => updateBrief({ groupSize: g.id }, true)}
              title={g.title}
              description={g.plain}
            />
          ))}
        </div>
      </StepSection>

      <StepSection title="Where will you meet?">
        <div role="radiogroup" aria-label="Format" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {FORMAT_OPTIONS.map((f) => (
            <ChoiceCard
              key={f.id}
              selected={b.format === f.id}
              onClick={() => updateBrief({ format: f.id }, true)}
              title={f.title}
              description={f.plain}
            />
          ))}
        </div>
        {b.format === 'hybrid' && (
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
            Tip: give remote participants a “room buddy”, and run silent-writing steps on a shared online board so
            everyone works in the same place.
          </p>
        )}
      </StepSection>

      <StepSection
        title="Who owns the decision?"
        intro="The person who will act on the result. If they will not be in the room the whole time, plan how they hear the outcome."
      >
        <input
          aria-label="Decision owner (sponsor)"
          className={inputClass}
          value={b.sponsor}
          onChange={(e) => updateBrief({ sponsor: e.target.value })}
          placeholder="e.g. Head of Development Cooperation"
        />
      </StepSection>

      <StepSection
        title="Is anyone from outside the team joining?"
        intro="One or two people who do not share the team’s history are the cheapest protection against blind spots."
      >
        <div role="radiogroup" aria-label="Outsiders" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <ChoiceCard
            selected={b.hasOutsiders === true}
            onClick={() => updateBrief({ hasOutsiders: true }, true)}
            title="Yes"
            description="Someone from another unit, a partner or an expert."
          />
          <ChoiceCard
            selected={b.hasOutsiders === false}
            onClick={() => updateBrief({ hasOutsiders: false }, true)}
            title="No, only the team"
            description="Consider a technique that challenges assumptions."
          />
        </div>
      </StepSection>

      <StepSection
        title="What could go wrong in the room?"
        intro="Think about the last meeting with this group. Pick any that apply — the recommendations will include techniques that counter them."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {RISK_OPTIONS.map((r) => (
            <ChoiceCard
              key={r.id}
              multi
              selected={b.roomRisks.includes(r.id)}
              onClick={() => updateBrief({ roomRisks: toggle(b.roomRisks, r.id) }, true)}
              title={r.title}
              description={r.looksLike}
              meta={`Counter: ${r.counter}`}
            />
          ))}
        </div>
      </StepSection>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. Outcomes
// ---------------------------------------------------------------------------

export const OutcomesStep: React.FC<StepProps> = ({ ws, updateBrief, updateMeta }) => {
  const b = ws.brief;
  return (
    <div className="space-y-8">
      <StepSection title="What must exist at the end?" intro="Pick one to three. More than three usually means the workshop is trying to do too much.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OUTCOME_OPTIONS.map((o) => (
            <ChoiceCard
              key={o.id}
              multi
              selected={b.outcomes.includes(o.id)}
              onClick={() => updateBrief({ outcomes: toggle(b.outcomes, o.id) }, true)}
              title={o.title}
              description={o.plain}
            />
          ))}
        </div>
        {b.outcomes.length > 3 && (
          <p className="flex items-start gap-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">
            <AlertTriangle className="w-3.5 h-3.5 mt-px shrink-0" />
            {b.outcomes.length} outcomes is ambitious. Which one would you protect if time runs short?
          </p>
        )}
      </StepSection>

      <StepSection
        title="How will decisions be made?"
        intro="Say this out loud at the start of the workshop. Most post-workshop conflict comes from different assumptions about who decides."
      >
        <div role="radiogroup" aria-label="Decision rule" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {DECISION_RULES.map((r) => (
            <ChoiceCard
              key={r.value}
              selected={ws.pdfMeta.decisionRule === r.value}
              onClick={() => updateMeta({ decisionRule: r.value })}
              title={r.title}
              description={r.plain}
            />
          ))}
        </div>
      </StepSection>

      <StepSection title="What does success look like?" intro="One or two sentences you could read out at the end and tick off.">
        <textarea
          aria-label="What success looks like"
          rows={3}
          className={inputClass}
          value={b.successLooksLike}
          onChange={(e) => updateBrief({ successLooksLike: e.target.value })}
          placeholder="e.g. A direction the sponsor can sign off, the top three risks with fixes, and owners for the first 90 days."
        />
      </StepSection>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. Methods
// ---------------------------------------------------------------------------

const TechniqueOption: React.FC<{
  ranked: RankedTechnique;
  inPlan: boolean;
  comparing: boolean;
  onTogglePlan: () => void;
  onToggleCompare: () => void;
  onOpenTech: (id: string) => void;
}> = ({ ranked, inPlan, comparing, onTogglePlan, onToggleCompare, onOpenTech }) => {
  const { tech, reasons, cautions } = ranked;
  const insight = TECHNIQUE_INSIGHTS[tech.id];
  const [open, setOpen] = useState(false);
  const zone = ZONE_STYLE[tech.zone];
  return (
    <article
      className={`rounded-xl border bg-white p-4 space-y-2.5 transition-colors ${
        inPlan ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ring-1 ring-inset ${zone.chip}`}>
              {zoneLabel(tech.zone)}
            </span>
            <span className="font-mono tabular-nums">{tech.duration} min</span>
            <span>{tech.groupSize}</span>
          </div>
          <h4 className="mt-1.5 font-display text-sm font-bold text-slate-900">{tech.name}</h4>
        </div>
        <button
          type="button"
          onClick={onTogglePlan}
          aria-pressed={inPlan}
          aria-label={inPlan ? `Remove ${tech.name} from plan` : `Add ${tech.name} to plan`}
          className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
            inPlan
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-[#3730A3] hover:bg-[#312E81] text-white'
          }`}
        >
          {inPlan ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {inPlan ? 'In plan' : 'Add'}
        </button>
      </div>

      {insight && <p className="text-xs text-slate-700 leading-snug">{insight.bestFor}</p>}

      {(reasons.length > 0 || cautions.length > 0) && (
        <ul className="flex flex-wrap gap-1.5">
          {reasons.slice(0, 3).map((r) => (
            <li key={r} className="inline-flex items-center gap-1 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-medium px-2 py-0.5">
              <Check className="w-3 h-3" />
              {r}
            </li>
          ))}
          {cautions.map((c) => (
            <li key={c} className="inline-flex items-center gap-1 rounded-md bg-amber-50 text-amber-900 text-[11px] font-medium px-2 py-0.5">
              <AlertTriangle className="w-3 h-3" />
              {c}
            </li>
          ))}
        </ul>
      )}

      {insight && !open && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <p className="text-slate-700">
            <span className="font-bold text-emerald-700">+ </span>
            {insight.strengths[0]}
          </p>
          <p className="text-slate-700">
            <span className="font-bold text-amber-700">− </span>
            {insight.limitations[0]}
          </p>
        </div>
      )}
      {insight && open && <ProsCons insight={insight} />}

      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        {insight && <EffortMeter insight={insight} compact />}
        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            {open ? 'Less' : 'All pros & cons'}
          </button>
          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={comparing}
              onChange={onToggleCompare}
              aria-label={`Compare ${tech.name}`}
              className="rounded border-slate-300 text-[#3730A3]"
            />
            Compare
          </label>
          <button
            type="button"
            onClick={() => onOpenTech(tech.id)}
            className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            Full guide
          </button>
        </div>
      </div>
    </article>
  );
};

export const MethodsStep: React.FC<StepProps> = ({ ws, updateBrief, goTo, onOpenTech }) => {
  const b = ws.brief;
  const ranked = useMemo(() => recommendTechniques(b, SAT_TECHNIQUES), [b]);
  const coverage = phaseCoverage(b.shortlist, SAT_TECHNIQUES, b.durationMin);
  const [browsePhase, setBrowsePhase] = useState<Technique['zone'] | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const personalised = b.goal !== null || b.outcomes.length > 0 || b.roomRisks.length > 0;
  const recommended = useMemo(() => pickRecommended(ranked, b), [ranked, b]);

  const togglePlan = (id: string) => updateBrief({ shortlist: toggle(b.shortlist, id) }, true);
  const toggleCompare = (id: string) =>
    setCompareIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : ids.length >= 3 ? [...ids.slice(1), id] : [...ids, id]));

  const rankedById = new Map(ranked.map((r) => [r.tech.id, r]));
  const option = (r: RankedTechnique) => (
    <TechniqueOption
      key={r.tech.id}
      ranked={r}
      inPlan={b.shortlist.includes(r.tech.id)}
      comparing={compareIds.includes(r.tech.id)}
      onTogglePlan={() => togglePlan(r.tech.id)}
      onToggleCompare={() => toggleCompare(r.tech.id)}
      onOpenTech={onOpenTech}
    />
  );

  return (
    <div className="space-y-8">
      {/* Plan along the diamond */}
      <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3" aria-label="Your plan">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-[15px] font-bold text-slate-900">Your plan along the diamond</h3>
          <p className="text-xs text-slate-500 tabular-nums">
            {b.shortlist.length} technique{b.shortlist.length === 1 ? '' : 's'} · about {coverage.minutes} min of work
          </p>
        </div>
        <ol className="grid grid-cols-2 2xl:grid-cols-4 gap-2">
          {PHASES.map((p, i) => {
            const items = b.shortlist
              .map((id) => SAT_TECHNIQUES.find((t) => t.id === id))
              .filter((t): t is Technique => Boolean(t) && t!.zone === p.zone);
            return (
              <li key={p.zone} className="rounded-lg bg-white border border-slate-200 p-2.5 min-h-[92px]">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                  <span className={`w-2 h-2 rounded-sm ${ZONE_STYLE[p.zone].dot}`} />
                  {i + 1}. {p.title}
                </p>
                <p className="text-[10px] text-slate-500 leading-snug mb-1.5">{p.plain}</p>
                {items.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setBrowsePhase(p.zone)}
                    className="text-[11px] font-semibold text-[#3730A3] hover:underline cursor-pointer"
                  >
                    + Choose
                  </button>
                ) : (
                  <ul className="space-y-1">
                    {items.map((t) => (
                      <li key={t.id} className="flex items-start justify-between gap-1 text-[11px] font-semibold text-slate-800">
                        <span className="leading-snug">{t.name}</span>
                        <button
                          type="button"
                          onClick={() => togglePlan(t.id)}
                          aria-label={`Remove ${t.name} from plan`}
                          className="p-0.5 rounded text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
        {coverage.warnings.length > 0 && (
          <ul className="space-y-1.5">
            {coverage.warnings.map((w) => (
              <li key={w} className="flex items-start gap-2 text-xs text-amber-900">
                <AlertTriangle className="w-3.5 h-3.5 mt-px shrink-0 text-amber-600" />
                {w}
              </li>
            ))}
          </ul>
        )}
      </section>

      <StepSection
        title={personalised ? 'Recommended for you' : 'A good place to start'}
        intro={
          personalised
            ? 'Ranked on your goal, outcomes, group size and time, and balanced so every group risk you named has a counter and the diamond can open and close. Green tags say why; amber tags are things to watch.'
            : 'Answer the Purpose, People and Outcomes steps for recommendations tailored to your workshop.'
        }
      >
        {!personalised && (
          <button
            type="button"
            onClick={() => goTo('purpose')}
            className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            Go to step 1 →
          </button>
        )}
        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-3">{recommended.map(option)}</div>
      </StepSection>

      <StepSection title="Browse by phase" intro="Every technique, grouped by where it sits in the diamond.">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Diamond phase">
          {PHASES.map((p) => (
            <button
              key={p.zone}
              type="button"
              role="tab"
              aria-selected={browsePhase === p.zone}
              onClick={() => setBrowsePhase(browsePhase === p.zone ? null : p.zone)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                browsePhase === p.zone ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className={`w-2 h-2 rounded-sm ${ZONE_STYLE[p.zone].dot}`} />
              {p.title}
              <span className="font-mono text-[10px] opacity-70">
                {SAT_TECHNIQUES.filter((t) => t.zone === p.zone).length}
              </span>
            </button>
          ))}
        </div>
        {browsePhase && (
          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-3">
            {SAT_TECHNIQUES.filter((t) => t.zone === browsePhase)
              .map((t) => rankedById.get(t.id)!)
              .sort((a, c) => c.score - a.score)
              .map(option)}
          </div>
        )}
      </StepSection>

      {compareIds.length >= 2 && (
        <div className="sticky bottom-4 z-20 flex justify-center">
          <div className="inline-flex items-center gap-3 rounded-full bg-slate-900 text-white pl-4 pr-1.5 py-1.5 shadow-xl">
            <span className="text-xs font-semibold">{compareIds.length} selected</span>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold cursor-pointer"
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
          onAdd={(id) => togglePlan(id)}
          addLabel="Add to my plan"
          isAdded={(id) => b.shortlist.includes(id)}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5. Agenda
// ---------------------------------------------------------------------------

export const AgendaStep: React.FC<StepProps & { onOpenEditor: () => void }> = ({
  ws,
  updateBrief,
  updateAgenda,
  goTo,
  notifyUndoable,
  onOpenEditor,
}) => {
  const b = ws.brief;
  const built = useMemo(() => buildAgendaFromShortlist(b.shortlist, b.durationMin, SAT_TECHNIQUES, `su${Date.now().toString(36)}`), [b.shortlist, b.durationMin]);
  const diag = useMemo(() => analyzeAgenda(ws.agenda), [ws.agenda]);
  const hasAgenda = ws.agenda.items.length > 0;
  const fits = diag.totalMinutes <= b.durationMin + 10;
  const customDuration = !DURATION_OPTIONS.some((d) => d.minutes === b.durationMin);

  const useBuilt = () => {
    updateAgenda({ items: built.items }, true);
    notifyUndoable('Built the agenda from your chosen techniques');
  };
  const useSequence = () => {
    if (!b.goal) return;
    const preset = b.durationMin <= 120 ? 90 : b.durationMin <= 280 ? 210 : 360;
    const items: AgendaItem[] = generateTailoredAgendaItems(
      { goal: b.goal, duration: preset as 90 | 210 | 360, groupSize: b.groupSize, roomRisk: b.roomRisks[0] ?? 'groupthink' },
      SAT_TECHNIQUES,
      `seq_${Date.now().toString(36)}`
    );
    updateAgenda({ items }, true);
    updateBrief({ shortlist: items.map((i) => i.techId).filter((id): id is string => Boolean(id)) });
    notifyUndoable('Loaded a ready-made sequence for your goal');
  };

  return (
    <div className="space-y-8">
      <StepSection title="How long do you have?">
        <div role="radiogroup" aria-label="Duration" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {DURATION_OPTIONS.map((d) => (
            <ChoiceCard
              key={d.minutes}
              selected={b.durationMin === d.minutes}
              onClick={() => updateBrief({ durationMin: d.minutes }, true)}
              title={d.title}
              description={d.plain}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Field label="Other length (min)" htmlFor="su-dur">
            <input
              id="su-dur"
              type="number"
              min={30}
              max={600}
              step={15}
              className={`${inputClass} font-mono ${customDuration ? 'ring-2 ring-[#3730A3]/30 border-[#3730A3]' : ''}`}
              value={b.durationMin}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isFinite(n) && n >= 30) updateBrief({ durationMin: Math.min(600, Math.round(n)) });
              }}
            />
          </Field>
          <Field label="Start time" htmlFor="su-start">
            <input
              id="su-start"
              type="time"
              className={`${inputClass} font-mono`}
              value={ws.agenda.startTime}
              onChange={(e) => updateAgenda({ startTime: e.target.value })}
            />
          </Field>
        </div>
      </StepSection>

      <StepSection
        title="Build the agenda"
        intro="The builder puts your techniques in diamond order, adds an opening, a closing and breaks every 60–90 minutes, and shortens techniques a little if needed."
      >
        {b.shortlist.length === 0 ? (
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
            You have not chosen any techniques yet.{' '}
            <button type="button" onClick={() => goTo('methods')} className="font-semibold text-[#3730A3] hover:underline cursor-pointer">
              Choose them in step 4
            </button>
            {b.goal ? ', or use a ready-made sequence below.' : '.'}
          </p>
        ) : (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
            <p className="text-xs text-slate-700 leading-relaxed">
              <strong className="text-slate-900">From your plan:</strong> opening, {b.shortlist.length} technique
              {b.shortlist.length === 1 ? '' : 's'}, {built.items.filter((i) => i.type === 'break').length} break
              {built.items.filter((i) => i.type === 'break').length === 1 ? '' : 's'} and a closing —{' '}
              <span className="font-mono font-semibold">{formatMinutes(built.totalMinutes)}</span> for a{' '}
              <span className="font-mono font-semibold">{formatMinutes(b.durationMin)}</span> slot.
              {built.compressed && ' Techniques are shortened slightly to fit.'}
              {built.overBy > 0 && (
                <span className="block mt-1 text-amber-900">
                  Still {built.overBy} min too long — drop a technique or choose a longer slot.
                </span>
              )}
            </p>
            <button
              type="button"
              onClick={useBuilt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              {hasAgenda ? 'Rebuild agenda from my plan' : 'Build agenda from my plan'}
            </button>
            {hasAgenda && <p className="text-[11px] text-slate-500">This replaces the current agenda. You can undo it.</p>}
          </div>
        )}
        {b.goal && (
          <button
            type="button"
            onClick={useSequence}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline decoration-slate-300 cursor-pointer"
          >
            Or use a ready-made sequence for “{GOAL_OPTIONS.find((g) => g.id === b.goal)?.title}”
          </button>
        )}
      </StepSection>

      {hasAgenda && (
        <StepSection title="Your agenda">
          <RunOfShowStrip agenda={ws.agenda} title="Run of show" />
          <p
            className={`flex items-center gap-2 text-xs font-semibold ${fits ? 'text-emerald-700' : 'text-amber-800'}`}
          >
            {fits ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            {fits
              ? `Fits your ${formatMinutes(b.durationMin)} slot.`
              : `Runs ${diag.totalMinutes - b.durationMin} min over your ${formatMinutes(b.durationMin)} slot.`}
          </p>
          <ul className="space-y-2">
            {diag.warnings.map((w, i) => (
              <li
                key={i}
                className={`text-xs leading-relaxed rounded-lg border p-3 ${
                  w.type === 'warn' ? 'bg-amber-50/70 border-amber-200 text-amber-950' : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                }`}
              >
                {w.text}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onOpenEditor}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            Fine-tune times and order in the agenda editor
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </StepSection>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 6. Ready
// ---------------------------------------------------------------------------

export const ReadyStep: React.FC<
  StepProps & {
    onDownload: (kind: 'facilitator' | 'workbook') => void;
    onLaunchRunner: () => void;
    onOpenBoards: () => void;
    onApplyStarterKit: (kit: AiStarterKitPayload) => void;
  }
> = ({ ws, goTo, onDownload, onLaunchRunner, onOpenBoards, onApplyStarterKit }) => {
  const checks = assessReadiness(ws);
  const passed = checks.filter((c) => c.ok).length;
  const essentialOpen = checks.filter((c) => c.essential && !c.ok).length;
  const materials = materialsFor(ws, SAT_TECHNIQUES);
  const [kitLoading, setKitLoading] = useState(false);
  const [kitMsg, setKitMsg] = useState<string | null>(null);

  const draftBoards = async () => {
    setKitLoading(true);
    setKitMsg(null);
    const { ok, data } = await postJson('/api/ai/generate-kit', {
      topic: ws.agenda.title,
      focalQuestion: ws.agenda.question,
      goal: ws.brief.goal ?? 'strategy',
      roomRisk: ws.brief.roomRisks[0] ?? 'groupthink',
    });
    setKitLoading(false);
    if (!ok) {
      setKitMsg(data?.error || 'The AI could not draft the boards.');
      return;
    }
    onApplyStarterKit(data as AiStarterKitPayload);
    setKitMsg('Drafted assumptions, hypotheses, failure causes, a bowtie event, indicators and a summary. Review them on the live boards.');
  };

  return (
    <div className="space-y-8">
      <section
        className={`rounded-xl border p-4 sm:p-5 ${
          essentialOpen === 0 ? 'border-emerald-200 bg-emerald-50/50' : 'border-amber-200 bg-amber-50/40'
        }`}
        aria-label="Readiness score"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
              {passed} of {checks.length} checks passed
            </p>
            <p className="text-xs text-slate-600">
              {essentialOpen === 0
                ? 'All essentials are in place. The rest are recommendations.'
                : `${essentialOpen} essential item${essentialOpen === 1 ? '' : 's'} still open.`}
            </p>
          </div>
          <div className="w-24 h-2 rounded-full bg-white overflow-hidden ring-1 ring-slate-200" aria-hidden="true">
            <div
              className={`h-full ${essentialOpen === 0 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${(passed / checks.length) * 100}%` }}
            />
          </div>
        </div>
      </section>

      <StepSection title="Checklist">
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {checks.map((c) => {
            const stepGuide = SETUP_STEPS.find((s) => s.id === c.step);
            return (
              <li key={c.id} className="flex items-start justify-between gap-3 p-3.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  {c.ok ? (
                    <CheckCircle2 className="w-4 h-4 mt-px text-emerald-600 shrink-0" />
                  ) : c.essential ? (
                    <AlertTriangle className="w-4 h-4 mt-px text-amber-600 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 mt-px text-slate-300 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold ${c.ok ? 'text-slate-700' : 'text-slate-900'}`}>
                      {c.label}
                      {!c.essential && <span className="ml-1.5 font-normal text-slate-400">recommended</span>}
                    </p>
                    {!c.ok && c.hint && <p className="text-xs text-slate-500 mt-0.5">{c.hint}</p>}
                  </div>
                </div>
                {!c.ok && stepGuide && (
                  <button
                    type="button"
                    onClick={() => goTo(c.step)}
                    className="shrink-0 text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                  >
                    Fix in {stepGuide.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </StepSection>

      {materials.length > 0 && (
        <StepSection title="Materials to bring" intro="Collected from the techniques in your agenda.">
          <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
            {materials.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </StepSection>
      )}

      <StepSection
        title="Prepare the live boards"
        intro="Optional: let the AI draft starter content (assumptions, competing explanations, failure causes, warning signs) from your focal question, so the boards are not blank on the day. You review and edit everything."
      >
        <button
          type="button"
          onClick={draftBoards}
          disabled={kitLoading || !ws.agenda.question.trim()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
        >
          {kitLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          Draft board content with AI
        </button>
        {kitMsg && <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">{kitMsg}</p>}
      </StepSection>

      <StepSection title="Launch">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onDownload('facilitator')}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 p-3.5 text-left cursor-pointer"
          >
            <FileDown className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>
              <span className="block text-[13px] font-bold text-slate-900">Facilitator packet (PDF)</span>
              <span className="block text-xs text-slate-500">Timed script for every block</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => onDownload('workbook')}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 p-3.5 text-left cursor-pointer"
          >
            <FileDown className="w-5 h-5 text-[#3730A3] shrink-0" />
            <span>
              <span className="block text-[13px] font-bold text-slate-900">Participant workbook (PDF)</span>
              <span className="block text-xs text-slate-500">Handout with the question and worksheets</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onLaunchRunner}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 p-3.5 text-left cursor-pointer"
          >
            <PlayCircle className="w-5 h-5 text-[#3730A3] shrink-0" />
            <span>
              <span className="block text-[13px] font-bold text-slate-900">Start the live runner</span>
              <span className="block text-xs text-slate-500">Step through the day with timers</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenBoards}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 p-3.5 text-left cursor-pointer"
          >
            <Presentation className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>
              <span className="block text-[13px] font-bold text-slate-900">Open the live boards</span>
              <span className="block text-xs text-slate-500">Project them in the room</span>
            </span>
          </button>
        </div>
      </StepSection>
    </div>
  );
};
