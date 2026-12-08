import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, FilePlus2, FolderOpen, Search, Sparkles, Trash2, Upload, X } from 'lucide-react';
import type { SavedWorkshop } from '../types/workshop';
import { formatMinutes } from '../utils/workshopLogic';
import { totalAgendaMinutes } from '../utils/workspaceStore';

interface WorkshopManagerModalProps {
  open: boolean;
  workshops: SavedWorkshop[];
  activeId: string;
  onClose: () => void;
  onOpen: (id: string) => void;
  onCreateBlank: () => void;
  onCreateDemo: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onImportAsNew: (file: File) => void;
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return '';
  const diffMin = Math.round((Date.now() - then) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const h = Math.round(diffMin / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 14) return `${d} day${d === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString();
}

export const WorkshopManagerModal: React.FC<WorkshopManagerModalProps> = ({
  open,
  workshops,
  activeId,
  onClose,
  onOpen,
  onCreateBlank,
  onCreateDemo,
  onDuplicate,
  onDelete,
  onImportAsNew,
}) => {
  const [query, setQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setConfirmDelete(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...workshops]
      .filter(
        (w) =>
          !q ||
          w.data.agenda.title.toLowerCase().includes(q) ||
          w.data.pdfMeta.org.toLowerCase().includes(q) ||
          w.data.agenda.question.toLowerCase().includes(q)
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [workshops, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-start sm:items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="My workshops"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">My Workshops</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each workshop keeps its own agenda, live boards, parking lot and PDF settings. Saved
              automatically in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onCreateBlank}
            className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            New blank workshop
          </button>
          <button
            type="button"
            onClick={onCreateDemo}
            className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            New from demo kit
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            Import kit (.json)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportAsNew(f);
              e.target.value = '';
            }}
          />
        </div>

        {workshops.length > 4 && (
          <div className="px-6 pt-4">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter workshops…"
                aria-label="Filter workshops"
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
              />
            </div>
          </div>
        )}

        <ul className="flex-1 overflow-y-auto custom-scroll px-3 py-3 space-y-1">
          {sorted.map((w) => {
            const active = w.id === activeId;
            const mins = totalAgendaMinutes(w.data);
            return (
              <li
                key={w.id}
                className={`group rounded-xl px-3 py-3 flex items-center gap-3 ${
                  active ? 'bg-indigo-50/70 ring-1 ring-indigo-200' : 'hover:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpen(w.id)}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-slate-900 truncate">
                      {w.data.agenda.title || 'Untitled Workshop'}
                    </span>
                    {active && (
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-[#3730A3] bg-white border border-indigo-200 rounded px-1.5 py-0.5">
                        Open
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 truncate">
                    {w.data.pdfMeta.org || 'No organisation'} · {w.data.agenda.items.length} modules ·{' '}
                    {formatMinutes(mins)} · edited {relativeTime(w.updatedAt)}
                  </div>
                </button>

                {confirmDelete === w.id ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] text-rose-700 font-medium">Delete?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(w.id);
                        setConfirmDelete(null);
                      }}
                      className="px-2.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(null)}
                      className="px-2.5 py-1.5 rounded-md border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 shrink-0">
                    {!active && (
                      <button
                        type="button"
                        onClick={() => onOpen(w.id)}
                        aria-label={`Open ${w.data.agenda.title || 'Untitled Workshop'}`}
                        title="Open"
                        className="p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-white cursor-pointer"
                      >
                        <FolderOpen className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDuplicate(w.id)}
                      aria-label={`Duplicate ${w.data.agenda.title || 'Untitled Workshop'}`}
                      title="Duplicate"
                      className="p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-white cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={workshops.length <= 1}
                      onClick={() => setConfirmDelete(w.id)}
                      aria-label={`Delete ${w.data.agenda.title || 'Untitled Workshop'}`}
                      title={workshops.length <= 1 ? 'Keep at least one workshop' : 'Delete'}
                      className="p-2 rounded-md text-slate-400 hover:text-rose-600 hover:bg-white disabled:opacity-30 disabled:hover:text-slate-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
          {sorted.length === 0 && (
            <li className="px-3 py-8 text-center text-xs text-slate-500">No workshops match.</li>
          )}
        </ul>
        <div className="px-6 py-3 border-t border-slate-100 bg-[#F8FAFC] text-[11px] text-slate-500">
          Workshops live in this browser only. Use <strong>Save kit (.json)</strong> to back up or
          move a workshop to another computer.
        </div>
      </div>
    </div>
  );
};
