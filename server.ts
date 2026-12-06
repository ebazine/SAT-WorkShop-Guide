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

function handleAiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unexpected AI service error';
  const status =
    message.includes('403') || message.includes('PERMISSION_DENIED')
      ? 403
      : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
      ? 429
      : message.includes('400') || message.includes('API_KEY_INVALID')
      ? 400
      : 500;
  res.status(status).json({ error: message });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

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
      const parsed = JSON.parse((response.text ?? '{}').trim());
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
      const parsed = JSON.parse((response.text ?? '{}').trim());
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
      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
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
      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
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
