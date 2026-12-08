import test from 'node:test';
import assert from 'node:assert/strict';
import type { GoogleGenAI } from '@google/genai';
import { KEY_MISSING_BROWSER, handleAiRoute, parseJsonObject } from '../ai/aiRoutes';

type Call = { contents: string; systemInstruction: string };

/** A fake Gemini client that records its calls and replies with the given text (or throws). */
function fakeAi(reply: string | Error, calls: Call[] = []): GoogleGenAI {
  return {
    models: {
      generateContent: async (req: { contents: string; config: { systemInstruction: string } }) => {
        calls.push({ contents: req.contents, systemInstruction: req.config.systemInstruction });
        if (reply instanceof Error) throw reply;
        return { text: reply };
      },
    },
  } as unknown as GoogleGenAI;
}

test('without a key every AI route answers 503 with the caller-specific hint', async () => {
  const r = await handleAiRoute('/api/ai/coach', {}, null, KEY_MISSING_BROWSER);
  assert.equal(r.status, 503);
  assert.deepEqual(r.body, { error: KEY_MISSING_BROWSER });
});

test('unknown routes answer 404', async () => {
  const r = await handleAiRoute('/api/ai/nope', {}, fakeAi('{}'));
  assert.equal(r.status, 404);
});

test('routes validate their input before calling the model', async () => {
  const calls: Call[] = [];
  const ai = fakeAi('{}', calls);
  assert.equal((await handleAiRoute('/api/ai/sharpen-question', {}, ai)).status, 400);
  assert.equal((await handleAiRoute('/api/ai/generate-kit', {}, ai)).status, 400);
  assert.equal((await handleAiRoute('/api/ai/critique-agenda', { items: [] }, ai)).status, 400);
  assert.equal((await handleAiRoute('/api/ai/groan-coach', { situation: '  ' }, ai)).status, 400);
  assert.equal(calls.length, 0, 'the model is never called for invalid input');
});

test('sharpen-question trims and truncates input and returns the parsed JSON', async () => {
  const calls: Call[] = [];
  const reply = { focalQuestion: 'What?', alternatives: ['a', 'b'], magicalOpener: 'Why?' };
  const r = await handleAiRoute(
    '/api/ai/sharpen-question',
    { topic: `  ${'t'.repeat(500)}  `, challenge: 'c' },
    fakeAi(JSON.stringify(reply), calls)
  );
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, reply);
  assert.ok(calls[0].contents.includes(`Workshop Topic: ${'t'.repeat(300)}\n`), 'topic cut to 300 characters');
});

test('model output wrapped in a json code fence still parses', async () => {
  const r = await handleAiRoute(
    '/api/ai/groan-coach',
    { situation: 'Two people keep interrupting' },
    fakeAi('```json\n{"label":"L","diagnosis":"D","verbatimScript":"S","nextStructuralMove":"N"}\n```')
  );
  assert.equal(r.status, 200);
  assert.equal((r.body as { label: string }).label, 'L');
  assert.throws(() => parseJsonObject('[1,2]'));
});

test('coach keeps only valid suggestions and clamps lengths', async () => {
  const reply = {
    reply: 'r'.repeat(2000),
    insight: 'why',
    quickReplies: ['a', '', 'b', 'c', 'd', 'e'],
    suggestions: [
      { field: 'goal', value: 'strategy', why: 'ok' },
      { field: 'goal', value: 'made-up', why: 'bad enum' },
      { field: 'addTechnique', value: 'ach', why: 'in catalogue' },
      { field: 'addTechnique', value: 'unknown-id', why: 'not in catalogue' },
      { field: 'bogus', value: 'x', why: 'unknown field' },
      { field: 'title', value: '   ', why: 'empty' },
      { field: 'title', value: 'A title', why: 'ok' },
      { field: 'title', value: 'Another', why: 'beyond the cap of three' },
    ],
  };
  const r = await handleAiRoute(
    '/api/ai/coach',
    { step: 'purpose', mode: 'start', catalogue: [{ id: 'ach', name: 'ACH', zone: 'convergent', minutes: 45, bestFor: 'x' }], messages: [] },
    fakeAi(JSON.stringify(reply))
  );
  const body = r.body as { reply: string; quickReplies: string[]; suggestions: Array<{ field: string; value: string }> };
  assert.equal(r.status, 200);
  assert.equal(body.reply.length, 1200);
  assert.deepEqual(body.quickReplies, ['a', 'b', 'c', 'd']);
  assert.deepEqual(
    body.suggestions.map((s) => `${s.field}:${s.value}`),
    ['goal:strategy', 'addTechnique:ach', 'title:A title']
  );
});

test('SDK errors map to friendly statuses', async () => {
  const quiet = console.error;
  console.error = () => {};
  try {
    const run = (msg: string) => handleAiRoute('/api/ai/groan-coach', { situation: 's' }, fakeAi(new Error(msg)));
    assert.equal((await run('got status: 429 RESOURCE_EXHAUSTED')).status, 429);
    assert.equal((await run('403 PERMISSION_DENIED')).status, 403);
    assert.equal((await run('API_KEY_INVALID')).status, 400);
    assert.equal((await run('boom')).status, 500);
  } finally {
    console.error = quiet;
  }
});
