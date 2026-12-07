import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search } from 'lucide-react';

export interface PaletteCommand {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords?: string;
  shortcut?: string;
  /** Only listed once the user starts typing (keeps the default list short). */
  searchOnly?: boolean;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  commands: PaletteCommand[];
  onClose: () => void;
}

const GROUP_ORDER = ['Actions', 'Go to', 'Live boards', 'Workshops', 'Techniques'];

function score(cmd: PaletteCommand, tokens: string[]): number {
  if (tokens.length === 0) return 1;
  const label = cmd.label.toLowerCase();
  const hay = `${label} ${cmd.group} ${cmd.hint ?? ''} ${cmd.keywords ?? ''}`.toLowerCase();
  let total = 0;
  for (const t of tokens) {
    const idx = hay.indexOf(t);
    if (idx === -1) return 0;
    total += label.startsWith(t) ? 6 : label.includes(t) ? 3 : 1;
  }
  return total;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, commands, onClose }) => {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setCursor(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const results = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const scored = commands
      .map((c) => ({ c, s: score(c, tokens) }))
      .filter((x) => x.s > 0);
    if (tokens.length > 0) scored.sort((a, b) => b.s - a.s);
    else
      scored.sort(
        (a, b) => GROUP_ORDER.indexOf(a.c.group) - GROUP_ORDER.indexOf(b.c.group)
      );
    // Without a query, keep the techniques list short so actions stay visible.
    const list = scored.map((x) => x.c);
    return tokens.length === 0
      ? list.filter((c) => c.group !== 'Techniques' && !c.searchOnly)
      : list.slice(0, 60);
  }, [commands, query]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  if (!open) return null;

  const runAt = (idx: number) => {
    const cmd = results[idx];
    if (!cmd) return;
    onClose();
    // Let the palette unmount before the command opens another dialog.
    window.setTimeout(cmd.run, 0);
  };

  let lastGroup = '';

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-[2px] flex items-start justify-center pt-[12vh] px-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10 overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-slate-200">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setCursor((c) => Math.min(results.length - 1, c + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setCursor((c) => Math.max(0, c - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                runAt(cursor);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              }
            }}
            placeholder="Search views, boards, techniques and actions…"
            aria-label="Search commands"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[cursor] ? `cmd-${results[cursor].id}` : undefined}
            className="flex-1 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
          />
          <kbd className="hidden sm:inline text-[10px] font-mono text-slate-400 border border-slate-200 rounded px-1.5 py-0.5">
            Esc
          </kbd>
        </div>
        <div
          ref={listRef}
          id="palette-list"
          role="listbox"
          className="max-h-[55vh] overflow-y-auto custom-scroll py-2"
        >
          {results.length === 0 && (
            <p className="px-4 py-8 text-center text-xs text-slate-500">
              No matches for “{query}”.
            </p>
          )}
          {results.map((cmd, idx) => {
            const showGroup = cmd.group !== lastGroup;
            lastGroup = cmd.group;
            const active = idx === cursor;
            return (
              <React.Fragment key={cmd.id}>
                {showGroup && (
                  <div className="px-4 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {cmd.group}
                  </div>
                )}
                <div
                  id={`cmd-${cmd.id}`}
                  data-idx={idx}
                  role="option"
                  aria-selected={active}
                  onMouseMove={() => setCursor(idx)}
                  onClick={() => runAt(idx)}
                  className={`mx-2 px-3 py-2 rounded-lg flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-indigo-50 text-[#3730A3]' : 'text-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{cmd.label}</div>
                    {cmd.hint && (
                      <div className="text-[11px] text-slate-500 truncate">{cmd.hint}</div>
                    )}
                  </div>
                  {cmd.shortcut ? (
                    <kbd className="shrink-0 text-[10px] font-mono text-slate-500 border border-slate-200 rounded px-1.5 py-0.5 bg-white">
                      {cmd.shortcut}
                    </kbd>
                  ) : active ? (
                    <CornerDownLeft className="w-3.5 h-3.5 shrink-0" />
                  ) : null}
                </div>
              </React.Fragment>
            );
          })}
        </div>
        <div className="px-4 py-2 border-t border-slate-100 bg-[#F8FAFC] text-[11px] text-slate-500 flex items-center gap-3">
          <span>
            <kbd className="font-mono">↑↓</kbd> move
          </span>
          <span>
            <kbd className="font-mono">↵</kbd> run
          </span>
          <span className="ml-auto">Type a technique name to open its script</span>
        </div>
      </div>
    </div>
  );
};
