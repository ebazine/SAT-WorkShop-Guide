import { GOAL_OPTIONS, OFFLINE_COACH_SCRIPT, OUTCOME_OPTIONS, RISK_OPTIONS } from '../data/setupGuide';
import { TECHNIQUE_INSIGHTS } from '../data/techniqueInsights';
import type {
  AgendaItem,
  CoachMessage,
  CoachSuggestion,
  DiamondZoneId,
  OutcomeId,
  SetupStepId,
  Technique,
  WizardGoal,
  WizardRoomRisk,
  WorkshopBrief,
  WorkspaceSnapshot,
} from '../types/workshop';
import { analyzeAgenda } from './workshopLogic';

export function createDefaultBrief(partial: Partial<WorkshopBrief> = {}): WorkshopBrief {
  return {
    context: '',
    goal: null,
    groupSize: 'medium',
    format: 'in-person',
    roomRisks: [],
    hasOutsiders: null,
    sponsor: '',
    outcomes: [],
    successLooksLike: '',
    shortlist: [],
    durationMin: 210,
    ...partial,
  };
}

/** Fill in missing or malformed brief fields from an untrusted source. */
export function normalizeBrief(raw: unknown): WorkshopBrief {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const base = createDefaultBrief();
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
  return {
    context: typeof d.context === 'string' ? d.context : base.context,
    goal: GOAL_OPTIONS.some((g) => g.id === d.goal) ? d.goal : null,
    groupSize: ['small', 'medium', 'large'].includes(d.groupSize) ? d.groupSize : base.groupSize,
    format: ['in-person', 'hybrid', 'remote'].includes(d.format) ? d.format : base.format,
    roomRisks: strings(d.roomRisks).filter((r) => RISK_OPTIONS.some((o) => o.id === r)) as WizardRoomRisk[],
    hasOutsiders: typeof d.hasOutsiders === 'boolean' ? d.hasOutsiders : null,
    sponsor: typeof d.sponsor === 'string' ? d.sponsor : '',
    outcomes: strings(d.outcomes).filter((o) => OUTCOME_OPTIONS.some((x) => x.id === o)) as OutcomeId[],
    successLooksLike: typeof d.successLooksLike === 'string' ? d.successLooksLike : '',
    shortlist: strings(d.shortlist),
    durationMin: Number.isFinite(d.durationMin) && d.durationMin >= 30 ? Number(d.durationMin) : base.durationMin,
  };
}

// ---------------------------------------------------------------------------
// Recommendations
// ---------------------------------------------------------------------------

const GOAL_CORE: Record<WizardGoal, string[]> = {
  strategy: ['outside-in', 'kac', 'alt-futures', 'force-field', 'premortem', 'swot-match', 'gs-sailboat', 'hyb-hmw-premortem', 'sys-impact-effort'],
  diagnosis: ['ach', 'kac', 'chronologies', 'circleboarding', 'argument-mapping', 'starbursting', 'sys-iceberg-loops', 'dt-empathy-journey', 'hyb-journey-kac', 'hyb-worldcafe-ach', 'ls-w3'],
  stresstest: ['premortem', 'bowtie', 'ls-triz', 'what-if', 'self-critique', 'pcff', 'hyb-sailboat-bowtie', 'hyb-hmw-premortem', 'dt-assumption-experiment'],
  alignment: ['world-cafe', 'kaner-fishbowl', 'red-hat', 'adversarial-collab', 'ls-124all', 'kaner-gradients', 'hyb-fishbowl-gradients', 'hyb-triz-15pct', 'gs-sailboat'],
  foresight: ['alt-futures', 'futures-wheel', 'cone-of-plausibility', 'indicators', 'opportunities-incubator', 'outside-in', 'hyb-sailboat-bowtie'],
  appraisal: ['pcff', 'swot-match', 'force-field', 'ngt', 'kaner-gradients', 'gs-hownowwow', 'dt-assumption-experiment', 'sys-impact-effort'],
};

const OUTCOME_TECHNIQUES: Record<OutcomeId, string[]> = {
  decision: ['kaner-gradients', 'force-field', 'ngt', 'pcff', 'sys-impact-effort', 'hyb-fishbowl-gradients'],
  options: ['cluster-brainstorming', 'gs-hownowwow', 'ngt', 'swot-match', 'ldj', 'dt-hmw-crazy8s', 'opportunities-incubator'],
  diagnosis: ['ach', 'kac', 'chronologies', 'argument-mapping', 'circleboarding', 'sys-iceberg-loops', 'dt-empathy-journey', 'hyb-journey-kac', 'hyb-worldcafe-ach'],
  'tested-plan': ['premortem', 'bowtie', 'pcff', 'what-if', 'ls-triz', 'self-critique', 'hyb-sailboat-bowtie', 'hyb-hmw-premortem', 'dt-assumption-experiment'],
  scenarios: ['alt-futures', 'cone-of-plausibility', 'futures-wheel', 'indicators'],
  'action-plan': ['indicators', 'force-field', 'opportunities-incubator', 'ldj', 'ls-troika', 'ls-15pct', 'hyb-triz-15pct', 'sys-impact-effort', 'ls-w3'],
  alignment: ['world-cafe', 'kaner-fishbowl', 'ls-124all', 'kaner-gradients', 'red-hat', 'hyb-fishbowl-gradients', 'gs-sailboat'],
};

export const RISK_COUNTERS: Record<WizardRoomRisk, string[]> = {
  groupthink: ['premortem', 'self-critique', 'ls-triz', 'team-a-team-b', 'kac', 'hyb-triz-15pct', 'hyb-hmw-premortem'],
  dominance: ['ngt', 'ls-124all', 'delphi-method', 'cluster-brainstorming', 'dt-hmw-crazy8s'],
  deadlock: ['adversarial-collab', 'ach', 'argument-mapping', 'kaner-fishbowl', 'kaner-gradients', 'hyb-fishbowl-gradients', 'hyb-worldcafe-ach'],
  mirroring: ['red-hat', 'outside-in', 'structured-analogies', 'dt-empathy-journey', 'hyb-journey-kac'],
  deception: ['deception-detection', 'ach', 'chronologies', 'hyb-worldcafe-ach'],
};

/** Parse "5–15 people" style ranges. Returns [min, max]; max is Infinity for "100+". */
export function parseGroupRange(groupSize: string): [number, number] {
  const m = groupSize.match(/(\d+)\s*[–-]\s*(\d+)(\+)?/);
  if (!m) return [1, Infinity];
  return [Number(m[1]), m[3] ? Infinity : Number(m[2])];
}

export interface RankedTechnique {
  tech: Technique;
  score: number;
  reasons: string[];
  cautions: string[];
}

export function recommendTechniques(brief: WorkshopBrief, techniques: Technique[]): RankedTechnique[] {
  const goal = brief.goal ? GOAL_OPTIONS.find((g) => g.id === brief.goal) : undefined;
  const people = brief.groupSize === 'small' ? 6 : brief.groupSize === 'medium' ? 12 : 25;

  return techniques
    .map((tech) => {
      let score = 0;
      const reasons: string[] = [];
      const cautions: string[] = [];

      if (brief.goal && GOAL_CORE[brief.goal].includes(tech.id)) {
        const idx = GOAL_CORE[brief.goal].indexOf(tech.id);
        score += idx < 2 ? 6 : 5;
        reasons.push(`Fits your goal: ${goal?.title.toLowerCase()}`);
      }
      for (const o of brief.outcomes) {
        if (OUTCOME_TECHNIQUES[o].includes(tech.id)) {
          score += 3;
          const label = OUTCOME_OPTIONS.find((x) => x.id === o)?.title ?? o;
          reasons.push(`Delivers: ${label.toLowerCase()}`);
        }
      }
      for (const r of brief.roomRisks) {
        if (RISK_COUNTERS[r].includes(tech.id)) {
          // The first technique in each list is the textbook counter.
          score += RISK_COUNTERS[r][0] === tech.id ? 6 : 5;
          const label = RISK_OPTIONS.find((x) => x.id === r)?.title ?? r;
          reasons.push(`Counters: ${label.toLowerCase()}`);
        }
      }

      const [min, max] = parseGroupRange(tech.groupSize);
      if (people > max) {
        score -= 3;
        cautions.push(`Designed for up to ${max} people — run it in sub-groups`);
      } else if (people < min) {
        score -= 2;
        cautions.push(`Works best with at least ${min} people`);
      } else if (brief.groupSize === 'large' && max === Infinity) {
        score += 2;
        reasons.push('Scales to large groups');
      }

      if (tech.duration > brief.durationMin * 0.45) {
        score -= 3;
        cautions.push(`Takes ${tech.duration} min — a big share of your ${brief.durationMin} min`);
      }

      const insight = TECHNIQUE_INSIGHTS[tech.id];
      if (insight && brief.format !== 'in-person' && insight.energy === 3) {
        cautions.push('High-energy format: harder to run online — see the remote tip');
      }
      if (brief.shortlist.includes(tech.id)) score += 0.5; // keep chosen ones visible

      return { tech, score, reasons, cautions };
    })
    .sort((a, b) => b.score - a.score || b.reasons.length - a.reasons.length || a.tech.duration - b.tech.duration);
}

/**
 * Top-N recommendations, rebalanced so that every group risk the facilitator named has at
 * least one counter-technique, and the diamond's opening and closing phases are represented.
 */
export function pickRecommended(ranked: RankedTechnique[], brief: WorkshopBrief, n = 8): RankedTechnique[] {
  const positive = ranked.filter((r) => r.score > 0);
  const base = (positive.length >= 3 ? positive : ranked).slice(0, n);
  const picked = [...base];
  const has = (pred: (r: RankedTechnique) => boolean) => picked.some(pred);
  const addBest = (pred: (r: RankedTechnique) => boolean) => {
    const best = ranked.find((r) => pred(r) && !picked.includes(r));
    if (best) picked.push(best);
  };
  for (const risk of brief.roomRisks) {
    const counters = RISK_COUNTERS[risk];
    if (!has((r) => counters.includes(r.tech.id))) addBest((r) => counters.includes(r.tech.id));
  }
  if (!has((r) => r.tech.zone === 'divergent')) addBest((r) => r.tech.zone === 'divergent');
  if (!has((r) => r.tech.zone === 'closure')) addBest((r) => r.tech.zone === 'closure');
  return picked.sort((a, b) => b.score - a.score);
}

export interface PhaseCoverage {
  counts: Record<DiamondZoneId, number>;
  minutes: number;
  warnings: string[];
}

export function phaseCoverage(shortlist: string[], techniques: Technique[], budgetMin: number): PhaseCoverage {
  const counts: Record<DiamondZoneId, number> = { divergent: 0, groan: 0, convergent: 0, closure: 0 };
  let minutes = 0;
  for (const id of shortlist) {
    const t = techniques.find((x) => x.id === id);
    if (!t) continue;
    counts[t.zone] += 1;
    minutes += t.duration;
  }
  const warnings: string[] = [];
  if (shortlist.length === 0) return { counts, minutes, warnings };
  if (counts.divergent === 0) warnings.push('Nothing opens the topic up yet — the group may converge on the first idea.');
  if (counts.convergent + counts.closure === 0)
    warnings.push('Nothing narrows down or closes yet — how will the group reach its outcome?');
  if (counts.closure === 0 && counts.convergent > 0)
    warnings.push('No closing technique — consider Gradients of Agreement or Indicators to land the result.');
  const workBudget = Math.round(budgetMin * 0.75);
  if (minutes > workBudget)
    warnings.push(
      `These methods need about ${minutes} min of work, but ${budgetMin} min leaves room for about ${workBudget} after opening, breaks and closing. Drop one or shorten them.`
    );
  return { counts, minutes, warnings };
}

// ---------------------------------------------------------------------------
// Agenda from shortlist
// ---------------------------------------------------------------------------

const ZONE_ORDER: DiamondZoneId[] = ['divergent', 'groan', 'convergent', 'closure'];
const OPENERS = ['ls-124all', 'ngt', 'gs-sailboat'];

/**
 * Pedagogical intra-zone progression order so exercises in the same Diamond
 * phase always flow logically (e.g., framing → ideation; assumptions → hypothesis
 * testing; options/scenarios → stress-test → hardening; prioritization → agreement → governance).
 */
export const SEQUENCE_RANK: Record<string, number> = {
  // Divergent: Opener -> Framing & Reality Map -> Ideation & Ripples
  'ls-124all': 10,
  'gs-sailboat': 12,
  ngt: 14,
  circleboarding: 20,
  chronologies: 22,
  starbursting: 24,
  'outside-in': 26,
  'dt-empathy-journey': 28,
  'cluster-brainstorming': 32,
  'dt-hmw-crazy8s': 36,
  'futures-wheel': 38,
  'ls-triz': 40,

  // Groan Zone: Beliefs & Structure -> Competing Evidence & Perspective Collision
  kac: 10,
  'hyb-journey-kac': 12,
  'sys-iceberg-loops': 16,
  'cross-impact': 18,
  'structured-analogies': 20,
  'deception-detection': 22,
  'world-cafe': 26,
  'hyb-worldcafe-ach': 28,
  ach: 30,
  'team-a-team-b': 32,
  'kaner-fishbowl': 34,
  'red-hat': 36,
  'adversarial-collab': 38,
  'what-if': 40,
  'argument-mapping': 42,
  'delphi-method': 44,

  // Convergent: Sense-Making & Scenarios -> Filtering & Redesign -> Stress-Test & Hardening
  'ls-w3': 10,
  'alt-futures': 14,
  'cone-of-plausibility': 16,
  'swot-match': 18,
  'opportunities-incubator': 20,
  'gs-hownowwow': 24,
  'hyb-triz-15pct': 26,
  'hyb-hmw-premortem': 28,
  premortem: 30,
  'hyb-sailboat-bowtie': 32,
  bowtie: 34,
  'dt-assumption-experiment': 36,
  'force-field': 40,
  pcff: 42,
  'self-critique': 44,
  'ls-troika': 46,
  ldj: 48,

  // Closure: Roadmap Prioritization -> Alignment Check -> Governance & Personal Agency
  'sys-impact-effort': 10,
  'kaner-gradients': 20,
  'hyb-fishbowl-gradients': 22,
  indicators: 30,
  'ls-15pct': 40,
};

export interface BuiltAgenda {
  items: AgendaItem[];
  totalMinutes: number;
  /** True when technique times were shortened to fit. */
  compressed: boolean;
  /** Minutes over the target even after compression (0 when it fits). */
  overBy: number;
}

function roundTo5(n: number): number {
  return Math.max(5, Math.round(n / 5) * 5);
}

/**
 * Sequence the chosen techniques along the diamond (and in optimal pedagogical
 * order within each phase), add an opening, closing and breaks, and shorten
 * techniques (to no less than 60 % of their default time) to fit the target.
 */
export function buildAgendaFromShortlist(
  shortlist: string[],
  targetMin: number,
  techniques: Technique[],
  idPrefix = 'setup'
): BuiltAgenda {
  const chosen = shortlist
    .map((id) => techniques.find((t) => t.id === id))
    .filter((t): t is Technique => Boolean(t));
  const opener = chosen.find((t) => OPENERS.includes(t.id));
  const rest = chosen
    .filter((t) => t !== opener)
    .sort((a, b) => {
      const zDiff = ZONE_ORDER.indexOf(a.zone) - ZONE_ORDER.indexOf(b.zone);
      if (zDiff !== 0) return zDiff;
      return (SEQUENCE_RANK[a.id] ?? 50) - (SEQUENCE_RANK[b.id] ?? 50);
    });

  const openingMin = opener ? opener.duration : 15;
  const closingMin = 15;
  const naturalWork = rest.reduce((s, t) => s + t.duration, 0);
  const breakCount = Math.max(0, Math.ceil((openingMin + naturalWork + closingMin) / 90) - 1);
  const breakMinutes = breakCount * 15 + (targetMin >= 300 ? 30 : 0);
  const available = targetMin - openingMin - closingMin - breakMinutes;

  let factor = 1;
  if (naturalWork > available && naturalWork > 0) factor = Math.max(0.6, available / naturalWork);
  const compressed = factor < 1;

  const items: AgendaItem[] = [];
  const pushTech = (t: Technique, minutes: number) =>
    items.push({
      uid: `${idPrefix}_${items.length}_${t.id}`,
      type: 'sat',
      techId: t.id,
      title: t.name,
      zone: t.zone,
      duration: minutes,
      notes: TECHNIQUE_INSIGHTS[t.id]?.bestFor ?? t.summary,
    });

  if (opener) pushTech(opener, opener.duration);
  else
    items.push({
      uid: `${idPrefix}_open`,
      type: 'opening',
      title: 'Opening: purpose, focal question & check-in',
      zone: 'divergent',
      duration: openingMin,
      notes: 'Share the focal question, the decision rule and how the day will run.',
    });

  let sinceBreak = openingMin;
  let elapsed = openingMin;
  let lunchPlaced = targetMin < 300;
  rest.forEach((t, idx) => {
    const minutes = compressed ? roundTo5(t.duration * factor) : t.duration;
    // The closing block follows the last technique, so count it in the final stretch.
    const tail = idx === rest.length - 1 ? closingMin : 0;
    if (sinceBreak >= 30 && sinceBreak + minutes + tail > 90) {
      const lunch = !lunchPlaced && elapsed >= targetMin * 0.4;
      items.push({
        uid: `${idPrefix}_brk_${items.length}`,
        type: 'break',
        title: lunch ? 'Lunch & reset' : 'Break (light, air & coffee)',
        zone: 'break',
        duration: lunch ? 45 : 15,
        notes: 'Attention resets after 60–90 minutes of focused work.',
      });
      elapsed += lunch ? 45 : 15;
      if (lunch) lunchPlaced = true;
      sinceBreak = 0;
    }
    pushTech(t, minutes);
    sinceBreak += minutes;
    elapsed += minutes;
  });

  items.push({
    uid: `${idPrefix}_close`,
    type: 'closing',
    title: 'Closing: decisions, owners & next steps',
    zone: 'closure',
    duration: closingMin,
    notes: 'Read back decisions, confirm owners and dates, quick Plus/Delta.',
  });

  const totalMinutes = items.reduce((s, it) => s + it.duration, 0);
  return { items, totalMinutes, compressed, overBy: Math.max(0, totalMinutes - targetMin) };
}

// ---------------------------------------------------------------------------
// Step completion & readiness
// ---------------------------------------------------------------------------

export function stepCompletion(ws: WorkspaceSnapshot): Record<SetupStepId, boolean> {
  const b = ws.brief;
  const q = ws.agenda.question.trim();
  return {
    purpose: Boolean(ws.agenda.title.trim()) && q.split(/\s+/).length >= 5 && b.goal !== null,
    people: Boolean(ws.agenda.participants.trim()) && b.hasOutsiders !== null,
    outcomes: b.outcomes.length > 0 && Boolean(ws.pdfMeta.decisionRule.trim()),
    methods: b.shortlist.length >= 2,
    agenda: ws.agenda.items.some((it) => it.type === 'sat'),
    ready: assessReadiness(ws).every((c) => c.ok || !c.essential),
  };
}

export interface ReadinessCheck {
  id: string;
  label: string;
  ok: boolean;
  hint: string;
  step: SetupStepId;
  essential: boolean;
}

export function assessReadiness(ws: WorkspaceSnapshot): ReadinessCheck[] {
  const b = ws.brief;
  const q = ws.agenda.question.trim();
  const diag = analyzeAgenda(ws.agenda);
  const agendaTechIds = new Set(ws.agenda.items.map((i) => i.techId).filter(Boolean) as string[]);
  const zones = new Set(ws.agenda.items.filter((i) => i.type === 'sat').map((i) => i.zone));
  const uncountered = b.roomRisks.filter((r) => !RISK_COUNTERS[r].some((id) => agendaTechIds.has(id)));
  const rule = ws.pdfMeta.decisionRule.trim();
  const needsSponsor = /sponsor|recommendation/i.test(rule);

  return [
    {
      id: 'question',
      label: 'One open focal question is written',
      ok: q.split(/\s+/).length >= 5 && q.endsWith('?'),
      hint: 'Write it as an open question ending with “?”.',
      step: 'purpose',
      essential: true,
    },
    {
      id: 'decider',
      label: 'Everyone knows who decides and how',
      ok: rule !== '' && (!needsSponsor || b.sponsor.trim() !== ''),
      hint: needsSponsor ? 'Name the person who decides (the sponsor).' : 'Choose a decision rule.',
      step: 'outcomes',
      essential: true,
    },
    {
      id: 'outcomes',
      label: 'The expected outputs are named',
      ok: b.outcomes.length > 0,
      hint: 'Pick at least one outcome.',
      step: 'outcomes',
      essential: true,
    },
    {
      id: 'diamond',
      label: 'The agenda opens up before it narrows down',
      ok: zones.has('divergent') && (zones.has('convergent') || zones.has('closure')),
      hint: 'Add one technique to open up and one to narrow down or close.',
      step: 'methods',
      essential: true,
    },
    {
      id: 'pacing',
      label: 'No more than 90 minutes without a break',
      ok: diag.maxConsecutiveWork <= 90,
      hint: `Longest stretch is ${diag.maxConsecutiveWork} min — add a break.`,
      step: 'agenda',
      essential: true,
    },
    {
      id: 'fits',
      label: 'The agenda fits the time you have',
      ok: diag.totalMinutes <= b.durationMin + 10,
      hint: `Agenda runs ${diag.totalMinutes} min for a ${b.durationMin} min slot.`,
      step: 'agenda',
      essential: true,
    },
    {
      id: 'risks',
      label: 'Each expected group dynamic has a counter-technique',
      ok: uncountered.length === 0,
      hint:
        uncountered.length > 0
          ? `Nothing counters: ${uncountered.map((r) => RISK_OPTIONS.find((o) => o.id === r)?.title.toLowerCase()).join(', ')}.`
          : '',
      step: 'methods',
      essential: false,
    },
    {
      id: 'outsiders',
      label: 'Someone from outside the team can challenge assumptions',
      ok: b.hasOutsiders === true,
      hint: 'Consider inviting one or two outsiders.',
      step: 'people',
      essential: false,
    },
    {
      id: 'success',
      label: 'You know what success looks like',
      ok: b.successLooksLike.trim().length > 10,
      hint: 'Describe success in one or two sentences.',
      step: 'outcomes',
      essential: false,
    },
  ];
}

export function materialsFor(ws: WorkspaceSnapshot, techniques: Technique[]): string[] {
  const seen = new Set<string>();
  for (const it of ws.agenda.items) {
    const t = it.techId ? techniques.find((x) => x.id === it.techId) : undefined;
    if (t) seen.add(`${t.name}: ${t.materials}`);
  }
  return [...seen];
}

// ---------------------------------------------------------------------------
// Coach helpers
// ---------------------------------------------------------------------------

/** Compact description of the workshop for the coach. */
export function summarizeForCoach(ws: WorkspaceSnapshot, techniques: Technique[]) {
  const b = ws.brief;
  return {
    title: ws.agenda.title,
    organisation: ws.pdfMeta.org,
    context: b.context,
    goal: b.goal,
    focalQuestion: ws.agenda.question,
    participants: ws.agenda.participants,
    groupSize: b.groupSize,
    format: b.format,
    roomRisks: b.roomRisks,
    hasOutsiders: b.hasOutsiders,
    sponsor: b.sponsor,
    decisionRule: ws.pdfMeta.decisionRule,
    outcomes: b.outcomes,
    successLooksLike: b.successLooksLike,
    durationMin: b.durationMin,
    shortlist: b.shortlist.map((id) => techniques.find((t) => t.id === id)?.name ?? id),
    agenda: ws.agenda.items.map((i) => `${i.title} (${i.duration}m)`),
  };
}

/** Validate and apply one coach suggestion. Returns null when it cannot be applied. */
export function applySuggestion(
  ws: WorkspaceSnapshot,
  s: Pick<CoachSuggestion, 'field' | 'value'>,
  techniques: Technique[]
): WorkspaceSnapshot | null {
  const value = s.value.trim();
  if (!value) return null;
  const brief = ws.brief;
  switch (s.field) {
    case 'title':
      return { ...ws, agenda: { ...ws.agenda, title: value } };
    case 'focalQuestion':
      return { ...ws, agenda: { ...ws.agenda, question: value } };
    case 'participants':
      return { ...ws, agenda: { ...ws.agenda, participants: value } };
    case 'context':
      return { ...ws, brief: { ...brief, context: value } };
    case 'sponsor':
      return { ...ws, brief: { ...brief, sponsor: value } };
    case 'successLooksLike':
      return { ...ws, brief: { ...brief, successLooksLike: value } };
    case 'decisionRule':
      return { ...ws, pdfMeta: { ...ws.pdfMeta, decisionRule: value } };
    case 'goal': {
      const g = GOAL_OPTIONS.find((o) => o.id === value);
      return g ? { ...ws, brief: { ...brief, goal: g.id } } : null;
    }
    case 'outcome': {
      const o = OUTCOME_OPTIONS.find((x) => x.id === value);
      if (!o) return null;
      return brief.outcomes.includes(o.id) ? ws : { ...ws, brief: { ...brief, outcomes: [...brief.outcomes, o.id] } };
    }
    case 'roomRisk': {
      const r = RISK_OPTIONS.find((x) => x.id === value);
      if (!r) return null;
      return brief.roomRisks.includes(r.id) ? ws : { ...ws, brief: { ...brief, roomRisks: [...brief.roomRisks, r.id] } };
    }
    case 'addTechnique': {
      if (!techniques.some((t) => t.id === value)) return null;
      return brief.shortlist.includes(value) ? ws : { ...ws, brief: { ...brief, shortlist: [...brief.shortlist, value] } };
    }
    case 'removeTechnique':
      return { ...ws, brief: { ...brief, shortlist: brief.shortlist.filter((id) => id !== value) } };
    default:
      return null;
  }
}

/** Human-readable label for a suggestion, e.g. "Add technique: Premortem Analysis". */
export function describeSuggestion(s: Pick<CoachSuggestion, 'field' | 'value'>, techniques: Technique[]): string {
  const techName = (id: string) => techniques.find((t) => t.id === id)?.name ?? id;
  switch (s.field) {
    case 'title':
      return 'Workshop title';
    case 'focalQuestion':
      return 'Focal question';
    case 'participants':
      return 'Who is in the room';
    case 'context':
      return 'Background';
    case 'sponsor':
      return 'Decision owner';
    case 'successLooksLike':
      return 'What success looks like';
    case 'decisionRule':
      return 'Decision rule';
    case 'goal':
      return `Goal: ${GOAL_OPTIONS.find((g) => g.id === s.value)?.title ?? s.value}`;
    case 'outcome':
      return `Add outcome: ${OUTCOME_OPTIONS.find((o) => o.id === s.value)?.title ?? s.value}`;
    case 'roomRisk':
      return `Add group risk: ${RISK_OPTIONS.find((o) => o.id === s.value)?.title ?? s.value}`;
    case 'addTechnique':
      return `Add technique: ${techName(s.value)}`;
    case 'removeTechnique':
      return `Remove technique: ${techName(s.value)}`;
    default:
      return 'Suggestion';
  }
}

/**
 * Built-in coach used when the AI service is unavailable: asks the step's guiding
 * questions in order, one at a time.
 */
export function offlineCoachTurn(step: SetupStepId, history: CoachMessage[], makeId: () => string): CoachMessage {
  const script = OFFLINE_COACH_SCRIPT[step];
  const askedHere = history.filter((m) => m.role === 'coach' && m.step === step && m.offline).length;
  if (askedHere < script.length) {
    const q = script[askedHere];
    return {
      id: makeId(),
      role: 'coach',
      step,
      text: q.text,
      insight: q.insight,
      quickReplies: q.quickReplies,
      offline: true,
    };
  }
  return {
    id: makeId(),
    role: 'coach',
    step,
    text: 'That covers my questions for this step. Look back at your answers — does anything change what you filled in on the left? When you are happy, move on to the next step.',
    offline: true,
  };
}

// ---------------------------------------------------------------------------
// Focal question coaching
// ---------------------------------------------------------------------------

export interface QuestionCheck {
  label: string;
  ok: boolean;
  tip: string;
}

const CLOSED_STARTS = /^(should|is|are|can|could|do|does|did|will|would|shall|has|have)\b/i;
const OPEN_STARTS = /^(what|how|which|why|where|when|who|in what|to what)\b/i;

/** Simple, explainable checks on a draft focal question. */
export function assessFocalQuestion(q: string): QuestionCheck[] {
  const text = q.trim();
  const words = text ? text.split(/\s+/).length : 0;
  return [
    {
      label: 'It is a question',
      ok: text.endsWith('?'),
      tip: 'End with a question mark — a topic is not a question.',
    },
    {
      label: 'It is open, not yes/no',
      ok: OPEN_STARTS.test(text) && !CLOSED_STARTS.test(text),
      tip: 'Start with What, How, Which or Why. Yes/no questions split the room into camps.',
    },
    {
      label: 'Right length (8–30 words)',
      ok: words >= 8 && words <= 30,
      tip: words < 8 ? 'Add the time frame or what you need to learn.' : 'Shorten it so people can remember it.',
    },
    {
      label: 'Does not presume a solution',
      ok: !/\b(how (do|can|should) we (fix|implement|roll out|convince|get them to))\b/i.test(text),
      tip: '“How do we fix/implement X” assumes X is the answer. Ask about causes or options first.',
    },
  ];
}
