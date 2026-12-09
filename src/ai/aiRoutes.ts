/**
 * AI routes shared by the Express server (server.ts) and the static, browser-only build
 * (src/ai/staticApi.ts). Each route validates its input, calls Gemini and returns
 * { status, body } so the caller decides how to deliver it (HTTP response or fake fetch response).
 */
import { GoogleGenAI, Type } from '@google/genai';

export const MODEL = 'gemini-4-hydrogen';

export interface AiResult {
  status: number;
  body: unknown;
}

const ok = (body: unknown): AiResult => ({ status: 200, body });
const fail = (status: number, error: string): AiResult => ({ status, body: { error } });

export function parseJsonObject(raw: string | undefined): Record<string, unknown> {
  const cleaned = String(raw ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned || '{}');
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Unexpected structured response format');
  }
  return parsed as Record<string, unknown>;
}

/** Map an error thrown by the Gemini SDK to a friendly message and status. */
export function aiError(err: unknown): AiResult {
  const message = err instanceof Error ? err.message : 'Unexpected AI service error';
  console.error('[AI Route Error]', message);
  if (message.includes('403') || message.includes('PERMISSION_DENIED')) {
    return fail(403, 'The configured Gemini API key does not have permission for this model.');
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return fail(429, 'The AI service is temporarily rate-limited. Please wait a moment and try again.');
  }
  if (message.includes('400') || message.includes('API_KEY_INVALID')) {
    return fail(400, 'The AI request could not be processed. Check your input or API key configuration.');
  }
  return fail(500, 'The AI service encountered an unexpected error. Please try again.');
}

async function sharpenQuestion(body: any, ai: GoogleGenAI): Promise<AiResult> {
  const topic = String(body?.topic ?? '').trim().slice(0, 300);
  const challenge = String(body?.challenge ?? '').trim().slice(0, 1200);
  if (!topic && !challenge) {
    return fail(400, 'Provide a workshop topic or challenge to sharpen.');
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Workshop Topic: ${topic}\nContext/Challenge: ${challenge}`,
      config: {
        systemInstruction:
          'You are a senior Structured Analytic Techniques (SAT) and participatory workshop facilitator (trained in Heuer & Pherson, Sam Kaner, and Rumelt). Rewrite the workshop challenge into one crisp, neutral, inquiry-oriented focal analytic question (max 28 words) that avoids presupposing a single solution, plus two alternative angles and one opening "Magical Question" (Priya Parker style) to connect participants to purpose.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            focalQuestion: { type: Type.STRING },
            alternatives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            magicalOpener: { type: Type.STRING },
          },
          required: ['focalQuestion', 'alternatives', 'magicalOpener'],
        },
      },
    });
    const parsed = parseJsonObject(response.text);
    return ok(parsed);
  } catch (err) {
    return aiError(err);
  }
}

async function generateKit(body: any, ai: GoogleGenAI): Promise<AiResult> {
  const topic = String(body?.topic ?? '').trim().slice(0, 300);
  const focalQuestion = String(body?.focalQuestion ?? '').trim().slice(0, 500);
  const goal = String(body?.goal ?? 'strategy').trim().slice(0, 80);
  const roomRisk = String(body?.roomRisk ?? 'groupthink').trim().slice(0, 80);

  if (!topic && !focalQuestion) {
    return fail(400, 'Provide a topic or focal question before generating starter boards.');
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Topic: ${topic}\nFocal Question: ${focalQuestion}\nPrimary Goal: ${goal}\nExpected Room Risk: ${roomRisk}`,
      config: {
        systemInstruction:
          'You are a master SAT & participatory facilitation architect. Generate realistic, concise, domain-specific starter artifacts for a live workshop across Key Assumptions Check (4 items), ACH (4 mutually exclusive hypotheses + 4 diagnostic evidence items), Premortem (3 concrete failure causes with fixes and signposts), Bowtie (1 central risk event), Indicators (3 observable signposts), and a crisp 2-sentence BLUF.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            assumptions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  status: { type: Type.STRING },
                  opposite: { type: Type.STRING },
                },
                required: ['text', 'status', 'opposite'],
              },
            },
            hypotheses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            evidence: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            premortemCauses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  cause: { type: Type.STRING },
                  fragility: { type: Type.STRING },
                  fix: { type: Type.STRING },
                  signpost: { type: Type.STRING },
                },
                required: ['cause', 'fragility', 'fix', 'signpost'],
              },
            },
            bowtieEvent: { type: Type.STRING },
            indicators: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  signal: { type: Type.STRING },
                  scenario: { type: Type.STRING },
                  cadence: { type: Type.STRING },
                  trigger: { type: Type.STRING },
                },
                required: ['signal', 'scenario', 'cadence', 'trigger'],
              },
            },
            bluf: { type: Type.STRING },
          },
          required: ['assumptions', 'hypotheses', 'evidence', 'premortemCauses', 'bowtieEvent', 'indicators', 'bluf'],
        },
      },
    });
    const parsed = parseJsonObject(response.text);
    return ok(parsed);
  } catch (err) {
    return aiError(err);
  }
}

async function critiqueAgenda(body: any, ai: GoogleGenAI): Promise<AiResult> {
  const title = String(body?.title ?? '').trim().slice(0, 200);
  const question = String(body?.question ?? '').trim().slice(0, 400);
  const participants = String(body?.participants ?? '').trim().slice(0, 120);
  const items = Array.isArray(body?.items) ? body.items.slice(0, 30) : [];

  if (!items.length) {
    return fail(400, 'Add at least one agenda module before requesting a critique.');
  }

  const formattedItems = items
    .map(
      (it: { title?: string; duration?: number; zone?: string }, i: number) =>
        `${i + 1}. ${String(it.title ?? '')} (${Number(it.duration ?? 0)}m, ${String(it.zone ?? '')})`
    )
    .join('\n');

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Workshop: ${title}\nFocal Question: ${question}\nParticipants: ${participants}\nAgenda:\n${formattedItems}`,
      config: {
        systemInstruction:
          'You are a master workshop designer trained in Heuer & Pherson SATs, Sam Kaner Diamond of Participatory Decision-Making, Liberating Structures, Design Thinking, Systems & Strategy, Gamestorming, Hybrid methods, and Rob Fitzpatrick biological pacing. Audit this agenda concisely: identify 2 strengths, 2-3 specific structural, handoff-continuity, or debiasing risks, and 2 actionable swaps or timing adjustments.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            risks: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['verdict', 'strengths', 'risks', 'suggestions'],
        },
      },
    });
    const parsed = parseJsonObject(response.text);
    return ok(parsed);
  } catch (err) {
    return aiError(err);
  }
}

async function coach(body: any, ai: GoogleGenAI): Promise<AiResult> {
  const STEP_FOCUS: Record<string, string> = {
    purpose: 'Purpose — why the workshop exists and the single focal question the room will work on.',
    people: 'People — who is in the room, group size, format, who holds power, and likely group dynamics.',
    outcomes: 'Outcomes — what must exist at the end, who decides and by which decision rule, what success looks like.',
    methods: 'Methods — which techniques take the group from question to outcome along the diamond (open up, work through, narrow down, close).',
    agenda: 'Agenda — timing, sequence, breaks and energy across the session.',
    ready: 'Readiness — logistics, pre-reads, materials, roles and follow-up after the workshop.',
    general: 'Any aspect of designing or running this workshop.',
  };
  const GOALS = ['strategy', 'diagnosis', 'stresstest', 'alignment', 'foresight', 'appraisal'];
  const OUTCOMES = ['decision', 'options', 'diagnosis', 'tested-plan', 'scenarios', 'action-plan', 'alignment'];
  const RISKS = ['groupthink', 'dominance', 'deadlock', 'mirroring', 'deception'];
  const FIELDS = [
    'title',
    'focalQuestion',
    'context',
    'goal',
    'participants',
    'sponsor',
    'decisionRule',
    'successLooksLike',
    'outcome',
    'roomRisk',
    'addTechnique',
    'removeTechnique',
  ];

  const step = String(body?.step ?? 'general');
  const focus = STEP_FOCUS[step] ?? STEP_FOCUS.general;
  const mode = body?.mode === 'start' ? 'start' : 'reply';
  const workshop = body?.workshop && typeof body.workshop === 'object' ? body.workshop : {};
  const catalogue: Array<{ id: string; name: string; zone: string; minutes: number; bestFor: string }> =
    Array.isArray(body?.catalogue)
      ? body.catalogue
          .slice(0, 80)
          .filter((t: any) => t && typeof t.id === 'string')
          .map((t: any) => ({
            id: String(t.id).slice(0, 60),
            name: String(t.name ?? '').slice(0, 80),
            zone: String(t.zone ?? '').slice(0, 20),
            minutes: Number(t.minutes) || 0,
            bestFor: String(t.bestFor ?? '').slice(0, 160),
          }))
      : [];
  const techIds = new Set(catalogue.map((t) => t.id));
  const messages: Array<{ role: string; text: string }> = Array.isArray(body?.messages)
    ? body.messages
        .slice(-16)
        .filter((m: any) => m && typeof m.text === 'string')
        .map((m: any) => ({ role: m.role === 'user' ? 'Facilitator' : 'Coach', text: String(m.text).slice(0, 1500) }))
    : [];

  const transcript = messages.map((m) => `${m.role}: ${m.text}`).join('\n');
  const task =
    mode === 'start'
      ? 'Open the conversation for this step: in one sentence reflect what is already filled in (or that it is empty), then ask your first question.'
      : 'Respond to the facilitator’s latest message, then ask your next follow-up question.';

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        `CURRENT STEP: ${focus}`,
        `WORKSHOP STATE (JSON): ${JSON.stringify(workshop).slice(0, 6000)}`,
        `TECHNIQUE CATALOGUE (id | name | diamond zone | minutes | best for):\n${catalogue
          .map((t) => `${t.id} | ${t.name} | ${t.zone} | ${t.minutes} | ${t.bestFor}`)
          .join('\n')}`,
        `CONVERSATION SO FAR:\n${transcript || '(none yet)'}`,
        `TASK: ${task}`,
      ].join('\n\n'),
      config: {
        systemInstruction: [
          'You are an experienced workshop design coach grounded in Sam Kaner (Diamond of Participatory Decision-Making), Liberating Structures, Gamestorming, Priya Parker and Heuer & Pherson structured analytic techniques.',
          'You help a facilitator design a workshop step by step. Coach, do not take over: the facilitator stays the designer.',
          'Rules:',
          '- Ask exactly ONE focused question per reply, and make it the last sentence. If the facilitator asks you something directly, answer it briefly first.',
          '- Build on the facilitator’s own words. If an answer is vague, contradictory or risky, say so kindly and probe deeper.',
          '- Open up possibilities they may not have considered ("Another option is…", "Have you considered…"), especially about group dynamics, decision rights and what happens after the workshop.',
          '- Keep the reply under 90 words, in plain English. Explain any technical term in a few words.',
          '- quickReplies: 2–4 short answers (max 7 words each) the facilitator could tap in reply to your question; include an "I’m not sure" type option when helpful.',
          '- insight: one short sentence explaining why your question matters (this teaches the facilitator).',
          '- suggestions: only when the facilitator has given enough information, propose up to 3 concrete changes they can accept with one click, each with a one-sentence why. Otherwise return an empty list.',
          `- Suggestion fields: ${FIELDS.join(', ')}. For goal use one of [${GOALS.join(', ')}]; for outcome one of [${OUTCOMES.join(', ')}]; for roomRisk one of [${RISKS.join(', ')}]; for addTechnique/removeTechnique use an id from the catalogue. For focalQuestion write a complete open question ending with "?".`,
          '- Never invent facts about the organisation, people or context.',
        ].join('\n'),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            insight: { type: Type.STRING },
            quickReplies: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  field: { type: Type.STRING, enum: FIELDS },
                  value: { type: Type.STRING },
                  why: { type: Type.STRING },
                },
                required: ['field', 'value', 'why'],
              },
            },
          },
          required: ['reply', 'insight', 'quickReplies', 'suggestions'],
        },
      },
    });
    const parsed = parseJsonObject(response.text);
    const valid = (field: string, value: string) => {
      if (!FIELDS.includes(field) || !value.trim()) return false;
      if (field === 'goal') return GOALS.includes(value);
      if (field === 'outcome') return OUTCOMES.includes(value);
      if (field === 'roomRisk') return RISKS.includes(value);
      if (field === 'addTechnique' || field === 'removeTechnique') return techIds.has(value);
      return true;
    };
    return ok({
      reply: String(parsed.reply ?? '').slice(0, 1200),
      insight: String(parsed.insight ?? '').slice(0, 300),
      quickReplies: (Array.isArray(parsed.quickReplies) ? parsed.quickReplies : [])
        .map((q: unknown) => String(q).slice(0, 60))
        .filter(Boolean)
        .slice(0, 4),
      suggestions: (Array.isArray(parsed.suggestions) ? parsed.suggestions : [])
        .map((s: any) => ({
          field: String(s?.field ?? ''),
          value: String(s?.value ?? '').slice(0, 600),
          why: String(s?.why ?? '').slice(0, 300),
        }))
        .filter((s: { field: string; value: string }) => valid(s.field, s.value))
        .slice(0, 3),
    });
  } catch (err) {
    return aiError(err);
  }
}

async function groanCoach(body: any, ai: GoogleGenAI): Promise<AiResult> {
  const situation = String(body?.situation ?? '').trim().slice(0, 1000);
  if (!situation) {
    return fail(400, 'Describe the room dynamic you need a script for.');
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Live workshop room situation: ${situation}`,
      config: {
        systemInstruction:
          'You are an executive workshop facilitator skilled in Sam Kaner facilitation, Marshall Rosenberg Nonviolent Communication (OFNR), Chris Voss Tactical Empathy (Labeling & Mirroring), Fisher & Ury Principled Negotiation, and Richards Heuer SAT debiasing. Produce a calm, ready-to-speak verbatim intervention script, a brief diagnosis of the group dynamic, and an immediate structural format pivot (e.g., silent cards, 1-2-4-All, ACH wall externalization, or biological break).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            diagnosis: { type: Type.STRING },
            verbatimScript: { type: Type.STRING },
            nextStructuralMove: { type: Type.STRING },
          },
          required: ['label', 'diagnosis', 'verbatimScript', 'nextStructuralMove'],
        },
      },
    });
    const parsed = parseJsonObject(response.text);
    return ok(parsed);
  } catch (err) {
    return aiError(err);
  }
}

const ROUTES: Record<string, (body: any, ai: GoogleGenAI) => Promise<AiResult>> = {
  '/api/ai/sharpen-question': sharpenQuestion,
  '/api/ai/generate-kit': generateKit,
  '/api/ai/critique-agenda': critiqueAgenda,
  '/api/ai/coach': coach,
  '/api/ai/groan-coach': groanCoach,
};

export const KEY_MISSING_SERVER = 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.';
export const KEY_MISSING_BROWSER = 'Add your Gemini API key (AI key button, top right) to use the AI features.';

/**
 * Run one AI route. `ai` is null when no key is configured; `keyMissingMessage` says how to fix it
 * in the caller's environment. Unknown paths give 404.
 */
export async function handleAiRoute(
  path: string,
  body: unknown,
  ai: GoogleGenAI | null,
  keyMissingMessage: string = KEY_MISSING_SERVER
): Promise<AiResult> {
  const route = ROUTES[path];
  if (!route) return fail(404, 'API endpoint not found.');
  if (!ai) return fail(503, keyMissingMessage);
  return route(body, ai);
}
