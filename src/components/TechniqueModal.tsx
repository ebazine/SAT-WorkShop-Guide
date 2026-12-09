import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  FileDown,
  FlaskConical,
  GitMerge,
  Layers,
  ListChecks,
  Plus,
  X,
} from 'lucide-react';
import { SAT_TO_BOARD } from '../data/referenceData';
import { TECHNIQUE_GUIDES } from '../data/techniqueGuides';
import { TECHNIQUE_INSIGHTS } from '../data/techniqueInsights';
import { SAT_TECHNIQUES } from '../data/techniques';
import type { BoardId, Technique } from '../types/workshop';
import { zoneLabel } from '../utils/workshopLogic';
import { Alternatives, EffortMeter, ProsCons } from './TechniqueInsightBits';
import { ZONE_STYLE } from './zoneStyles';

interface TechniqueModalProps {
  techId: string | null;
  onClose: () => void;
  onSelectTech: (id: string) => void;
  onAddToAgenda: (id: string) => void;
  onDownloadPdf: (id: string) => void;
  onLaunchBoard: (boardId: BoardId) => void;
}

type ModalTab = 'overview' | 'run' | 'example' | 'pitfalls';

export const TechniqueModal: React.FC<TechniqueModalProps> = ({
  techId,
  onClose,
  onSelectTech,
  onAddToAgenda,
  onDownloadPdf,
  onLaunchBoard,
}) => {
  const tech = techId ? SAT_TECHNIQUES.find((t) => t.id === techId) ?? null : null;
  const [tab, setTab] = useState<ModalTab>('overview');

  useEffect(() => {
    setTab('overview');
  }, [techId]);

  useEffect(() => {
    if (!tech) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tech, onClose]);

  if (!tech) return null;

  const zs = ZONE_STYLE[tech.zone];
  const boardId = SAT_TO_BOARD[tech.id];
  const insight = TECHNIQUE_INSIGHTS[tech.id];
  const guide = TECHNIQUE_GUIDES[tech.id];

  const renderTechChips = (ids: string[]) =>
    ids
      .map((id) => SAT_TECHNIQUES.find((t) => t.id === id))
      .filter((t): t is Technique => Boolean(t))
      .map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onSelectTech(t.id)}
          className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:border-[#3730A3] hover:text-[#3730A3] text-xs font-medium text-slate-700 transition cursor-pointer"
        >
          {t.name}
        </button>
      ));

  const overviewParagraphs = guide ? guide.overview.split('\n\n') : [tech.summary];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tech-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl ring-1 ring-slate-900/10 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-1.5">
              <span className="font-semibold text-[#3730A3]">{tech.methodology}</span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-500">{tech.family}</span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className={`w-2 h-2 rounded-full ${zs.dot}`} />
                {zoneLabel(tech.zone)}
              </span>
              <span className="text-slate-300">·</span>
              <span className="font-mono font-semibold text-slate-700 tabular-nums">{tech.duration} min</span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-500">{tech.groupSize}</span>
            </div>
            <h2 id="tech-modal-title" className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {tech.name}
            </h2>
            {tech.hybridOrigins && tech.hybridOrigins.length > 0 && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#3730A3]">
                <GitMerge className="w-3.5 h-3.5 shrink-0" />
                <span>Combines {tech.hybridOrigins.join(' + ')}</span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close technique guide"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-navigation tabs */}
        <div
          className="px-6 border-b border-slate-200 flex items-center gap-5 bg-slate-50/70 overflow-x-auto"
          role="tablist"
          aria-label="Technique guide sections"
        >
          {(
            [
              { id: 'overview', label: 'Overview & use', icon: BookOpen },
              { id: 'run', label: `How to run (${tech.steps.length})`, icon: ListChecks },
              { id: 'example', label: 'Worked example', icon: FlaskConical },
              { id: 'pitfalls', label: `Pitfalls (${tech.pitfalls.length})`, icon: AlertTriangle },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-[#3730A3] text-[#3730A3]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 custom-scroll">
          {tab === 'overview' && (
            <>
              {guide?.hybridRationale && (
                <div className="rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#3730A3] mb-1">
                    <GitMerge className="w-3.5 h-3.5" />
                    Why this hybrid works
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">{guide.hybridRationale}</p>
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  How the exercise works
                </h3>
                {overviewParagraphs.map((para, idx) => (
                  <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              {guide && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    When to deploy &amp; what it delivers
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">{guide.whenToUse}</p>
                </div>
              )}

              {insight && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                      Best for
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{insight.bestFor}</p>
                  </div>
                  <EffortMeter insight={insight} />
                </div>
              )}

              {insight && <ProsCons insight={insight} />}

              {insight && insight.alternatives.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Try instead
                  </div>
                  <Alternatives insight={insight} onOpen={onSelectTech} />
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Biases &amp; failure modes countered
                </div>
                <p className="text-xs text-slate-700">{tech.biases.join(' · ')}</p>
              </div>
            </>
          )}

          {tab === 'run' && (
            <>
              {guide && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Workshop sequence &amp; artifact handoff
                    </div>
                    <span className="text-xs font-semibold text-[#3730A3]">{guide.sequence.position}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{guide.sequence.handoffNote}</p>
                  <div className="grid sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 mb-1.5">Feeds from (run before)</div>
                      {guide.sequence.upstream.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">{renderTechChips(guide.sequence.upstream)}</div>
                      ) : (
                        <p className="text-xs text-slate-500 italic">Ideal workshop opener — no prerequisite exercise needed.</p>
                      )}
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 mb-1.5">Hands off to (run next)</div>
                      {guide.sequence.downstream.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">{renderTechChips(guide.sequence.downstream)}</div>
                      ) : (
                        <p className="text-xs text-slate-500 italic">Natural workshop closing exercise.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Materials
                  </div>
                  <div className="text-xs text-slate-800 leading-relaxed">{tech.materials}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Rumelt Strategy Kernel
                  </div>
                  <div className="text-xs font-semibold text-slate-800">{tech.rumelt}</div>
                </div>
              </div>

              {tech.remoteTip && (
                <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-900 mb-1">
                    Remote &amp; hybrid adaptation
                  </div>
                  <p className="text-xs text-sky-950 leading-relaxed">{tech.remoteTip}</p>
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                  Step-by-step facilitation guide
                </h3>
                <ol className="space-y-2.5">
                  {tech.steps.map((s, idx) => (
                    <li key={idx} className="flex gap-3 p-3.5 rounded-xl border border-slate-200 bg-white">
                      <span className="w-6 h-6 rounded-md bg-[#3730A3] text-white text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-slate-900">{s.title}</span>
                          <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                            {s.min} min
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{s.prompt}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}

          {tab === 'example' && guide && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#3730A3]">
                  Worked case study
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                  {guide.workedExample.title}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">{guide.workedExample.context}</p>
                <p className="text-xs text-slate-500 pt-1">
                  <span className="font-semibold text-slate-700">Room setup:</span> {guide.workedExample.roomSetup}
                </p>
              </div>

              <div className="rounded-xl border border-[#3730A3]/25 bg-[#EEF2FF]/60 px-4 py-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#3730A3] mb-0.5">
                  Focal question on the wall
                </div>
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  “{guide.workedExample.focalQuestion}”
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {guide.workedExample.artifactTitle}
                  </h4>
                  <span className="text-[11px] text-slate-400">Sample outputs from the room</span>
                </div>
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden">
                  {guide.workedExample.walkthrough.map((item, idx) => (
                    <div key={idx} className="p-3.5 space-y-1">
                      <div className="text-xs font-semibold text-slate-900">{item.label}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.content}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-900 mb-1">
                  <ArrowRight className="w-3.5 h-3.5" />
                  Decision &amp; real-world outcome
                </div>
                <p className="text-sm text-emerald-950 leading-relaxed">{guide.workedExample.outcome}</p>
              </div>
            </div>
          )}

          {tab === 'pitfalls' && (
            <>
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-900 mb-2">
                  Common pitfalls &amp; fixes
                </div>
                <ul className="list-disc pl-4 space-y-2 text-xs text-amber-950 leading-relaxed">
                  {tech.pitfalls.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>

              {tech.pairsWith.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Pairs well with
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {renderTechChips(tech.pairsWith)}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onAddToAgenda(tech.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add to agenda
            </button>
            {boardId && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchBoard(boardId);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#3730A3] hover:text-[#3730A3] text-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                Open live board
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDownloadPdf(tech.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            PDF guide
          </button>
        </div>
      </div>
    </div>
  );
};
