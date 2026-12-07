import test from 'node:test';
import assert from 'node:assert/strict';
import { HISTORY_GROUP_MS, historyReducer, initHistory } from './history';
import {
  LEGACY_STORAGE_KEY,
  LIBRARY_STORAGE_KEY,
  createBlankWorkspace,
  createDemoWorkspace,
  loadLibrary,
  normalizeWorkspace,
  saveLibrary,
  upsertActive,
} from './workspaceStore';
import { buildFullSynthesisMarkdown, computeScheduleDrift, formatPenalty } from './workshopLogic';
import type { WorkshopAgenda } from '../types/workshop';

function memoryStorage(seed: Record<string, string> = {}) {
  const data = { ...seed };
  return {
    data,
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
}

test('history groups rapid edits into one undo step and separates checkpoints', () => {
  let s = initHistory({ n: 0 });
  s = historyReducer(s, { type: 'set', updater: (p) => ({ n: p.n + 1 }), now: 1000 });
  s = historyReducer(s, { type: 'set', updater: (p) => ({ n: p.n + 1 }), now: 1000 + HISTORY_GROUP_MS - 1 });
  assert.equal(s.present.n, 2);
  assert.equal(s.past.length, 1, 'typing burst should be one step');

  s = historyReducer(s, { type: 'set', updater: (p) => ({ n: p.n + 10 }), now: 1200, checkpoint: true });
  assert.equal(s.past.length, 2, 'checkpoint starts a new step even inside the group window');

  s = historyReducer(s, { type: 'undo' });
  assert.equal(s.present.n, 2);
  s = historyReducer(s, { type: 'undo' });
  assert.equal(s.present.n, 0);
  s = historyReducer(s, { type: 'redo' });
  assert.equal(s.present.n, 2);

  // A new edit after undo clears the redo stack
  s = historyReducer(s, { type: 'set', updater: () => ({ n: 99 }), now: 9000 });
  assert.equal(s.future.length, 0);
});

test('history ignores no-op updates', () => {
  const s0 = initHistory({ n: 1 });
  const s1 = historyReducer(s0, { type: 'set', updater: (p) => p, now: 5 });
  assert.equal(s1, s0);
});

test('loadLibrary migrates the single v4 workspace into a one-item library', () => {
  const legacy = createDemoWorkspace();
  legacy.agenda.title = 'Legacy Workshop';
  const { retro: _omit, ...withoutRetro } = legacy;
  const storage = memoryStorage({ [LEGACY_STORAGE_KEY]: JSON.stringify(withoutRetro) });
  const lib = loadLibrary(storage);
  assert.equal(lib.workshops.length, 1);
  assert.equal(lib.workshops[0].data.agenda.title, 'Legacy Workshop');
  assert.ok(Array.isArray(lib.workshops[0].data.retro.cards), 'missing retro board is backfilled');
  assert.equal(lib.activeId, lib.workshops[0].id);
});

test('library round-trips through storage and keeps the active workshop', () => {
  const storage = memoryStorage();
  const lib = loadLibrary(storage);
  const blank = createBlankWorkspace('Second');
  const withTwo = {
    activeId: 'ws_two',
    workshops: [...lib.workshops, { id: 'ws_two', createdAt: 'x', updatedAt: 'y', data: blank }],
  };
  assert.ok(saveLibrary(storage, withTwo));
  assert.ok(storage.data[LIBRARY_STORAGE_KEY]);
  const reloaded = loadLibrary(storage);
  assert.equal(reloaded.workshops.length, 2);
  assert.equal(reloaded.activeId, 'ws_two');

  const edited = { ...blank, agenda: { ...blank.agenda, title: 'Renamed' } };
  const updated = upsertActive(reloaded, edited);
  assert.equal(updated.workshops.find((w) => w.id === 'ws_two')?.data.agenda.title, 'Renamed');
});

test('normalizeWorkspace falls back per section on malformed input', () => {
  const fb = createBlankWorkspace();
  const out = normalizeWorkspace({ agenda: { items: 'nope' }, kac: [{ id: 'k', text: 't', status: 'solid', opposite: '' }] }, fb);
  assert.equal(out.agenda, fb.agenda);
  assert.equal(out.kac.length, 1);
  assert.equal(out.futures.quadrants.length, 4);
});

test('computeScheduleDrift reports behind / ahead / on time and hides far from the session', () => {
  const agenda: WorkshopAgenda = {
    title: 't',
    startTime: '09:00',
    question: '',
    participants: '',
    items: [
      { uid: 'a', type: 'custom', title: 'A', zone: 'divergent', duration: 30, notes: '' },
      { uid: 'b', type: 'custom', title: 'B', zone: 'groan', duration: 30, notes: '' },
    ],
  };
  const at = (h: number, m: number) => h * 60 + m;
  assert.equal(computeScheduleDrift(agenda, 0, at(9, 10))?.status, 'ontime');
  const behind = computeScheduleDrift(agenda, 0, at(9, 42));
  assert.equal(behind?.status, 'behind');
  assert.equal(behind?.minutes, 12);
  assert.equal(behind?.projectedEndClock, '10:12');
  const ahead = computeScheduleDrift(agenda, 1, at(9, 25));
  assert.equal(ahead?.status, 'ahead');
  assert.equal(ahead?.minutes, -5);
  assert.equal(computeScheduleDrift(agenda, 0, at(15, 0)), null);
});

test('formatPenalty never shows "-0"', () => {
  assert.equal(formatPenalty(0), '0');
  assert.equal(formatPenalty(3), '−3');
});

test('synthesis markdown includes the Keep/Develop/Stop/Start board sorted by votes', () => {
  const ws = createDemoWorkspace();
  const md = buildFullSynthesisMarkdown(ws);
  assert.match(md, /## 9\. Keep · Develop · Stop · Start/);
  assert.match(md, /## 10\. Parking Lot & Actions/);
  const keepLines = md.split('\n').filter((l) => l.startsWith('- **[KEEP]**'));
  assert.equal(keepLines.length, 2);
  assert.match(keepLines[0], /4 dots/);
  assert.doesNotMatch(md, /Penalty: -0/);
});
