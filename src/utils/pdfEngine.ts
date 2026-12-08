import { jsPDF } from 'jspdf';
import { GROAN_SITUATIONS } from '../data/referenceData';
import { TECHNIQUE_INSIGHTS } from '../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../data/techniques';
import type { Technique, WorkspaceSnapshot } from '../types/workshop';
import { addMinutesToClock, evaluateAch, formatMinutes, zoneLabel } from './workshopLogic';

function cleanPdfText(str: string): string {
  return String(str || '')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/—/g, ' - ')
    .replace(/–/g, '-')
    .replace(/×/g, 'x')
    .replace(/→/g, '->')
    .replace(/↔/g, '<->')
    .replace(/↕/g, '<->')
    .replace(/™/g, '')
    .replace(/Δ/g, 'Delta')
    .replace(/·/g, '|')
    .replace(/★/g, '*');
}

function createPdfBuilder(docTitle: string, org: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentW = pageW - margin * 2;
  let y = 52;

  return {
    doc,
    pageW,
    pageH,
    margin,
    contentW,
    getY: () => y,
    setY: (val: number) => {
      y = val;
    },
    newPage() {
      doc.addPage();
      y = 52;
    },
    ensure(needed: number) {
      if (y + needed > pageH - 52) {
        doc.addPage();
        y = 52;
      }
    },
    banner(title: string, subtitle: string) {
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(margin, y, contentW, 64, 6, 6, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14.5);
      doc.text(cleanPdfText(title), margin + 16, y + 26, { maxWidth: contentW - 32 });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.2);
      doc.setTextColor(203, 213, 225);
      doc.text(cleanPdfText(subtitle), margin + 16, y + 46, { maxWidth: contentW - 32 });
      y += 80;
      doc.setTextColor(15, 23, 42);
    },
    h2(text: string) {
      this.ensure(28);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(55, 48, 163);
      doc.text(cleanPdfText(text), margin, y);
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 4, margin + contentW, y + 4);
      y += 18;
      doc.setTextColor(15, 23, 42);
    },
    h3(text: string) {
      this.ensure(20);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(cleanPdfText(text), margin, y);
      y += 14;
    },
    para(text: string, size = 9.3, color: [number, number, number] = [51, 65, 85], indent = 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(size);
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(cleanPdfText(text), contentW - indent) as string[];
      lines.forEach((line) => {
        this.ensure(size + 5);
        doc.text(line, margin + indent, y);
        y += size + 4;
      });
      y += 3;
    },
    bullet(text: string, indent = 10) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(cleanPdfText(text), contentW - indent - 10) as string[];
      lines.forEach((line, idx) => {
        this.ensure(14);
        if (idx === 0) doc.text('-', margin + indent, y);
        doc.text(line, margin + indent + 10, y);
        y += 13;
      });
      y += 2;
    },
    metaBox(pairs: [string, string][]) {
      const h = Math.ceil(pairs.length / 2) * 18 + 14;
      this.ensure(h + 8);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, contentW, h, 4, 4, 'FD');
      pairs.forEach((p, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = margin + 12 + col * (contentW / 2);
        const py = y + 18 + row * 18;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(cleanPdfText(p[0] + ':'), x, py);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        doc.text(cleanPdfText(p[1]), x + 68, py, { maxWidth: contentW / 2 - 82 });
      });
      y += h + 14;
    },
    finalize(filename: string) {
      const total = doc.getNumberOfPages();
      for (let i = 1; i <= total; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(cleanPdfText(`${org} | ${docTitle}`), margin, pageH - 24);
        doc.text(`Page ${i} of ${total}`, pageW - margin - 48, pageH - 24);
      }
      doc.save(filename);
    },
  };
}

export function generateFacilitatorPacketPdf(ws: WorkspaceSnapshot): string {
  const a = ws.agenda;
  const pdf = createPdfBuilder('Facilitator Packet', ws.pdfMeta.org);
  const totalMin = a.items.reduce((s, i) => s + i.duration, 0);

  pdf.banner(a.title, `Facilitator Packet | ${ws.pdfMeta.org} | ${ws.pdfMeta.date}`);
  pdf.metaBox([
    ['Facilitator', ws.pdfMeta.facilitator],
    ['Group Size', a.participants],
    [
      'Schedule',
      `${a.startTime || '09:00'} - ${addMinutesToClock(a.startTime, totalMin)} (${formatMinutes(totalMin)})`,
    ],
    ['Decision Rule', ws.pdfMeta.decisionRule],
  ]);

  pdf.h2('Focal Analytic Question');
  pdf.para(a.question, 10.5, [15, 23, 42]);

  pdf.h2('Timed Run-of-Show');
  let t = 0;
  a.items.forEach((it, idx) => {
    const sClock = addMinutesToClock(a.startTime, t);
    t += it.duration;
    const eClock = addMinutesToClock(a.startTime, t);
    pdf.h3(`${idx + 1}. ${sClock}-${eClock} | ${it.title} (${it.duration} min - ${zoneLabel(it.zone)})`);
    if (it.notes) pdf.para(it.notes, 9, [71, 85, 105], 10);
  });

  pdf.h2('Step-by-Step Facilitation Scripts');
  const seen = new Set<string>();
  a.items.forEach((it) => {
    if (!it.techId || seen.has(it.techId)) return;
    seen.add(it.techId);
    const tech = SAT_TECHNIQUES.find((x) => x.id === it.techId);
    if (!tech) return;
    pdf.ensure(85);
    pdf.h3(`${tech.name} [${tech.methodology} | ${tech.duration}m | ${tech.groupSize}]`);
    pdf.para(`Materials: ${tech.materials} | Biases Countered: ${tech.biases.join(', ')}`, 8.5, [100, 116, 139]);
    pdf.para(`Remote / Hybrid Adaptation: ${tech.remoteTip}`, 8.5, [55, 48, 163]);
    tech.steps.forEach((st, i) => pdf.bullet(`Step ${i + 1} (${st.min}m) - ${st.title}: ${st.prompt}`));
    tech.pitfalls.forEach((pf) => pdf.para(`Pitfall Fix: ${pf}`, 8.5, [180, 83, 9], 10));
  });

  pdf.h2('Groan Zone Quick-Rescue Scripts');
  GROAN_SITUATIONS.slice(0, 4).forEach((g) => {
    pdf.h3(`${g.title} (${g.badge})`);
    pdf.para(g.script, 9, [30, 41, 59], 8);
  });

  const filename = 'SAT_Facilitator_Packet.pdf';
  pdf.finalize(filename);
  return filename;
}

export function generateParticipantWorkbookPdf(ws: WorkspaceSnapshot): string {
  const a = ws.agenda;
  const pdf = createPdfBuilder('Participant Workbook', ws.pdfMeta.org);
  const { doc, margin, contentW } = pdf;

  pdf.banner(
    `${a.title} — Participant Workbook`,
    `${ws.pdfMeta.org} | ${ws.pdfMeta.date} | Decision Rule: ${ws.pdfMeta.decisionRule}`
  );
  pdf.h2('Our Shared Focal Question');
  pdf.para(a.question, 11, [15, 23, 42]);

  pdf.h2('Workshop Ground Rules');
  pdf.bullet('Inquiry Over Advocacy: We test ideas and evidence on the wall, never each other.');
  pdf.bullet('Silent First, Social Second: Write your own thoughts on cards before group discussion.');
  pdf.bullet('Spacious Writing: One clear idea per card, big enough to read from 6 feet away.');
  pdf.bullet('Normalize the Groan Zone: Discomfort means competing perspectives are integrating.');

  pdf.newPage();
  pdf.h2('Worksheet 1: Key Assumptions Check (KAC)');
  pdf.para('List unspoken beliefs that MUST be true for our plan to hold, then rate Solid / Caveated / Fragile and note what happens if the opposite is true.');
  let y = pdf.getY();
  const cols = [240, 85, contentW - 325];
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(148, 163, 184);
  doc.rect(margin, y, contentW, 22, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('Working Assumption', margin + 8, y + 14);
  doc.text('Status (S/C/F)', margin + cols[0] + 8, y + 14);
  doc.text('If Opposite Is True (Impact)', margin + cols[0] + cols[1] + 8, y + 14);
  y += 22;
  for (let r = 0; r < 8; r++) {
    doc.rect(margin, y, cols[0], 46);
    doc.rect(margin + cols[0], y, cols[1], 46);
    doc.rect(margin + cols[0] + cols[1], y, cols[2], 46);
    y += 46;
  }

  pdf.newPage();
  pdf.h2('Worksheet 2: Analysis of Competing Hypotheses (ACH) Grid');
  pdf.para('Score HORIZONTALLY row by row: ++ (Highly Consistent), + (Consistent), 0 (Neutral), - (Inconsistent), -- (Highly Inconsistent). Fewest minuses survives.');
  y = pdf.getY();
  const evW = 210;
  const hW = (contentW - evW) / 4;
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentW, 26, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Evidence / Assumption / Gap', margin + 6, y + 16);
  for (let c = 0; c < 4; c++) doc.text(`H${c + 1}:`, margin + evW + c * hW + 6, y + 16);
  y += 26;
  for (let r = 0; r < 7; r++) {
    doc.rect(margin, y, evW, 34);
    for (let c = 0; c < 4; c++) doc.rect(margin + evW + c * hW, y, hW, 34);
    y += 34;
  }
  pdf.setY(y + 24);
  pdf.h2('Worksheet 3: Premortem Failure History');
  pdf.para('Imagine it is 18 months from now and our strategy failed spectacularly. Write 3 concrete causes and 1 preventive fix for each:');
  y = pdf.getY();
  for (let r = 0; r < 3; r++) {
    doc.roundedRect(margin, y, contentW, 64, 4, 4);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Failure Cause #${r + 1}:`, margin + 8, y + 14);
    doc.text('Preventive Fix & Early Signpost:', margin + 8, y + 40);
    y += 74;
  }

  pdf.newPage();
  pdf.h2('Worksheet 4: 2x2 Alternative Futures Canvas');
  pdf.para('Label your two independent Critical Uncertainties on the axes, name each quadrant, and list 2-3 early signposts per world.');
  y = pdf.getY() + 14;
  const halfW = contentW / 2;
  const boxH = 210;
  doc.setDrawColor(55, 48, 163);
  doc.rect(margin, y, halfW, boxH);
  doc.rect(margin + halfW, y, halfW, boxH);
  doc.rect(margin, y + boxH, halfW, boxH);
  doc.rect(margin + halfW, y + boxH, halfW, boxH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(55, 48, 163);
  doc.text('Quadrant 1 (High Y / Low X):', margin + 8, y + 16);
  doc.text('Quadrant 2 (High Y / High X):', margin + halfW + 8, y + 16);
  doc.text('Quadrant 3 (Low Y / Low X):', margin + 8, y + boxH + 16);
  doc.text('Quadrant 4 (Low Y / High X):', margin + halfW + 8, y + boxH + 16);
  pdf.setY(y + boxH * 2 + 24);
  pdf.h3('No-Regret Actions (Work Across All 4 Worlds):');
  doc.rect(margin, pdf.getY(), contentW, 95);

  pdf.newPage();
  pdf.h2('Worksheet 5: Bowtie Analysis & Signposts Tracker');
  pdf.para('Write the Risk or Opportunity Event in the center knot. Map root Causes & Preventive Barriers on the left, Consequences & Recovery Barriers on the right.');
  y = pdf.getY() + 14;
  const wingW = (contentW - 130) / 2;
  doc.setDrawColor(15, 23, 42);
  doc.roundedRect(margin + wingW + 15, y + 85, 100, 90, 6, 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('CENTER KNOT', margin + wingW + 30, y + 104);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('(Risk / Opportunity)', margin + wingW + 28, y + 118);
  for (let i = 0; i < 3; i++) {
    const by = y + i * 90;
    doc.setDrawColor(217, 119, 6);
    doc.rect(margin, by, wingW, 74);
    doc.text(`Cause #${i + 1} / Preventive Barrier:`, margin + 6, by + 14);
    doc.setDrawColor(55, 48, 163);
    doc.rect(margin + wingW + 130, by, wingW, 74);
    doc.text(`Consequence #${i + 1} / Recovery Barrier:`, margin + wingW + 136, by + 14);
  }

  const filename = 'SAT_Participant_Workbook.pdf';
  pdf.finalize(filename);
  return filename;
}

export function generateSingleTechPdf(tech: Technique, org: string): string {
  const pdf = createPdfBuilder(`Instruction Card - ${tech.name}`, org);
  pdf.banner(
    tech.name,
    `${tech.methodology} | ${tech.family} | ${zoneLabel(tech.zone)} Zone | ${tech.duration} min`
  );
  pdf.metaBox([
    ['Group Size', tech.groupSize],
    ['Duration', `${tech.duration} minutes`],
    ['Strategy Kernel', tech.rumelt],
    ['Biases Countered', tech.biases.join(', ')],
  ]);
  pdf.h2('Overview, Materials & Remote Adaptation');
  pdf.para(tech.summary);
  const insight = TECHNIQUE_INSIGHTS[tech.id];
  if (insight) {
    pdf.para(`Best for: ${insight.bestFor}`, 9.6, [15, 23, 42]);
  }
  pdf.para(`Materials Needed: ${tech.materials}`, 9.3, [15, 23, 42]);
  pdf.para(`Remote / Hybrid Adaptation: ${tech.remoteTip}`, 9.2, [55, 48, 163]);
  if (insight) {
    pdf.h2('When to Use It: Strengths, Limitations & Alternatives');
    pdf.h3('Strengths');
    insight.strengths.forEach((x) => pdf.bullet(x));
    pdf.h3('Limitations');
    insight.limitations.forEach((x) => pdf.bullet(x));
    pdf.h3('Avoid it when');
    insight.avoidWhen.forEach((x) => pdf.bullet(x));
    const alts = insight.alternatives
      .map((a) => {
        const t = SAT_TECHNIQUES.find((x) => x.id === a.id);
        return t ? `${t.name}: if ${a.when}` : null;
      })
      .filter((x): x is string => Boolean(x));
    if (alts.length > 0) {
      pdf.h3('Try instead');
      alts.forEach((x) => pdf.bullet(x));
    }
  }
  pdf.h2('Step-by-Step Facilitation Script');
  tech.steps.forEach((s, i) => {
    pdf.h3(`${i + 1}. ${s.title} (${s.min} min)`);
    pdf.para(s.prompt, 9.3, [51, 65, 85], 10);
  });
  pdf.h2('Common Workshop Pitfalls & Facilitator Fixes');
  tech.pitfalls.forEach((p) => pdf.bullet(p));
  const filename = `Instruction_${tech.id}.pdf`;
  pdf.finalize(filename);
  return filename;
}

export function generateSynthesisReportPdf(ws: WorkspaceSnapshot): string {
  const pdf = createPdfBuilder('Post-Workshop Synthesis Report', ws.pdfMeta.org);
  pdf.banner(
    `${ws.agenda.title} — Synthesis Report`,
    `${ws.pdfMeta.org} | ${ws.pdfMeta.date} | Facilitator: ${ws.pdfMeta.facilitator}`
  );
  if (ws.pdfMeta.bluf.trim()) {
    pdf.h2('BLUF — Bottom Line Up Front');
    pdf.para(ws.pdfMeta.bluf, 10.2, [15, 23, 42]);
  }
  pdf.h2('1. Focal Question & Key Assumptions Check');
  pdf.para(`Focal Question: ${ws.agenda.question}`, 9.8, [15, 23, 42]);
  ws.kac.forEach((k) =>
    pdf.bullet(`[${k.status.toUpperCase()}] ${k.text}${k.opposite ? ` (If opposite: ${k.opposite})` : ''}`)
  );

  pdf.h2('2. Analysis of Competing Hypotheses (ACH)');
  const achResult = evaluateAch(ws.ach);
  pdf.para(`Question: ${ws.ach.title}`, 9.5, [15, 23, 42]);
  const scoresText = ws.ach.hypotheses
    .map((h, i) => `${h} (${achResult.scores[i] === 0 ? '0' : `-${achResult.scores[i]}`})`)
    .join(' | ');
  pdf.para(`Inconsistency Scores (Lower = Stronger Survivor): ${scoresText}`, 8.8, [55, 48, 163]);
  ws.ach.evidence.forEach((ev) =>
    pdf.bullet(`${ev.excluded ? '[EXCLUDED] ' : ''}${ev.text} -> [${ev.ratings.join(' / ')}]`)
  );

  pdf.h2('3. Premortem Top Risks & Preventive Fixes');
  pdf.para(`Plan Tested: ${ws.premortem.plan}`, 9.5, [15, 23, 42]);
  [...ws.premortem.items]
    .sort((a, b) => b.votes - a.votes)
    .forEach((p) =>
      pdf.bullet(
        `(${p.votes} dots | ${p.fragility}) ${p.cause} | Fix: ${p.fix || 'TBD'} | Signpost: ${p.signpost || 'TBD'}`
      )
    );

  pdf.h2('4. 2x2 Alternative Futures & No-Regret Actions');
  pdf.para(`X-Axis: ${ws.futures.axisX} | Y-Axis: ${ws.futures.axisY}`, 8.8, [71, 85, 105]);
  ws.futures.quadrants.forEach((q) =>
    pdf.bullet(`${q.title} (${q.label}): ${q.story} | Signposts: ${q.signposts}`)
  );
  pdf.para(`No-Regret Actions: ${ws.futures.noRegret}`, 9.3, [6, 95, 70]);

  pdf.h2('5. How-Now-Wow & Gradients of Agreement');
  ws.convergence.hnw.forEach((h) => pdf.bullet(`[${h.bucket.toUpperCase()}] ${h.text}`));
  const totalV = ws.convergence.gradVotes.reduce((s, v) => s + v, 0);
  pdf.para(
    `Gradients Proposal: "${ws.convergence.gradProposal}" — Total Votes: ${totalV} (1-Wholehearted: ${ws.convergence.gradVotes[0]}, 2-Minor Res: ${ws.convergence.gradVotes[1]}, 3-Lukewarm: ${ws.convergence.gradVotes[2]}, 4-Concerns: ${ws.convergence.gradVotes[3]}, 5-Block: ${ws.convergence.gradVotes[4]})`
  );

  pdf.h2('6. Bowtie Risk / Opportunity Analysis');
  pdf.para(`Central Knot (${ws.bowtie.mode.toUpperCase()}): ${ws.bowtie.event}`, 9.5, [15, 23, 42]);
  ws.bowtie.left.forEach((l) => pdf.bullet(`Cause: ${l.cause} -> Preventive Barrier: ${l.barrier || 'GAP'}`));
  ws.bowtie.right.forEach((r) =>
    pdf.bullet(`Consequence: ${r.consequence} -> Recovery Barrier: ${r.barrier || 'GAP'}`)
  );

  pdf.h2('7. Pros-Cons-Faults-and-Fixes');
  pdf.para(`Option: ${ws.pcff.proposal}`, 9.5, [15, 23, 42]);
  ws.pcff.pros.forEach((p) => pdf.bullet(`PRO: ${p.pro} | FAULT: ${p.fault || 'None noted'}`));
  ws.pcff.cons.forEach((c) => pdf.bullet(`CON: ${c.con} | FIX: ${c.fix || 'None noted'}`));

  pdf.h2('8. Indicators & Signposts Monitoring Matrix');
  ws.indicators.forEach((ind) =>
    pdf.bullet(
      `[${ind.status.toUpperCase()}] ${ind.signal} | Scenario: ${ind.scenario} | Owner: ${ind.owner || 'Unassigned'} (${ind.cadence}) | Trigger: ${ind.triggerAction || 'TBD'}`
    )
  );

  if (ws.retro.cards.length > 0) {
    pdf.h2('9. Keep / Develop / Stop / Start');
    if (ws.retro.prompt) pdf.para(`Focus: ${ws.retro.prompt}`, 9.5, [15, 23, 42]);
    (['keep', 'develop', 'stop', 'start'] as const).forEach((col) => {
      const cards = [...ws.retro.cards]
        .filter((c) => c.column === col)
        .sort((a, b) => b.votes - a.votes);
      if (cards.length === 0) return;
      pdf.h3(col.charAt(0).toUpperCase() + col.slice(1));
      cards.forEach((c) =>
        pdf.bullet(`${c.text} (${c.votes} dots${c.owner ? ` | Owner: ${c.owner}` : ''})`)
      );
    });
  }

  pdf.h2(`${ws.retro.cards.length > 0 ? '10' : '9'}. Parking Lot & Action Owners`);
  ws.parkingLot.forEach((p) =>
    pdf.bullet(`[${p.done ? 'DONE' : 'OPEN'}] ${p.tag}${p.owner ? ` (${p.owner})` : ''}: ${p.text}`)
  );

  const filename = 'SAT_Workshop_Synthesis_Report.pdf';
  pdf.finalize(filename);
  return filename;
}

export function generateWallPostersPdf(org: string): string {
  const pdf = createPdfBuilder('Room Wall Posters', org);
  pdf.banner('WORKSHOP GROUND RULES & INQUIRY NORMS', 'Tape on Room Wall | Objective Inquiry Over Advocacy');
  pdf.h2('1. Hard on the Problem, Soft on the People (Fisher & Ury)');
  pdf.para('Critique the sticky note, matrix, or assumption on the wall—never the person who wrote it.', 12);
  pdf.h2('2. Safe Space to Name Cognitive Biases (David Omand)');
  pdf.para('Anyone may ask “Are we falling into groupthink here?” or “What if the opposite is true?” without stigma.', 12);
  pdf.h2('3. Silent First, Social Second (Heuer & Pherson)');
  pdf.para('Write ideas silently on cards before talking so quiet insights carry equal weight to loud voices.', 12);
  pdf.h2('4. Respect Biological Energy (Rob Fitzpatrick)');
  pdf.para('Strict breaks every 60–90 minutes. Step away from screens, breathe fresh air, and return on time.', 12);

  pdf.newPage();
  pdf.banner('WELCOME TO THE GROAN ZONE', 'Sam Kaner — Diamond of Participatory Decision-Making');
  pdf.h2('Why Does This Feel Messy Right Now?');
  pdf.para(
    'When diverse experts move past “Business as Usual,” competing mental models inevitably collide. Confusion and impatience are NOT signs of failure—they are the price of building a shared framework of understanding.',
    12
  );
  pdf.h2('How We Navigate Through It Together');
  pdf.bullet('Paraphrase before countering: prove you understood the other frame first.');
  pdf.bullet('Ask for evidence & assumptions rather than repeating positions.');
  pdf.bullet('Remember: premature agreement produces fragile compromises.');

  pdf.newPage();
  pdf.banner('SPACIOUS WRITING & CARD RULES', 'Holger Nils Pohl — Visual Clarity');
  pdf.h2('If It Cannot Be Read From 6 Feet Away, It Does Not Exist in the Group Mind');
  pdf.bullet('ONE distinct idea, assumption, or question per sticky note or card.');
  pdf.bullet('Write 5 to 7 words maximum—use a crisp headline, not a paragraph.');
  pdf.bullet('Use thick dark markers (never thin ballpoint pens).');
  pdf.bullet('Write in clear BLOCK LETTERS so every person in the room can scan the wall.');

  const filename = 'SAT_Room_Wall_Posters.pdf';
  pdf.finalize(filename);
  return filename;
}
