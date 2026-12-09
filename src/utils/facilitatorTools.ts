import type { Technique, TechniqueGuide, WorkshopAgenda, WorkspaceSnapshot } from '../types/workshop';
import { addMinutesToClock, formatMinutes, zoneLabel } from './workshopLogic';

export interface PrepTask {
  id: string;
  label: string;
}

export interface MaterialPrepItem {
  id: string;
  label: string;
  usedBy: string[];
}

export interface RemotePrepTip {
  techId: string;
  techName: string;
  tip: string;
}

export interface PrepChecklist {
  core: PrepTask[];
  materials: MaterialPrepItem[];
  remoteTips: RemotePrepTip[];
}

export interface HandoffCue {
  handoffNote: string;
  nextTitle: string | null;
  nextStartClock: string | null;
  nextIsRecommended: boolean;
}

export const CORE_PREFLIGHT_TASKS: PrepTask[] = [
  { id: 'core_q', label: 'Focal question written and visible at top of wall' },
  { id: 'core_out', label: '1–2 independent “outsiders” invited to disrupt groupthink' },
  { id: 'core_mat', label: 'Thick dark markers (6-ft legibility), tape, and timer tested' },
  { id: 'core_rule', label: 'Decision rule agreed with sponsor beforehand' },
];

function slugKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
}

/**
 * Splits a technique's materials string into clean individual supply items while
 * preserving parenthetical qualifiers (e.g. "sticky notes (3 colours)").
 */
function splitMaterials(materialsText: string): string[] {
  const result: string[] = [];
  let buf = '';
  let depth = 0;

  for (let i = 0; i < materialsText.length; i += 1) {
    const ch = materialsText[i];
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;

    if ((ch === ',' || ch === ';') && depth === 0) {
      const cleaned = buf.trim().replace(/^and\s+/i, '').replace(/\.$/, '').trim();
      if (cleaned) result.push(cleaned);
      buf = '';
    } else {
      buf += ch;
    }
  }
  const tail = buf.trim().replace(/^and\s+/i, '').replace(/\.$/, '').trim();
  if (tail) result.push(tail);
  return result;
}

function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Builds a unified, deduplicated Room & Materials Prep Checklist derived from
 * the techniques currently placed in the workshop agenda.
 */
export function buildPrepChecklist(
  agenda: WorkshopAgenda,
  techniques: Technique[]
): PrepChecklist {
  const techById = new Map(techniques.map((t) => [t.id, t]));
  const materialMap = new Map<string, MaterialPrepItem>();
  const remoteSeen = new Set<string>();
  const remoteTips: RemotePrepTip[] = [];

  for (const item of agenda.items) {
    if (!item.techId) continue;
    const tech = techById.get(item.techId);
    if (!tech) continue;

    for (const rawMat of splitMaterials(tech.materials)) {
      const norm = rawMat.toLowerCase().replace(/\s+/g, ' ').trim();
      if (!norm) continue;
      const existing = materialMap.get(norm);
      if (existing) {
        if (!existing.usedBy.includes(tech.name)) {
          existing.usedBy.push(tech.name);
        }
      } else {
        materialMap.set(norm, {
          id: `mat_${slugKey(norm)}`,
          label: capitalizeFirst(rawMat),
          usedBy: [tech.name],
        });
      }
    }

    if (tech.remoteTip?.trim() && !remoteSeen.has(tech.id)) {
      remoteSeen.add(tech.id);
      remoteTips.push({
        techId: tech.id,
        techName: tech.name,
        tip: tech.remoteTip.trim(),
      });
    }
  }

  return {
    core: CORE_PREFLIGHT_TASKS,
    materials: [...materialMap.values()],
    remoteTips,
  };
}

export function formatPackingListMarkdown(
  agenda: WorkshopAgenda,
  techniques: Technique[],
  checked: Record<string, boolean> = {}
): string {
  const list = buildPrepChecklist(agenda, techniques);
  const lines: string[] = [
    `# Room & Materials Prep Checklist — ${agenda.title || 'Workshop'}`,
    '',
    '## Core Pre-Flight Readiness',
    ...list.core.map((t) => `- [${checked[t.id] ? 'x' : ' '}] ${t.label}`),
  ];

  if (list.materials.length > 0) {
    lines.push('', '## Supplies Derived from Agenda');
    for (const m of list.materials) {
      lines.push(`- [${checked[m.id] ? 'x' : ' '}] ${m.label} _(for ${m.usedBy.join(', ')})_`);
    }
  }

  if (list.remoteTips.length > 0) {
    lines.push('', '## Online / Hybrid Adaptation Notes');
    for (const r of list.remoteTips) {
      lines.push(`- **${r.techName}**: ${r.tip}`);
    }
  }

  return lines.join('\n');
}

/**
 * Computes the artifact handoff cue for the active Live Runner module so the
 * facilitator knows exactly what output to carry into the next block.
 */
export function computeHandoffCue(
  agenda: WorkshopAgenda,
  activeIdx: number,
  guides: Record<string, TechniqueGuide>
): HandoffCue | null {
  const activeItem = agenda.items[activeIdx];
  if (!activeItem?.techId) return null;
  const guide = guides[activeItem.techId];
  if (!guide?.sequence?.handoffNote) return null;

  const nextItem = agenda.items[activeIdx + 1] ?? null;
  const offsetAfterActive = agenda.items
    .slice(0, activeIdx + 1)
    .reduce((sum, it) => sum + it.duration, 0);

  const nextIsRecommended = Boolean(
    nextItem?.techId && guide.sequence.downstream.includes(nextItem.techId)
  );

  return {
    handoffNote: guide.sequence.handoffNote,
    nextTitle: nextItem ? nextItem.title : null,
    nextStartClock: nextItem ? addMinutesToClock(agenda.startTime, offsetAfterActive) : null,
    nextIsRecommended,
  };
}

/**
 * Generates a clean, participant-facing pre-read and session invitation.
 * Intentionally omits internal facilitator pitfalls and rescue scripts.
 */
export function buildParticipantInviteText(ws: WorkspaceSnapshot): string {
  const totalMin = ws.agenda.items.reduce((sum, it) => sum + it.duration, 0);
  const startClock = ws.agenda.startTime || '09:00';
  const endClock = addMinutesToClock(startClock, totalMin);
  const title = ws.agenda.title.trim() || 'Workshop Session';
  const lines: string[] = [
    `Subject: Workshop Invitation & Pre-Read — ${title}`,
    '',
    `You are invited to participate in: ${title}`,
  ];

  const metaParts: string[] = [];
  if (ws.pdfMeta.date) metaParts.push(`Date: ${ws.pdfMeta.date}`);
  metaParts.push(`Time: ${startClock} – ${endClock} (${formatMinutes(totalMin)})`);
  if (ws.pdfMeta.org) metaParts.push(`Host: ${ws.pdfMeta.org}`);
  if (ws.pdfMeta.facilitator) metaParts.push(`Facilitator: ${ws.pdfMeta.facilitator}`);
  if (ws.agenda.participants) metaParts.push(`Group: ${ws.agenda.participants}`);
  lines.push('', ...metaParts);

  if (ws.agenda.question.trim()) {
    lines.push('', 'FOCAL QUESTION WE ARE SOLVING TOGETHER', `"${ws.agenda.question.trim()}"`);
  }

  if (ws.brief.successLooksLike.trim()) {
    lines.push('', 'WHAT SUCCESS LOOKS LIKE', ws.brief.successLooksLike.trim());
  }

  if (ws.pdfMeta.decisionRule.trim()) {
    lines.push('', `DECISION RULE: ${ws.pdfMeta.decisionRule.trim()}`);
  }

  if (ws.agenda.items.length > 0) {
    lines.push('', 'SESSION FLOW');
    let elapsed = 0;
    for (const item of ws.agenda.items) {
      const s = addMinutesToClock(startClock, elapsed);
      elapsed += item.duration;
      const e = addMinutesToClock(startClock, elapsed);
      lines.push(`- ${s}–${e} (${item.duration}m) ${item.title} [${zoneLabel(item.zone)}]`);
    }
  }

  lines.push(
    '',
    'HOW TO PREPARE (5 MINUTES BEFORE WE START)',
    '1. Jot down 2–3 assumptions or facts you believe the group must not overlook.',
    '2. Bring one dissenting question or risk you think deserves honest airtime.',
    '3. Plan to arrive on time—we open with silent individual writing so every voice counts.'
  );

  return lines.join('\n');
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsLocalDateTime(
  isoDate: string,
  hhmm: string,
  addMinutes: number
): string {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
  const now = new Date();
  const year = dateMatch ? Number(dateMatch[1]) : now.getFullYear();
  const month = dateMatch ? Number(dateMatch[2]) - 1 : now.getMonth();
  const day = dateMatch ? Number(dateMatch[3]) : now.getDate();

  const [rawH, rawM] = (hhmm || '09:00').split(':').map((x) => parseInt(x, 10));
  const h = Number.isFinite(rawH) ? rawH : 9;
  const m = Number.isFinite(rawM) ? rawM : 0;

  const dt = new Date(Date.UTC(year, month, day, h, m + addMinutes, 0));
  return (
    `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}` +
    `T${pad2(dt.getUTCHours())}${pad2(dt.getUTCMinutes())}00`
  );
}

/**
 * Generates an RFC 5545 .ics calendar invite for the active workshop.
 */
export function buildCalendarIcs(
  ws: WorkspaceSnapshot,
  opts: { uid?: string; dtstamp?: string } = {}
): string {
  const totalMin = Math.max(15, ws.agenda.items.reduce((sum, it) => sum + it.duration, 0));
  const startClock = ws.agenda.startTime || '09:00';
  const dtStart = formatIcsLocalDateTime(ws.pdfMeta.date, startClock, 0);
  const dtEnd = formatIcsLocalDateTime(ws.pdfMeta.date, startClock, totalMin);
  const now = new Date();
  const dtStamp =
    opts.dtstamp ??
    `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(
      now.getUTCHours()
    )}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;

  const title = ws.agenda.title.trim() || 'SAT Workshop Session';
  const uid = opts.uid ?? `${slugKey(title) || 'workshop'}-${dtStart}@sat-workshop-studio`;

  const descParts: string[] = [];
  if (ws.agenda.question.trim()) {
    descParts.push(`Focal Question: ${ws.agenda.question.trim()}`);
  }
  if (ws.pdfMeta.decisionRule.trim()) {
    descParts.push(`Decision Rule: ${ws.pdfMeta.decisionRule.trim()}`);
  }
  if (ws.pdfMeta.facilitator.trim()) {
    descParts.push(`Facilitator: ${ws.pdfMeta.facilitator.trim()}`);
  }
  if (ws.agenda.items.length > 0) {
    descParts.push('');
    descParts.push('Session Flow:');
    let elapsed = 0;
    for (const item of ws.agenda.items) {
      const s = addMinutesToClock(startClock, elapsed);
      elapsed += item.duration;
      const e = addMinutesToClock(startClock, elapsed);
      descParts.push(`- ${s}-${e} (${item.duration}m) ${item.title}`);
    }
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SAT Workshop Studio//Facilitator Command Center//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`,
    ws.pdfMeta.org.trim() ? `LOCATION:${escapeIcsText(ws.pdfMeta.org.trim())}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter((l): l is string => l !== null);

  return `${lines.join('\r\n')}\r\n`;
}
