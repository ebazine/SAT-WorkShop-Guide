import assert from 'node:assert/strict';
import test from 'node:test';
import { BLUEPRINTS } from '../data/referenceData';
import { TECHNIQUE_GUIDES } from '../data/techniqueGuides';
import { SAT_TECHNIQUES } from '../data/techniques';
import { buildAgendaFromShortlist, SEQUENCE_RANK } from './setupLogic';
import { analyzeAgenda } from './workshopLogic';

test('every technique has an extensive guide, valid sequence handoffs, and full worked example', () => {
  const validIds = new Set(SAT_TECHNIQUES.map((t) => t.id));
  assert.ok(SAT_TECHNIQUES.length >= 50, `expected >= 50 techniques, got ${SAT_TECHNIQUES.length}`);

  for (const t of SAT_TECHNIQUES) {
    const g = TECHNIQUE_GUIDES[t.id];
    assert.ok(g, `missing TechniqueGuide for ${t.id}`);
    assert.ok(g.overview.length >= 180, `overview too short for ${t.id}`);
    assert.ok(g.whenToUse.length >= 80, `whenToUse too short for ${t.id}`);
    assert.ok(g.sequence.position.length >= 8, `missing sequence.position for ${t.id}`);
    assert.ok(g.sequence.handoffNote.length >= 25, `missing sequence.handoffNote for ${t.id}`);
    assert.ok(SEQUENCE_RANK[t.id] !== undefined, `missing SEQUENCE_RANK for ${t.id}`);

    for (const ref of [...g.sequence.upstream, ...g.sequence.downstream, ...t.pairsWith]) {
      assert.ok(validIds.has(ref), `${t.id} references unknown technique "${ref}"`);
      assert.notEqual(ref, t.id, `${t.id} should not reference itself`);
    }

    const ex = g.workedExample;
    assert.ok(ex.title.length >= 10, `workedExample.title missing for ${t.id}`);
    assert.ok(ex.context.length >= 40, `workedExample.context too short for ${t.id}`);
    assert.ok(ex.focalQuestion.length >= 20, `workedExample.focalQuestion too short for ${t.id}`);
    assert.ok(ex.roomSetup.length >= 15, `workedExample.roomSetup missing for ${t.id}`);
    assert.ok(ex.artifactTitle.length >= 10, `workedExample.artifactTitle missing for ${t.id}`);
    assert.ok(ex.walkthrough.length >= 3, `workedExample needs >= 3 concrete walkthrough items for ${t.id}`);
    for (const item of ex.walkthrough) {
      assert.ok(item.label.length >= 4 && item.content.length >= 25, `weak walkthrough item in ${t.id}`);
    }
    assert.ok(ex.outcome.length >= 30, `workedExample.outcome too short for ${t.id}`);

    if (t.methodology === 'Hybrid') {
      assert.ok((t.hybridOrigins?.length ?? 0) >= 2, `hybrid ${t.id} must declare >= 2 hybridOrigins`);
      assert.ok((g.hybridRationale?.length ?? 0) >= 60, `hybrid ${t.id} must explain hybridRationale`);
    }
  }

  assert.equal(Object.keys(TECHNIQUE_GUIDES).length, SAT_TECHNIQUES.length, 'no orphan technique guides');
});

test('library includes diverse non-SAT complementary methodologies and purpose-built hybrids', () => {
  const byMethod = new Map<string, number>();
  for (const t of SAT_TECHNIQUES) {
    byMethod.set(t.methodology, (byMethod.get(t.methodology) ?? 0) + 1);
  }
  assert.ok((byMethod.get('Hybrid') ?? 0) >= 6, 'expected >= 6 hybrid exercises');
  assert.ok((byMethod.get('Design Thinking') ?? 0) >= 3, 'expected >= 3 Design Thinking exercises');
  assert.ok((byMethod.get('Systems & Strategy') ?? 0) >= 2, 'expected >= 2 Systems & Strategy exercises');
  assert.ok((byMethod.get('Liberating Structures') ?? 0) >= 5, 'expected >= 5 Liberating Structures exercises');
});

test('buildAgendaFromShortlist enforces pedagogical intra-zone sequencing', () => {
  // Supply techniques deliberately out of order within each Diamond phase.
  const built = buildAgendaFromShortlist(
    [
      'ls-15pct',
      'indicators',
      'sys-impact-effort',
      'pcff',
      'premortem',
      'alt-futures',
      'ach',
      'kac',
      'dt-hmw-crazy8s',
      'starbursting',
    ],
    420,
    SAT_TECHNIQUES,
    'seq'
  );
  const ids = built.items.map((i) => i.techId).filter(Boolean) as string[];
  const pos = (id: string) => ids.indexOf(id);

  assert.ok(pos('starbursting') < pos('dt-hmw-crazy8s'), 'framing before sketching');
  assert.ok(pos('dt-hmw-crazy8s') < pos('kac'), 'divergent before groan');
  assert.ok(pos('kac') < pos('ach'), 'assumptions audit before hypothesis scoring');
  assert.ok(pos('ach') < pos('alt-futures'), 'groan before convergent');
  assert.ok(pos('alt-futures') < pos('premortem'), 'scenarios before stress-test');
  assert.ok(pos('premortem') < pos('pcff'), 'premortem before proposal hardening');
  assert.ok(pos('pcff') < pos('sys-impact-effort'), 'convergent before closure');
  assert.ok(pos('sys-impact-effort') < pos('indicators'), 'roadmap before ongoing indicators');
  assert.ok(pos('indicators') < pos('ls-15pct'), 'indicators before final 15% personal moves');
});

test('all blueprints reference valid techniques and upgraded/new blueprints pace cleanly with closure', () => {
  const validIds = new Set(SAT_TECHNIQUES.map((t) => t.id));
  for (const bp of BLUEPRINTS) {
    for (const it of bp.items) {
      if (it.techId) assert.ok(validIds.has(it.techId), `blueprint ${bp.id} has unknown techId ${it.techId}`);
    }
    if (bp.id !== 'strategy-sprint') {
      const diag = analyzeAgenda({
        title: bp.title,
        startTime: bp.startTime,
        question: bp.question,
        participants: bp.participants,
        items: bp.items.map((it, idx) => ({ ...it, uid: `${bp.id}_${idx}` })),
      });
      assert.ok(
        diag.maxConsecutiveWork <= 90,
        `blueprint ${bp.id} exceeds 90m stretch (${diag.maxConsecutiveWork}m)`
      );
      assert.ok(diag.zoneTotals.closure > 0, `blueprint ${bp.id} should include a closure step`);
    }
  }
});
