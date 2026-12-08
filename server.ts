import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseJsonObject(raw: string | undefined): Record<string, unknown> {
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

function handleAiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unexpected AI service error';
  console.error('[AI Route Error]', message);
  if (message.includes('403') || message.includes('PERMISSION_DENIED')) {
    res.status(403).json({ error: 'The configured Gemini API key does not have permission for this model.' });
    return;
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    res.status(429).json({ error: 'The AI service is temporarily rate-limited. Please wait a moment and try again.' });
    return;
  }
  if (message.includes('400') || message.includes('API_KEY_INVALID')) {
    res.status(400).json({ error: 'The AI request could not be processed. Check your input or API key configuration.' });
    return;
  }
  res.status(500).json({ error: 'The AI service encountered an unexpected error. Please try again.' });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: Boolean(getAiClient()) });
  });

  app.post('/api/ai/sharpen-question', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const topic = String(req.body?.topic ?? '').trim().slice(0, 300);
    const challenge = String(req.body?.challenge ?? '').trim().slice(0, 1200);
    if (!topic && !challenge) {
      res.status(400).json({ error: 'Provide a workshop topic or challenge to sharpen.' });
      return;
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
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  app.post('/api/ai/generate-kit', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const topic = String(req.body?.topic ?? '').trim().slice(0, 300);
    const focalQuestion = String(req.body?.focalQuestion ?? '').trim().slice(0, 500);
    const goal = String(req.body?.goal ?? 'strategy').trim().slice(0, 80);
    const roomRisk = String(req.body?.roomRisk ?? 'groupthink').trim().slice(0, 80);

    if (!topic && !focalQuestion) {
      res.status(400).json({ error: 'Provide a topic or focal question before generating starter boards.' });
      return;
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
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  app.post('/api/ai/critique-agenda', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const title = String(req.body?.title ?? '').trim().slice(0, 200);
    const question = String(req.body?.question ?? '').trim().slice(0, 400);
    const participants = String(req.body?.participants ?? '').trim().slice(0, 120);
    const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 30) : [];

    if (!items.length) {
      res.status(400).json({ error: 'Add at least one agenda module before requesting a critique.' });
      return;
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
            'You are a master workshop designer trained in Heuer & Pherson SATs, Sam Kaner Diamond of Participatory Decision-Making, Liberating Structures, and Rob Fitzpatrick biological pacing. Audit this agenda concisely: identify 2 strengths, 2-3 specific structural or debiasing risks, and 2 actionable swaps or timing adjustments.',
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
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  /**
   * Interactive design coach: asks one question at a time, follows up on the facilitator's
   * answers, offers possibilities, and proposes concrete changes the user can accept.
   */
  app.post('/api/ai/coach', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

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

    const step = String(req.body?.step ?? 'general');
    const focus = STEP_FOCUS[step] ?? STEP_FOCUS.general;
    const mode = req.body?.mode === 'start' ? 'start' : 'reply';
    const workshop = req.body?.workshop && typeof req.body.workshop === 'object' ? req.body.workshop : {};
    const catalogue: Array<{ id: string; name: string; zone: string; minutes: number; bestFor: string }> =
      Array.isArray(req.body?.catalogue)
        ? req.body.catalogue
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
    const messages: Array<{ role: string; text: string }> = Array.isArray(req.body?.messages)
      ? req.body.messages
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
      res.json({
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
      handleAiError(res, err);
    }
  });

  app.post('/api/ai/groan-coach', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const situation = String(req.body?.situation ?? '').trim().slice(0, 1000);
    if (!situation) {
      res.status(400).json({ error: 'Describe the room dynamic you need a script for.' });
      return;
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
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAT Workshop Studio listening on http://localhost:${PORT}`);
  });
}

createServer();
