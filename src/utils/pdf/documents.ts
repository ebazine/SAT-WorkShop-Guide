import { GROAN_SITUATIONS } from '../../data/referenceData';
import { TECHNIQUE_GUIDES } from '../../data/techniqueGuides';
import { EFFORT_LABELS, TECHNIQUE_INSIGHTS } from '../../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../../data/techniques';
import type { AchRating, AgendaZoneId, Technique, WorkspaceSnapshot } from '../../types/workshop';
import { buildPrepChecklist } from '../facilitatorTools';
import { addMinutesToClock, evaluateAch, evaluateGradients, formatMinutes, zoneLabel } from '../workshopLogic';
import { COLORS, PdfKit, TONES, ZONE_COLORS, pdfSafe, type RGB, type TableCell, type Tone } from './kit';

export interface BuiltPdf {
  kit: PdfKit;
  filename: string;
}

const PHASE_NAME: Record<AgendaZoneId, string> = {
  divergent: 'Open up',
  groan: 'Groan zone',
  convergent: 'Narrow down',
  closure: 'Close',
  break: 'Break',
};

export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return iso || '';
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${Number(m[3])} ${months[Number(m[2]) - 1] ?? ''} ${m[1]}`;
}

function totalMinutes(ws: WorkspaceSnapshot): number {
  return ws.agenda.items.reduce((s, i) => s + i.duration, 0);
}

function subtitle(...parts: Array<string | undefined>): string {
  return parts.filter((p) => p && pdfSafe(p).trim()).join('   ·   ');
}

function agendaTimeline(kit: PdfKit, ws: WorkspaceSnapshot): void {
  const a = ws.agenda;
  kit.timeline(
    a.items.map((i) => ({ title: i.title, minutes: i.duration, zone: i.zone })),
    a.startTime || '09:00',
    (m) => addMinutesToClock(a.startTime || '09:00', m)
  );
}

function runOfShowRows(ws: WorkspaceSnapshot, withNotes: boolean): TableCell[][] {
  const a = ws.agenda;
  let t = 0;
  return a.items.map((it) => {
    const s = addMinutesToClock(a.startTime, t);
    t += it.duration;
    const e = addMinutesToClock(a.startTime, t);
    return [
      { text: `${s} – ${e}`, bold: true },
      { text: it.title, sub: withNotes ? it.notes : undefined, bold: true },
      { text: PHASE_NAME[it.zone], dot: ZONE_COLORS[it.zone].fill },
      { text: String(it.duration), align: 'center' },
    ];
  });
}

// ---------------------------------------------------------------------------
// Facilitator packet
// ---------------------------------------------------------------------------

export function buildFacilitatorPacket(ws: WorkspaceSnapshot): BuiltPdf {
  const a = ws.agenda;
  const m = ws.pdfMeta;
  const total = totalMinutes(ws);
  const kit = new PdfKit({ docTitle: `${a.title || 'Workshop'} — Facilitator packet`, org: m.org, author: m.facilitator });

  kit.coverBand({
    kicker: 'Facilitator packet',
    title: a.title || 'Untitled workshop',
    subtitle: subtitle(m.org, formatDate(m.date)),
    diamond: true,
  });
  kit.keyValues(
    [
      ['Date', formatDate(m.date)],
      ['Time', a.items.length ? `${a.startTime} – ${addMinutesToClock(a.startTime, total)}  (${formatMinutes(total)})` : ''],
      ['Facilitator', m.facilitator],
      ['Participants', a.participants],
      ['Decision owner', ws.brief.sponsor],
      ['Decision rule', m.decisionRule],
    ],
    { cols: 3 }
  );
  if (a.question.trim()) kit.callout(a.question, { tone: 'brand', title: 'Focal question', size: 13, style: 'bold' });
  if (ws.brief.successLooksLike.trim()) kit.callout(ws.brief.successLooksLike, { tone: 'emerald', title: 'What success looks like' });

  if (a.items.length) {
    kit.section('The day at a glance', { intro: 'Each block is sized by its length and coloured by its phase in the diamond.', keep: 90 });
    agendaTimeline(kit, ws);

    kit.section('Run of show', { keep: 120 });
    kit.table(
      [
        { header: 'Time', width: 0.17 },
        { header: 'Module & facilitator focus', width: 0.53 },
        { header: 'Phase', width: 0.19 },
        { header: 'Min', width: 0.11, align: 'center' },
      ],
      runOfShowRows(ws, true),
      { zebra: false, rowFill: (i) => (a.items[i]?.type === 'break' ? COLORS.panel : undefined) }
    );

    const prep = buildPrepChecklist(a, SAT_TECHNIQUES);
    if (prep.materials.length > 0) {
      kit.section('Room & materials packing list', {
        intro: 'Auto-consolidated from the techniques in your agenda so everything is in the room before participants arrive.',
        keep: 100,
      });
      kit.table(
        [
          { header: 'Supply / setup item', width: 0.52 },
          { header: 'Needed for', width: 0.48 },
        ],
        prep.materials.map((item) => [
          { text: `[ ]  ${item.label}`, bold: true },
          { text: item.usedBy.join(', ') },
        ]),
        { zebra: true }
      );
    }
  }

  if (ws.roster && ws.roster.rounds.length > 0 && ws.roster.participants.length > 0) {
    const pById = new Map(ws.roster.participants.map((p) => [p.id, p]));
    const roleTags: Record<string, string> = {
      host: 'Host',
      reporter: 'Reporter',
      challenger: 'Challenger',
      scribe: 'Scribe',
      timekeeper: 'Timer',
    };
    kit.section('Breakout room assignments', {
      intro: `${ws.roster.participants.filter((p) => p.present).length} checked-in participants across ${ws.roster.rounds.length} planned breakout round(s).`,
      keep: 100,
    });
    for (const rd of ws.roster.rounds) {
      kit.subheading(`${rd.title}`, { meta: `${rd.durationMin} min`, keep: 90 });
      kit.table(
        [
          { header: 'Room / table', width: 0.24 },
          { header: 'Assigned prompt', width: 0.28 },
          { header: 'Members & table roles', width: 0.48 },
        ],
        rd.groups.map((g) => {
          const members = g.memberIds
            .map((id) => {
              const p = pById.get(id);
              if (!p) return null;
              let microTag = '';
              if (g.roleAssignments) {
                for (const [rKey, holderId] of Object.entries(g.roleAssignments)) {
                  if (holderId === p.id) {
                    microTag = ` [${roleTags[rKey] ?? rKey}]`;
                    break;
                  }
                }
              } else if (g.reporterId === p.id) {
                microTag = ' [Reporter]';
              }
              return `${p.name}${microTag}${p.team ? ` (${p.team})` : ''}`;
            })
            .filter(Boolean)
            .join(', ');
          return [
            { text: g.name, sub: g.location || undefined, bold: true },
            { text: g.topic || '—' },
            { text: members || 'Unassigned' },
          ];
        }),
        { zebra: true }
      );
    }
  }

  const techs = [...new Set(a.items.map((i) => i.techId).filter(Boolean) as string[])]
    .map((id) => SAT_TECHNIQUES.find((t) => t.id === id))
    .filter((t): t is Technique => Boolean(t));
  if (techs.length) {
    kit.newPage();
    kit.section('Facilitation scripts', {
      intro: 'One script per technique in the agenda: what to prepare, how to run it step by step, and what usually goes wrong.',
    });
    techs.forEach((tech, idx) => {
      if (idx > 0) {
        kit.space(10);
        kit.stroke(COLORS.line, 0.6);
        if (kit.remaining > 260) kit.doc.line(kit.mx, kit.y, kit.mx + kit.cw, kit.y);
        kit.space(12);
      }
      kit.ensure(240);
      techniqueBody(kit, tech, { compact: true });
    });
  }

  kit.section('Rescue scripts for difficult moments', {
    intro: 'Words you can borrow when the room gets stuck. Read them once before the session.',
  });
  kit.cards(
    GROAN_SITUATIONS.slice(0, 6).map((g) => ({
      eyebrow: g.badge,
      title: g.title,
      body: g.script,
      footer: g.followup ? `Then: ${g.followup}` : undefined,
      tone: 'brand' as Tone,
      accent: 'left' as const,
    })),
    { cols: 1, gap: 10 }
  );

  return { kit, filename: 'SAT_Facilitator_Packet.pdf' };
}

function techniqueBody(kit: PdfKit, tech: Technique, o: { compact: boolean }): void {
  const insight = TECHNIQUE_INSIGHTS[tech.id];
  kit.subheading(tech.name, { meta: `${tech.duration} min`, keep: 160 });
  kit.chipsFlow(
    [
      { text: tech.methodology, tone: 'brand' },
      { text: PHASE_NAME[tech.zone], tone: ZONE_COLORS[tech.zone].tone },
      { text: tech.groupSize, tone: 'slate' },
    ],
    10
  );
  if (insight && o.compact) kit.paragraph(insight.bestFor, { size: 9.6, style: 'italic', color: COLORS.muted, after: 8 });
  kit.keyValues(
    [
      ['Materials', tech.materials],
      ['Biases it counters', tech.biases.join(', ')],
    ],
    { cols: 2, after: 12 }
  );
  kit.eyebrow('Step by step', 'brand');
  kit.steps(tech.steps.map((s) => ({ title: s.title, minutes: s.min, text: s.prompt })));
  if (tech.remoteTip) kit.callout(tech.remoteTip, { tone: 'sky', title: 'Running it online or hybrid', size: 9.4 });
  kit.listBox(tech.pitfalls, { title: 'Watch out for', tone: 'amber' });
}

// ---------------------------------------------------------------------------
// Technique guide (single card)
// ---------------------------------------------------------------------------

export function buildTechniqueGuide(tech: Technique, org: string): BuiltPdf {
  const insight = TECHNIQUE_INSIGHTS[tech.id];
  const guide = TECHNIQUE_GUIDES[tech.id];
  const kit = new PdfKit({ docTitle: `${tech.name} — Technique guide`, org });
  kit.coverBand({
    kicker: `${tech.methodology}  ·  ${tech.family}`,
    title: tech.name,
    subtitle: tech.summary,
    diamond: true,
    highlight: tech.zone,
  });
  kit.chipsFlow([
    { text: `Phase: ${PHASE_NAME[tech.zone]}`, tone: ZONE_COLORS[tech.zone].tone },
    { text: `${tech.duration} min`, tone: 'slate' },
    { text: tech.groupSize, tone: 'slate' },
  ]);
  if (tech.hybridOrigins?.length && guide?.hybridRationale) {
    kit.callout(
      `${tech.hybridOrigins.join(' + ')} — ${guide.hybridRationale}`,
      { tone: 'brand', title: 'Why this hybrid works', size: 10.2 }
    );
  }
  if (guide) {
    kit.section('Overview & when to use it', { keep: 120 });
    guide.overview.split('\n\n').forEach((para) => {
      kit.paragraph(para, { size: 9.8, color: COLORS.body, after: 8 });
    });
    kit.callout(guide.whenToUse, { tone: 'slate', title: 'When to deploy & deliverables', size: 9.8 });
  }
  if (insight) {
    kit.callout(insight.bestFor, { tone: 'brand', title: 'Best for', size: 11.2, style: 'bold' });
    kit.cards(
      [
        { title: 'Strengths', bullets: insight.strengths, tone: 'emerald', fill: 'soft' },
        { title: 'Limitations', bullets: insight.limitations, tone: 'amber', fill: 'soft' },
      ],
      { cols: 2 }
    );
    kit.listBox(insight.avoidWhen, { title: 'Avoid it when', tone: 'rose' });
    kit.keyValues(
      [
        ['Preparation', EFFORT_LABELS.prep[insight.prep - 1]],
        ['Facilitation', EFFORT_LABELS.skill[insight.skill - 1]],
        ['Room energy', EFFORT_LABELS.energy[insight.energy - 1]],
      ],
      { cols: 3 }
    );
    const alts = insight.alternatives
      .map((alt) => ({ alt, t: SAT_TECHNIQUES.find((x) => x.id === alt.id) }))
      .filter((x) => x.t);
    if (alts.length) {
      kit.eyebrow('Try instead', 'brand');
      kit.cards(
        alts.map(({ alt, t }) => ({ title: t!.name, body: `If ${alt.when}.`, tone: 'brand' as Tone, accent: 'left' as const })),
        { cols: 2 }
      );
    }
  }
  kit.section('How to run it', { keep: 160 });
  if (guide) {
    const names = (ids: string[]) =>
      ids
        .map((id) => SAT_TECHNIQUES.find((t) => t.id === id)?.name)
        .filter(Boolean)
        .join(', ');
    kit.keyValues(
      [
        ['Sequence position', guide.sequence.position],
        ['Feeds from', names(guide.sequence.upstream) || 'Workshop opener (no prerequisite)'],
        ['Hands off to', names(guide.sequence.downstream) || 'Workshop closing step'],
        ['Artifact handoff', guide.sequence.handoffNote],
      ],
      { cols: 2, after: 10 }
    );
  }
  kit.keyValues(
    [
      ['Materials', tech.materials],
      ['Strategy kernel', tech.rumelt],
      ['Biases it counters', tech.biases.join(', ')],
      ['Group size', tech.groupSize],
    ],
    { cols: 2 }
  );
  kit.steps(tech.steps.map((s) => ({ title: s.title, minutes: s.min, text: s.prompt })));
  if (tech.remoteTip) kit.callout(tech.remoteTip, { tone: 'sky', title: 'Running it online or hybrid' });
  kit.listBox(tech.pitfalls, { title: 'Common pitfalls and fixes', tone: 'amber' });

  if (guide) {
    const ex = guide.workedExample;
    kit.section('Full worked example', {
      intro: ex.title,
      keep: 180,
    });
    kit.paragraph(ex.context, { size: 9.8, color: COLORS.body, after: 8 });
    kit.keyValues([['Room setup', ex.roomSetup]], { cols: 1, after: 8 });
    kit.callout(ex.focalQuestion, { tone: 'brand', title: 'Focal question on the wall', size: 10.5, style: 'bold' });
    kit.eyebrow(ex.artifactTitle, 'brand');
    kit.table(
      [
        { header: 'Wall / board item', width: 0.32 },
        { header: 'Sample participant output', width: 0.68 },
      ],
      ex.walkthrough.map((w) => [{ text: w.label, bold: true }, w.content])
    );
    kit.callout(ex.outcome, { tone: 'emerald', title: 'Decision & outcome', size: 10 });
  }

  return { kit, filename: `Technique_Guide_${tech.id}.pdf` };
}

// ---------------------------------------------------------------------------
// Participant workbook
// ---------------------------------------------------------------------------

function worksheetHeader(kit: PdfKit, n: number, title: string, instructions: string): void {
  kit.newPage();
  kit.section(title, { number: n, intro: instructions, keep: 0 });
}

function blankGrid(
  kit: PdfKit,
  columns: Array<{ header: string; width: number; sub?: string }>,
  rows: number,
  rowH: number,
  decorate?: (col: number, x: number, y: number, w: number, h: number) => void
): void {
  const widths = columns.map((c) => c.width * kit.cw);
  const headLines = columns.map((c, i) => kit.split(c.header, 8.2, widths[i] - 14, 'bold'));
  const subLines = columns.map((c, i) => (c.sub ? kit.clampLines(c.sub, 7.4, widths[i] - 14, 3) : []));
  const headH = Math.max(...columns.map((_, i) => headLines[i].length * 8.2 * 1.3 + (subLines[i].length ? 3 + subLines[i].length * 7.4 * 1.35 : 0))) + 16;
  const avail = kit.bottom - kit.y - headH;
  const n = Math.max(1, Math.min(rows, Math.floor(avail / rowH)));
  const h = headH + n * rowH;
  kit.roundRect(kit.mx, kit.y, kit.cw, h, 6, COLORS.white, COLORS.lineStrong, 0.8);
  kit.fill(COLORS.brandSoft);
  kit.doc.roundedRect(kit.mx + 0.4, kit.y + 0.4, kit.cw - 0.8, headH, 6, 6, 'F');
  kit.doc.rect(kit.mx + 0.4, kit.y + headH - 6, kit.cw - 0.8, 6, 'F');
  let x = kit.mx;
  columns.forEach((_, i) => {
    let cy = kit.y + 8;
    cy += kit.drawLines(headLines[i], x + 7, cy, widths[i] - 14, { size: 8.2, style: 'bold', color: TONES.brand.text, leading: 1.3 });
    if (subLines[i].length) kit.drawLines(subLines[i], x + 7, cy + 3, widths[i] - 14, { size: 7.4, color: COLORS.muted, leading: 1.35 });
    x += widths[i];
  });
  kit.stroke(COLORS.lineStrong, 0.6);
  for (let r = 0; r < n; r += 1) {
    const ry = kit.y + headH + r * rowH;
    kit.doc.line(kit.mx, ry, kit.mx + kit.cw, ry);
    let cx = kit.mx;
    columns.forEach((_, ci) => {
      decorate?.(ci, cx, ry, widths[ci], rowH);
      cx += widths[ci];
    });
  }
  let vx = kit.mx;
  widths.slice(0, -1).forEach((w) => {
    vx += w;
    kit.stroke(COLORS.lineStrong, 0.6);
    kit.doc.line(vx, kit.y, vx, kit.y + h);
  });
  kit.y += h + 14;
}

function writingBox(kit: PdfKit, x: number, y: number, w: number, h: number, label: string, tone: Tone, hint?: string): void {
  const t = TONES[tone];
  kit.roundRect(x, y, w, h, 6, COLORS.white, t.line, 0.9);
  kit.roundRect(x, y, w, 22, 6, t.soft);
  kit.fill(t.soft);
  kit.doc.rect(x, y + 16, w, 6, 'F');
  kit.setFont(8.2, 'bold', t.text);
  kit.doc.text(kit.ellipsize(label, 8.2, w - 16, 'bold'), x + 8, y + 14);
  if (hint) {
    kit.setFont(7.2, 'normal', COLORS.muted);
    kit.doc.text(kit.ellipsize(hint, 7.2, w - 16), x + 8, y + 34);
  }
  kit.ruledLines(x + 8, y + (hint ? 40 : 24), w - 16, h - (hint ? 40 : 24), 19);
}

export function buildParticipantWorkbook(ws: WorkspaceSnapshot): BuiltPdf {
  const a = ws.agenda;
  const m = ws.pdfMeta;
  const kit = new PdfKit({ docTitle: `${a.title || 'Workshop'} — Participant workbook`, org: m.org });

  kit.coverBand({
    kicker: 'Participant workbook',
    title: a.title || 'Our workshop',
    subtitle: subtitle(m.org, formatDate(m.date)),
    diamond: true,
  });
  if (a.question.trim()) kit.callout(a.question, { tone: 'brand', title: 'The question we work on today', size: 13.5, style: 'bold' });
  kit.keyValues(
    [
      ['How we decide', m.decisionRule],
      ['Who decides', ws.brief.sponsor],
      ['Facilitator', m.facilitator],
    ],
    { cols: 3 }
  );
  kit.section('How we work together', { keep: 120 });
  kit.cards(
    [
      { eyebrow: 'Rule 1', title: 'Inquiry over advocacy', body: 'We test ideas and evidence on the wall, never each other.' },
      { eyebrow: 'Rule 2', title: 'Silent first, social second', body: 'Write your own thoughts on cards before the group discusses.' },
      { eyebrow: 'Rule 3', title: 'One idea per card', body: 'Short and big enough to read from two metres away.' },
      { eyebrow: 'Rule 4', title: 'The groan zone is normal', body: 'Discomfort means different views are being worked through.' },
    ].map((c) => ({ ...c, tone: 'brand' as Tone, accent: 'left' as const })),
    { cols: 2, gap: 10 }
  );
  if (a.items.length) {
    kit.section('Today’s agenda', { keep: 120 });
    kit.table(
      [
        { header: 'Time', width: 0.2 },
        { header: 'Session', width: 0.55 },
        { header: 'Phase', width: 0.25 },
      ],
      runOfShowRows(ws, false).map((r) => r.slice(0, 3)),
      { zebra: false, rowFill: (i) => (a.items[i]?.type === 'break' ? COLORS.panel : undefined) }
    );
  }
  if (kit.remaining > 150) {
    kit.space(8);
    const h = Math.min(kit.remaining - 4, 260);
    writingBox(kit, kit.mx, kit.y, kit.cw, h, 'Before we start: what do I want to get out of today?', 'brand', 'One or two sentences. We come back to this at the close.');
    kit.y += h + 10;
  }

  // Worksheet 1: KAC
  worksheetHeader(
    kit,
    1,
    'Key Assumptions Check',
    'List the beliefs that must be true for the plan to work. Rate each one, then note what would happen if the opposite were true.'
  );
  kit.chipsFlow([
    { text: 'S = Solid: well supported', tone: 'emerald' },
    { text: 'C = Caveated: true with conditions', tone: 'amber' },
    { text: 'F = Fragile: shaky or untested', tone: 'rose' },
  ]);
  blankGrid(
    kit,
    [
      { header: 'Assumption', width: 0.44, sub: 'Something we take for granted' },
      { header: 'Rating', width: 0.16, sub: 'Circle one' },
      { header: 'If the opposite were true…', width: 0.4, sub: 'What would change for us?' },
    ],
    10,
    52,
    (col, x, y, w, h) => {
      if (col !== 1) return;
      const labels: Array<[string, Tone]> = [
        ['S', 'emerald'],
        ['C', 'amber'],
        ['F', 'rose'],
      ];
      const step = w / 3;
      labels.forEach(([l, tone], i) => {
        const cx = x + step * i + step / 2;
        kit.stroke(TONES[tone].line, 1);
        kit.fill(COLORS.white);
        kit.doc.circle(cx, y + h / 2, 9, 'FD');
        kit.setFont(8, 'bold', TONES[tone].text);
        kit.doc.text(l, cx, y + h / 2 + 2.8, { align: 'center' });
      });
    }
  );

  // Worksheet 2: ACH
  const hyps = ws.ach.hypotheses.filter((h) => pdfSafe(h).trim()).slice(0, 5);
  const named = hyps.length >= 2 && !hyps.every((h) => /^H\d+:\s*Hypothesis \d+$/i.test(h.trim()));
  const hypCols = named ? hyps : ['', '', '', ''];
  worksheetHeader(
    kit,
    2,
    'Competing explanations (ACH)',
    'Work across one row at a time: rate how each piece of evidence fits each explanation. The explanation with the fewest minuses survives — look for evidence that disproves, not proves.'
  );
  kit.chipsFlow([
    { text: '++  fits strongly', tone: 'emerald' },
    { text: '+  fits', tone: 'emerald' },
    { text: '0  neutral', tone: 'slate' },
    { text: '-  does not fit', tone: 'rose' },
    { text: '--  contradicts', tone: 'rose' },
  ]);
  const hw = 0.64 / hypCols.length;
  blankGrid(
    kit,
    [
      { header: 'Evidence or assumption', width: 0.36, sub: 'One fact, observation or gap per row' },
      ...hypCols.map((h, i) => ({
        header: `H${i + 1}`,
        width: hw,
        sub: h ? h.replace(/^H\d+:\s*/, '') : 'Explanation:',
      })),
    ],
    16,
    40
  );

  // Worksheet 3: Premortem
  worksheetHeader(
    kit,
    3,
    'Premortem',
    'Imagine it is 18 months from now and the plan has failed badly. Write down why it failed, what would have prevented it, and the early warning sign we should watch.'
  );
  {
    const gap = 14;
    const boxH = Math.min(196, (kit.bottom - kit.y - gap * 2) / 3);
    for (let i = 0; i < 3; i += 1) {
      const y = kit.y;
      const half = (kit.cw - 12) / 2;
      writingBox(kit, kit.mx, y, kit.cw, boxH * 0.42, `Failure cause ${i + 1}`, 'rose', 'It failed because…');
      writingBox(kit, kit.mx, y + boxH * 0.42 + 8, half, boxH * 0.58 - 8, 'Preventive fix', 'emerald');
      writingBox(kit, kit.mx + half + 12, y + boxH * 0.42 + 8, half, boxH * 0.58 - 8, 'Early warning sign', 'amber');
      kit.y = y + boxH + gap;
    }
  }

  // Worksheet 4: 2x2 futures
  worksheetHeader(
    kit,
    4,
    'Alternative futures (2×2)',
    'Name the two most important and most uncertain forces on the axes. Give each of the four worlds a name, a short story and two or three early signs it is arriving.'
  );
  {
    const axisX = ws.futures.axisX.trim() || 'Uncertainty A';
    const axisY = ws.futures.axisY.trim() || 'Uncertainty B';
    const top = kit.y + 16;
    const left = kit.mx + 22;
    const gridW = kit.cw - 22;
    const noRegretH = 110;
    const gridH = Math.min(gridW * 0.9, kit.bottom - top - noRegretH - 40);
    const qw = (gridW - 10) / 2;
    const qh = (gridH - 10) / 2;
    const quads: Array<[string, Tone, number, number]> = [
      ['World A', 'amber', 0, 0],
      ['World B', 'brand', 1, 0],
      ['World C', 'teal', 0, 1],
      ['World D', 'emerald', 1, 1],
    ];
    quads.forEach(([label, tone, cx, cy]) => {
      writingBox(kit, left + cx * (qw + 10), top + cy * (qh + 10), qw, qh, `${label}:  ________________`, tone, 'Story and early signs');
    });
    kit.setFont(8, 'bold', COLORS.muted);
    kit.doc.text(kit.ellipsize(`${axisY}  (low → high)`.replace('→', '->'), 8, gridH - 10, 'bold'), kit.mx + 8, top + gridH, { angle: 90 });
    kit.doc.text(kit.ellipsize(`${axisX}  (low -> high)`, 8, gridW, 'bold'), left + gridW / 2, top - 6, { align: 'center' });
    kit.y = top + gridH + 18;
    writingBox(kit, kit.mx, kit.y, kit.cw, noRegretH, 'No-regret moves: actions that help in all four worlds', 'slate');
    kit.y += noRegretH + 10;
  }

  // Worksheet 5: Bowtie
  worksheetHeader(
    kit,
    5,
    'Bowtie',
    'Write the risk (or opportunity) in the centre. On the left: what could cause it and what would prevent it. On the right: what would follow and what would limit the damage.'
  );
  {
    const top = kit.y + 4;
    const knotW = 116;
    const gapX = 24;
    const wingW = (kit.cw - knotW - gapX * 2) / 2;
    const boxH = Math.min(150, (kit.bottom - top - 24) / 3 - 12);
    for (let i = 0; i < 3; i += 1) {
      const by = top + i * (boxH + 12);
      writingBox(kit, kit.mx, by, wingW, boxH, `Cause ${i + 1}`, 'amber', 'Barrier that prevents it:');
      writingBox(kit, kit.mx + wingW + gapX * 2 + knotW, by, wingW, boxH, `Consequence ${i + 1}`, 'brand', 'Barrier that limits it:');
      kit.stroke(COLORS.lineStrong, 1);
      kit.doc.line(kit.mx + wingW, by + boxH / 2, kit.mx + wingW + gapX, top + (boxH * 3 + 24) / 2);
      kit.doc.line(kit.mx + wingW + gapX + knotW, top + (boxH * 3 + 24) / 2, kit.mx + wingW + gapX * 2 + knotW, by + boxH / 2);
    }
    const kh = 150;
    const ky = top + (boxH * 3 + 24) / 2 - kh / 2;
    const kx = kit.mx + wingW + gapX;
    kit.roundRect(kx, ky, knotW, kh, 10, TONES.rose.soft, TONES.rose.solid, 1.2);
    kit.setFont(8.2, 'bold', TONES.rose.text);
    kit.doc.text('RISK / OPPORTUNITY', kx + knotW / 2, ky + 16, { align: 'center' });
    kit.ruledLines(kx + 10, ky + 22, knotW - 20, kh - 26, 19);
    kit.y = top + boxH * 3 + 24 + 12;
  }

  // Worksheet 6: Keep / Develop / Stop / Start
  worksheetHeader(
    kit,
    6,
    'Keep · Develop · Stop · Start',
    'Reflect on how we work. One thought per line; we will collect them on the wall and dot-vote.'
  );
  {
    const top = kit.y;
    const w = (kit.cw - 12) / 2;
    const h = (kit.bottom - top - 12) / 2;
    const boxes: Array<[string, string, Tone]> = [
      ['Keep', 'Works well and should stay', 'emerald'],
      ['Develop', 'Works, but needs strengthening', 'brand'],
      ['Stop', 'Costs more than it gives', 'rose'],
      ['Start', 'A new practice to try', 'amber'],
    ];
    boxes.forEach(([label, hint, tone], i) => {
      writingBox(kit, kit.mx + (i % 2) * (w + 12), top + Math.floor(i / 2) * (h + 12), w, h, label, tone, hint);
    });
    kit.y = kit.bottom;
  }

  // Notes page with a dot grid
  kit.newPage();
  kit.section('Notes', { keep: 0 });
  kit.fill(COLORS.lineStrong);
  for (let y = kit.y + 6; y < kit.bottom - 4; y += 16) {
    for (let x = kit.mx + 4; x < kit.mx + kit.cw; x += 16) kit.doc.circle(x, y, 0.7, 'F');
  }

  return { kit, filename: 'SAT_Participant_Workbook.pdf' };
}

// ---------------------------------------------------------------------------
// Synthesis report
// ---------------------------------------------------------------------------

const RATING_STYLE: Record<AchRating, { fill?: RGB; color: RGB }> = {
  '++': { fill: [209, 250, 229], color: TONES.emerald.text },
  '+': { fill: [236, 253, 245], color: TONES.emerald.text },
  '0': { color: COLORS.muted },
  '-': { fill: [255, 228, 230], color: TONES.rose.text },
  '--': { fill: [254, 205, 211], color: TONES.rose.text },
  'N/A': { fill: COLORS.panel, color: COLORS.faint },
};

export function buildSynthesisReport(ws: WorkspaceSnapshot): BuiltPdf {
  const a = ws.agenda;
  const m = ws.pdfMeta;
  const kit = new PdfKit({ docTitle: `${a.title || 'Workshop'} — Synthesis report`, org: m.org, author: m.facilitator });
  kit.coverBand({
    kicker: 'Workshop synthesis report',
    title: a.title || 'Workshop',
    subtitle: subtitle(m.org, formatDate(m.date), m.facilitator ? `Facilitated by ${m.facilitator}` : undefined),
    diamond: true,
  });
  if (m.bluf.trim()) kit.callout(m.bluf, { tone: 'brand', title: 'Bottom line up front', size: 11.5 });

  const ach = evaluateAch(ws.ach);
  const achUsed = ws.ach.evidence.length > 0;
  const leaderIdx = achUsed ? ach.scores.indexOf(ach.minScore) : -1;
  const fragile = ws.kac.filter((k) => k.status === 'fragile').length;
  const catastrophic = ws.premortem.items.filter((p) => p.fragility === 'catastrophic').length;
  const openActions = ws.parkingLot.filter((p) => !p.done).length;
  const tiles: Array<{ value: string; label: string; sub?: string; tone?: Tone }> = [];
  if (ws.kac.length) tiles.push({ value: String(ws.kac.length), label: 'Assumptions tested', sub: `${fragile} fragile`, tone: 'amber' });
  if (achUsed && leaderIdx >= 0)
    tiles.push({
      value: ach.leaders.length > 1 ? `${ach.leaders.length} tied` : `H${leaderIdx + 1}`,
      label: 'Leading explanation',
      sub: ach.leaders.length > 1 ? 'No single survivor yet' : ws.ach.hypotheses[leaderIdx].replace(/^H\d+:\s*/, ''),
      tone: 'emerald',
    });
  if (ws.premortem.items.length) tiles.push({ value: String(ws.premortem.items.length), label: 'Failure risks found', sub: `${catastrophic} catastrophic`, tone: 'rose' });
  if (ws.parkingLot.length) tiles.push({ value: String(openActions), label: 'Open actions', sub: `${ws.parkingLot.length - openActions} done`, tone: 'brand' });
  if (tiles.length) kit.statTiles(tiles);

  let n = 0;
  const next = () => (n += 1);

  if (a.question.trim() || ws.kac.length) {
    kit.section('Focal question and key assumptions', { number: next() });
    if (a.question.trim()) kit.callout(a.question, { tone: 'brand', title: 'Focal question', size: 11.5, style: 'bold' });
    if (ws.kac.length) {
      const order = { fragile: 0, caveated: 1, solid: 2 } as const;
      const tone = { fragile: 'rose', caveated: 'amber', solid: 'emerald' } as const;
      kit.table(
        [
          { header: 'Rating', width: 0.16 },
          { header: 'Assumption', width: 0.44 },
          { header: 'If the opposite were true', width: 0.4 },
        ],
        [...ws.kac]
          .sort((x, y) => order[x.status] - order[y.status])
          .map((k) => [{ text: '', chip: { text: k.status[0].toUpperCase() + k.status.slice(1), tone: tone[k.status] } }, k.text, k.opposite || '—'])
      );
    }
  }

  if (achUsed) {
    kit.section('Competing explanations (ACH)', {
      number: next(),
      intro: 'Scores count how much evidence contradicts each explanation. The lowest score is the strongest survivor.',
    });
    if (ws.ach.title.trim()) kit.paragraph(ws.ach.title, { size: 10.5, style: 'bold', color: COLORS.ink, after: 10 });
    const maxScore = Math.max(...ach.scores, 1);
    kit.hbars(
      ws.ach.hypotheses.map((h, i) => ({
        label: h,
        value: ach.scores[i],
        display: ach.scores[i] === 0 ? '0' : `-${ach.scores[i]}`,
        tone: ach.scores[i] === ach.minScore ? 'emerald' : ach.scores[i] === maxScore ? 'rose' : 'slate',
        strong: ach.scores[i] === ach.minScore,
      })),
      { max: maxScore }
    );
    const hw = 0.58 / Math.max(1, ws.ach.hypotheses.length);
    kit.table(
      [{ header: 'Evidence', width: 0.42 }, ...ws.ach.hypotheses.map((_, i) => ({ header: `H${i + 1}`, width: hw, align: 'center' as const }))],
      ws.ach.evidence.map((ev) => [
        { text: ev.text, color: ev.excluded ? COLORS.faint : COLORS.ink, sub: ev.excluded ? 'Excluded from scoring' : undefined },
        ...ws.ach.hypotheses.map((_, i) => {
          const r = (ev.ratings[i] ?? '0') as AchRating;
          const st = RATING_STYLE[r] ?? RATING_STYLE['0'];
          return { text: r, bold: true, color: ev.excluded ? COLORS.faint : st.color, fill: ev.excluded ? undefined : st.fill, align: 'center' as const };
        }),
      ]),
      { zebra: false }
    );
  }

  if (ws.premortem.items.length) {
    kit.section('Premortem: how the plan could fail', { number: next() });
    if (ws.premortem.plan.trim()) kit.paragraph(`Plan tested: ${ws.premortem.plan}`, { size: 9.8, color: COLORS.muted, after: 10 });
    kit.table(
      [
        { header: 'Dots', width: 0.08, align: 'center' },
        { header: 'Why it failed', width: 0.34 },
        { header: 'Impact', width: 0.16 },
        { header: 'Preventive fix', width: 0.23 },
        { header: 'Warning sign', width: 0.19 },
      ],
      [...ws.premortem.items]
        .sort((x, y) => y.votes - x.votes)
        .map((p) => [
          { text: String(p.votes), bold: true, align: 'center' },
          { text: p.cause, bold: true },
          { text: '', chip: { text: p.fragility === 'catastrophic' ? 'Catastrophic' : 'Recoverable', tone: p.fragility === 'catastrophic' ? 'rose' : 'amber' } },
          p.fix || '—',
          p.signpost || '—',
        ])
    );
  }

  const quadsUsed = ws.futures.quadrants.some((q) => q.title.trim() || q.story.trim());
  if (quadsUsed) {
    kit.section('Alternative futures', { number: next() });
    kit.keyValues([
      ['Horizontal axis', ws.futures.axisX],
      ['Vertical axis', ws.futures.axisY],
    ]);
    const qTones: Tone[] = ['amber', 'brand', 'teal', 'emerald'];
    kit.cards(
      ws.futures.quadrants.map((q, i) => ({
        eyebrow: q.label,
        title: q.title || 'Untitled world',
        body: q.story,
        footer: q.signposts ? `Early signs: ${q.signposts}` : undefined,
        tone: qTones[i % 4],
        fill: 'soft' as const,
        accent: 'top' as const,
      })),
      { cols: 2 }
    );
    if (ws.futures.noRegret.trim()) kit.callout(ws.futures.noRegret, { tone: 'emerald', title: 'No-regret moves' });
  }

  const g = ws.convergence;
  const totalVotes = g.gradVotes.reduce((s, v) => s + v, 0);
  if (g.hnw.length || g.gradProposal.trim()) {
    kit.section('Ideas and agreement', { number: next() });
    if (g.hnw.length) {
      const bucket = (b: 'now' | 'how' | 'wow') => g.hnw.filter((h) => h.bucket === b).map((h) => h.text);
      kit.cards(
        [
          { eyebrow: 'Now', title: 'Doable right away', bullets: bucket('now'), tone: 'emerald' as Tone, fill: 'soft' as const },
          { eyebrow: 'How', title: 'Original, but hard', bullets: bucket('how'), tone: 'amber' as Tone, fill: 'soft' as const },
          { eyebrow: 'Wow', title: 'Original and doable', bullets: bucket('wow'), tone: 'brand' as Tone, fill: 'soft' as const },
        ].map((c) => ({ ...c, bullets: c.bullets.length ? c.bullets : ['—'] })),
        { cols: 3, gap: 10 }
      );
    }
    if (g.gradProposal.trim()) {
      kit.subheading('Gradients of agreement', { meta: `${totalVotes} votes`, keep: 90 });
      kit.paragraph(g.gradProposal, { size: 10, style: 'bold', color: COLORS.ink, after: 10 });
      const shades: RGB[] = [
        [5, 150, 105],
        [52, 211, 153],
        [148, 163, 184],
        [251, 146, 60],
        [225, 29, 72],
      ];
      const labels = ['1 Wholehearted', '2 Minor reservations', '3 Lukewarm', '4 Serious concerns', '5 Block'];
      kit.stackedBar(g.gradVotes.map((v, i) => ({ value: v, color: shades[i], label: labels[i] })));
      const read = evaluateGradients(g.gradVotes);
      if (read.status !== 'empty') {
        kit.callout(read.message, { tone: read.status === 'ready' ? 'emerald' : read.status === 'blocked' ? 'rose' : 'amber', size: 9.6 });
      }
    }
  }

  const b = ws.bowtie;
  if (b.event.trim() || b.left.length || b.right.length) {
    kit.section('Bowtie', {
      number: next(),
      intro: 'Causes and the barriers that prevent the event on the left; consequences and the barriers that limit them on the right. Missing barriers are gaps to close.',
    });
    const eventTone: Tone = b.mode === 'opportunity' ? 'emerald' : 'rose';
    const placed = kit.cards(
      [
        {
          eyebrow: 'Causes',
          bullets: b.left.length ? b.left.map((l) => `${l.cause} — barrier: ${l.barrier || 'GAP, none yet'}`) : ['—'],
          tone: 'amber' as Tone,
          accent: 'top' as const,
        },
        {
          eyebrow: b.mode === 'opportunity' ? 'Opportunity' : 'Risk event',
          title: b.event || '—',
          tone: eventTone,
          fill: 'soft' as const,
        },
        {
          eyebrow: 'Consequences',
          bullets: b.right.length ? b.right.map((r) => `${r.consequence} — barrier: ${r.barrier || 'GAP, none yet'}`) : ['—'],
          tone: 'brand' as Tone,
          accent: 'top' as const,
        },
      ],
      { cols: 3, gap: 20 }
    );
    const row = placed[0];
    if (row) {
      const cy = row.y + row.h / 2;
      [row.xs[0] + row.w + 4, row.xs[1] + row.w + 4].forEach((x) => kit.poly([[x, cy - 5], [x + 11, cy], [x, cy + 5]], COLORS.lineStrong));
    }
  }

  const p = ws.pcff;
  if (p.proposal.trim() || p.pros.length || p.cons.length) {
    kit.section('Pros, cons, faults and fixes', { number: next() });
    if (p.proposal.trim()) kit.paragraph(p.proposal, { size: 10.5, style: 'bold', color: COLORS.ink, after: 10 });
    kit.cards(
      [
        {
          eyebrow: 'Pros',
          title: 'What speaks for it',
          bullets: p.pros.length ? p.pros.map((x) => (x.fault ? `${x.pro} — but: ${x.fault}` : x.pro)) : ['—'],
          tone: 'emerald' as Tone,
          fill: 'soft' as const,
        },
        {
          eyebrow: 'Cons',
          title: 'What speaks against it',
          bullets: p.cons.length ? p.cons.map((x) => (x.fix ? `${x.con} — fix: ${x.fix}` : x.con)) : ['—'],
          tone: 'rose' as Tone,
          fill: 'soft' as const,
        },
      ],
      { cols: 2 }
    );
  }

  if (ws.indicators.length) {
    kit.section('Indicators to watch', { number: next() });
    const st = { watching: ['Watching', 'slate'], emerging: ['Emerging', 'amber'], triggered: ['Triggered', 'rose'] } as const;
    kit.table(
      [
        { header: 'Status', width: 0.15 },
        { header: 'Signal', width: 0.37 },
        { header: 'Owner', width: 0.18 },
        { header: 'If it happens', width: 0.3 },
      ],
      ws.indicators.map((ind) => [
        { text: '', chip: { text: st[ind.status][0], tone: st[ind.status][1] } },
        { text: ind.signal, bold: true, sub: ind.scenario },
        { text: ind.owner || 'Unassigned', sub: ind.cadence },
        ind.triggerAction || '—',
      ])
    );
  }

  if (ws.retro.cards.length) {
    kit.section('Keep · Develop · Stop · Start', { number: next() });
    if (ws.retro.prompt.trim()) kit.paragraph(ws.retro.prompt, { size: 10, style: 'bold', color: COLORS.ink, after: 10 });
    const cols: Array<['keep' | 'develop' | 'stop' | 'start', string, Tone]> = [
      ['keep', 'Keep', 'emerald'],
      ['develop', 'Develop', 'brand'],
      ['stop', 'Stop', 'rose'],
      ['start', 'Start', 'amber'],
    ];
    kit.cards(
      cols.map(([id, label, tone]) => {
        const cards = ws.retro.cards.filter((c) => c.column === id).sort((x, y) => y.votes - x.votes);
        return {
          title: label,
          bullets: cards.length ? cards.map((c) => `${c.text}  (${c.votes} dot${c.votes === 1 ? '' : 's'}${c.owner ? `, ${c.owner}` : ''})`) : ['—'],
          tone,
          fill: 'soft' as const,
          accent: 'top' as const,
        };
      }),
      { cols: 2 }
    );
  }

  if (ws.parkingLot.length) {
    kit.section('Actions and parking lot', { number: next() });
    const tagTone: Record<string, Tone> = {
      'Action Item': 'brand',
      'Open Question': 'sky',
      'Parked Topic': 'slate',
      'Signpost / Risk': 'amber',
    };
    kit.table(
      [
        { header: 'Status', width: 0.13 },
        { header: 'Item', width: 0.47 },
        { header: 'Type', width: 0.2 },
        { header: 'Owner', width: 0.2 },
      ],
      [...ws.parkingLot]
        .sort((x, y) => Number(x.done) - Number(y.done))
        .map((it) => [
          { text: '', chip: { text: it.done ? 'Done' : 'Open', tone: it.done ? 'emerald' : 'amber' } },
          { text: it.text, color: it.done ? COLORS.muted : COLORS.ink },
          { text: '', chip: { text: it.tag, tone: tagTone[it.tag] ?? 'slate' } },
          it.owner || '—',
        ])
    );
  }

  if (n === 0 && !m.bluf.trim()) {
    kit.callout('No board content has been captured yet. Run the live boards during the workshop and download this report afterwards.', {
      tone: 'slate',
      title: 'Nothing to report yet',
    });
  }

  return { kit, filename: 'SAT_Workshop_Synthesis_Report.pdf' };
}

// ---------------------------------------------------------------------------
// Wall posters (landscape, no running header/footer)
// ---------------------------------------------------------------------------

function posterFooter(kit: PdfKit, label: string): void {
  kit.fill(COLORS.brand);
  kit.doc.rect(0, kit.H - 10, kit.W, 10, 'F');
  kit.setFont(9, 'bold', COLORS.faint);
  kit.doc.text(kit.ellipsize(label, 9, kit.cw, 'bold'), kit.mx, kit.H - 24);
}

function posterTitle(kit: PdfKit, kicker: string, title: string, size = 38): number {
  kit.setFont(11, 'bold', TONES.brand.solid);
  kit.doc.text(pdfSafe(kicker.toUpperCase()), kit.mx, 62);
  const t = kit.measure(title, kit.cw, { size, style: 'bold', leading: 1.12 });
  kit.drawLines(t.lines, kit.mx, 72, kit.cw, { size, style: 'bold', color: COLORS.ink, leading: 1.12 });
  return 72 + t.height + 22;
}

export function buildWallPosters(ws: WorkspaceSnapshot): BuiltPdf {
  const kit = new PdfKit({ docTitle: 'Room wall posters', org: ws.pdfMeta.org, orientation: 'landscape' });
  const footer = subtitle(ws.pdfMeta.org, ws.agenda.title);
  let first = true;
  const page = () => {
    if (!first) kit.newPage();
    first = false;
    kit.markBare();
  };

  // 1. Focal question
  if (ws.agenda.question.trim()) {
    page();
    kit.fill(COLORS.ink);
    kit.doc.rect(0, 0, kit.W, kit.H, 'F');
    kit.diamond(kit.W - kit.mx - 150, 44, 140, 74, { dark: true });
    kit.setFont(12, 'bold', COLORS.brandMuted);
    kit.doc.text('THE QUESTION WE ARE WORKING ON', kit.mx, 84);
    let size = 40;
    let q = kit.measure(ws.agenda.question, kit.cw, { size, style: 'bold', leading: 1.18 });
    while (q.height > kit.H - 260 && size > 22) {
      size -= 2;
      q = kit.measure(ws.agenda.question, kit.cw, { size, style: 'bold', leading: 1.18 });
    }
    kit.drawLines(q.lines, kit.mx, (kit.H - q.height) / 2 + 10, kit.cw, { size, style: 'bold', color: COLORS.white, leading: 1.18 });
    kit.setFont(10, 'bold', COLORS.faint);
    kit.doc.text(kit.ellipsize(footer, 10, kit.cw, 'bold'), kit.mx, kit.H - 40);
  }

  // 2. Ground rules
  page();
  let y = posterTitle(kit, 'Ground rules', 'How we work together');
  {
    const rules: Array<[string, string]> = [
      ['Hard on the problem, soft on the people', 'Challenge the card, the matrix or the assumption on the wall — never the person who wrote it.'],
      ['It is safe to name a bias', 'Anyone may ask “Are we falling into groupthink?” or “What if the opposite were true?”'],
      ['Silent first, social second', 'Write on your own before we talk, so quiet insights weigh as much as loud ones.'],
      ['Respect our energy', 'Real breaks every 60–90 minutes. Step away from screens and come back on time.'],
    ];
    const gap = 18;
    const w = (kit.cw - gap) / 2;
    const h = (kit.H - 50 - y - gap) / 2;
    rules.forEach(([title, body], i) => {
      const x = kit.mx + (i % 2) * (w + gap);
      const ty = y + Math.floor(i / 2) * (h + gap);
      kit.roundRect(x, ty, w, h, 10, TONES.brand.soft);
      kit.fill(COLORS.brand);
      kit.doc.circle(x + 34, ty + 34, 17, 'F');
      kit.setFont(17, 'bold', COLORS.white);
      kit.doc.text(String(i + 1), x + 34, ty + 34 + 17 * 0.34, { align: 'center' });
      let ts = 22;
      let bs = 16;
      let tm = kit.measure(title, w - 84, { size: ts, style: 'bold', leading: 1.2 });
      let bm = kit.measure(body, w - 84, { size: bs, leading: 1.45 });
      while (tm.height + 10 + bm.height > h - 40 && bs > 11) {
        ts -= 1;
        bs -= 0.75;
        tm = kit.measure(title, w - 84, { size: ts, style: 'bold', leading: 1.2 });
        bm = kit.measure(body, w - 84, { size: bs, leading: 1.45 });
      }
      kit.drawLines(tm.lines, x + 64, ty + 22, w - 84, { size: ts, style: 'bold', color: COLORS.ink, leading: 1.2 });
      kit.drawLines(bm.lines, x + 64, ty + 22 + tm.height + 10, w - 84, { size: bs, color: COLORS.body, leading: 1.45 });
    });
  }
  posterFooter(kit, footer);

  // 3. Groan zone
  page();
  y = posterTitle(kit, 'Where we are', 'Welcome to the groan zone');
  {
    const dw = kit.cw * 0.86;
    const dh = 150;
    const dx = kit.mx + (kit.cw - dw) / 2;
    kit.diamond(dx, y, dw, dh, { highlight: 'groan', labels: true });
    const gx = dx + dw * 0.92 * 0.5;
    kit.setFont(10, 'bold', COLORS.white);
    kit.doc.text('YOU ARE HERE', gx, y + dh / 2 + 3.5, { align: 'center' });
    y += dh + 40;
    const intro = 'When different experts move past business as usual, their mental models collide. Confusion and impatience are not signs of failure — they are the price of building a shared understanding.';
    const im = kit.measure(intro, kit.cw, { size: 14, leading: 1.45 });
    kit.drawLines(im.lines, kit.mx, y, kit.cw, { size: 14, color: COLORS.body, leading: 1.45 });
    y += im.height + 18;
    const tips = [
      ['Paraphrase first', 'Show you understood the other view before you counter it.'],
      ['Ask for evidence', 'Ask what an argument rests on instead of repeating positions.'],
      ['Resist quick fixes', 'Premature agreement produces fragile compromises.'],
    ];
    const gap = 16;
    const w = (kit.cw - gap * 2) / 3;
    const h = Math.max(70, kit.H - 50 - y);
    tips.forEach(([t, body], i) => {
      const x = kit.mx + i * (w + gap);
      kit.roundRect(x, y, w, h, 10, TONES.brand.soft);
      let ts = 19;
      let bs = 14.5;
      let tm = kit.measure(t, w - 36, { size: ts, style: 'bold', leading: 1.2 });
      let bm = kit.measure(body, w - 36, { size: bs, leading: 1.4 });
      while (tm.height + 8 + bm.height > h - 32 && bs > 10) {
        ts -= 1;
        bs -= 0.75;
        tm = kit.measure(t, w - 36, { size: ts, style: 'bold', leading: 1.2 });
        bm = kit.measure(body, w - 36, { size: bs, leading: 1.4 });
      }
      kit.drawLines(tm.lines, x + 18, y + 18, w - 36, { size: ts, style: 'bold', color: TONES.brand.text, leading: 1.2 });
      kit.drawLines(bm.lines, x + 18, y + 18 + tm.height + 8, w - 36, { size: bs, color: COLORS.body, leading: 1.4 });
    });
  }
  posterFooter(kit, footer);

  // 4. Card rules
  page();
  y = posterTitle(kit, 'Writing on cards', 'If they can’t read it from two metres, it doesn’t exist');
  {
    const noteW = kit.cw * 0.36;
    const noteH = Math.min(noteW, kit.H - 60 - y);
    const nx = kit.mx;
    kit.fill([226, 232, 240]);
    kit.doc.roundedRect(nx + 6, y + 6, noteW, noteH, 4, 4, 'F');
    kit.roundRect(nx, y, noteW, noteH, 4, [254, 240, 138]);
    const ex = kit.measure('ONE IDEA. FIVE TO SEVEN WORDS. BLOCK LETTERS.', noteW - 44, { size: 24, style: 'bold', leading: 1.2 });
    kit.drawLines(ex.lines, nx + 22, y + (noteH - ex.height) / 2, noteW - 44, { size: 24, style: 'bold', color: COLORS.ink, leading: 1.2, align: 'center' });
    const rules = [
      'One idea, assumption or question per card.',
      'Five to seven words — a headline, not a paragraph.',
      'Thick dark markers, never ballpoint pens.',
      'Clear block letters everyone can scan.',
    ];
    const rx = nx + noteW + 40;
    const rw = kit.cw - noteW - 40;
    let ry = y + 6;
    rules.forEach((r, i) => {
      kit.fill(COLORS.brand);
      kit.doc.circle(rx + 15, ry + 15, 15, 'F');
      kit.setFont(14, 'bold', COLORS.white);
      kit.doc.text(String(i + 1), rx + 15, ry + 15 + 14 * 0.34, { align: 'center' });
      const rm = kit.measure(r, rw - 48, { size: 17, leading: 1.3 });
      kit.drawLines(rm.lines, rx + 46, ry + 15 - Math.min(rm.height, 17 * 1.3) / 2, rw - 48, { size: 17, color: COLORS.ink, leading: 1.3 });
      ry += Math.max(rm.height, 30) + 26;
    });
  }
  posterFooter(kit, footer);

  // 5. Gradients of agreement
  page();
  y = posterTitle(kit, 'Before we decide', 'How much do you support this?');
  {
    const levels: Array<[string, string, RGB]> = [
      ['Wholehearted', 'I fully support it.', [5, 150, 105]],
      ['Minor reservations', 'Basically I like it.', [52, 211, 153]],
      ['Lukewarm', 'I can live with it.', [148, 163, 184]],
      ['Serious concerns', 'I want to talk more.', [251, 146, 60]],
      ['Block', 'I won’t support it.', [225, 29, 72]],
    ];
    const gap = 12;
    const w = (kit.cw - gap * 4) / 5;
    const h = kit.H - 56 - y;
    levels.forEach(([title, body, c], i) => {
      const x = kit.mx + i * (w + gap);
      kit.roundRect(x, y, w, h, 10, c);
      const tm = kit.measure(title, w - 20, { size: 18, style: 'bold', leading: 1.2 });
      const bm = kit.measure(body, w - 24, { size: 14, leading: 1.35 });
      const numH = 96;
      const block = numH + 14 + tm.height + 10 + bm.height;
      const top = y + Math.max(20, (h - block) / 2);
      kit.setFont(96, 'bold', COLORS.white);
      kit.doc.text(String(i + 1), x + w / 2, top + 96 * 0.72, { align: 'center' });
      kit.drawLines(tm.lines, x + 10, top + numH + 14, w - 20, { size: 18, style: 'bold', color: COLORS.white, leading: 1.2, align: 'center' });
      kit.drawLines(bm.lines, x + 12, top + numH + 14 + tm.height + 10, w - 24, { size: 14, color: COLORS.white, leading: 1.35, align: 'center' });
    });
  }
  posterFooter(kit, footer);

  return { kit, filename: 'SAT_Room_Wall_Posters.pdf' };
}
