import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyTableMapping,
  detectImportFormat,
  exportParticipantsCsv,
  parseDelimitedTable,
  parseEmailHeaderList,
  parseIcsAttendees,
  parseSmartParticipants,
} from './participantImport';
import { createDemoRoster } from './breakoutLogic';

test('detectImportFormat distinguishes CSV/TSV tables, email headers, .ics invites, and free text', () => {
  assert.equal(detectImportFormat('BEGIN:VCALENDAR\nATTENDEE;CN=Ana:mailto:ana@org.io\nEND:VCALENDAR'), 'ics');
  assert.equal(
    detectImportFormat('Elena Vance <elena@org.io>; Marcus Chen <marcus@ops.org>'),
    'email-list'
  );
  assert.equal(
    detectImportFormat('Name\tTeam\tTitle\nAna Silva\tFinance\tDirector'),
    'table'
  );
  assert.equal(
    detectImportFormat('Name,Email,Team,Seniority\nAna Silva,ana@org.io,Finance,Senior'),
    'table'
  );
  assert.equal(
    detectImportFormat('1. Jordan Patel — VP Operations, Delivery\n2. Maya Lin — UX Lead'),
    'text'
  );
});

test('parseSmartParticipants parses CSV with quoted commas, infers attributes, and flags duplicates', () => {
  const existing = createDemoRoster().participants;
  const csv = `Name,Email,Title,Team,Seniority,Management,Technical,Function,Role,Tags
Elena Lindqvist,elena@hq.org,VP Strategy,Strategy,Executive,10+ yrs,Non-Technical,Strategy,Sponsor,HQ
"Dr. Amara Osei",amara@policy.org,"Director, Global Policy",Policy Unit,Senior,4-9 yrs,Hybrid,Strategy,Participant,"Board; Priority"
Liam Gallagher,liam@platform.io,Principal Systems Architect,Platform Engineering,,,,Engineering,Participant,Cloud`;

  const preview = parseSmartParticipants(csv, existing);
  assert.equal(preview.detectedFormat, 'table');
  assert.equal(preview.candidates.length, 3);
  assert.equal(preview.duplicateCount, 1);
  assert.equal(preview.candidates[0].isDuplicate, true);
  assert.equal(preview.candidates[0].selected, false);

  const amara = preview.candidates[1];
  assert.equal(amara.name, 'Dr. Amara Osei');
  assert.equal(amara.title, 'Director, Global Policy');
  assert.equal(amara.seniority, 'senior');
  assert.equal(amara.managementExp, 'seasoned');
  assert.equal(amara.technicalDepth, 'hybrid');
  assert.deepEqual(amara.tags, ['Board', 'Priority']);

  // Liam had blank seniority/management/tech columns — auto-inferred from "Principal Systems Architect"
  const liam = preview.candidates[2];
  assert.equal(liam.seniority, 'senior');
  assert.equal(liam.technicalDepth, 'deep-tech');
  assert.equal(liam.functionArea, 'engineering');
});

test('parseEmailHeaderList and parseIcsAttendees extract names, emails, teams, and skip meeting rooms', () => {
  const emails = parseEmailHeaderList(
    '"Lind, Sofia" <sofia.lind@nordic-ops.org>; Omar Farooq (Tech Lead) <omar@cloud.io>, priya.nair@gmail.com'
  );
  assert.equal(emails.length, 3);
  assert.equal(emails[0].name, 'Sofia Lind');
  assert.equal(emails[0].team, 'Nordic Ops');
  assert.equal(emails[1].name, 'Omar Farooq');
  assert.equal(emails[1].title, 'Tech Lead');
  assert.equal(emails[2].name, 'Priya Nair');
  assert.equal(emails[2].team, ''); // generic gmail domain skipped

  const ics = `BEGIN:VCALENDAR
BEGIN:VEVENT
ORGANIZER;CN="Lead Host":mailto:host@studio.org
ATTENDEE;CUTYPE=INDIVIDUAL;CN="Dr. Clara
  Vance (Principal Advisor)":mailto:clara@advisory.org
ATTENDEE;CUTYPE=ROOM;CN="Boardroom 4":mailto:room4@studio.org
END:VEVENT
END:VCALENDAR`;
  const attendees = parseIcsAttendees(ics);
  assert.equal(attendees.length, 2);
  assert.equal(attendees[0].roleHint, 'facilitator');
  assert.equal(attendees[1].name, 'Dr. Clara Vance');
  assert.equal(attendees[1].title, 'Principal Advisor');
});

test('applyTableMapping re-maps arbitrary columns and exportParticipantsCsv round-trips cleanly', () => {
  const table = parseDelimitedTable('Engineering\tKenji Sato\tSenior Architect');
  const remapped = applyTableMapping(table, ['team', 'name', 'title'], []);
  assert.equal(remapped.candidates.length, 1);
  assert.equal(remapped.candidates[0].name, 'Kenji Sato');
  assert.equal(remapped.candidates[0].team, 'Engineering');
  assert.equal(remapped.candidates[0].technicalDepth, 'deep-tech');

  const demo = createDemoRoster().participants;
  const csv = exportParticipantsCsv(demo);
  const reimported = parseSmartParticipants(csv, []);
  assert.equal(reimported.detectedFormat, 'table');
  assert.equal(reimported.candidates.length, demo.length);
  assert.equal(reimported.candidates[0].seniority, demo[0].seniority);
  assert.equal(reimported.candidates[0].functionArea, demo[0].functionArea);
});
