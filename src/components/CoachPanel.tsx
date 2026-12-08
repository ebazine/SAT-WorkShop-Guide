import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Lightbulb, Loader2, MessageCircleQuestion, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { SETUP_STEPS } from '../data/setupGuide';
import { TECHNIQUE_INSIGHTS } from '../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../data/techniques';
import type { CoachMessage, CoachSuggestion, SetupStepId, WorkspaceSnapshot } from '../types/workshop';
import { describeSuggestion, offlineCoachTurn, summarizeForCoach } from '../utils/setupLogic';
import { AI_KEY_CHANGED, STATIC_HOSTING, openAiKeyDialog } from '../ai/staticApi';

const CATALOGUE = SAT_TECHNIQUES.map((t) => ({
  id: t.id,
  name: t.name,
  zone: t.zone,
  minutes: t.duration,
  bestFor: TECHNIQUE_INSIGHTS[t.id]?.bestFor ?? t.summary,
}));

let aiStatusPromise: Promise<boolean> | null = null;
/** Ask the server whether a Gemini key is configured; retry automatically after transient errors. */
function checkAiAvailable(): Promise<boolean> {
  if (!aiStatusPromise) {
    aiStatusPromise = fetch('/api/health')
      .then((r) => {
        if (!r.ok) {
          aiStatusPromise = null;
          return null;
        }
        return r.json();
      })
      .then((d) => Boolean(d && d.aiConfigured))
      .catch(() => {
        aiStatusPromise = null;
        return false;
      });
  }
  return aiStatusPromise;
}

// A new or removed key (static hosting) invalidates the cached answer.
if (typeof window !== 'undefined') {
  window.addEventListener(AI_KEY_CHANGED, () => {
    aiStatusPromise = null;
  });
}

function newId(): string {
  return `cm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

interface CoachPanelProps {
  ws: WorkspaceSnapshot;
  step: SetupStepId | 'general';
  messages: CoachMessage[];
  onAppend: (msg: CoachMessage) => void;
  onUpdateSuggestion: (messageId: string, suggestionId: string, status: CoachSuggestion['status']) => void;
  onApplySuggestion: (s: CoachSuggestion) => boolean;
  onClear: () => void;
  variant?: 'inline' | 'drawer';
  onClose?: () => void;
}

export const CoachPanel: React.FC<CoachPanelProps> = ({
  ws,
  step,
  messages,
  onAppend,
  onUpdateSuggestion,
  onApplySuggestion,
  onClear,
  variant = 'inline',
  onClose,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const aliveRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    aliveRef.current = true;
    const refresh = () =>
      checkAiAvailable().then((ok) => {
        if (aliveRef.current) setAiAvailable(ok);
      });
    refresh();
    const onKeyChanged = () => {
      // Run after the module-level listener above has cleared the cache.
      setTimeout(refresh, 0);
    };
    window.addEventListener(AI_KEY_CHANGED, onKeyChanged);
    return () => {
      aliveRef.current = false;
      abortRef.current?.abort();
      window.removeEventListener(AI_KEY_CHANGED, onKeyChanged);
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, loading]);

  const stepGuide = SETUP_STEPS.find((s) => s.id === step);
  const stepLabel = stepGuide ? `Step ${stepGuide.number} · ${stepGuide.label}` : 'Your workshop';
  const hasStepMessages = messages.some((m) => m.step === step);
  const lastCoachIdx = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) if (messages[i].role === 'coach') return i;
    return -1;
  }, [messages]);
  const lastIsCoach = lastCoachIdx === messages.length - 1;

  const ask = async (text: string | null, mode: 'start' | 'reply') => {
    if (loading) return;
    setError(null);
    let history = messages;
    if (text) {
      const userMsg: CoachMessage = { id: newId(), role: 'user', text, step };
      onAppend(userMsg);
      history = [...messages, userMsg];
      setInput('');
    }
    setLoading(true);

    const offline = async () => {
      await new Promise((r) => window.setTimeout(r, 350));
      if (!aliveRef.current) return;
      const guideStep: SetupStepId = step === 'general' ? 'purpose' : step;
      onAppend({ ...offlineCoachTurn(guideStep, history, newId), step });
    };

    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    try {
      const ok = aiAvailable ?? (await checkAiAvailable());
      if (!aliveRef.current) return;
      if (!ok) {
        await offline();
        return;
      }
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          step,
          mode,
          workshop: summarizeForCoach(ws, SAT_TECHNIQUES),
          catalogue: CATALOGUE,
          messages: history.slice(-16).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!aliveRef.current) return;
      if (res.status === 503) {
        setAiAvailable(false);
        await offline();
        return;
      }
      if (!res.ok) throw new Error(data?.error || 'The coach could not answer.');
      onAppend({
        id: newId(),
        role: 'coach',
        step,
        text: String(data.reply || 'Could you tell me a bit more?'),
        insight: data.insight ? String(data.insight) : undefined,
        quickReplies: Array.isArray(data.quickReplies) ? data.quickReplies.slice(0, 4) : undefined,
        suggestions: Array.isArray(data.suggestions)
          ? data.suggestions.map((s: { field: CoachSuggestion['field']; value: string; why: string }) => ({
              id: newId(),
              field: s.field,
              value: s.value,
              why: s.why,
              status: 'open' as const,
            }))
          : undefined,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (aliveRef.current) {
        setError(err instanceof Error ? err.message : 'The coach could not answer.');
      }
    } finally {
      if (aliveRef.current) {
        setLoading(false);
        window.setTimeout(() => inputRef.current?.focus(), 0);
      }
    }
  };

  const shell =
    variant === 'drawer'
      ? 'h-full flex flex-col bg-white'
      : 'h-full flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden';

  let lastStep: string | null = null;

  return (
    <section className={shell} aria-label="Workshop coach">
      <header className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-gradient-to-r from-indigo-50/80 to-white">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#3730A3] text-white flex items-center justify-center shrink-0">
            <MessageCircleQuestion className="w-4 h-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-bold text-slate-900">Workshop coach</p>
            <p className="text-[11px] text-slate-500 truncate">
              {stepLabel}
              {aiAvailable === false && ' · built-in questions'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 0 &&
            (confirmClear ? (
              <span className="flex items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    setConfirmClear(false);
                  }}
                  className="px-2 py-1 rounded-md bg-rose-600 text-white font-semibold cursor-pointer"
                >
                  Clear chat
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-1 rounded-md border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Keep
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                title="Start the conversation over"
                aria-label="Clear conversation"
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            ))}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close coach"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <div ref={listRef} className="flex-1 overflow-y-auto custom-scroll px-4 py-4 space-y-3" aria-live="polite">
        {messages.map((m, idx) => {
          const divider =
            m.step !== lastStep && messages.length > 1 ? (
              <div className="flex items-center gap-2 pt-1" aria-hidden="true">
                <span className="h-px flex-1 bg-slate-100" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {SETUP_STEPS.find((s) => s.id === m.step)?.label ?? 'General'}
                </span>
                <span className="h-px flex-1 bg-slate-100" />
              </div>
            ) : null;
          lastStep = m.step;
          if (m.role === 'user') {
            return (
              <React.Fragment key={m.id}>
                {divider}
                <div className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-slate-900 text-white text-xs leading-relaxed px-3.5 py-2.5 whitespace-pre-wrap">
                    {m.text}
                  </p>
                </div>
              </React.Fragment>
            );
          }
          return (
            <React.Fragment key={m.id}>
              {divider}
              <div className="space-y-2">
                <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-[#F1F5F9] text-slate-800 text-xs leading-relaxed px-3.5 py-2.5 whitespace-pre-wrap">
                  {m.text}
                </div>
                {m.insight && (
                  <p className="flex items-start gap-1.5 text-[11px] text-slate-500 leading-snug pl-1">
                    <Lightbulb className="w-3 h-3 mt-0.5 text-amber-500 shrink-0" />
                    <span>
                      <span className="font-semibold text-slate-600">Why I ask: </span>
                      {m.insight}
                    </span>
                  </p>
                )}
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="space-y-2">
                    {m.suggestions.map((s) => (
                      <div
                        key={s.id}
                        className={`rounded-xl border p-3 text-xs ${
                          s.status === 'applied'
                            ? 'border-emerald-200 bg-emerald-50/60'
                            : s.status === 'dismissed'
                            ? 'border-slate-200 bg-white opacity-60'
                            : 'border-indigo-200 bg-white'
                        }`}
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3730A3]">
                          Suggestion · {describeSuggestion(s, SAT_TECHNIQUES)}
                        </p>
                        {!['addTechnique', 'removeTechnique', 'goal', 'outcome', 'roomRisk'].includes(s.field) && (
                          <p className="mt-1 font-semibold text-slate-900 leading-snug">“{s.value}”</p>
                        )}
                        <p className="mt-1 text-slate-600 leading-snug">{s.why}</p>
                        {s.status === 'open' ? (
                          <div className="mt-2 flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (onApplySuggestion(s)) onUpdateSuggestion(m.id, s.id, 'applied');
                              }}
                              className="px-2.5 py-1 rounded-md bg-[#3730A3] hover:bg-[#312E81] text-white font-semibold cursor-pointer"
                            >
                              Apply
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateSuggestion(m.id, s.id, 'dismissed')}
                              className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
                            >
                              Not now
                            </button>
                          </div>
                        ) : (
                          <p className="mt-1.5 text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1">
                            {s.status === 'applied' ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" /> Applied
                              </>
                            ) : (
                              'Dismissed'
                            )}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {idx === lastCoachIdx && lastIsCoach && !loading && m.step === step && m.quickReplies && m.quickReplies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {m.quickReplies.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => ask(q, 'reply')}
                        className="px-2.5 py-1 rounded-full border border-indigo-200 bg-white hover:bg-indigo-50 text-[11px] font-semibold text-[#3730A3] cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}

        {!hasStepMessages && !loading && (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-3">
            <p className="text-xs text-slate-700 leading-relaxed">
              I’ll ask you questions about{' '}
              <strong className="text-slate-900">{stepGuide ? stepGuide.label.toLowerCase() : 'your workshop'}</strong>,
              one at a time, and follow up on your answers. When I have enough, I’ll propose changes you can accept
              with one click. You stay the designer.
            </p>
            {aiAvailable === false && (
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {STATIC_HOSTING ? (
                  <>
                    I’m using the built-in question guide.{' '}
                    <button
                      type="button"
                      onClick={openAiKeyDialog}
                      className="font-semibold text-[#3730A3] underline cursor-pointer"
                    >
                      Add a Gemini API key
                    </button>{' '}
                    for adaptive follow-ups and suggestions.
                  </>
                ) : (
                  <>
                    The AI service is not configured on this server, so I’ll use the built-in question guide. Add a{' '}
                    <code className="font-mono">GEMINI_API_KEY</code> for adaptive follow-ups and suggestions.
                  </>
                )}
              </p>
            )}
            <button
              type="button"
              onClick={() => ask(null, 'start')}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Coach me on this step
            </button>
          </div>
        )}

        {hasStepMessages && !loading && lastIsCoach && messages[messages.length - 1].step !== step && (
          <button
            type="button"
            onClick={() => ask(null, 'start')}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-[#3730A3] text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Continue with {stepGuide ? stepGuide.label.toLowerCase() : 'this'}
          </button>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-[11px] text-slate-500 pl-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Coach is thinking…
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 space-y-2">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => ask(null, hasStepMessages ? 'reply' : 'start')}
              className="font-semibold underline cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}
      </div>

      <form
        className="border-t border-slate-200 p-3 flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const clean = input.trim();
          if (clean) ask(clean, hasStepMessages ? 'reply' : 'start');
        }}
      >
        <label htmlFor={`coach-input-${variant}`} className="sr-only">
          Answer the coach or ask a question
        </label>
        <textarea
          id={`coach-input-${variant}`}
          ref={inputRef}
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              const clean = input.trim();
              if (clean) ask(clean, hasStepMessages ? 'reply' : 'start');
            }
          }}
          placeholder="Answer in your own words, or ask anything…"
          className="flex-1 resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          aria-label="Send"
          className="p-2.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </section>
  );
};
