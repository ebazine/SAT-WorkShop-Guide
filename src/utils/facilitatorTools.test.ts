import assert from 'node:assert/strict';
import test from 'node:test';
import { TECHNIQUE_GUIDES } from '../data/techniqueGuides';
import { SAT_TECHNIQUES } from '../data/techniques';
import {
  buildCalendarIcs,
  buildParticipantInviteText,
  buildPrepChecklist,
  computeHandoffCue,
  formatPackingListMarkdown,
} from './facilitatorTools';
import { createBlankWorkspace, createDemoWorkspace } from './workspaceStore';

test('buildPrepChecklist deduplicates supplies across multiple techniques and captures remote tips', () => {
  const ws = createDemoWorkspace();
  const list = buildPrepChecklist(ws.agenda, SAT_TECHNIQUES);

  assert.equal(list.core.length, 4);
  assert.ok(list.materials.length >= 3, 'demo agenda should produce concrete material supplies');
  assert.ok(list.remoteTips.length >= 2, 'demo agenda should surface remote tips');

  // Verify no duplicate normalized labels
  const labels = list.materials.map((m) => m.label.toLowerCase());
  assert.equal(new Set(labels).size, labels.length);
  for (const m of list.materials) {
    assert.ok(m.usedBy.length >= 1);
  }
});

test('buildPrepChecklist handles empty agenda gracefully', () => {
  const blank = createBlankWorkspace();
  const list = buildPrepChecklist(blank.agenda, SAT_TECHNIQUES);
  assert.equal(list.core.length, 4);
  assert.equal(list.materials.length, 0);
  assert.equal(list.remoteTips.length, 0);
});

test('formatPackingListMarkdown reflects checked state and includes materials', () => {
  const ws = createDemoWorkspace();
  const list = buildPrepChecklist(ws.agenda, SAT_TECHNIQUES);
  const firstMat = list.materials[0];
  const md = formatPackingListMarkdown(ws.agenda, SAT_TECHNIQUES, {
    core_q: true,
    [firstMat.id]: true,
  });

  assert.match(md, /- \[x\] Focal question written/);
  assert.match(md, /- \[ \] Decision rule agreed/);
  assert.ok(md.includes(`- [x] ${firstMat.label}`));
});

test('computeHandoffCue returns handoff guidance and detects recommended follow-on sequences', () => {
  const ws = createDemoWorkspace();
  const satIdx = ws.agenda.items.findIndex((i) => i.techId === 'kac');
  assert.ok(satIdx >= 0, 'demo agenda should contain KAC');

  const cue = computeHandoffCue(ws.agenda, satIdx, TECHNIQUE_GUIDES);
  assert.ok(cue, 'KAC should produce a handoff cue');
  assert.ok(cue.handoffNote.length > 20);
  assert.ok(cue.nextTitle);
  assert.ok(cue.nextStartClock);

  // Break items have no techId and return null
  const breakIdx = ws.agenda.items.findIndex((i) => i.type === 'break');
  if (breakIdx >= 0) {
    assert.equal(computeHandoffCue(ws.agenda, breakIdx, TECHNIQUE_GUIDES), null);
  }
});

test('buildParticipantInviteText formats participant-friendly pre-read without internal pitfalls', () => {
  const ws = createDemoWorkspace();
  const invite = buildParticipantInviteText(ws);

  assert.ok(invite.includes(ws.agenda.title));
  assert.ok(invite.includes(ws.agenda.question));
  assert.ok(invite.includes('SESSION FLOW'));
  assert.ok(invite.includes('HOW TO PREPARE'));
  assert.ok(!invite.includes('Rescue scripts'));
});

test('buildCalendarIcs emits valid RFC 5545 event with escaped characters and midnight rollover', () => {
  const ws = createDemoWorkspace();
  ws.agenda.title = 'Strategy Sprint, Q4; Alpha';
  ws.pdfMeta.date = '2026-11-30';
  ws.agenda.startTime = '23:00';
  ws.agenda.items = [
    {
      uid: 'a1',
      type: 'sat',
      techId: 'kac',
      title: 'Key Assumptions Check',
      zone: 'groan',
      duration: 90,
      notes: 'Test rollover',
    },
  ];

  const ics = buildCalendarIcs(ws, {
    uid: 'test-uid-1',
    dtstamp: '20261101T080000Z',
  });

  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(ics.includes('UID:test-uid-1\r\n'));
  assert.ok(ics.includes('DTSTART:20261130T230000\r\n'));
  assert.ok(ics.includes('DTEND:20261201T003000\r\n'));
  assert.ok(ics.includes('SUMMARY:Strategy Sprint\\, Q4\\; Alpha\r\n'));
});
