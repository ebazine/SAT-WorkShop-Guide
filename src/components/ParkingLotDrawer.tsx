import React, { useEffect, useState } from 'react';
import { Copy, Trash2, X } from 'lucide-react';
import type { ParkingLotItem } from '../types/workshop';

interface ParkingLotDrawerProps {
  open: boolean;
  items: ParkingLotItem[];
  onClose: () => void;
  onAdd: (text: string, tag: ParkingLotItem['tag'], owner: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onCopyMarkdown: () => void;
}

export const ParkingLotDrawer: React.FC<ParkingLotDrawerProps> = ({
  open,
  items,
  onClose,
  onAdd,
  onToggle,
  onDelete,
  onCopyMarkdown,
}) => {
  const [text, setText] = useState('');
  const [tag, setTag] = useState<ParkingLotItem['tag']>('Parked Topic');
  const [owner, setOwner] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    onAdd(clean, tag, owner.trim());
    setText('');
    setOwner('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Live Parking Lot and Action Tracker"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Live Parking Lot &amp; Actions
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Capture off-topic ideas, open questions, and 30-day actions without derailing the room.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Parking Lot"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-b border-slate-200 space-y-2.5">
          <input
            type="text"
            aria-label="Parking lot item text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Capture parked topic, question, or action..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30 focus:border-[#3730A3]"
          />
          <div className="flex gap-2">
            <select
              aria-label="Parking lot item category"
              value={tag}
              onChange={(e) => setTag(e.target.value as ParkingLotItem['tag'])}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700"
            >
              <option value="Parked Topic">Parked Topic</option>
              <option value="Action Item">Action Item</option>
              <option value="Open Question">Open Question</option>
              <option value="Signpost / Risk">Signpost / Risk</option>
            </select>
            <input
              type="text"
              aria-label="Item owner"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Owner (optional)"
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
            >
              Add
            </button>
          </div>
        </form>

        <div className="flex-1 overflow-y-auto custom-scroll divide-y divide-slate-100">
          {items.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Parking Lot is clear. Add off-topic items above to keep the room focused.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`px-5 py-3.5 flex items-start gap-3 ${item.done ? 'opacity-55' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => onToggle(item.id)}
                  aria-label={`Mark "${item.text}" complete`}
                  className="mt-0.5 rounded border-slate-300 text-[#3730A3] cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium text-slate-500">
                    <span className="font-semibold text-amber-800">{item.tag}</span>
                    {item.owner ? ` · Owner: ${item.owner}` : ''}
                  </p>
                  <p
                    className={`mt-0.5 text-xs text-slate-800 leading-snug ${
                      item.done ? 'line-through' : ''
                    }`}
                  >
                    {item.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Delete "${item.text}"`}
                  className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-[#F8FAFC]">
          <button
            type="button"
            onClick={onCopyMarkdown}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Parking Lot Markdown
          </button>
        </div>
      </div>
    </div>
  );
};
