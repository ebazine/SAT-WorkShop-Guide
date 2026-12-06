import test from 'node:test';
import assert from 'node:assert/strict';
import { SAT_TECHNIQUES } from '../data/techniques';
import { ACH_SAMPLE } from '../data/referenceData';
import {
  addMinutesToClock,
  analyzeAgenda,
  cycleAchRating,
  evaluateAch,
  evaluateGradients,
  formatMinutes,
  generateTailoredAgendaItems,
} from './workshopLogic';
import type { WorkshopAgenda } from '../types/workshop';

test('evaluateAch scores inconsistencies correctly and respects excluded sensitivity rows', () => {
  const result = evaluateAch(ACH_SAMPLE);
  // H1 has one '-' (e3) -> 1; H2 has one '--' (e2) -> 2; H3 has one '-' (e3) -> 1; H4 has zero -> 0
  assert.deepEqual(result.scores, [1, 2, 1, 0]);
  assert.equal(result.minScore, 0);
  assert.deepEqual(result.leaders, ['H4: Competing Donor Reporting Peak']);
  // Row e6 is all '0', so non-diagnostic; rows e1..e5 are diagnostic -> 5 diagnostic rows
  assert.equal(result.diagnosticRowCount, 5);
  assert.equal(result.rowDiagnosticity[5], false);

  // Exclude row e3 (which gave H1 and H3 their only penalties) -> H1, H3, H4 tie at 0
  const sensitivityCase = {
    ...ACH_SAMPLE,
    evidence: ACH_SAMPLE.evidence.map((e, idx) => (idx === 2 ? { ...e, excluded: true } : e)),
  };
  const sensResult = evaluateAch(sensitivityCase);
  assert.deepEqual(sensResult.scores, [0, 2, 0, 0]);
  assert.equal(sensResult.excludedRowCount, 1);
  assert.equal(sensResult.leaders.length, 3);
});

test('cycleAchRating cycles smoothly through all 6 ratings', () => {
  assert.equal(cycleAchRating('0'), '+');
  assert.equal(cycleAchRating('+'), '++');
  assert.equal(cycleAchRating('++'), '-');
  assert.equal(cycleAchRating('-'), '--');
  assert.equal(cycleAchRating('--'), 'N/A');
  assert.equal(cycleAchRating('N/A'), '0');
});

test('clock and duration helpers format accurately including midnight rollover', () => {
  assert.equal(addMinutesToClock('09:00', 95), '10:35');
  assert.equal(addMinutesToClock('23:30', 45), '00:15');
  assert.equal(formatMinutes(45), '45 min');
  assert.equal(formatMinutes(120), '2 hr');
  assert.equal(formatMinutes(210), '3h 30m');
});

test('analyzeAgenda flags biological break violations and computes zone balance', () => {
  const overlongAgenda: WorkshopAgenda = {
    title: 'Marathon',
    startTime: '09:00',
    question: 'Test?',
    participants: '8',
    items: [
      { uid: '1', type: 'sat', title: 'Outside-In', zone: 'divergent', duration: 50, notes: '' },
      { uid: '2', type: 'sat', title: 'ACH', zone: 'groan', duration: 60, notes: '' },
    ],
  };
  const diag = analyzeAgenda(overlongAgenda);
  assert.equal(diag.totalMinutes, 110);
  assert.equal(diag.endClock, '10:50');
  assert.equal(diag.maxConsecutiveWork, 110);
  assert.equal(diag.zonePercentages.divergent, 45);
  assert.equal(diag.zonePercentages.groan, 55);
  assert.ok(diag.warnings.some((w) => w.type === 'warn' && w.text.includes('110 consecutive')));
  assert.ok(diag.warnings.some((w) => w.type === 'warn' && w.text.includes('Missing Convergence')));
});

test('evaluateGradients detects blocks, ready consensus, and lukewarm support', () => {
  assert.equal(evaluateGradients([0, 0, 0, 0, 0]).status, 'empty');
  assert.equal(evaluateGradients([6, 2, 1, 0, 0]).status, 'ready');
  assert.equal(evaluateGradients([3, 1, 4, 2, 0]).status, 'needs-refinement');
  const blocked = evaluateGradients([5, 3, 0, 0, 1]);
  assert.equal(blocked.status, 'blocked');
  assert.equal(blocked.blocksCount, 1);
});

test('generateTailoredAgendaItems produces valid sequences with breaks and risk-aware openings', () => {
  const dominanceItems = generateTailoredAgendaItems(
    { goal: 'strategy', duration: 210, groupSize: 'medium', roomRisk: 'dominance' },
    SAT_TECHNIQUES
  );
  assert.equal(dominanceItems[0]?.techId, 'ngt');
  assert.ok(dominanceItems.some((it) => it.type === 'break'));

  const fullDayDiag = generateTailoredAgendaItems(
    { goal: 'diagnosis', duration: 360, groupSize: 'large', roomRisk: 'deception' },
    SAT_TECHNIQUES
  );
  assert.ok(fullDayDiag.some((it) => it.techId === 'deception-detection'));
  assert.ok(fullDayDiag.some((it) => it.techId === 'ach'));
  const breaks = fullDayDiag.filter((it) => it.type === 'break');
  assert.ok(breaks.length >= 2);
});
