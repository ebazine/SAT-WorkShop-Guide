/**
 * Browser-only replacement for the Express AI routes, used on static hosting (GitHub Pages).
 *
 * The app calls `/api/health` and `/api/ai/*` with fetch. On a static site there is no server, so
 * `installStaticApi()` intercepts those calls and answers them in the browser: the same prompts and
 * validation as the server (src/ai/aiRoutes.ts), sent straight to Google's Gemini API with a key the
 * user pastes in. The key is kept in this browser's localStorage and never sent anywhere else.
 */

export const STATIC_HOSTING = import.meta.env.VITE_STATIC_HOSTING === 'true';

const KEY_STORAGE = 'sat_workshop_studio_gemini_key_v1';
export const AI_KEY_CHANGED = 'sat-ai-key-changed';
export const AI_KEY_OPEN = 'sat-ai-key-open';

export function getAiKey(): string {
  try {
    return localStorage.getItem(KEY_STORAGE)?.trim() ?? '';
  } catch {
    return '';
  }
}

/** Save (or, with an empty string, remove) the key and tell the rest of the app. */
export function setAiKey(key: string): void {
  const clean = key.trim();
  try {
    if (clean) localStorage.setItem(KEY_STORAGE, clean);
    else localStorage.removeItem(KEY_STORAGE);
  } catch {
    /* storage blocked: the key just won't persist */
  }
  window.dispatchEvent(new Event(AI_KEY_CHANGED));
}

export function openAiKeyDialog(): void {
  window.dispatchEvent(new Event(AI_KEY_OPEN));
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

let routesPromise: Promise<typeof import('./aiRoutes')> | null = null;
let genaiPromise: Promise<typeof import('@google/genai')> | null = null;

async function answer(path: string, rawBody: string | undefined): Promise<Response> {
  const key = getAiKey();
  routesPromise ??= import('./aiRoutes');
  const routes = await routesPromise;
  let body: unknown = {};
  try {
    body = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return json(400, { error: 'Invalid JSON request body.' });
  }
  let ai = null;
  if (key) {
    genaiPromise ??= import('@google/genai');
    const { GoogleGenAI } = await genaiPromise;
    ai = new GoogleGenAI({ apiKey: key });
  }
  const result = await routes.handleAiRoute(path, body, ai, routes.KEY_MISSING_BROWSER);
  return json(result.status, result.body);
}

export function installStaticApi(): void {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    // Only our own root-relative API paths are intercepted; every other request goes through untouched.
    if (!raw.startsWith('/api/')) return realFetch(input, init);
    const path = raw.split('?')[0];
    if (path === '/api/health') return json(200, { ok: true, aiConfigured: Boolean(getAiKey()), mode: 'browser' });
    const body = typeof init?.body === 'string' ? init.body : undefined;
    try {
      return await answer(path, body);
    } catch (err) {
      console.error('[Static AI]', err);
      return json(500, { error: 'Could not reach the Gemini service. Check your connection and API key.' });
    }
  };
}
