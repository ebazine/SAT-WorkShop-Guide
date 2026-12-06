import React, { useEffect } from 'react';
import { FileDown, PlusCircle, Presentation, X } from 'lucide-react';
import { SAT_TO_BOARD } from '../data/referenceData';
import { SAT_TECHNIQUES } from '../data/techniques';
import type { BoardId } from '../types/workshop';
import { zoneLabel } from '../utils/workshopLogic';

interface TechniqueModalProps {
  techId: string | null;
  onClose: () => void;
  onSelectTech: (id: string) => void;
  onAddToAgenda: (id: string) => void;
  onDownloadPdf: (id: string) => void;
  onLaunchBoard: (boardId: BoardId) => void;
}

export const TechniqueModal: React.FC<TechniqueModalProps> = ({
  techId,
  onClose,
  onSelectTech,
  onAddToAgenda,
  onDownloadPdf,
  onLaunchBoard,
}) => {
  const tech = techId ? SAT_TECHNIQUES.find((t) => t.id === techId) ?? null : null;

  useEffect(() => {
    if (!tech) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tech, onClose]);

  if (!tech) return null;
  const boardId = SAT_TO_BOARD[tech.id];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tech-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-[#F8FAFC]">
          <div>
            <p className="text-xs font-medium text-slate-500">
              <span className="font-semibold text-[#3730A3]">{tech.methodology}</span>
              {' · '}
              {tech.family}
              {' · '}
              {zoneLabel(tech.zone)} Zone
              {' · '}
              <span className="font-mono tabular-nums">{tech.duration} min</span>
              {' · '}
              {tech.groupSize}
            </p>
            <h3 id="tech-modal-title" className="mt-1 font-display text-xl font-bold text-slate-900">
              {tech.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close technique guide"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scroll space-y-6 text-sm">
          <p className="text-slate-700 leading-relaxed">{tech.summary}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-100 text-xs">
            <div>
              <dt className="font-semibold text-slate-500">Rumelt Strategy Kernel</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{tech.rumelt}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Room Materials</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{tech.materials}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-semibold text-[#3730A3]">Remote / Hybrid Adaptation</dt>
              <dd className="mt-0.5 text-slate-700 leading-relaxed">{tech.remoteTip}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-semibold text-slate-500">Cognitive Biases Mitigated</dt>
              <dd className="mt-0.5 font-medium text-rose-700">{tech.biases.join(' · ')}</dd>
            </div>
          </dl>

          <div>
            <h4 className="font-display text-xs font-bold text-slate-900 mb-3">
              Step-by-Step Facilitation Run-of-Show
            </h4>
            <ol className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {tech.steps.map((s, idx) => (
                <li key={idx} className="p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900">
                      {idx + 1}. {s.title}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums shrink-0">
                      {s.min} min
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{s.prompt}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200">
            <h4 className="text-xs font-bold text-amber-950 mb-1.5">
              Common Workshop Pitfalls &amp; Fixes
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 list-disc pl-4">
              {tech.pitfalls.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-medium mr-1">Pairs with:</span>
            {tech.pairsWith.map((pid) => {
              const pt = SAT_TECHNIQUES.find((x) => x.id === pid);
              if (!pt) return null;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => onSelectTech(pt.id)}
                  className="px-2 py-1 rounded-md border border-slate-200 bg-white hover:border-[#3730A3] hover:text-[#3730A3] text-slate-700 font-medium transition-colors cursor-pointer"
                >
                  {pt.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onDownloadPdf(tech.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-700" />
              PDF Guide
            </button>
            {boardId && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchBoard(boardId);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#3730A3]/30 bg-indigo-50/70 hover:bg-indigo-100/70 text-[#3730A3] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Presentation className="w-3.5 h-3.5" />
                Open Live Board
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onAddToAgenda(tech.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Add to Agenda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
