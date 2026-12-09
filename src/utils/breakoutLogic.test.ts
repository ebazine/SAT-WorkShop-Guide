import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeGroupChemistry,
  analyzeRosterMix,
  computeAttendanceStats,
  createDemoRoster,
  findUnassignedParticipants,
  formatBreakoutsMarkdown,
  generateBreakoutGroups,
  getMemberMicroRole,
  moveParticipantToGroup,
  parseBulkParticipants,
  setGroupMemberMicroRole,
} from './breakoutLogic';
import {
  BREAK_PRESETS,
  formatDateStrip,
  formatResumeAt,
  formatWallClock,
  secondsUntilClockTime,
} from './timekeeperLogic';

test('parseBulkParticipants extracts names, teams, roles, and infers attributes while skipping duplicates', () => {
  const existing = createDemoRoster().participants.slice(0, 1);
  const raw = `
    1. Elena Lindqvist, Strategy
    - Marcus Chen, Operations
    • Dr. Nadia Mansour - External Review (Outsider)
    Priya Nair | Digital
    Marcus Chen, Operations
  `;
  const parsed = parseBulkParticipants(raw, existing);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].name, 'Marcus Chen');
  assert.equal(parsed[0].team, 'Operations');
  assert.equal(parsed[1].name, 'Dr. Nadia Mansour');
  assert.equal(parsed[1].role, 'outsider');
  assert.equal(parsed[1].seniority, 'external');
  assert.equal(parsed[2].name, 'Priya Nair');
  assert.equal(parsed[2].team, 'Digital');
});

test('generateBreakoutGroups mix-teams spreads outsiders and balances teams while excluding facilitators and absent members', () => {
  const roster = createDemoRoster();
  const modified = roster.participants.map((p) => (p.id === 'p6' ? { ...p, present: false } : p));
  const groups = generateBreakoutGroups(modified, {
    mode: 'by-count',
    value: 3,
    strategy: 'mix-teams',
    excludeFacilitators: true,
    seed: 123,
  });

  assert.equal(groups.length, 3);
  const allAssigned = groups.flatMap((g) => g.memberIds);
  assert.equal(allAssigned.length, 10);
  assert.ok(!allAssigned.includes('p6'), 'absent participant should not be assigned');
  assert.ok(!allAssigned.includes('p12'), 'facilitator should float when excludeFacilitators is true');

  const sizes = groups.map((g) => g.memberIds.length).sort((a, b) => a - b);
  assert.deepEqual(sizes, [3, 3, 4]);

  const outsiderGroups = groups.filter((g) => g.memberIds.includes('p9') || g.memberIds.includes('p10'));
  assert.equal(outsiderGroups.length, 2, 'outsiders should be distributed across different rooms');

  for (const g of groups) {
    assert.ok(g.reporterId && g.memberIds.includes(g.reporterId));
  }
});

test('generateBreakoutGroups honors keep-apart and keep-together pairing constraints', () => {
  const roster = createDemoRoster();
  const groups = generateBreakoutGroups(roster.participants, {
    mode: 'by-count',
    value: 3,
    strategy: 'diagonal-slice',
    roleDeck: 'full-roles',
    excludeFacilitators: true,
    constraints: [
      { id: 'c1', type: 'apart', participantIds: ['p1', 'p2'] },
      { id: 'c2', type: 'together', participantIds: ['p3', 'p5'] },
    ],
    seed: 77,
  });

  const gOf = (id: string) => groups.findIndex((g) => g.memberIds.includes(id));
  assert.notEqual(gOf('p1'), gOf('p2'), 'keep-apart pair must not share a group');
  assert.equal(gOf('p3'), gOf('p5'), 'keep-together pair must be placed in the same group');

  // Full role deck should assign distinct roles (host, reporter, challenger, etc.)
  for (const g of groups) {
    assert.ok(g.roleAssignments?.reporter);
    assert.ok(g.roleAssignments?.host);
    assert.ok(g.roleAssignments?.challenger);
    const holders = Object.values(g.roleAssignments ?? {}).filter(Boolean);
    assert.equal(new Set(holders).size, holders.length, 'each member holds at most one micro-role');
  }
});

test('sociometric strategies create distinct peer-hierarchy, tech-business-bridge, balance-voices, and red-vs-blue dynamics', () => {
  const roster = createDemoRoster();
  const byId = new Map(roster.participants.map((p) => [p.id, p]));

  // 1. Peer hierarchy keeps Executive (p1) separated from Frontline (p3, p7)
  const peerGroups = generateBreakoutGroups(roster.participants, {
    mode: 'by-count',
    value: 3,
    strategy: 'peer-hierarchy',
    excludeFacilitators: true,
    seed: 10,
  });
  const execGroup = peerGroups.find((g) => g.memberIds.includes('p1'))!;
  assert.ok(
    !execGroup.memberIds.includes('p3') && !execGroup.memberIds.includes('p7'),
    'peer-hierarchy should separate executive sponsor from frontline staff'
  );

  // 2. Balance voices separates vocal speakers (p1, p2)
  const voiceGroups = generateBreakoutGroups(roster.participants, {
    mode: 'by-count',
    value: 3,
    strategy: 'balance-voices',
    excludeFacilitators: true,
    seed: 10,
  });
  for (const g of voiceGroups) {
    const vocal = g.memberIds.filter((id) => byId.get(id)?.voiceStyle === 'vocal').length;
    assert.ok(vocal <= 1, 'balance-voices should spread vocal speakers across separate rooms');
  }

  // 3. Tech x Business bridge puts technical/hybrid + non-technical voices together
  const bridgeGroups = generateBreakoutGroups(roster.participants, {
    mode: 'by-count',
    value: 3,
    strategy: 'tech-business-bridge',
    excludeFacilitators: true,
    seed: 10,
  });
  for (const g of bridgeGroups) {
    const chem = analyzeGroupChemistry(g, byId, [], true);
    assert.equal(chem.hasTech, true);
    assert.equal(chem.hasBusiness, true);
  }

  // 4. Red vs Blue creates Blue Team & Red Team rooms and routes outsiders to Red Team
  const rbGroups = generateBreakoutGroups(roster.participants, {
    mode: 'by-count',
    value: 2,
    strategy: 'red-vs-blue',
    excludeFacilitators: true,
    seed: 10,
  });
  assert.equal(rbGroups.length, 2);
  assert.match(rbGroups[0].name, /Blue Team/i);
  assert.match(rbGroups[1].name, /Red Team/i);
  assert.ok(
    rbGroups[1].memberIds.includes('p9') || rbGroups[1].memberIds.includes('p10'),
    'Red Team should receive outsider challengers'
  );
});

test('generateBreakoutGroups rotates reporters and reduces repeat pairings across rounds', () => {
  const roster = createDemoRoster();
  const r1Groups = generateBreakoutGroups(roster.participants, {
    mode: 'by-count',
    value: 3,
    strategy: 'mix-teams',
    excludeFacilitators: true,
    seed: 11,
  });
  const r1Reporters = new Set(r1Groups.map((g) => g.reporterId));

  const r2Groups = generateBreakoutGroups(roster.participants, {
    mode: 'by-count',
    value: 3,
    strategy: 'random',
    excludeFacilitators: true,
    previousRounds: [{ id: 'r1', title: 'R1', durationMin: 20, strategy: 'mix-teams', groups: r1Groups }],
    seed: 22,
  });
  const r2Reporters = new Set(r2Groups.map((g) => g.reporterId));
  for (const rep of r2Reporters) {
    assert.ok(!r1Reporters.has(rep), 'Round 2 should rotate table reporters');
  }
});

test('moveParticipantToGroup and setGroupMemberMicroRole keep micro-roles consistent', () => {
  const roster = createDemoRoster();
  const r1 = roster.rounds[0];
  const firstReporter = r1.groups[0].reporterId!;
  const moved = moveParticipantToGroup(r1.groups, firstReporter, r1.groups[1].id);

  assert.ok(!moved[0].memberIds.includes(firstReporter));
  assert.ok(moved[1].memberIds.includes(firstReporter));
  assert.notEqual(moved[0].reporterId, firstReporter);

  const updatedGroup = setGroupMemberMicroRole(moved[1], firstReporter, 'challenger');
  assert.equal(getMemberMicroRole(updatedGroup, firstReporter), 'challenger');

  const unassigned = findUnassignedParticipants(
    { ...r1, groups: moveParticipantToGroup(moved, firstReporter, null) },
    roster.participants
  );
  assert.ok(unassigned.some((p) => p.id === firstReporter));
});

test('analyzeRosterMix, computeAttendanceStats, and formatBreakoutsMarkdown produce accurate summaries', () => {
  const roster = createDemoRoster();
  const stats = computeAttendanceStats(roster.participants);
  assert.equal(stats.total, 12);
  assert.equal(stats.present, 12);
  assert.equal(stats.outsidersPresent, 2);
  assert.equal(stats.assignableCount, 11);

  const mix = analyzeRosterMix(roster.participants);
  assert.ok(mix.bySeniority.length >= 4);
  assert.ok(mix.byFunction.length >= 4);
  assert.ok(mix.insights.length >= 2);

  const md = formatBreakoutsMarkdown(roster.rounds[0], roster.participants);
  assert.ok(md.includes('Round 1'));
  assert.ok(md.includes('Table A'));
  assert.ok(md.includes('— Reporter'));
});

test('timekeeperLogic formats 24h/12h wall clocks, resume-at times, and clock countdowns accurately', () => {
  const sample = new Date(2026, 11, 9, 14, 5, 9);
  assert.equal(formatWallClock(sample, { use24Hour: true, showSeconds: true }), '14:05:09');
  assert.equal(formatWallClock(sample, { use24Hour: false, showSeconds: false }), '2:05 PM');
  assert.match(formatDateStrip(sample), /9 Dec 2026/);

  const resume = formatResumeAt(sample.getTime(), 15 * 60, true);
  assert.equal(resume, '14:20');

  const secs = secondsUntilClockTime('14:35', sample);
  assert.equal(secs, 30 * 60 - 9);
  assert.equal(secondsUntilClockTime('14:35', new Date(2026, 11, 9, 14, 5, 0)), 30 * 60);
  assert.ok(BREAK_PRESETS.length >= 5);
});
