import React, { useState } from 'react';
import { Copy, Loader2, Sparkles } from 'lucide-react';
import { COGNITIVE_BIASES, GROAN_SITUATIONS } from '../data/referenceData';

interface CustomCoachResult {
  label: string;
  diagnosis: string;
  verbatimScript: string;
  nextStructuralMove: string;
}

interface GroanZoneViewProps {
  selectedSituation: string;
  onSelectSituation: (id: string) => void;
  onCopyText: (text: string, msg: string) => void;
}

export const GroanZoneView: React.FC<GroanZoneViewProps> = ({
  selectedSituation,
  onSelectSituation,
  onCopyText,
}) => {
  const [customSituation, setCustomSituation] = useState('');
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachResult, setCoachResult] = useState<CustomCoachResult | null>(null);

  const current =
    GROAN_SITUATIONS.find((s) => s.id === selectedSituation) ?? GROAN_SITUATIONS[0];

  const handleAskCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customSituation.trim();
    if (!trimmed) return;
    setCoachLoading(true);
    setCoachError(null);
    try {
      const res = await fetch('/api/ai/groan-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ situation: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not generate intervention script.');
      setCoachResult(data);
    } catch (err) {
      setCoachError(err instanceof Error ? err.message : 'Unable to reach AI coach.');
    } finally {
      setCoachLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-[#3730A3]">The Emotional Container</p>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Groan Zone &amp; De-escalation Field Guide
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Verbatim scripts synthesizing Sam Kaner, Marshall Rosenberg NVC (OFNR), Chris Voss
          Tactical Empathy, Fisher &amp; Ury, and David Omand.
        </p>
      </div>

      {/* 6 Ready-Made Room Dynamics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2" role="tablist" aria-label="Room dynamics">
          {GROAN_SITUATIONS.map((sit) => {
            const active = sit.id === current.id;
            return (
              <button
                key={sit.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectSituation(sit.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold">{sit.title}</div>
                <div
                  className={`text-[11px] mt-0.5 ${active ? 'text-amber-300' : 'text-[#3730A3]'}`}
                >
                  {sit.badge}
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
            <h3 className="font-display text-lg font-bold text-slate-900">{current.title}</h3>
            <span className="text-xs font-semibold text-[#3730A3]">{current.badge}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <p className="font-semibold text-slate-900 mb-1">What You See in the Room</p>
              <p className="text-slate-600 leading-relaxed">{current.trigger}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900 mb-1">Why It Happens</p>
              <p className="text-slate-600 leading-relaxed">{current.diagnosis}</p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-900 text-white space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-300">
                Verbatim Facilitator Script
              </span>
              <button
                type="button"
                onClick={() => onCopyText(current.script, 'Copied verbatim script!')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                Copy
              </button>
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-100">
              {current.script}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950">
            <strong>Immediate Next Move: </strong>
            {current.followup}
          </div>
        </div>
      </div>

      {/* Live AI Room Dynamic Coach */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <p className="text-xs font-medium text-[#3730A3]">Live Intervention Assistant</p>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Custom Room Dynamic Coach
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Facing an unusual tension in the room? Describe it in 1–2 sentences to generate a calm
            NVC + Tactical Empathy verbatim intervention and structural pivot.
          </p>
        </div>

        <form onSubmit={handleAskCoach} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            aria-label="Describe a tricky workshop room dynamic"
            value={customSituation}
            onChange={(e) => setCustomSituation(e.target.value)}
            placeholder="e.g., Finance director dismissed field staff concerns as anecdotal during KAC..."
            className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
          />
          <button
            type="submit"
            disabled={coachLoading || !customSituation.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
          >
            {coachLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {coachLoading ? 'Drafting Script...' : 'Draft Intervention'}
          </button>
        </form>

        {coachError && (
          <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
            {coachError}
          </p>
        )}

        {coachResult && (
          <div className="pt-4 border-t border-slate-100 space-y-3 text-xs">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-sm font-bold text-slate-900">
                {coachResult.label}
              </span>
              <button
                type="button"
                onClick={() => onCopyText(coachResult.verbatimScript, 'Copied custom script!')}
                className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
              >
                Copy Script
              </button>
            </div>
            <p className="text-slate-600">{coachResult.diagnosis}</p>
            <div className="p-4 rounded-lg bg-slate-900 text-slate-100 text-sm leading-relaxed">
              {coachResult.verbatimScript}
            </div>
            <p className="text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded-lg p-3">
              <strong>Structural Pivot: </strong>
              {coachResult.nextStructuralMove}
            </p>
          </div>
        )}
      </section>

      {/* Cognitive Biases Reference Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="mb-4">
          <p className="text-xs font-medium text-[#3730A3]">Debiasing Reference</p>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Cognitive Biases in the Workshop Room &amp; Their SAT Antidotes
          </h3>
        </div>
        <div className="overflow-x-auto custom-scroll">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-[#F8FAFC]">
                <th className="py-2.5 px-3 font-semibold">Bias / Pathology</th>
                <th className="py-2.5 px-3 font-semibold">How It Sounds in the Room</th>
                <th className="py-2.5 px-3 font-semibold">Best SAT Antidote</th>
                <th className="py-2.5 px-3 font-semibold">Facilitator Move</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COGNITIVE_BIASES.map((row) => (
                <tr key={row.bias} className="hover:bg-slate-50/80">
                  <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                    {row.bias}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{row.symptom}</td>
                  <td className="py-3 px-3 font-semibold text-[#3730A3] whitespace-nowrap">
                    {row.sat}
                  </td>
                  <td className="py-3 px-3 text-slate-700">{row.move}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
