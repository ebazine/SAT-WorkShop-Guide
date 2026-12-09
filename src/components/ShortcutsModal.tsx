import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const MOD_KEY =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';

const SHORTCUTS: Array<{ group: string; items: Array<[string, string]> }> = [
  {
    group: 'Anywhere',
    items: [
      [`${MOD_KEY} K`, 'Search & command palette'],
      [`${MOD_KEY} Z`, 'Undo last change'],
      [`${MOD_KEY} Shift Z`, 'Redo'],
      ['?', 'Show this list'],
    ],
  },
  {
    group: 'Facilitating',
    items: [
      ['T', 'Start / pause room timer'],
      ['P', 'Open Parking Lot'],
      ['F', 'Toggle projection mode'],
      ['Esc', 'Leave projection mode / close dialogs'],
    ],
  },
  {
    group: 'Navigate',
    items: [
      ['1', 'Guided setup'],
      ['2', 'How it works'],
      ['3', 'Technique library'],
      ['4', 'Agenda & runner'],
      ['5', 'People & breakouts'],
      ['6', 'Live boards'],
      ['7', 'Difficult moments'],
      ['8', 'Reports & PDFs'],
    ],
  },
];

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-base font-bold text-slate-900">Keyboard shortcuts</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 -mr-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          {SHORTCUTS.map((g) => (
            <div key={g.group} className={g.group === 'Navigate' ? 'sm:col-span-2' : ''}>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                {g.group}
              </p>
              <dl
                className={`space-y-1.5 ${
                  g.group === 'Navigate' ? 'sm:grid sm:grid-cols-2 sm:gap-x-8 sm:space-y-0 sm:gap-y-1.5' : ''
                }`}
              >
                {g.items.map(([keys, label]) => (
                  <div key={keys} className="flex items-center justify-between gap-3 text-xs">
                    <dt className="text-slate-700">{label}</dt>
                    <dd className="flex gap-1 shrink-0">
                      {keys.split(' ').map((k) => (
                        <kbd
                          key={k}
                          className="min-w-[22px] text-center text-[10px] font-mono font-semibold text-slate-600 border border-slate-200 border-b-2 rounded px-1.5 py-0.5 bg-[#F8FAFC]"
                        >
                          {k}
                        </kbd>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-5 pt-4 border-t border-slate-100 text-[11px] text-slate-500">
          Single-key shortcuts are ignored while you type in a field.
        </p>
      </div>
    </div>
  );
};
