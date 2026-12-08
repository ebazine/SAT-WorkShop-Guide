import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, KeyRound, Sparkles, X } from 'lucide-react';
import { AI_KEY_CHANGED, AI_KEY_OPEN, getAiKey, openAiKeyDialog, setAiKey } from '../ai/staticApi';

/** Header button plus dialog for pasting a Gemini API key. Only rendered on static hosting. */
export const AiKeyControl: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(() => Boolean(getAiKey()));
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onChanged = () => setSaved(Boolean(getAiKey()));
    window.addEventListener(AI_KEY_OPEN, onOpen);
    window.addEventListener(AI_KEY_CHANGED, onChanged);
    return () => {
      window.removeEventListener(AI_KEY_OPEN, onOpen);
      window.removeEventListener(AI_KEY_CHANGED, onChanged);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setDraft('');
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setAiKey(draft);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={openAiKeyDialog}
        title={saved ? 'Gemini API key saved in this browser' : 'Add a Gemini API key to turn on the AI features'}
        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
      >
        <KeyRound className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">AI key</span>
        <span
          aria-label={saved ? 'Key saved' : 'No key'}
          className={`w-1.5 h-1.5 rounded-full ${saved ? 'bg-emerald-500' : 'bg-slate-300'}`}
        />
      </button>

      {open &&
        createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 no-print"
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <form
            onSubmit={save}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-key-title"
            className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-200 p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 text-[#3730A3] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <h2 id="ai-key-title" className="font-display text-base font-bold text-slate-900">
                  Turn on the AI features
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              The coach, question sharpening, starter boards and agenda critique use Google’s Gemini. Paste your own API
              key to use them. Everything else works without one.
            </p>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Gemini API key {saved && <span className="text-emerald-600 font-medium">(one is saved)</span>}
              </span>
              <input
                ref={inputRef}
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={saved ? 'Paste a new key to replace it' : 'Paste your key'}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#3730A3]"
              />
            </label>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              The key stays in this browser only. Requests go directly from your browser to Google, not through any other
              server. Use a key you are comfortable keeping on this device.{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[#3730A3] font-medium underline"
              >
                Get a free key <ExternalLink className="w-3 h-3" />
              </a>
            </p>
            <div className="flex items-center justify-between gap-2 pt-1">
              {saved ? (
                <button
                  type="button"
                  onClick={() => {
                    setAiKey('');
                    setOpen(false);
                  }}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                >
                  Remove saved key
                </button>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={!draft.trim()}
                className="px-4 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
              >
                Save key
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}
    </>
  );
};
