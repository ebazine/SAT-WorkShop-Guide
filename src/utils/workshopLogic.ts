import type {
  AchRating,
  AchState,
  AgendaItem,
  AgendaZoneId,
  DiamondZoneId,
  Technique,
  WizardConfig,
  WorkshopAgenda,
  WorkspaceSnapshot,
} from '../types/workshop';

export const ACH_CYCLE: AchRating[] = ['0', '+', '++', '-', '--', 'N/A'];

export interface AchAnalysisResult {
  scores: number[];
  minScore: number;
  maxScore: number;
  leaders: string[];
  diagnosticRowCount: number;
  excludedRowCount: number;
  rowDiagnosticity: boolean[];
}

/**
 * Computes ACH inconsistency penalties (lower penalty = stronger survivor),
 * row diagnosticity, and tentative leading hypotheses while respecting
 * sensitivity-excluded rows.
 */
export function evaluateAch(ach: AchState): AchAnalysisResult {
  const scores = ach.hypotheses.map((_, colIdx) => {
    let penalty = 0;
    for (const row of ach.evidence) {
      if (row.excluded) continue;
      const rating = row.ratings[colIdx];
      if (rating === '-') penalty += 1;
      if (rating === '--') penalty += 2;
    }
    return penalty;
  });

  const rowDiagnosticity = ach.evidence.map((row) => {
    const activeRatings = row.ratings.filter((r) => r !== 'N/A');
    return new Set(activeRatings).size > 1;
  });

  const minScore = scores.length > 0 ? Math.min(...scores) : 0;
  const maxScore = scores.length > 0 ? Math.max(...scores) : 0;
  const leaders = ach.hypotheses.filter((_, idx) => scores[idx] === minScore);
  const diagnosticRowCount = rowDiagnosticity.filter((d, i) => d && !ach.evidence[i].excluded).length;
  const excludedRowCount = ach.evidence.filter((row) => row.excluded).length;

  return {
    scores,
    minScore,
    maxScore,
    leaders,
    diagnosticRowCount,
    excludedRowCount,
    rowDiagnosticity,
  };
}

export function cycleAchRating(current: AchRating): AchRating {
  const idx = ACH_CYCLE.indexOf(current);
  return ACH_CYCLE[(idx + 1) % ACH_CYCLE.length];
}

export function formatMinutes(totalMin: number): string {
  const safe = Math.max(0, Math.round(totalMin));
  if (safe < 60) return `${safe} min`;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return m === 0 ? `${h} hr` : `${h}h ${m}m`;
}

export function addMinutesToClock(startHHMM: string, offsetMin: number): string {
  const parts = (startHHMM || '09:00').split(':');
  const rawH = parseInt(parts[0], 10);
  const rawM = parseInt(parts[1], 10);
  const baseH = Number.isFinite(rawH) ? rawH : 9;
  const baseM = Number.isFinite(rawM) ? rawM : 0;
  const base = baseH * 60 + baseM;
  const total = (((base + Math.round(offsetMin)) % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** ACH penalties are stored as positive counts; show them as negatives without a "-0". */
export function formatPenalty(score: number): string {
  return score === 0 ? '0' : `−${score}`;
}

function clockToMinutes(hhmm: string): number | null {
  const [h, m] = (hhmm || '').split(':').map((x) => parseInt(x, 10));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

export interface ScheduleDrift {
  /** Positive = behind schedule, negative = ahead, 0 = within the active module's slot. */
  minutes: number;
  status: 'ahead' | 'ontime' | 'behind';
  plannedEndClock: string;
  projectedEndClock: string;
}

/**
 * Compare the wall clock with the planned slot of the module the facilitator is running.
 * Returns null when "now" is nowhere near the workshop window (e.g. preparing the day before).
 */
export function computeScheduleDrift(
  agenda: WorkshopAgenda,
  activeIdx: number,
  nowMinutes: number
): ScheduleDrift | null {
  const start = clockToMinutes(agenda.startTime);
  if (start === null || agenda.items.length === 0) return null;
  const idx = Math.max(0, Math.min(activeIdx, agenda.items.length - 1));
  const total = agenda.items.reduce((s, it) => s + it.duration, 0);
  if (nowMinutes < start - 30 || nowMinutes > start + total + 90) return null;
  const offset = agenda.items.slice(0, idx).reduce((s, it) => s + it.duration, 0);
  const slotStart = start + offset;
  const slotEnd = slotStart + agenda.items[idx].duration;
  let minutes = 0;
  if (nowMinutes > slotEnd) minutes = Math.round(nowMinutes - slotEnd);
  else if (nowMinutes < slotStart) minutes = -Math.round(slotStart - nowMinutes);
  const status = minutes > 0 ? 'behind' : minutes < 0 ? 'ahead' : 'ontime';
  return {
    minutes,
    status,
    plannedEndClock: addMinutesToClock(agenda.startTime, total),
    projectedEndClock: addMinutesToClock(agenda.startTime, total + minutes),
  };
}

export function zoneLabel(zone: AgendaZoneId): string {
  switch (zone) {
    case 'divergent':
      return 'Divergent';
    case 'groan':
      return 'Groan Zone';
    case 'convergent':
      return 'Convergent';
    case 'closure':
      return 'Closure';
    case 'break':
      return 'Break';
  }
}

export interface AgendaDiagnosticWarning {
  type: 'warn' | 'ok';
  text: string;
}

export interface AgendaDiagnostics {
  totalMinutes: number;
  workMinutes: number;
  endClock: string;
  maxConsecutiveWork: number;
  zoneTotals: Record<DiamondZoneId, number>;
  zonePercentages: Record<DiamondZoneId, number>;
  warnings: AgendaDiagnosticWarning[];
}

export function analyzeAgenda(agenda: WorkshopAgenda): AgendaDiagnostics {
  const totalMinutes = agenda.items.reduce((sum, item) => sum + item.duration, 0);
  const endClock = addMinutesToClock(agenda.startTime, totalMinutes);

  const zoneTotals: Record<DiamondZoneId, number> = {
    divergent: 0,
    groan: 0,
    convergent: 0,
    closure: 0,
  };

  let workMinutes = 0;
  let maxConsecutiveWork = 0;
  let currentStreak = 0;

  for (const item of agenda.items) {
    if (item.type === 'break' || item.zone === 'break') {
      currentStreak = 0;
    } else {
      currentStreak += item.duration;
      if (currentStreak > maxConsecutiveWork) maxConsecutiveWork = currentStreak;
      if (item.zone in zoneTotals) {
        zoneTotals[item.zone as DiamondZoneId] += item.duration;
        workMinutes += item.duration;
      }
    }
  }

  const zonePercentages: Record<DiamondZoneId, number> = {
    divergent: workMinutes > 0 ? Math.round((zoneTotals.divergent / workMinutes) * 100) : 0,
    groan: workMinutes > 0 ? Math.round((zoneTotals.groan / workMinutes) * 100) : 0,
    convergent: workMinutes > 0 ? Math.round((zoneTotals.convergent / workMinutes) * 100) : 0,
    closure: workMinutes > 0 ? Math.round((zoneTotals.closure / workMinutes) * 100) : 0,
  };

  const warnings: AgendaDiagnosticWarning[] = [];
  if (maxConsecutiveWork > 90) {
    warnings.push({
      type: 'warn',
      text: `Biological Logistics Alert: ${maxConsecutiveWork} consecutive minutes without a break. Insert a 10–15 min break every 60–90 minutes.`,
    });
  } else if (totalMinutes > 0) {
    warnings.push({
      type: 'ok',
      text: `Pacing Healthy: Longest stretch without a break is ${maxConsecutiveWork} min.`,
    });
  }

  if (workMinutes > 0 && zoneTotals.divergent === 0) {
    warnings.push({
      type: 'warn',
      text: 'Missing Divergence: Add 1-2-4-All, Starbursting, or Outside-In to prevent Premature Closure.',
    });
  }
  if (workMinutes > 0 && zoneTotals.closure === 0 && zoneTotals.convergent === 0) {
    warnings.push({
      type: 'warn',
      text: 'Missing Convergence / Closure: Add Premortem, Force Field, Indicators, or Gradients of Agreement.',
    });
  }
  if (workMinutes >= 120 && zoneTotals.groan === 0) {
    warnings.push({
      type: 'warn',
      text: 'No Groan Zone Integration: Consider adding Key Assumptions Check, ACH, or Red Hat to surface competing mental models.',
    });
  }

  return {
    totalMinutes,
    workMinutes,
    endClock,
    maxConsecutiveWork,
    zoneTotals,
    zonePercentages,
    warnings,
  };
}

export interface GradientsReadout {
  totalVotes: number;
  strongSupportCount: number;
  strongSupportPct: number;
  blocksCount: number;
  status: 'empty' | 'blocked' | 'ready' | 'needs-refinement';
  message: string;
}

export function evaluateGradients(
  votes: [number, number, number, number, number]
): GradientsReadout {
  const totalVotes = votes.reduce((s, v) => s + v, 0);
  if (totalVotes === 0) {
    return {
      totalVotes: 0,
      strongSupportCount: 0,
      strongSupportPct: 0,
      blocksCount: 0,
      status: 'empty',
      message: 'Click any gradient level above to record simultaneous participant votes.',
    };
  }
  const strongSupportCount = votes[0] + votes[1];
  const strongSupportPct = Math.round((strongSupportCount / totalVotes) * 100);
  const blocksCount = votes[4];

  if (blocksCount > 0) {
    return {
      totalVotes,
      strongSupportCount,
      strongSupportPct,
      blocksCount,
      status: 'blocked',
      message: `${blocksCount} Block(s) detected — reopen inquiry and surface core interests before closing.`,
    };
  }
  if (strongSupportPct >= 75) {
    return {
      totalVotes,
      strongSupportCount,
      strongSupportPct,
      blocksCount: 0,
      status: 'ready',
      message: 'Strong enough for sustainable closure. Confirm 30-day action owners.',
    };
  }
  return {
    totalVotes,
    strongSupportCount,
    strongSupportPct,
    blocksCount: 0,
    status: 'needs-refinement',
    message:
      'Notable lukewarm support — ask 3s and 4s what specific adjustment would move them to a 2.',
  };
}

export function generateTailoredAgendaItems(
  config: Pick<WizardConfig, 'goal' | 'duration' | 'groupSize' | 'roomRisk'>,
  techniques: Technique[],
  idPrefix = 'wiz'
): AgendaItem[] {
  const items: AgendaItem[] = [];
  const addT = (id: string, customDur?: number, customNote?: string) => {
    const t = techniques.find((x) => x.id === id);
    if (!t) return;
    items.push({
      uid: `${idPrefix}_${items.length}_${id}`,
      type: 'sat',
      techId: t.id,
      title: t.name,
      zone: t.zone,
      duration: customDur ?? t.duration,
      notes: customNote ?? t.summary,
    });
  };
  const addBrk = (minutes = 15, label = 'Biological Break (Light, Air & Coffee)') => {
    items.push({
      uid: `${idPrefix}_brk_${items.length}`,
      type: 'break',
      title: label,
      zone: 'break',
      duration: minutes,
      notes: 'Strict cognitive reset every 60–90 minutes (Fitzpatrick).',
    });
  };

  if (config.roomRisk === 'dominance') {
    addT(
      'ngt',
      25,
      'Selected to neutralize dominant voices via silent cards & anonymous 4-3-2-1 voting.'
    );
  } else {
    addT(
      'ls-124all',
      15,
      'Magical Question + 1-2-4-All so 100% of voices engage before any anchoring.'
    );
  }

  const { goal, duration, groupSize, roomRisk } = config;

  if (goal === 'strategy') {
    if (duration <= 90) {
      addT('outside-in', 20);
      addT('kac', 25);
      addT('pcff', 20);
      addT('kaner-gradients', 10);
    } else if (duration <= 210) {
      addT('outside-in', 30);
      addT('kac', 35);
      addBrk(15);
      if (roomRisk === 'groupthink') addT('premortem', 40);
      else addT('alt-futures', 45);
      addT('force-field', 35);
      addT('kaner-gradients', 15);
    } else {
      if (groupSize === 'large') addT('world-cafe', 45);
      else addT('outside-in', 40);
      addT('kac', 40);
      addBrk(15);
      addT('alt-futures', 65);
      addBrk(45, 'Lunch & Biological Reset');
      addT('gs-hownowwow', 30);
      addT('premortem', 40);
      addBrk(15);
      addT('bowtie', 35);
      addT('kaner-gradients', 15);
    }
  } else if (goal === 'diagnosis') {
    if (duration <= 90) {
      addT('circleboarding', 20);
      addT('ach', 45);
      addT('indicators', 10);
    } else if (duration <= 210) {
      addT('cluster-brainstorming', 25);
      addT('kac', 30);
      addBrk(15);
      if (roomRisk === 'deception') addT('deception-detection', 30);
      addT('ach', 65);
      addT('self-critique', 25);
    } else {
      addT('chronologies', 35);
      addT('kac', 40);
      addBrk(15);
      if (roomRisk === 'deception') addT('deception-detection', 40);
      else addT('argument-mapping', 40);
      addBrk(45, 'Lunch & Reset');
      addT('ach', 80);
      addBrk(15);
      addT('self-critique', 35);
      addT('indicators', 35);
    }
  } else if (goal === 'stresstest') {
    if (duration <= 90) {
      addT('ls-triz', 20);
      addT('premortem', 35);
      addT('bowtie', 20);
    } else if (duration <= 210) {
      addT('ls-triz', 25);
      addT('kac', 35);
      addBrk(15);
      addT('premortem', 40);
      addT('bowtie', 40);
      addT('indicators', 30);
    } else {
      addT('starbursting', 30);
      addT('ls-triz', 30);
      addBrk(15);
      addT('kac', 40);
      addBrk(45, 'Lunch & Reset');
      addT('premortem', 45);
      addT('bowtie', 45);
      addBrk(15);
      addT('self-critique', 35);
      addT('indicators', 35);
    }
  } else if (goal === 'alignment') {
    if (duration <= 90) {
      if (roomRisk === 'deadlock') addT('adversarial-collab', 35);
      else addT('red-hat', 35);
      addT('gs-hownowwow', 25);
      addT('kaner-gradients', 15);
    } else if (duration <= 210) {
      if (groupSize === 'large') addT('world-cafe', 45);
      else addT('kaner-fishbowl', 40);
      if (roomRisk === 'deadlock') addT('adversarial-collab', 40);
      else addT('red-hat', 40);
      addBrk(15);
      addT('ls-troika', 30);
      addT('kaner-gradients', 15);
    } else {
      addT('world-cafe', 50);
      addBrk(15);
      addT('kaner-fishbowl', 40);
      addT('adversarial-collab', 45);
      addBrk(45, 'Lunch & Reset');
      addT('red-hat', 40);
      addT('gs-hownowwow', 30);
      addBrk(15);
      addT('force-field', 35);
      addT('kaner-gradients', 15);
    }
  } else if (goal === 'foresight') {
    if (duration <= 90) {
      addT('futures-wheel', 25);
      addT('cone-of-plausibility', 35);
      addT('indicators', 15);
    } else if (duration <= 210) {
      addT('outside-in', 30);
      addT('futures-wheel', 35);
      addBrk(15);
      addT('alt-futures', 65);
      addT('opportunities-incubator', 35);
    } else {
      addT('outside-in', 40);
      addT('futures-wheel', 40);
      addBrk(15);
      addT('kac', 40);
      addBrk(45, 'Lunch & Reset');
      addT('alt-futures', 80);
      addBrk(15);
      addT('opportunities-incubator', 40);
      addT('indicators', 35);
    }
  } else {
    if (duration <= 90) {
      addT('kac', 25);
      addT('pcff', 30);
      addT('kaner-gradients', 15);
    } else {
      addT('swot-match', 40);
      addT('kac', 35);
      addBrk(15);
      addT('pcff', 35);
      addT('force-field', 40);
      addT('kaner-gradients', 15);
    }
  }

  return items;
}

export function buildAgendaMarkdown(agenda: WorkshopAgenda, meta: WorkspaceSnapshot['pdfMeta']): string {
  let elapsed = 0;
  const lines = [
    `# ${agenda.title}`,
    `**Organization:** ${meta.org} | **Facilitator:** ${meta.facilitator} | **Date:** ${meta.date}`,
    `**Focal Question:** ${agenda.question}`,
    `**Group Size:** ${agenda.participants} | **Decision Rule:** ${meta.decisionRule}`,
    '',
    '## Run-of-Show',
  ];
  agenda.items.forEach((it, idx) => {
    const start = addMinutesToClock(agenda.startTime, elapsed);
    elapsed += it.duration;
    const end = addMinutesToClock(agenda.startTime, elapsed);
    lines.push(`${idx + 1}. **${start}–${end} · ${it.title}** (${it.duration}m) [${zoneLabel(it.zone)}]`);
    if (it.notes) lines.push(`   - ${it.notes}`);
  });
  return lines.join('\n');
}

export function buildFullSynthesisMarkdown(ws: WorkspaceSnapshot): string {
  const achResult = evaluateAch(ws.ach);
  const lines = [
    buildAgendaMarkdown(ws.agenda, ws.pdfMeta),
    ...(ws.pdfMeta.bluf ? ['', '## BLUF — Bottom Line Up Front', ws.pdfMeta.bluf] : []),
    '',
    '## 1. Key Assumptions Check (KAC)',
    ...ws.kac.map(
      (k) => `- **[${k.status.toUpperCase()}]** ${k.text}${k.opposite ? ` *(If opposite: ${k.opposite})*` : ''}`
    ),
    '',
    '## 2. Analysis of Competing Hypotheses (ACH)',
    `**Question:** ${ws.ach.title}`,
    `**Tentative Leader:** ${achResult.leaders.join(' / ')} (Inconsistency Penalty: ${formatPenalty(achResult.minScore)})`,
    ...ws.ach.evidence.map(
      (e) => `- ${e.excluded ? '[EXCLUDED] ' : ''}${e.text} → [${e.ratings.join(' / ')}]`
    ),
    '',
    '## 3. Premortem & Fragility',
    `**Plan:** ${ws.premortem.plan}`,
    ...[...ws.premortem.items]
      .sort((a, b) => b.votes - a.votes)
      .map(
        (p) =>
          `- **(${p.votes} dots · ${p.fragility})** ${p.cause} | Fix: ${p.fix || 'TBD'} | Signpost: ${p.signpost || 'TBD'}`
      ),
    '',
    '## 4. 2×2 Alternative Futures',
    ...ws.futures.quadrants.map((q) => `- **${q.title}**: ${q.story} | Signposts: ${q.signposts}`),
    `- **No-Regret Actions:** ${ws.futures.noRegret}`,
    '',
    '## 5. How-Now-Wow & Gradients of Agreement',
    ...ws.convergence.hnw.map((h) => `- **[${h.bucket.toUpperCase()}]** ${h.text}`),
    `- **Gradients Votes (1–5):** ${ws.convergence.gradVotes.join(' / ')} on "${ws.convergence.gradProposal}"`,
    '',
    '## 6. Bowtie Analysis',
    `**Event (${ws.bowtie.mode}):** ${ws.bowtie.event}`,
    ...ws.bowtie.left.map((l) => `- Cause: ${l.cause} → Barrier: ${l.barrier || 'GAP'}`),
    ...ws.bowtie.right.map((r) => `- Consequence: ${r.consequence} → Recovery: ${r.barrier || 'GAP'}`),
    '',
    '## 7. Pros-Cons-Faults-and-Fixes',
    `**Option:** ${ws.pcff.proposal}`,
    ...ws.pcff.pros.map((p) => `- PRO: ${p.pro} | FAULT: ${p.fault || 'Unchallenged'}`),
    ...ws.pcff.cons.map((c) => `- CON: ${c.con} | FIX: ${c.fix || 'TBD'}`),
    '',
    '## 8. Indicators & Signposts Tracker',
    ...ws.indicators.map(
      (ind) =>
        `- **[${ind.status.toUpperCase()}]** ${ind.signal} *(Scenario: ${ind.scenario} · Owner: ${ind.owner || 'Unassigned'} · ${ind.cadence})* → Trigger: ${ind.triggerAction || 'TBD'}`
    ),
    '',
    '## 9. Keep · Develop · Stop · Start',
    ...(ws.retro.prompt ? [`**Focus:** ${ws.retro.prompt}`] : []),
    ...(['keep', 'develop', 'stop', 'start'] as const).flatMap((col) =>
      [...ws.retro.cards]
        .filter((c) => c.column === col)
        .sort((a, b) => b.votes - a.votes)
        .map(
          (c) =>
            `- **[${col.toUpperCase()}]** ${c.text} *(${c.votes} dot${c.votes === 1 ? '' : 's'}${c.owner ? ` · Owner: ${c.owner}` : ''})*`
        )
    ),
    '',
    '## 10. Parking Lot & Actions',
    ...ws.parkingLot.map(
      (p) => `- [${p.done ? 'x' : ' '}] **${p.tag}**${p.owner ? ` (${p.owner})` : ''}: ${p.text}`
    ),
  ];
  return lines.join('\n');
}
