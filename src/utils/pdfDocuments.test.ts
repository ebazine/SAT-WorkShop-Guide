import test from 'node:test';
import assert from 'node:assert/strict';
import { SAT_TECHNIQUES } from '../data/techniques';
import type { WorkspaceSnapshot } from '../types/workshop';
import {
  buildFacilitatorPacket,
  buildParticipantWorkbook,
  buildSynthesisReport,
  buildTechniqueGuide,
  buildWallPosters,
  formatDate,
} from './pdf/documents';
import { pdfSafe, type PdfKit } from './pdf/kit';
import { createBlankWorkspace, createDemoWorkspace } from './workspaceStore';

const BUILDERS = {
  facilitator: buildFacilitatorPacket,
  workbook: buildParticipantWorkbook,
  synthesis: buildSynthesisReport,
  posters: buildWallPosters,
};

function render(kit: PdfKit): { bytes: Uint8Array; text: string; pages: number } {
  const bytes = new Uint8Array(kit.output());
  const text = Buffer.from(bytes).toString('latin1');
  return { bytes, text, pages: kit.doc.getNumberOfPages() };
}

function stressWorkspace(): WorkspaceSnapshot {
  const ws = createDemoWorkspace();
  const long = (s: string, n: number) => Array.from({ length: n }, () => s).join(' ');
  ws.agenda.title = long('A very long workshop title that has to wrap', 3);
  ws.agenda.question = long('What best explains the uneven quality of partner reports?', 4);
  ws.pdfMeta.org = long('Development Cooperation Section', 3);
  ws.kac = Array.from({ length: 30 }, (_, i) => ({ id: `k${i}`, text: long('Partners can report on time', 3), status: 'fragile' as const, opposite: 'Reports arrive late' }));
  ws.parkingLot = Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, text: `Action ${i}`, tag: 'Action Item' as const, owner: '', done: i % 2 === 0 }));
  return ws;
}

test('every document builds for demo, blank and stress workspaces', () => {
  for (const ws of [createDemoWorkspace(), createBlankWorkspace(), stressWorkspace()]) {
    for (const [name, build] of Object.entries(BUILDERS)) {
      const { kit, filename } = build(ws);
      const { bytes, pages } = render(kit);
      assert.equal(Buffer.from(bytes.slice(0, 5)).toString(), '%PDF-', `${name} is a PDF`);
      assert.ok(pages >= 1, `${name} has pages`);
      assert.match(filename, /\.pdf$/);
    }
  }
});

test('long content flows onto extra pages instead of being cut off', () => {
  const demo = render(buildSynthesisReport(createDemoWorkspace()).kit).pages;
  const stress = render(buildSynthesisReport(stressWorkspace()).kit).pages;
  assert.ok(stress > demo, `stress report (${stress} pages) should be longer than demo (${demo})`);
});

test('the synthesis report skips empty boards and says so when nothing is captured', () => {
  const blank = render(buildSynthesisReport(createBlankWorkspace()).kit);
  assert.equal(blank.pages, 1);
  assert.ok(blank.text.includes('No board content has been captured yet'));
  const demo = render(buildSynthesisReport(createDemoWorkspace()).kit);
  assert.ok(demo.text.includes('Competing explanations'));
});

test('a technique guide builds for every technique in the library', () => {
  for (const tech of SAT_TECHNIQUES) {
    const { kit, filename } = buildTechniqueGuide(tech, 'Test Unit');
    assert.ok(render(kit).pages >= 1, tech.id);
    assert.equal(filename, `Technique_Guide_${tech.id}.pdf`);
  }
});

test('wall posters are landscape and include the focal question when there is one', () => {
  const ws = createDemoWorkspace();
  const { kit } = buildWallPosters(ws);
  assert.ok(kit.W > kit.H, 'landscape');
  assert.equal(render(kit).pages, 5);
  ws.agenda.question = '';
  assert.equal(render(buildWallPosters(ws).kit).pages, 4);
});

test('pdfSafe maps characters the built-in PDF fonts cannot draw', () => {
  assert.equal(pdfSafe('a − b → c'), 'a - b -> c');
  assert.ok(!/[−→✓Δ]/.test(pdfSafe('− → ✓ Δ')));
  assert.equal(pdfSafe('Café – “quoted” · 2×2'), 'Café – “quoted” · 2×2');
});

test('formatDate writes ISO dates out in full and leaves other text alone', () => {
  assert.equal(formatDate('2026-12-08'), '8 December 2026');
  assert.equal(formatDate('next Tuesday'), 'next Tuesday');
  assert.equal(formatDate(''), '');
});
