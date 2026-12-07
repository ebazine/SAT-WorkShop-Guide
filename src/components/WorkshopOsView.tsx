import React, { useState } from 'react';
import { ArrowRight, Wand2 } from 'lucide-react';
import {
  BOARD_COUNT,
  DESIGN_PILLARS,
  DIAMOND_ZONES,
  ENERGY_BLOCKS,
  TEAM_ROLES,
} from '../data/referenceData';
import { SAT_TECHNIQUES } from '../data/techniques';
import type {
  DiamondZoneId,
  EnergyBlockId,
  TabId,
  WizardGoal,
  WizardGroupSize,
} from '../types/workshop';

interface WorkshopOsViewProps {
  onNavigateTab: (tab: TabId) => void;
  onOpenTech: (techId: string) => void;
  onOpenWizard: () => void;
  onQuickGenerate: (goal: WizardGoal, duration: 90 | 210 | 360, groupSize: WizardGroupSize) => void;
}

const ZONE_ORDER: DiamondZoneId[] = ['divergent', 'groan', 'convergent', 'closure'];
const ENERGY_ORDER: EnergyBlockId[] = ['morning', 'prelunch', 'postlunch', 'afternoon', 'closing'];

export const WorkshopOsView: React.FC<WorkshopOsViewProps> = ({
  onNavigateTab,
  onOpenTech,
  onOpenWizard,
  onQuickGenerate,
}) => {
  const [selectedZone, setSelectedZone] = useState<DiamondZoneId>('divergent');
  const [selectedEnergy, setSelectedEnergy] = useState<EnergyBlockId>('morning');
  const [quickGoal, setQuickGoal] = useState<WizardGoal>('strategy');
  const [quickDuration, setQuickDuration] = useState<90 | 210 | 360>(210);
  const [quickGroup, setQuickGroup] = useState<WizardGroupSize>('medium');

  const zone = DIAMOND_ZONES[selectedZone];
  const energy = ENERGY_BLOCKS[selectedEnergy];

  return (
    <div className="space-y-10">
      {/* Editorial Hero & Quick-Start Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="max-w-4xl">
          <p className="text-xs font-medium text-slate-500">
            Structured Analytic Techniques · Liberating Structures · Gamestorming · Sam Kaner
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Design, Facilitate, and Document High-Rigor Strategic Workshops
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            Combine intelligence-grade Structured Analytic Techniques with participatory facilitation
            methods. Build biologically paced agendas, project interactive boards live in the
            room, and export ready-to-print Facilitator Packets, Participant Workbooks, and
            Executive Synthesis PDFs.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenWizard}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              Start Guided Wizard
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('library')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse {SAT_TECHNIQUES.length} Techniques
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('sandbox')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open {BOARD_COUNT} Live Boards
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('pdfstudio')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              PDF Studio
            </button>
          </div>
        </div>

        {/* Hairline Divider into Fast Workshop Generator */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Quick Agenda Generator
            </h3>
            <p className="text-xs text-slate-500">
              Weave SATs, participatory formats, and biological breaks into a timed schedule
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.45fr_1fr_1fr_auto] gap-3 items-end">
            <div>
              <label
                htmlFor="os-quick-goal"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Primary Workshop Goal
              </label>
              <select
                id="os-quick-goal"
                value={quickGoal}
                onChange={(e) => setQuickGoal(e.target.value as WizardGoal)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30 focus:border-[#3730A3]"
              >
                <option value="strategy">Formulate Strategy (Rumelt Kernel)</option>
                <option value="diagnosis">Diagnose Ambiguous Problem (ACH)</option>
                <option value="stresstest">Stress-Test Plan &amp; Risks (Premortem)</option>
                <option value="alignment">Align Conflicted Stakeholders (Red Hat)</option>
                <option value="foresight">Long-Term Foresight &amp; Scenarios (2×2)</option>
                <option value="appraisal">Appraise Policy Option (SWOT / PCFF)</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="os-quick-duration"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Available Time
              </label>
              <select
                id="os-quick-duration"
                value={quickDuration}
                onChange={(e) => setQuickDuration(Number(e.target.value) as 90 | 210 | 360)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30 focus:border-[#3730A3]"
              >
                <option value={90}>Rapid Clinic (90 min)</option>
                <option value={210}>Half-Day Sprint (3.5 hrs)</option>
                <option value={360}>Full-Day Deep Dive (6 hrs)</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="os-quick-group"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Group Size
              </label>
              <select
                id="os-quick-group"
                value={quickGroup}
                onChange={(e) => setQuickGroup(e.target.value as WizardGroupSize)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30 focus:border-[#3730A3]"
              >
                <option value="small">Small Team (4–8 people)</option>
                <option value="medium">Medium Group (9–16 people)</option>
                <option value="large">Large Room (17–35+ people)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => onQuickGenerate(quickGoal, quickDuration, quickGroup)}
              className="w-full px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Generate Tailored Agenda
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Diamond of Participatory Decision-Making */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-[#3730A3]">Core Mental Model</p>
            <h3 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-slate-900">
              The Diamond of Participatory Decision-Making × SATs
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Select a zone of Sam Kaner’s Diamond to inspect its debiasing goal and paired techniques.
            </p>
          </div>
          <div
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg max-w-full self-start lg:self-auto"
            role="tablist"
            aria-label="Diamond zones"
          >
            {ZONE_ORDER.map((zId, idx) => {
              const active = selectedZone === zId;
              const shortNames: Record<DiamondZoneId, string> = {
                divergent: 'Divergent',
                groan: 'Groan Zone',
                convergent: 'Convergent',
                closure: 'Closure',
              };
              return (
                <button
                  key={zId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedZone(zId)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {idx + 1}. {shortNames[zId]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[#F8FAFC] rounded-lg border border-slate-200 p-4">
            <svg
              viewBox="0 0 680 310"
              className="w-full h-auto"
              role="img"
              aria-label="Interactive Diamond of Participatory Decision-Making mapped to SATs"
            >
              <line x1="20" y1="286" x2="655" y2="286" stroke="#94A3B8" strokeWidth="1.5" />
              <polygon points="655,281 668,286 655,291" fill="#94A3B8" />
              <text
                x="340"
                y="303"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="#64748B"
              >
                WORKSHOP TIME &amp; SHARED UNDERSTANDING
              </text>
              <text x="36" y="150" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">
                FOCAL
              </text>
              <text x="36" y="163" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">
                QUESTION
              </text>
              <circle cx="72" cy="152" r="5.5" fill="#0F172A" />

              <polygon
                className="diamond-zone"
                tabIndex={0}
                role="button"
                aria-label="Select Divergent Zone"
                onClick={() => setSelectedZone('divergent')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedZone('divergent');
                  }
                }}
                points="72,152 245,35 245,269"
                fill="#FEF3C7"
                stroke={selectedZone === 'divergent' ? '#0F172A' : '#D97706'}
                strokeWidth={selectedZone === 'divergent' ? 3 : 1.75}
              />
              <text x="178" y="138" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#92400E" pointerEvents="none">
                DIVERGENT
              </text>
              <text x="178" y="155" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#B45309" pointerEvents="none">
                Explore &amp; Expand
              </text>
              <text x="178" y="175" textAnchor="middle" fontSize="9.5" fill="#92400E" pointerEvents="none">
                1-2-4-All · Starbursting
              </text>
              <text x="178" y="189" textAnchor="middle" fontSize="9.5" fill="#92400E" pointerEvents="none">
                TRIZ · Outside-In
              </text>

              <rect
                className="diamond-zone"
                tabIndex={0}
                role="button"
                aria-label="Select Groan Zone"
                onClick={() => setSelectedZone('groan')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedZone('groan');
                  }
                }}
                x="245"
                y="35"
                width="165"
                height="234"
                fill="#E0E7FF"
                stroke={selectedZone === 'groan' ? '#0F172A' : '#4338CA'}
                strokeWidth={selectedZone === 'groan' ? 3 : 1.75}
              />
              <text x="327" y="128" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#312E81" pointerEvents="none">
                GROAN ZONE
              </text>
              <text x="327" y="145" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#4338CA" pointerEvents="none">
                Integrate &amp; Reframe
              </text>
              <text x="327" y="167" textAnchor="middle" fontSize="9.5" fill="#312E81" pointerEvents="none">
                ACH · KAC · Red Hat
              </text>
              <text x="327" y="181" textAnchor="middle" fontSize="9.5" fill="#312E81" pointerEvents="none">
                Fishbowl · World Café
              </text>
              <text x="327" y="201" textAnchor="middle" fontSize="9" fontStyle="italic" fill="#4338CA" pointerEvents="none">
                “Painful, yet normal”
              </text>

              <polygon
                className="diamond-zone"
                tabIndex={0}
                role="button"
                aria-label="Select Convergent Zone"
                onClick={() => setSelectedZone('convergent')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedZone('convergent');
                  }
                }}
                points="410,35 555,112 555,192 410,269"
                fill="#CCFBF1"
                stroke={selectedZone === 'convergent' ? '#0F172A' : '#0D9488'}
                strokeWidth={selectedZone === 'convergent' ? 3 : 1.75}
              />
              <text x="480" y="138" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#134E4A" pointerEvents="none">
                CONVERGENT
              </text>
              <text x="480" y="155" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F766E" pointerEvents="none">
                Stress-Test &amp; Select
              </text>
              <text x="480" y="175" textAnchor="middle" fontSize="9.5" fill="#134E4A" pointerEvents="none">
                Premortem · Bowtie
              </text>
              <text x="480" y="189" textAnchor="middle" fontSize="9.5" fill="#134E4A" pointerEvents="none">
                2×2 Futures · PCFF
              </text>

              <polygon
                className="diamond-zone"
                tabIndex={0}
                role="button"
                aria-label="Select Closure Zone"
                onClick={() => setSelectedZone('closure')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedZone('closure');
                  }
                }}
                points="555,112 630,152 555,192"
                fill="#D1FAE5"
                stroke={selectedZone === 'closure' ? '#0F172A' : '#059669'}
                strokeWidth={selectedZone === 'closure' ? 3 : 1.75}
              />
              <text x="583" y="149" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46" pointerEvents="none">
                CLOSE
              </text>
              <text x="583" y="163" textAnchor="middle" fontSize="9" fontWeight="600" fill="#047857" pointerEvents="none">
                Decide
              </text>
              <circle cx="630" cy="152" r="5.5" fill="#059669" />
              <text x="644" y="128" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065F46">
                ACTION
              </text>
              <text x="644" y="140" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065F46">
                &amp; SIGNS
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#3730A3]">{zone.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{zone.subtitle}</p>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed">{zone.objective}</p>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3 text-xs">
              <div>
                <span className="font-semibold text-slate-900">Strategy Kernel Link: </span>
                <span className="text-slate-600">{zone.rumelt}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Facilitator Move: </span>
                <span className="text-slate-600">{zone.facilitation}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Biases Mitigated: </span>
                <span className="text-rose-700 font-medium">{zone.biases.join(' · ')}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-900 mb-2">
                Best-Fit Techniques (Open Script &amp; PDF)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {zone.satIds.map((id) => {
                  const tech = SAT_TECHNIQUES.find((t) => t.id === id);
                  if (!tech) return null;
                  return (
                    <button
                      key={tech.id}
                      type="button"
                      onClick={() => onOpenTech(tech.id)}
                      className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:border-[#3730A3] hover:text-[#3730A3] text-xs font-medium text-slate-800 transition-colors cursor-pointer"
                    >
                      {tech.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Design Doctrine Pillars — Ruled Editorial Grid */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-medium text-[#3730A3]">Design Doctrine</p>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            Five Good Practices for Blending SATs with Participatory Methods
          </h3>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 grid grid-cols-1 lg:grid-cols-5">
          {DESIGN_PILLARS.map((pillar) => (
            <div key={pillar.index} className="p-5 flex flex-col justify-between">
              <div>
                <span className="font-mono text-xs font-semibold text-[#3730A3] tabular-nums">
                  {pillar.index}.
                </span>
                <h4 className="mt-1.5 font-display text-sm font-bold text-slate-900">
                  {pillar.title}
                </h4>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{pillar.body}</p>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                {pillar.source}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Biological Energy Curve + Team Governance */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#3730A3]">Biological Logistics</p>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Matching SAT Intensity to the Workshop Energy Curve
            </h3>
            <p className="text-xs text-slate-600 mt-1 mb-4">
              Select a time block to inspect which analytical and kinetic methods belong there.
            </p>
            <div className="bg-[#F8FAFC] rounded-lg border border-slate-200 p-3">
              <svg viewBox="0 0 600 185" className="w-full h-auto" role="img" aria-label="Workshop energy curve">
                <line x1="40" y1="30" x2="575" y2="30" stroke="#E2E8F0" strokeDasharray="4 4" />
                <line x1="40" y1="85" x2="575" y2="85" stroke="#E2E8F0" strokeDasharray="4 4" />
                <line x1="40" y1="140" x2="575" y2="140" stroke="#CBD5E1" />
                <text x="12" y="34" fontSize="9" fill="#64748B">High</text>
                <text x="12" y="89" fontSize="9" fill="#64748B">Med</text>
                <text x="12" y="144" fontSize="9" fill="#64748B">Low</text>
                <path
                  d="M 65 80 C 105 22, 165 22, 200 58 C 240 95, 295 136, 335 128 C 385 118, 425 46, 465 56 C 505 66, 525 32, 555 40"
                  fill="none"
                  stroke="#3730A3"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {ENERGY_ORDER.map((id) => {
                  const node = ENERGY_BLOCKS[id];
                  const isActive = selectedEnergy === id;
                  return (
                    <g
                      key={id}
                      className="cursor-pointer"
                      tabIndex={0}
                      role="button"
                      aria-label={`Select ${node.shortLabel}`}
                      onClick={() => setSelectedEnergy(id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedEnergy(id);
                        }
                      }}
                    >
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r={isActive ? 11 : 8.5}
                        fill={node.color}
                        stroke={isActive ? '#0F172A' : '#FFFFFF'}
                        strokeWidth={isActive ? 3 : 2}
                      />
                      <text
                        x={node.cx}
                        y="165"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isActive ? '700' : '600'}
                        fill={isActive ? '#0F172A' : '#475569'}
                      >
                        {node.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display font-bold text-sm text-slate-900">{energy.title}</span>
              <span className="text-slate-500 font-medium">{energy.state}</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Best Techniques: </strong>
              {energy.best}
            </p>
            <p className="text-rose-700 leading-relaxed">
              <strong>Avoid: </strong>
              {energy.avoid}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <p className="text-xs font-medium text-[#3730A3]">Governance &amp; Roles</p>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Workshop Team Architecture
          </h3>
          <p className="text-xs text-slate-600 mt-1 mb-5">
            Adapted from Heuer &amp; Pherson’s small-group model — keep content authority distinct from process facilitation.
          </p>
          <dl className="divide-y divide-slate-100">
            {TEAM_ROLES.map((item) => (
              <div key={item.role} className="py-3.5 first:pt-0 last:pb-0">
                <dt className="text-xs font-bold text-slate-900">{item.role}</dt>
                <dd className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {item.responsibility}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
};
