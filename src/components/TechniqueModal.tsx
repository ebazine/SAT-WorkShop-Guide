import React, { useEffect, useState } from 'react';
import { FileDown, PlusCircle, Presentation, X } from 'lucide-react';
import { SAT_TO_BOARD } from '../data/referenceData';
import { TECHNIQUE_INSIGHTS } from '../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../data/techniques';
import { Alternatives, EffortMeter, ProsCons } from './TechniqueInsightBits';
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
  const insight = tech ? TECHNIQUE_INSIGHTS[tech.id] : undefined;
  const [tab, setTab] = useState<'when' | 'how' | 'pitfalls'>('when');

  useEffect(() => {
    setTab('when');
  }, [techId]);

  useEffect(() => {
    if (!tech) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [tech, onClose]);

  if (!tech) return null;
  const boardId = SAT_TO_BOARD[tech.id];

  return (
    <div
      className="fixed inset-0 z-[65] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 no-print"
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

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 flex gap-1" role="tablist" aria-label="Technique guide sections">
          {(
            [
              ['when', 'When to use it'],
              ['how', 'How to run it'],
              ['pitfalls', 'Pitfalls'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-3 py-2 text-xs font-semibold border-b-2 -mb-px cursor-pointer ${
                tab === id ? 'border-[#3730A3] text-[#3730A3]' : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scroll space-y-6 text-sm">
          {tab === 'when' && (
            <>
              <p className="text-slate-700 leading-relaxed">{tech.summary}</p>
              {insight && (
                <>
                  <div className="rounded-lg bg-indigo-50/60 border border-indigo-100 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#3730A3]">Best for</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">{insight.bestFor}</p>
                  </div>
                  <ProsCons insight={insight} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 mb-2">What it asks of you</h4>
                      <EffortMeter insight={insight} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 mb-2">Try instead</h4>
                      <Alternatives insight={insight} onOpen={onSelectTech} />
                    </div>
                  </div>
                </>
              )}
              <div className="pt-4 border-t border-slate-100 text-xs">
                <p className="font-semibold text-slate-500">Cognitive biases it counters</p>
                <p className="mt-0.5 font-medium text-rose-700">{tech.biases.join(' · ')}</p>
              </div>
            </>
          )}

          {tab === 'how' && (
            <>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 text-xs">
                <div>
                  <dt className="font-semibold text-slate-500">Strategy kernel (Rumelt)</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{tech.rumelt}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">Room materials</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">{tech.materials}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-semibold text-[#3730A3]">Remote / hybrid adaptation</dt>
                  <dd className="mt-0.5 text-slate-700 leading-relaxed">{tech.remoteTip}</dd>
                </div>
              </dl>
              <div>
                <h4 className="font-display text-xs font-bold text-slate-900 mb-3">Step-by-step run of show</h4>
                <ol className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {tech.steps.map((st, idx) => (
                    <li key={idx} className="p-4">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-900">
                          {idx + 1}. {st.title}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums shrink-0">
                          {st.min} min
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{st.prompt}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}

          {tab === 'pitfalls' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200">
                <h4 className="text-xs font-bold text-amber-950 mb-1.5">Common pitfalls &amp; fixes</h4>
                <ul className="space-y-1.5 text-xs text-amber-950 list-disc pl-4">
                  {tech.pitfalls.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
              {insight && (
                <div className="p-4 rounded-lg bg-rose-50/50 border border-rose-200">
                  <h4 className="text-xs font-bold text-rose-900 mb-1.5">Do not use it when</h4>
                  <ul className="space-y-1.5 text-xs text-slate-800 list-disc pl-4">
                    {insight.avoidWhen.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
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
