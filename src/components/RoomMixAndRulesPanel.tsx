import React, { useState } from 'react';
import { AlertTriangle, Link2, Plus, Trash2, Unlink2 } from 'lucide-react';
import type { PairingConstraint, Participant } from '../types/workshop';
import { analyzeRosterMix } from '../utils/breakoutLogic';

interface RoomMixAndRulesPanelProps {
  participants: Participant[];
  constraints: PairingConstraint[];
  onAddConstraint: (rule: Omit<PairingConstraint, 'id'>) => void;
  onRemoveConstraint: (id: string) => void;
}

const BreakdownCard: React.FC<{
  title: string;
  subtitle: string;
  items: Array<{ key: string; label: string; count: number }>;
  total: number;
  barClass: string;
}> = ({ title, subtitle, items, total, barClass }) => (
  <div className="bg-white p-4 space-y-3">
    <div>
      <h3 className="text-xs font-bold text-slate-900">{title}</h3>
      <p className="text-[11px] text-slate-500">{subtitle}</p>
    </div>
    {items.length === 0 ? (
      <p className="text-xs text-slate-400">No checked-in members yet.</p>
    ) : (
      <div className="space-y-2">
        {items.map((item) => {
          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
          return (
            <div key={item.key} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="text-slate-700 font-medium truncate">{item.label}</span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                  {item.count} ({pct}%)
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${barClass}`}
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

export const RoomMixAndRulesPanel: React.FC<RoomMixAndRulesPanelProps> = ({
  participants,
  constraints,
  onAddConstraint,
  onRemoveConstraint,
}) => {
  const [personA, setPersonA] = useState('');
  const [personB, setPersonB] = useState('');
  const [ruleType, setRuleType] = useState<'apart' | 'together'>('apart');
  const [reason, setReason] = useState('');

  const mix = analyzeRosterMix(participants);
  const activeCount = participants.filter((p) => p.present && p.role !== 'facilitator').length;
  const byId = new Map(participants.map((p) => [p.id, p]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personA || !personB || personA === personB) return;
    onAddConstraint({
      type: ruleType,
      participantIds: [personA, personB],
      reason: reason.trim() || undefined,
    });
    setPersonA('');
    setPersonB('');
    setReason('');
  };

  return (
    <div className="space-y-5">
      {/* Actionable Room Dynamics Insights */}
      {mix.insights.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <h2 className="text-xs font-bold text-slate-900">
              Room Dynamics Signals ({mix.insights.length})
            </h2>
          </div>
          <ul className="divide-y divide-slate-100 text-xs text-slate-700">
            {mix.insights.map((tip, idx) => (
              <li key={idx} className="py-2 first:pt-0 last:pb-0 leading-relaxed">
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Multi-Axis Composition Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
        <BreakdownCard
          title="Hierarchical Seniority"
          subtitle="Spot power distance & HiPPO risk"
          items={mix.bySeniority}
          total={activeCount}
          barClass="bg-[#3730A3]"
        />
        <BreakdownCard
          title="Functional Lenses"
          subtitle="Cross-functional representation"
          items={mix.byFunction}
          total={activeCount}
          barClass="bg-teal-600"
        />
        <BreakdownCard
          title="Technical Depth"
          subtitle="Builders vs. policy & field voices"
          items={mix.byTechnical}
          total={activeCount}
          barClass="bg-slate-800"
        />
        <BreakdownCard
          title="Management Experience"
          subtitle="Leadership tenure across tables"
          items={mix.byManagement}
          total={activeCount}
          barClass="bg-amber-600"
        />
        <BreakdownCard
          title="Participation Voice Dynamics"
          subtitle="Private facilitator airtime notes"
          items={mix.byVoice}
          total={activeCount}
          barClass="bg-indigo-500"
        />
        <div className="bg-white p-4 flex flex-col justify-between space-y-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900">Recommended Facilitation Moves</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Match your breakout strategy to the phase of the Participatory Diamond.
            </p>
          </div>
          <dl className="space-y-2 text-xs">
            <div>
              <dt className="font-semibold text-slate-900">Divergent / Candid Diagnosis</dt>
              <dd className="text-slate-600">
                Use <span className="font-medium text-slate-800">Peer Level Cohorts</span> so frontline &amp; specialists surface hard truths without executive deference.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">Groan Zone / Stress-Test</dt>
              <dd className="text-slate-600">
                Use <span className="font-medium text-slate-800">Red Team vs. Blue Team</span> or <span className="font-medium text-slate-800">Tech × Business Bridge</span> with Devil’s Advocate table roles.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">Convergent / Alignment</dt>
              <dd className="text-slate-600">
                Use <span className="font-medium text-slate-800">Diagonal Slice</span> so sponsors, managers, and frontline co-own trade-offs.
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Pairing Constraints Manager (Keep Apart / Keep Together) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Pairing Rules (Keep Apart &amp; Keep Together)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enforced automatically whenever you run Auto-Assign across any strategy, and flagged if manual moves break a rule.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <div className="sm:col-span-3">
            <label htmlFor="rule-person-a" className="block text-[11px] font-medium text-slate-500 mb-1">
              Person A
            </label>
            <select
              id="rule-person-a"
              value={personA}
              onChange={(e) => setPersonA(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
            >
              <option value="">Select participant…</option>
              {participants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rule-type" className="block text-[11px] font-medium text-slate-500 mb-1">
              Rule
            </label>
            <select
              id="rule-type"
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value as 'apart' | 'together')}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
            >
              <option value="apart">Keep apart</option>
              <option value="together">Keep together</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="rule-person-b" className="block text-[11px] font-medium text-slate-500 mb-1">
              Person B
            </label>
            <select
              id="rule-person-b"
              value={personB}
              onChange={(e) => setPersonB(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
            >
              <option value="">Select participant…</option>
              {participants
                .filter((p) => p.id !== personA)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rule-reason" className="block text-[11px] font-medium text-slate-500 mb-1">
              Reason (optional)
            </label>
            <input
              id="rule-reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Manager / report"
              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs text-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={!personA || !personB || personA === personB}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Rule
            </button>
          </div>
        </form>

        {constraints.length === 0 ? (
          <p className="text-xs text-slate-400 pt-1">
            No pairing rules configured yet. Use Keep Apart to separate direct reporting lines or two vocal speakers, or Keep Together to pair interpreters or co-owners.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {constraints.map((rule) => {
              const pA = byId.get(rule.participantIds[0]);
              const pB = byId.get(rule.participantIds[1]);
              if (!pA || !pB) return null;
              return (
                <li
                  key={rule.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-white text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    {rule.type === 'apart' ? (
                      <Unlink2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    )}
                    <span className="font-semibold text-slate-900">{pA.name}</span>
                    <span
                      className={`font-semibold ${
                        rule.type === 'apart' ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      {rule.type === 'apart' ? 'keep apart from' : 'keep together with'}
                    </span>
                    <span className="font-semibold text-slate-900">{pB.name}</span>
                    {rule.reason && (
                      <span className="text-slate-500">· {rule.reason}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveConstraint(rule.id)}
                    aria-label={`Remove pairing rule between ${pA.name} and ${pB.name}`}
                    className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
