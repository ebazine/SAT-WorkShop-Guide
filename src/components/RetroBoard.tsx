import React, { useState } from 'react';
import { ArrowRightCircle, Eye, EyeOff, Minus, Plus, Trash2 } from 'lucide-react';
import { RETRO_COLUMNS, RETRO_SAMPLE } from '../data/referenceData';
import type { RetroCard, RetroColumn, RetroState } from '../types/workshop';

interface RetroBoardProps {
  retro: RetroState;
  projectionMode: boolean;
  onUpdate: (updater: (prev: RetroState) => RetroState) => void;
  onSendToParkingLot: () => void;
  onNotify: (msg: string) => void;
}

const COLUMN_STYLE: Record<
  RetroColumn,
  { box: string; title: string; dot: string; chip: string }
> = {
  keep: {
    box: 'border-emerald-200 bg-emerald-50/40',
    title: 'text-emerald-900',
    dot: 'bg-emerald-500',
    chip: 'bg-emerald-600',
  },
  develop: {
    box: 'border-indigo-200 bg-indigo-50/40',
    title: 'text-indigo-900',
    dot: 'bg-[#4F46E5]',
    chip: 'bg-[#4F46E5]',
  },
  stop: {
    box: 'border-rose-200 bg-rose-50/40',
    title: 'text-rose-900',
    dot: 'bg-rose-500',
    chip: 'bg-rose-600',
  },
  start: {
    box: 'border-amber-200 bg-amber-50/50',
    title: 'text-amber-900',
    dot: 'bg-amber-500',
    chip: 'bg-amber-600',
  },
};

/**
 * Keep · Develop · Stop · Start retrospective. Supports a silent-writing mode that
 * hides card text on the projected board until the facilitator reveals it.
 */
export const RetroBoard: React.FC<RetroBoardProps> = ({
  retro,
  projectionMode,
  onUpdate,
  onSendToParkingLot,
  onNotify,
}) => {
  const [text, setText] = useState('');
  const [column, setColumn] = useState<RetroColumn>('keep');
  const [hidden, setHidden] = useState(false);

  const updateCard = (id: string, patch: Partial<RetroCard>) =>
    onUpdate((p) => ({
      ...p,
      cards: p.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));

  const totalVotes = retro.cards.reduce((s, c) => s + c.votes, 0);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Keep · Develop · Stop · Start
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Close a workshop, a project phase or a team period. Collect cards silently first, reveal,
            then dot-vote. Develop and Start cards with an owner become follow-up actions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={() => setHidden((h) => !h)}
            aria-pressed={hidden}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              hidden
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
            }`}
          >
            {hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {hidden ? 'Reveal cards' : 'Silent writing'}
          </button>
          <button
            type="button"
            onClick={() => {
              onUpdate(() => JSON.parse(JSON.stringify(RETRO_SAMPLE)));
              onNotify('Loaded sample retrospective');
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => {
              onUpdate((p) => ({ ...p, cards: [] }));
              onNotify('Cleared the retrospective board');
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onSendToParkingLot}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
          >
            <ArrowRightCircle className="w-3.5 h-3.5" />
            Send Develop &amp; Start → Actions
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end no-print">
        <div className="md:col-span-4">
          <label htmlFor="retro-prompt" className="block text-xs font-medium text-slate-600 mb-1">
            What are we looking back on?
          </label>
          <input
            id="retro-prompt"
            type="text"
            value={retro.prompt}
            onChange={(e) => onUpdate((p) => ({ ...p, prompt: e.target.value }))}
            placeholder="e.g., Our first quarter working with the new partner portfolio"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900"
          />
        </div>
        <form
          className="md:col-span-8 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            const clean = text.trim();
            if (!clean) return;
            onUpdate((p) => ({
              ...p,
              cards: [
                ...p.cards,
                {
                  id: `rc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  text: clean,
                  column,
                  votes: 0,
                  owner: '',
                },
              ],
            }));
            setText('');
          }}
        >
          <div className="sm:col-span-7">
            <label htmlFor="retro-text" className="block text-xs font-medium text-slate-600 mb-1">
              New card (press Enter)
            </label>
            <input
              id="retro-text"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={RETRO_COLUMNS.find((c) => c.id === column)?.prompt}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="retro-col" className="block text-xs font-medium text-slate-600 mb-1">
              Column
            </label>
            <select
              id="retro-col"
              value={column}
              onChange={(e) => setColumn(e.target.value as RetroColumn)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium"
            >
              {RETRO_COLUMNS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            + Add
          </button>
        </form>
      </div>

      {projectionMode && retro.prompt && (
        <p className="font-display text-xl font-bold text-slate-900">{retro.prompt}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {RETRO_COLUMNS.map((col) => {
          const style = COLUMN_STYLE[col.id];
          const cards = retro.cards
            .filter((c) => c.column === col.id)
            .sort((a, b) => b.votes - a.votes);
          const actionable = col.id === 'develop' || col.id === 'start';
          return (
            <div key={col.id} className={`rounded-xl border ${style.box} p-4 space-y-3 min-h-[180px]`}>
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <h4 className={`flex items-center gap-2 text-sm font-bold ${style.title}`}>
                    <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                    {col.label}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">{col.prompt}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                  {cards.length}
                </span>
              </div>

              {cards.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No cards yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {cards.map((card) => (
                    <li
                      key={card.id}
                      className="group bg-white rounded-lg border border-slate-200 p-3 space-y-2 shadow-[0_1px_1px_rgba(15,23,42,0.03)]"
                    >
                      <p
                        className={`${projectionMode ? 'text-sm' : 'text-xs'} font-semibold text-slate-900 leading-snug ${
                          hidden ? 'blur-sm select-none' : ''
                        }`}
                        aria-hidden={hidden}
                      >
                        {card.text}
                      </p>
                      {hidden && <span className="sr-only">Card hidden during silent writing</span>}

                      {actionable && (
                        <input
                          type="text"
                          value={card.owner}
                          onChange={(e) => updateCard(card.id, { owner: e.target.value })}
                          placeholder="Owner…"
                          aria-label={`Owner for "${card.text}"`}
                          className="w-full text-[11px] text-slate-700 bg-transparent border-b border-dashed border-slate-200 hover:border-slate-300 focus:border-[#3730A3] focus:outline-none py-0.5"
                        />
                      )}

                      <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Remove a dot vote"
                            disabled={card.votes === 0}
                            onClick={() => updateCard(card.id, { votes: Math.max(0, card.votes - 1) })}
                            className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span
                            className={`inline-flex items-center justify-center min-w-[26px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums ${
                              card.votes > 0 ? `${style.chip} text-white` : 'bg-slate-100 text-slate-500'
                            }`}
                            aria-label={`${card.votes} dot votes`}
                          >
                            {card.votes}
                          </span>
                          <button
                            type="button"
                            aria-label="Add a dot vote"
                            onClick={() => updateCard(card.id, { votes: card.votes + 1 })}
                            className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1 no-print">
                          <select
                            aria-label={`Move "${card.text}" to another column`}
                            value={card.column}
                            onChange={(e) => updateCard(card.id, { column: e.target.value as RetroColumn })}
                            className="text-[11px] text-slate-500 bg-transparent border-0 focus:ring-0 cursor-pointer pr-5"
                          >
                            {RETRO_COLUMNS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            aria-label={`Delete "${card.text}"`}
                            onClick={() =>
                              onUpdate((p) => ({ ...p, cards: p.cards.filter((c) => c.id !== card.id) }))
                            }
                            className="p-1 rounded text-slate-300 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong className="text-slate-900">{retro.cards.length}</strong> cards ·{' '}
          <strong className="text-slate-900">{totalVotes}</strong> dots placed
        </span>
        <span className="text-slate-500">
          Tip: give everyone 3 dots, vote silently, then discuss the top card in each column.
        </span>
      </div>
    </section>
  );
};
