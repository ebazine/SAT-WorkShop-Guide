import test from 'node:test';
import assert from 'node:assert/strict';
import { OFFLINE_COACH_SCRIPT } from '../data/setupGuide';
import { TECHNIQUE_INSIGHTS } from '../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../data/techniques';
import {
  applySuggestion,
  assessFocalQuestion,
  assessReadiness,
  buildAgendaFromShortlist,
  createDefaultBrief,
  offlineCoachTurn,
  parseGroupRange,
  phaseCoverage,
  pickRecommended,
  recommendTechniques,
  stepCompletion,
} from './setupLogic';
import { applyStarterKit } from './starterKit';
import { createBlankWorkspace, createDemoWorkspace, normalizeWorkspace } from './workspaceStore';
import type { CoachMessage } from '../types/workshop';

test('every technique has complete teaching notes with valid alternatives', () => {
  const ids = new Set(SAT_TECHNIQUES.map((t) => t.id));
  for (const t of SAT_TECHNIQUES) {
    const i = TECHNIQUE_INSIGHTS[t.id];
    assert.ok(i, `missing insight for ${t.id}`);
    assert.ok(i.bestFor.length > 20, `${t.id} bestFor too short`);
    assert.ok(i.strengths.length >= 3, `${t.id} needs 3 strengths`);
    assert.ok(i.limitations.length >= 3, `${t.id} needs 3 limitations`);
    assert.ok(i.avoidWhen.length >= 2, `${t.id} needs 2 avoid-when`);
    for (const level of [i.prep, i.skill, i.energy]) assert.ok([1, 2, 3].includes(level));
    for (const a of i.alternatives) {
      assert.ok(ids.has(a.id), `${t.id} alternative ${a.id} does not exist`);
      assert.notEqual(a.id, t.id);
    }
  }
  assert.equal(Object.keys(TECHNIQUE_INSIGHTS).length, SAT_TECHNIQUES.length, 'no orphan insights');
});

test('parseGroupRange reads ranges and open-ended sizes', () => {
  assert.deepEqual(parseGroupRange('5–15 people'), [5, 15]);
  assert.deepEqual(parseGroupRange('4–100+ people'), [4, Infinity]);
  assert.deepEqual(parseGroupRange('6–30 people (groups of 3)'), [6, 30]);
});

test('recommendations follow goal and room risks, with reasons', () => {
  const brief = createDefaultBrief({ goal: 'stresstest', roomRisks: ['dominance'], groupSize: 'small' });
  const ranked = recommendTechniques(brief, SAT_TECHNIQUES);
  const top = ranked.slice(0, 8).map((r) => r.tech.id); // the Methods step shows the top 8
  assert.ok(top.includes('premortem'), `premortem expected in ${top}`);
  assert.ok(top.includes('ngt'), `ngt (counters dominance) expected in ${top}`);
  const pm = ranked.find((r) => r.tech.id === 'premortem')!;
  assert.ok(pm.reasons.some((r) => r.startsWith('Fits your goal')));
});

test('large groups get a caution on small-group techniques', () => {
  const ranked = recommendTechniques(createDefaultBrief({ groupSize: 'large' }), SAT_TECHNIQUES);
  const ach = ranked.find((r) => r.tech.id === 'ach')!;
  assert.ok(ach.cautions.some((c) => c.includes('sub-groups')));
});

test('phase coverage warns when nothing closes', () => {
  const cov = phaseCoverage(['cluster-brainstorming', 'kac'], SAT_TECHNIQUES, 210);
  assert.equal(cov.counts.divergent, 1);
  assert.ok(cov.warnings.some((w) => w.includes('narrows down or closes')));
});

test('buildAgendaFromShortlist orders by diamond, adds breaks and fits the slot', () => {
  const built = buildAgendaFromShortlist(
    ['kaner-gradients', 'premortem', 'cluster-brainstorming', 'kac', 'ls-124all'],
    210,
    SAT_TECHNIQUES,
    't'
  );
  const sat = built.items.filter((i) => i.type === 'sat');
  assert.equal(sat[0].techId, 'ls-124all', 'opener comes first');
  const zones = sat.slice(1).map((i) => i.zone);
  const order = ['divergent', 'groan', 'convergent', 'closure'];
  assert.deepEqual([...zones].sort((a, b) => order.indexOf(a) - order.indexOf(b)), zones, 'diamond order');
  assert.equal(built.items[built.items.length - 1].type, 'closing');
  assertPacing(built.items);
  assert.ok(built.totalMinutes <= 210 + 15, `total ${built.totalMinutes}`);
});

function assertPacing(items: Array<{ type: string; duration: number }>) {
  let run = 0;
  for (const it of items) {
    if (it.type === 'break') run = 0;
    else {
      run += it.duration;
      assert.ok(run <= 90, `stretch ran to ${run} min`);
    }
  }
}

test('the closing block counts towards the last stretch', () => {
  const built = buildAgendaFromShortlist(['ngt', 'premortem', 'bowtie', 'indicators'], 210, SAT_TECHNIQUES, 'p');
  assertPacing(built.items);
  assert.ok(built.totalMinutes <= 220, `total ${built.totalMinutes}`);
});

test('buildAgendaFromShortlist compresses an overfull plan and reports overflow', () => {
  const built = buildAgendaFromShortlist(['alt-futures', 'ach', 'team-a-team-b', 'premortem'], 90, SAT_TECHNIQUES, 'x');
  assert.ok(built.compressed);
  assert.ok(built.overBy > 0, 'cannot fit 5+ hours of work in 90 minutes');
});

test('assessFocalQuestion distinguishes weak and strong questions', () => {
  const weak = assessFocalQuestion('Should we approve the strategy');
  assert.equal(weak.find((c) => c.label.startsWith('It is a question'))!.ok, false);
  assert.equal(weak.find((c) => c.label.startsWith('It is open'))!.ok, false);
  const strong = assessFocalQuestion(
    'What best explains the uneven quality of partner reports, and what should we change first?'
  );
  assert.ok(strong.every((c) => c.ok), JSON.stringify(strong));
  const presumes = assessFocalQuestion('How do we fix the reporting portal so partners use it more often?');
  assert.equal(presumes.find((c) => c.label.startsWith('Does not presume'))!.ok, false);
});

test('applySuggestion validates values and updates the right field', () => {
  const ws = createBlankWorkspace();
  const q = applySuggestion(ws, { field: 'focalQuestion', value: 'What should we stop doing first?' }, SAT_TECHNIQUES);
  assert.equal(q?.agenda.question, 'What should we stop doing first?');
  const t = applySuggestion(ws, { field: 'addTechnique', value: 'premortem' }, SAT_TECHNIQUES);
  assert.deepEqual(t?.brief.shortlist, ['premortem']);
  assert.equal(applySuggestion(ws, { field: 'addTechnique', value: 'not-a-technique' }, SAT_TECHNIQUES), null);
  assert.equal(applySuggestion(ws, { field: 'goal', value: 'world-peace' }, SAT_TECHNIQUES), null);
  const g = applySuggestion(ws, { field: 'goal', value: 'diagnosis' }, SAT_TECHNIQUES);
  assert.equal(g?.brief.goal, 'diagnosis');
});

test('older saved workshops get a brief derived from their own agenda', () => {
  const demo = createDemoWorkspace();
  const { brief: _omit, ...legacy } = demo;
  const out = normalizeWorkspace(legacy, createBlankWorkspace());
  assert.equal(out.brief.goal, null, 'no invented goal');
  assert.deepEqual(
    out.brief.shortlist,
    demo.agenda.items.map((i) => i.techId).filter(Boolean),
    'shortlist comes from the agenda'
  );
});

test('demo workshop is ready except for its known 100-minute stretch', () => {
  const ws = createDemoWorkspace();
  const failing = assessReadiness(ws).filter((c) => c.essential && !c.ok);
  assert.deepEqual(failing.map((c) => c.id), ['pacing']);
  const done = stepCompletion(ws);
  assert.ok(done.purpose && done.people && done.outcomes && done.methods && done.agenda);
});

test('blank workshop flags the missing essentials', () => {
  const ws = createBlankWorkspace();
  const ids = assessReadiness(ws)
    .filter((c) => !c.ok)
    .map((c) => c.id);
  assert.ok(ids.includes('question'));
  assert.ok(ids.includes('outcomes'));
});

test('offline coach asks the step questions in order, then wraps up', () => {
  let n = 0;
  const id = () => `m${n++}`;
  const history: CoachMessage[] = [];
  for (let i = 0; i < OFFLINE_COACH_SCRIPT.purpose.length; i += 1) {
    const msg = offlineCoachTurn('purpose', history, id);
    assert.equal(msg.text, OFFLINE_COACH_SCRIPT.purpose[i].text);
    history.push(msg, { id: id(), role: 'user', text: 'answer', step: 'purpose' });
  }
  const last = offlineCoachTurn('purpose', history, id);
  assert.match(last.text, /covers my questions/);
});

test('applyStarterKit fills boards and keeps unrelated data', () => {
  const ws = createBlankWorkspace();
  const out = applyStarterKit(
    ws,
    {
      hypotheses: ['H1', 'H2', 'H3'],
      evidence: ['E1', 'E2'],
      assumptions: [{ text: 'A', status: 'weird', opposite: 'B' }],
      bluf: 'Summary',
    },
    1
  );
  assert.equal(out.ach.hypotheses.length, 3);
  assert.equal(out.ach.evidence[0].ratings.length, 3);
  assert.equal(out.kac[0].status, 'fragile', 'unknown status falls back to fragile');
  assert.equal(out.pdfMeta.bluf, 'Summary');
  assert.equal(out.agenda, ws.agenda);
});

test('balanced picks include a counter for every named risk and both diamond ends', () => {
  const brief = createDefaultBrief({
    goal: 'stresstest',
    outcomes: ['tested-plan', 'action-plan'],
    roomRisks: ['dominance', 'mirroring'],
    groupSize: 'small',
  });
  const picks = pickRecommended(recommendTechniques(brief, SAT_TECHNIQUES), brief).map((r) => r.tech);
  const ids = picks.map((t) => t.id);
  assert.ok(ids.some((id) => ['ngt', 'ls-124all', 'delphi-method', 'cluster-brainstorming'].includes(id)), ids.join());
  assert.ok(ids.some((id) => ['red-hat', 'outside-in', 'structured-analogies'].includes(id)), ids.join());
  assert.ok(picks.some((t) => t.zone === 'divergent'));
  assert.ok(picks.some((t) => t.zone === 'closure'));
  assert.ok(picks.length <= 12);
});
