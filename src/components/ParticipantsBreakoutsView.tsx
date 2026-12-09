import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Maximize2,
  Plus,
  Search,
  Shuffle,
  SlidersHorizontal,
  Timer,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  BreakoutGroup,
  BreakoutRound,
  BreakoutStrategy,
  ExperienceBand,
  FunctionArea,
  GroupMicroRole,
  PairingConstraint,
  Participant,
  ParticipantRole,
  RoleDeckMode,
  RoomRosterState,
  SeniorityLevel,
  TechnicalDepth,
  VoiceStyle,
} from '../types/workshop';
import {
  BREAKOUT_STRATEGIES,
  EXPERIENCE_BANDS,
  FUNCTION_AREAS,
  GROUP_MICRO_ROLES,
  PARTICIPANT_ROLES,
  SENIORITY_LEVELS,
  TECHNICAL_DEPTHS,
  VOICE_STYLES,
  analyzeGroupChemistry,
  computeAttendanceStats,
  findUnassignedParticipants,
  formatBreakoutsMarkdown,
  generateBreakoutGroups,
  getMemberMicroRole,
  moveParticipantToGroup,
  setGroupMemberMicroRole,
} from '../utils/breakoutLogic';
import { exportParticipantsCsv, inferParticipantAttributes } from '../utils/participantImport';
import { formatWallClock } from '../utils/timekeeperLogic';
import { formatTimerClock, type RoomTimer } from '../utils/useRoomTimer';
import { RoomMixAndRulesPanel } from './RoomMixAndRulesPanel';
import { SmartImportModal } from './SmartImportModal';

interface ParticipantsBreakoutsViewProps {
  roster: RoomRosterState;
  timer: RoomTimer;
  workshopTitle: string;
  onUpdateRoster: (updater: (prev: RoomRosterState) => RoomRosterState) => void;
  onStartBreakoutTimer: (minutes: number, label: string) => void;
  onCopyText: (text: string, msg: string) => void;
  onNotify: (msg: string) => void;
}

const ROLE_LABELS = new Map(PARTICIPANT_ROLES.map((r) => [r.value, r.shortLabel]));
const SENIORITY_SHORT = new Map(SENIORITY_LEVELS.map((s) => [s.value, s.shortLabel]));
const TECH_SHORT = new Map(TECHNICAL_DEPTHS.map((t) => [t.value, t.shortLabel]));
const FUNC_SHORT = new Map(FUNCTION_AREAS.map((f) => [f.value, f.shortLabel]));
const EXP_SHORT = new Map(EXPERIENCE_BANDS.map((e) => [e.value, e.shortLabel]));
const MICRO_ROLE_SHORT = new Map(GROUP_MICRO_ROLES.map((r) => [r.id, r.shortLabel]));

const ROLE_STYLES: Record<ParticipantRole, string> = {
  participant: 'text-slate-600',
  outsider: 'text-[#3730A3] font-semibold',
  sponsor: 'text-amber-700 font-semibold',
  facilitator: 'text-emerald-700 font-semibold',
  'note-taker': 'text-teal-700 font-medium',
};

const MICRO_ROLE_TEXT_STYLES: Record<GroupMicroRole, string> = {
  reporter: 'text-amber-700 font-semibold',
  host: 'text-[#3730A3] font-semibold',
  challenger: 'text-rose-700 font-semibold',
  scribe: 'text-teal-700 font-semibold',
  timekeeper: 'text-slate-700 font-semibold',
};

type GroupByAxis = 'none' | 'seniority' | 'functionArea' | 'technicalDepth' | 'managementExp' | 'team';

function makeLocalId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export const ParticipantsBreakoutsView: React.FC<ParticipantsBreakoutsViewProps> = ({
  roster,
  timer,
  workshopTitle,
  onUpdateRoster,
  onStartBreakoutTimer,
  onCopyText,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<'breakouts' | 'roster' | 'mix'>('breakouts');
  const [smartImportOpen, setSmartImportOpen] = useState(false);

  // Roster quick-add & filters
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newTeam, setNewTeam] = useState('');
  const [newSeniority, setNewSeniority] = useState<SeniorityLevel>('mid');
  const [newMgmt, setNewMgmt] = useState<ExperienceBand>('emerging');
  const [newTech, setNewTech] = useState<TechnicalDepth>('hybrid');
  const [newFunc, setNewFunc] = useState<FunctionArea>('operations');
  const [newRole, setNewRole] = useState<ParticipantRole>('participant');

  const [search, setSearch] = useState('');
  const [filterSeniority, setFilterSeniority] = useState<SeniorityLevel | 'all'>('all');
  const [filterFunc, setFilterFunc] = useState<FunctionArea | 'all'>('all');
  const [filterTech, setFilterTech] = useState<TechnicalDepth | 'all'>('all');
  const [groupBy, setGroupBy] = useState<GroupByAxis>('none');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Breakout generator controls
  const [sizeMode, setSizeMode] = useState<'by-count' | 'by-size'>('by-count');
  const [sizeValue, setSizeValue] = useState(3);
  const [strategy, setStrategy] = useState<Exclude<BreakoutStrategy, 'manual'>>('diagonal-slice');
  const [roleDeck, setRoleDeck] = useState<RoleDeckMode>('full-roles');
  const [excludeFacilitators, setExcludeFacilitators] = useState(true);
  const [projectRoundOpen, setProjectRoundOpen] = useState(false);

  const constraints = roster.constraints ?? [];

  const stats = useMemo(
    () => computeAttendanceStats(roster.participants, excludeFacilitators),
    [roster.participants, excludeFacilitators]
  );

  const participantById = useMemo(
    () => new Map(roster.participants.map((p) => [p.id, p])),
    [roster.participants]
  );

  const activeRound: BreakoutRound | null = useMemo(() => {
    if (roster.rounds.length === 0) return null;
    return roster.rounds.find((r) => r.id === roster.activeRoundId) ?? roster.rounds[0];
  }, [roster.rounds, roster.activeRoundId]);

  useEffect(() => {
    if (!activeRound) return;
    if (activeRound.strategy !== 'manual') {
      setStrategy(activeRound.strategy);
    }
    setRoleDeck(activeRound.roleDeck ?? 'reporter-only');
  }, [activeRound?.id]);

  const unassigned = useMemo(() => {
    if (!activeRound) return [];
    return findUnassignedParticipants(activeRound, roster.participants, excludeFacilitators);
  }, [activeRound, roster.participants, excludeFacilitators]);

  const filteredParticipants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return roster.participants.filter((p) => {
      if (filterSeniority !== 'all' && p.seniority !== filterSeniority) return false;
      if (filterFunc !== 'all' && p.functionArea !== filterFunc) return false;
      if (filterTech !== 'all' && p.technicalDepth !== filterTech) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.title ?? ''} ${p.email ?? ''} ${p.team} ${ROLE_LABELS.get(p.role) ?? ''} ${p.tags.join(' ')} ${p.notes}`.toLowerCase();
      return hay.includes(q);
    });
  }, [roster.participants, search, filterSeniority, filterFunc, filterTech]);

  const groupedParticipants = useMemo(() => {
    if (groupBy === 'none') {
      return [{ key: 'all', label: '', items: filteredParticipants }];
    }
    const buckets = new Map<string, { label: string; items: Participant[] }>();
    const labelFor = (p: Participant): { key: string; label: string } => {
      if (groupBy === 'seniority') {
        const s = SENIORITY_LEVELS.find((x) => x.value === p.seniority);
        return { key: p.seniority, label: s?.label ?? p.seniority };
      }
      if (groupBy === 'functionArea') {
        const f = FUNCTION_AREAS.find((x) => x.value === p.functionArea);
        return { key: p.functionArea, label: f?.label ?? p.functionArea };
      }
      if (groupBy === 'technicalDepth') {
        const t = TECHNICAL_DEPTHS.find((x) => x.value === p.technicalDepth);
        return { key: p.technicalDepth, label: t?.label ?? p.technicalDepth };
      }
      if (groupBy === 'managementExp') {
        const m = EXPERIENCE_BANDS.find((x) => x.value === p.managementExp);
        return { key: p.managementExp, label: m?.label ?? p.managementExp };
      }
      const teamLabel = p.team.trim() || 'Unassigned Team';
      return { key: teamLabel.toLowerCase(), label: teamLabel };
    };

    for (const p of filteredParticipants) {
      const { key, label } = labelFor(p);
      const entry = buckets.get(key) ?? { label, items: [] };
      entry.items.push(p);
      buckets.set(key, entry);
    }
    return [...buckets.entries()].map(([key, val]) => ({ key, ...val }));
  }, [filteredParticipants, groupBy]);

  useEffect(() => {
    if (!projectRoundOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProjectRoundOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [projectRoundOpen]);

  const currentStrategyMeta = useMemo(
    () => BREAKOUT_STRATEGIES.find((s) => s.value === strategy) ?? BREAKOUT_STRATEGIES[0],
    [strategy]
  );

  const addParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    const created: Participant = {
      id: makeLocalId('p'),
      name,
      title: newTitle.trim() || undefined,
      team: newTeam.trim(),
      role: newRole,
      seniority: newSeniority,
      managementExp: newMgmt,
      technicalDepth: newTech,
      functionArea: newFunc,
      voiceStyle: newRole === 'outsider' ? 'challenger' : 'balanced',
      tags: [],
      present: true,
      notes: '',
    };
    onUpdateRoster((prev) => ({
      ...prev,
      participants: [...prev.participants, created],
    }));
    setNewName('');
    setNewTitle('');
    setNewTeam('');
    setAddFormOpen(false);
    onNotify(`Added ${created.name} to roster`);
  };

  const handleSmartImportCommit = (additions: Omit<Participant, 'id'>[]) => {
    if (additions.length === 0) return;
    const created: Participant[] = additions.map((a, idx) => ({
      ...a,
      id: makeLocalId(`imp${idx}`),
    }));
    onUpdateRoster((prev) => ({
      ...prev,
      participants: [...prev.participants, ...created],
    }));
    onNotify(`Imported ${created.length} participant${created.length === 1 ? '' : 's'} into roster`);
  };

  const handleExportCsv = () => {
    const csv = exportParticipantsCsv(roster.participants);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop_participants.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify('Exported participant roster CSV');
  };

  const updateParticipant = (id: string, patch: Partial<Participant>) => {
    onUpdateRoster((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const removeParticipant = (id: string) => {
    onUpdateRoster((prev) => ({
      ...prev,
      participants: prev.participants.filter((p) => p.id !== id),
      constraints: (prev.constraints ?? []).filter(
        (c) => c.participantIds[0] !== id && c.participantIds[1] !== id
      ),
      rounds: prev.rounds.map((rd) => ({
        ...rd,
        groups: moveParticipantToGroup(rd.groups, id, null),
      })),
    }));
  };

  const updateActiveRound = (updater: (round: BreakoutRound) => BreakoutRound) => {
    if (!activeRound) return;
    onUpdateRoster((prev) => ({
      ...prev,
      rounds: prev.rounds.map((r) => (r.id === activeRound.id ? updater(r) : r)),
    }));
  };

  const createRound = () => {
    const nextNum = roster.rounds.length + 1;
    const generatedGroups = generateBreakoutGroups(roster.participants, {
      mode: sizeMode,
      value: sizeValue,
      strategy,
      roleDeck,
      excludeFacilitators,
      previousRounds: roster.rounds,
      constraints,
    });
    const newRound: BreakoutRound = {
      id: makeLocalId('round'),
      title: `Round ${nextNum} · ${currentStrategyMeta.shortLabel}`,
      durationMin: 20,
      strategy,
      roleDeck,
      groups: generatedGroups,
    };
    onUpdateRoster((prev) => ({
      ...prev,
      rounds: [...prev.rounds, newRound],
      activeRoundId: newRound.id,
    }));
    onNotify(`Created ${newRound.title}`);
  };

  const deleteRound = (roundId: string) => {
    onUpdateRoster((prev) => {
      const remaining = prev.rounds.filter((r) => r.id !== roundId);
      return {
        ...prev,
        rounds: remaining,
        activeRoundId:
          prev.activeRoundId === roundId ? remaining[0]?.id ?? null : prev.activeRoundId,
      };
    });
  };

  const autoAssignActiveRound = () => {
    if (!activeRound) {
      createRound();
      return;
    }
    const previousRounds = roster.rounds.filter((r) => r.id !== activeRound.id);
    const groups = generateBreakoutGroups(roster.participants, {
      mode: sizeMode,
      value: sizeValue,
      strategy,
      roleDeck,
      excludeFacilitators,
      previousRounds,
      existingGroups: activeRound.groups,
      constraints,
    });
    updateActiveRound((r) => ({ ...r, strategy, roleDeck, groups }));
    onNotify(`Assigned rooms using ${currentStrategyMeta.shortLabel}`);
  };

  const addEmptyGroup = () => {
    if (!activeRound) return;
    const idx = activeRound.groups.length;
    const created: BreakoutGroup = {
      id: makeLocalId('grp'),
      name: `Group ${idx + 1}`,
      location: `Table ${String.fromCharCode(65 + (idx % 26))}`,
      topic: '',
      memberIds: [],
    };
    updateActiveRound((r) => ({ ...r, groups: [...r.groups, created] }));
  };

  const removeGroup = (groupId: string) => {
    if (!activeRound) return;
    updateActiveRound((r) => ({
      ...r,
      groups: r.groups.filter((g) => g.id !== groupId),
    }));
  };

  const rosterHasTech = stats.technicalPresent > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 no-print">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#3730A3]">Room &amp; Group Dynamics</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Participants &amp; Breakout Sessions
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Import rosters from spreadsheets, emails, or calendar invites, categorize participants by hierarchy, management, and technical depth, and engineer intentional breakout dynamics.
          </p>
        </div>

        <div
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-full sm:w-auto xl:self-auto shrink-0"
          role="tablist"
          aria-label="People and breakouts sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'breakouts'}
            onClick={() => setSubTab('breakouts')}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'breakouts'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>Breakouts</span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {roster.rounds.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'roster'}
            onClick={() => setSubTab('roster')}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'roster'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Roster</span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {stats.present}/{stats.total}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'mix'}
            onClick={() => setSubTab('mix')}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'mix'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" />
            <span>Mix &amp; Rules</span>
            {constraints.length > 0 && (
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {constraints.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Summary Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-white p-4">
          <p className="text-[11px] font-medium text-slate-500">Checked In</p>
          <p className="font-display text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {stats.present}{' '}
            <span className="text-xs font-normal text-slate-400">/ {stats.total}</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {stats.absent > 0 ? `${stats.absent} marked absent` : `${stats.assignableCount} assignable members`}
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="text-[11px] font-medium text-slate-500">Functions &amp; Teams</p>
          <p className="font-display text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {stats.functions.length}{' '}
            <span className="text-xs font-normal text-slate-400">
              / {stats.teams.length} units
            </span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
            {stats.teams.length > 0 ? stats.teams.slice(0, 3).join(', ') : 'Add teams for smart mixing'}
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="text-[11px] font-medium text-slate-500">Tech &amp; Specialists</p>
          <p className="font-display text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {stats.technicalPresent}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {stats.executivesPresent > 0
              ? `${stats.executivesPresent} executive${stats.executivesPresent === 1 ? '' : 's'} · ${stats.outsidersPresent} outsider${stats.outsidersPresent === 1 ? '' : 's'}`
              : `${stats.outsidersPresent} independent outsider${stats.outsidersPresent === 1 ? '' : 's'}`}
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="text-[11px] font-medium text-slate-500">Breakouts &amp; Rules</p>
          <p className="font-display text-xl font-bold text-[#3730A3] tabular-nums mt-0.5">
            {roster.rounds.length}{' '}
            <span className="text-xs font-normal text-slate-400">
              round{roster.rounds.length === 1 ? '' : 's'}
            </span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {constraints.length > 0
              ? `${constraints.length} active pairing rule${constraints.length === 1 ? '' : 's'}`
              : 'No pairing rules set'}
          </p>
        </div>
      </div>

      {/* TAB A: BREAKOUT SESSIONS MANAGER */}
      {subTab === 'breakouts' && (
        <div className="space-y-5">
          {/* Round selector & dynamics builder */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                {roster.rounds.map((rd) => {
                  const active = activeRound?.id === rd.id;
                  return (
                    <button
                      key={rd.id}
                      type="button"
                      onClick={() =>
                        onUpdateRoster((prev) => ({ ...prev, activeRoundId: rd.id }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {rd.title}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={createRound}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-dashed border-slate-300 hover:border-[#3730A3] hover:text-[#3730A3] text-xs font-semibold text-slate-600 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Round
                </button>
              </div>

              {activeRound && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onStartBreakoutTimer(activeRound.durationMin, activeRound.title)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <Timer className="w-3.5 h-3.5" />
                    Start {activeRound.durationMin}m Timer
                  </button>
                  <button
                    type="button"
                    onClick={() => setProjectRoundOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Project Room Plan
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onCopyText(
                        formatBreakoutsMarkdown(activeRound, roster.participants),
                        'Copied breakout assignments'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
              )}
            </div>

            {/* Smart Group Dynamics Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              {activeRound && (
                <div className="lg:col-span-3">
                  <label htmlFor="round-title" className="block text-[11px] font-medium text-slate-500 mb-1">
                    Round Name
                  </label>
                  <input
                    id="round-title"
                    type="text"
                    value={activeRound.title}
                    onChange={(e) =>
                      updateActiveRound((r) => ({ ...r, title: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900"
                  />
                </div>
              )}

              {activeRound && (
                <div className="lg:col-span-1">
                  <label htmlFor="round-duration" className="block text-[11px] font-medium text-slate-500 mb-1">
                    Min
                  </label>
                  <input
                    id="round-duration"
                    type="number"
                    min={5}
                    max={180}
                    step={5}
                    value={activeRound.durationMin}
                    onChange={(e) =>
                      updateActiveRound((r) => ({
                        ...r,
                        durationMin: Math.max(5, Math.min(180, Number(e.target.value) || 20)),
                      }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-mono font-bold text-[#3730A3] tabular-nums"
                  />
                </div>
              )}

              <div className="lg:col-span-3">
                <label htmlFor="bo-strategy" className="block text-[11px] font-medium text-slate-500 mb-1">
                  Group Dynamics Strategy
                </label>
                <select
                  id="bo-strategy"
                  value={strategy}
                  onChange={(e) =>
                    setStrategy(e.target.value as Exclude<BreakoutStrategy, 'manual'>)
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                >
                  {BREAKOUT_STRATEGIES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="bo-roles" className="block text-[11px] font-medium text-slate-500 mb-1">
                  In-Group Roles
                </label>
                <select
                  id="bo-roles"
                  value={roleDeck}
                  onChange={(e) => setRoleDeck(e.target.value as RoleDeckMode)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                >
                  <option value="full-roles">Full Table Roles (5)</option>
                  <option value="reporter-only">Reporter Only</option>
                </select>
              </div>

              <div className="lg:col-span-3 flex items-end gap-2">
                <div className="flex-1 min-w-[92px]">
                  <label htmlFor="bo-count" className="block text-[11px] font-medium text-slate-500 mb-1">
                    {sizeMode === 'by-count' ? 'Rooms' : 'Per room'}
                  </label>
                  <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={() => setSizeMode(sizeMode === 'by-count' ? 'by-size' : 'by-count')}
                      className="px-2 py-2 bg-slate-50 hover:bg-slate-100 border-r border-slate-200 text-[11px] font-semibold text-slate-600 cursor-pointer whitespace-nowrap"
                      title="Toggle between fixed number of rooms or target size per room"
                    >
                      {sizeMode === 'by-count' ? 'Rooms' : 'Size'}
                    </button>
                    <input
                      id="bo-count"
                      type="number"
                      min={sizeMode === 'by-count' ? 1 : 2}
                      max={16}
                      value={sizeValue}
                      onChange={(e) =>
                        setSizeValue(Math.max(1, Math.min(16, Number(e.target.value) || 2)))
                      }
                      className="w-full px-2 py-2 text-xs font-mono font-bold text-center text-slate-900 tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={autoAssignActiveRound}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Auto-Assign
                </button>
              </div>
            </div>

            {/* Strategy Rationale + Options */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <p className="text-slate-600 leading-snug">
                <span className="font-semibold text-slate-900">{currentStrategyMeta.shortLabel}:</span>{' '}
                {currentStrategyMeta.facilitationWhy}
              </p>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={excludeFacilitators}
                    onChange={(e) => setExcludeFacilitators(e.target.checked)}
                    className="rounded border-slate-300 text-[#3730A3]"
                  />
                  Float facilitators
                </label>
                {activeRound && (
                  <button
                    type="button"
                    onClick={addEmptyGroup}
                    className="font-semibold text-[#3730A3] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    + Add Room
                  </button>
                )}
                {activeRound && roster.rounds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteRound(activeRound.id)}
                    className="font-medium text-rose-600 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Delete Round
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Unassigned members tray */}
          {activeRound && unassigned.length > 0 && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-amber-950">
                  Unassigned checked-in participants ({unassigned.length})
                </p>
                <span className="text-[11px] text-amber-800">
                  Assign manually below or click Auto-Assign
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {unassigned.map((p) => (
                  <div
                    key={p.id}
                    className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-lg bg-white border border-amber-200 text-xs"
                  >
                    <span className="font-semibold text-slate-900">{p.name}</span>
                    {p.team && <span className="text-slate-500">· {p.team}</span>}
                    <select
                      aria-label={`Assign ${p.name} to a breakout room`}
                      defaultValue=""
                      onChange={(e) => {
                        if (!e.target.value) return;
                        updateActiveRound((r) => ({
                          ...r,
                          groups: moveParticipantToGroup(r.groups, p.id, e.target.value),
                        }));
                      }}
                      className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                    >
                      <option value="">Place in…</option>
                      {activeRound.groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Breakout Groups Grid */}
          {!activeRound ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700">
                No breakout rounds created yet.
              </p>
              <button
                type="button"
                onClick={createRound}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create First Breakout Round
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {activeRound.groups.map((group) => {
                const chemistry = analyzeGroupChemistry(
                  group,
                  participantById,
                  constraints,
                  rosterHasTech
                );
                return (
                  <article
                    key={group.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0 space-y-1">
                          <input
                            type="text"
                            aria-label={`Name of ${group.name}`}
                            value={group.name}
                            onChange={(e) =>
                              updateActiveRound((r) => ({
                                ...r,
                                groups: r.groups.map((g) =>
                                  g.id === group.id ? { ...g, name: e.target.value } : g
                                ),
                              }))
                            }
                            className="w-full font-display text-sm font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-[#3730A3] focus:outline-none pb-0.5"
                          />
                          <input
                            type="text"
                            aria-label={`Location for ${group.name}`}
                            value={group.location}
                            placeholder="Table or breakout room link…"
                            onChange={(e) =>
                              updateActiveRound((r) => ({
                                ...r,
                                groups: r.groups.map((g) =>
                                  g.id === group.id ? { ...g, location: e.target.value } : g
                                ),
                              }))
                            }
                            className="w-full text-[11px] text-slate-500 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-[#3730A3] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums px-1.5">
                            {group.memberIds.length}
                          </span>
                          {activeRound.groups.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeGroup(group.id)}
                              aria-label={`Delete ${group.name}`}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Assigned topic / prompt */}
                      <input
                        type="text"
                        aria-label={`Prompt or focus for ${group.name}`}
                        value={group.topic}
                        placeholder="Room prompt / focus question…"
                        onChange={(e) =>
                          updateActiveRound((r) => ({
                            ...r,
                            groups: r.groups.map((g) =>
                              g.id === group.id ? { ...g, topic: e.target.value } : g
                            ),
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
                      />

                      {/* Factual Room Chemistry Line (Unboxed, Zero Fake Scores) */}
                      {(chemistry.highlights.length > 0 || chemistry.alerts.length > 0) && (
                        <div className="space-y-1 text-[11px]">
                          {chemistry.highlights.length > 0 && (
                            <p className="text-slate-500">
                              {chemistry.highlights.join(' · ')}
                            </p>
                          )}
                          {chemistry.alerts.map((alert, idx) => (
                            <p
                              key={idx}
                              className={`flex items-center gap-1 font-medium ${
                                alert.startsWith('Keep-') ? 'text-rose-700' : 'text-amber-700'
                              }`}
                            >
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              <span>{alert}</span>
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Member List with Micro-Role Selector & Move Room Selector */}
                      <ul className="divide-y divide-slate-100 border border-slate-100 rounded-lg overflow-hidden">
                        {group.memberIds.length === 0 ? (
                          <li className="px-3 py-4 text-xs text-slate-400 text-center">
                            No members assigned
                          </li>
                        ) : (
                          group.memberIds.map((mId) => {
                            const p = participantById.get(mId);
                            if (!p) return null;
                            const microRole = getMemberMicroRole(group, p.id);
                            return (
                              <li
                                key={p.id}
                                className={`px-3 py-2 flex items-center justify-between gap-2 bg-white hover:bg-slate-50/70 ${
                                  !p.present ? 'opacity-60' : ''
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-slate-900 truncate">
                                      {p.name}
                                    </span>
                                    {!p.present && (
                                      <span className="text-[10px] font-medium text-rose-600 shrink-0">
                                        (Absent)
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-snug text-slate-500">
                                    <span>{p.team || FUNC_SHORT.get(p.functionArea)}</span>
                                    <span>· {SENIORITY_SHORT.get(p.seniority)}</span>
                                    <span>· {TECH_SHORT.get(p.technicalDepth)}</span>
                                    {p.role !== 'participant' && (
                                      <span className={ROLE_STYLES[p.role]}>
                                        · {ROLE_LABELS.get(p.role)}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <select
                                    aria-label={`Table role for ${p.name}`}
                                    value={microRole ?? ''}
                                    onChange={(e) => {
                                      const nextRole = (e.target.value || null) as GroupMicroRole | null;
                                      updateActiveRound((r) => ({
                                        ...r,
                                        groups: r.groups.map((g) =>
                                          g.id === group.id
                                            ? setGroupMemberMicroRole(g, p.id, nextRole)
                                            : g
                                        ),
                                      }));
                                    }}
                                    className={`px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] cursor-pointer ${
                                      microRole ? MICRO_ROLE_TEXT_STYLES[microRole] : 'text-slate-400'
                                    }`}
                                  >
                                    <option value="">Role…</option>
                                    {GROUP_MICRO_ROLES.map((mr) => (
                                      <option key={mr.id} value={mr.id}>
                                        {mr.shortLabel}
                                      </option>
                                    ))}
                                  </select>

                                  <select
                                    aria-label={`Move ${p.name} to another room`}
                                    value={group.id}
                                    onChange={(e) => {
                                      const dest = e.target.value === '__unassign__' ? null : e.target.value;
                                      updateActiveRound((r) => ({
                                        ...r,
                                        groups: moveParticipantToGroup(r.groups, p.id, dest),
                                      }));
                                    }}
                                    className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-600 cursor-pointer max-w-[82px]"
                                  >
                                    {activeRound.groups.map((opt) => (
                                      <option key={opt.id} value={opt.id}>
                                        {opt.name}
                                      </option>
                                    ))}
                                    <option value="__unassign__">Unassign</option>
                                  </select>
                                </div>
                              </li>
                            );
                          })
                        )}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Table Role Legend */}
          {activeRound && roleDeck === 'full-roles' && (
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-600">
              <span className="font-semibold text-slate-900">Table Role Guide:</span>
              {GROUP_MICRO_ROLES.map((mr) => (
                <span key={mr.id}>
                  <strong className="text-slate-800">{mr.label}:</strong> {mr.brief}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB B: CATEGORIZED PARTICIPANT ROSTER & CHECK-IN */}
      {subTab === 'roster' && (
        <div className="space-y-4">
          {/* Action Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSmartImportOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Smart Import (CSV, Email, .ics)
                </button>
                <button
                  type="button"
                  onClick={() => setAddFormOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  {addFormOpen ? 'Hide Add Form' : 'Add Single Person'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={roster.participants.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRoster((prev) => ({
                      ...prev,
                      participants: prev.participants.map((p) => ({ ...p, present: true })),
                    }))
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
                >
                  Check all in
                </button>
              </div>
            </div>

            {/* Expandable Quick Add Single Member Form */}
            {addFormOpen && (
              <form
                onSubmit={addParticipant}
                className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  aria-label="Participant full name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Full name *"
                  className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900"
                />
                <input
                  type="text"
                  aria-label="Job title"
                  value={newTitle}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setNewTitle(nextTitle);
                    if (nextTitle.trim().length >= 3) {
                      const inf = inferParticipantAttributes({ title: nextTitle, team: newTeam });
                      setNewSeniority(inf.seniority);
                      setNewMgmt(inf.managementExp);
                      setNewTech(inf.technicalDepth);
                      setNewFunc(inf.functionArea);
                    }
                  }}
                  placeholder="Job title (auto-infers level & tech)"
                  className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900"
                />
                <input
                  type="text"
                  aria-label="Team or organization"
                  value={newTeam}
                  onChange={(e) => setNewTeam(e.target.value)}
                  placeholder="Team / Unit"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900"
                />
                <select
                  aria-label="Seniority level"
                  value={newSeniority}
                  onChange={(e) => setNewSeniority(e.target.value as SeniorityLevel)}
                  className="sm:col-span-2 px-2 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                >
                  {SENIORITY_LEVELS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.shortLabel}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Function area"
                  value={newFunc}
                  onChange={(e) => setNewFunc(e.target.value as FunctionArea)}
                  className="sm:col-span-2 px-2 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                >
                  {FUNCTION_AREAS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.shortLabel}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Management experience"
                  value={newMgmt}
                  onChange={(e) => setNewMgmt(e.target.value as ExperienceBand)}
                  className="sm:col-span-3 px-2 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                >
                  {EXPERIENCE_BANDS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Technical depth"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value as TechnicalDepth)}
                  className="sm:col-span-3 px-2 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                >
                  {TECHNICAL_DEPTHS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Workshop role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as ParticipantRole)}
                  className="sm:col-span-4 px-2 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                >
                  {PARTICIPANT_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={!newName.trim()}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </form>
            )}
          </div>

          {/* Search, Multi-Facet Filters, & Group-By Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-3.5 border-b border-slate-200 flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Filter participant roster"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, title, team, tags…"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
                />
              </div>

              <select
                aria-label="Filter by seniority"
                value={filterSeniority}
                onChange={(e) => setFilterSeniority(e.target.value as SeniorityLevel | 'all')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
              >
                <option value="all">All Hierarchy Levels</option>
                {SENIORITY_LEVELS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.shortLabel}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by function"
                value={filterFunc}
                onChange={(e) => setFilterFunc(e.target.value as FunctionArea | 'all')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
              >
                <option value="all">All Functions</option>
                {FUNCTION_AREAS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.shortLabel}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by technical depth"
                value={filterTech}
                onChange={(e) => setFilterTech(e.target.value as TechnicalDepth | 'all')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
              >
                <option value="all">All Tech Depths</option>
                {TECHNICAL_DEPTHS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.shortLabel}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5 ml-auto text-xs">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <label htmlFor="roster-group-by" className="text-slate-500 whitespace-nowrap">
                  Group by:
                </label>
                <select
                  id="roster-group-by"
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as GroupByAxis)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] font-semibold text-xs text-slate-800"
                >
                  <option value="none">Flat list</option>
                  <option value="seniority">Hierarchy Level</option>
                  <option value="functionArea">Function Area</option>
                  <option value="technicalDepth">Technical Depth</option>
                  <option value="managementExp">Mgmt Experience</option>
                  <option value="team">Team / Unit</option>
                </select>
              </div>
            </div>

            {filteredParticipants.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-xs text-slate-500">
                  {roster.participants.length === 0
                    ? 'Your participant roster is empty. Import a CSV, email list, or calendar invite to get started.'
                    : 'No participants match the active filters.'}
                </p>
                {roster.participants.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setSmartImportOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Open Smart Import
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setFilterSeniority('all');
                      setFilterFunc('all');
                      setFilterTech('all');
                    }}
                    className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto custom-scroll">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 px-3 font-semibold w-24">Check-in</th>
                      <th className="py-2.5 px-3 font-semibold">Participant &amp; Title</th>
                      <th className="py-2.5 px-3 font-semibold">Team / Function</th>
                      <th className="py-2.5 px-3 font-semibold">Hierarchy</th>
                      <th className="py-2.5 px-3 font-semibold">Mgmt Exp</th>
                      <th className="py-2.5 px-3 font-semibold">Tech Depth</th>
                      <th className="py-2.5 px-3 font-semibold">Role</th>
                      <th className="py-2.5 px-3 font-semibold w-16 text-right">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {groupedParticipants.map((section) => (
                      <React.Fragment key={section.key}>
                        {groupBy !== 'none' && (
                          <tr className="bg-slate-50/90 border-y border-slate-200">
                            <td colSpan={8} className="py-2 px-3 text-[11px] font-bold text-slate-700">
                              {section.label}{' '}
                              <span className="font-mono font-normal text-slate-400 ml-1 tabular-nums">
                                ({section.items.length})
                              </span>
                            </td>
                          </tr>
                        )}
                        {section.items.map((p) => {
                          const isExpanded = expandedRowId === p.id;
                          return (
                            <React.Fragment key={p.id}>
                              <tr
                                className={`hover:bg-slate-50/70 ${
                                  !p.present ? 'opacity-55 bg-slate-50/40' : ''
                                }`}
                              >
                                <td className="py-2.5 px-3">
                                  <button
                                    type="button"
                                    onClick={() => updateParticipant(p.id, { present: !p.present })}
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                                      p.present
                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                        : 'bg-white border-slate-200 text-slate-500'
                                    }`}
                                  >
                                    {p.present && <Check className="w-3 h-3" />}
                                    {p.present ? 'Present' : 'Absent'}
                                  </button>
                                </td>
                                <td className="py-2.5 px-3 min-w-[180px]">
                                  <input
                                    type="text"
                                    aria-label={`Name of ${p.name}`}
                                    value={p.name}
                                    onChange={(e) => updateParticipant(p.id, { name: e.target.value })}
                                    className="w-full font-semibold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-[#3730A3] focus:outline-none"
                                  />
                                  <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-500 mt-0.5">
                                    <span>{p.title || 'Add title in details'}</span>
                                    {p.tags.length > 0 && (
                                      <span className="text-[#3730A3]">
                                        · {p.tags.slice(0, 2).join(', ')}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 min-w-[130px] space-y-1">
                                  <input
                                    type="text"
                                    aria-label={`Team for ${p.name}`}
                                    value={p.team}
                                    placeholder="Unit / Team"
                                    onChange={(e) => updateParticipant(p.id, { team: e.target.value })}
                                    className="w-full text-slate-800 font-medium bg-transparent border-b border-transparent hover:border-slate-200 focus:border-[#3730A3] focus:outline-none"
                                  />
                                  <select
                                    aria-label={`Function for ${p.name}`}
                                    value={p.functionArea}
                                    onChange={(e) =>
                                      updateParticipant(p.id, {
                                        functionArea: e.target.value as FunctionArea,
                                      })
                                    }
                                    className="text-[11px] text-slate-500 bg-transparent cursor-pointer focus:outline-none"
                                  >
                                    {FUNCTION_AREAS.map((f) => (
                                      <option key={f.value} value={f.value}>
                                        {f.shortLabel}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-2.5 px-3">
                                  <select
                                    aria-label={`Seniority for ${p.name}`}
                                    value={p.seniority}
                                    onChange={(e) =>
                                      updateParticipant(p.id, {
                                        seniority: e.target.value as SeniorityLevel,
                                      })
                                    }
                                    className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800 cursor-pointer"
                                  >
                                    {SENIORITY_LEVELS.map((s) => (
                                      <option key={s.value} value={s.value}>
                                        {s.shortLabel}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-2.5 px-3">
                                  <select
                                    aria-label={`Management experience for ${p.name}`}
                                    value={p.managementExp}
                                    onChange={(e) =>
                                      updateParticipant(p.id, {
                                        managementExp: e.target.value as ExperienceBand,
                                      })
                                    }
                                    className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800 cursor-pointer"
                                  >
                                    {EXPERIENCE_BANDS.map((m) => (
                                      <option key={m.value} value={m.value}>
                                        {m.shortLabel}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-2.5 px-3">
                                  <select
                                    aria-label={`Technical depth for ${p.name}`}
                                    value={p.technicalDepth}
                                    onChange={(e) =>
                                      updateParticipant(p.id, {
                                        technicalDepth: e.target.value as TechnicalDepth,
                                      })
                                    }
                                    className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800 cursor-pointer"
                                  >
                                    {TECHNICAL_DEPTHS.map((t) => (
                                      <option key={t.value} value={t.value}>
                                        {t.shortLabel}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-2.5 px-3">
                                  <select
                                    aria-label={`Workshop role for ${p.name}`}
                                    value={p.role}
                                    onChange={(e) =>
                                      updateParticipant(p.id, {
                                        role: e.target.value as ParticipantRole,
                                      })
                                    }
                                    className={`px-2 py-1 rounded border border-slate-200 bg-white text-[11px] cursor-pointer ${ROLE_STYLES[p.role]}`}
                                  >
                                    {PARTICIPANT_ROLES.map((r) => (
                                      <option key={r.value} value={r.value}>
                                        {r.shortLabel}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  <div className="inline-flex items-center gap-0.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedRowId(isExpanded ? null : p.id)
                                      }
                                      aria-expanded={isExpanded}
                                      aria-label={`Edit extended profile for ${p.name}`}
                                      title="Title, email, voice dynamic, tags & notes"
                                      className="p-1.5 rounded text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                                    >
                                      {isExpanded ? (
                                        <ChevronUp className="w-3.5 h-3.5" />
                                      ) : (
                                        <ChevronDown className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeParticipant(p.id)}
                                      aria-label={`Remove ${p.name}`}
                                      className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>

                              {/* Expanded Profile Editor Row (Private Facilitator Metadata) */}
                              {isExpanded && (
                                <tr className="bg-[#F8FAFC]">
                                  <td colSpan={8} className="px-4 py-3.5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                                      <div>
                                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                          Job Title
                                        </label>
                                        <input
                                          type="text"
                                          value={p.title ?? ''}
                                          onChange={(e) =>
                                            updateParticipant(p.id, {
                                              title: e.target.value || undefined,
                                            })
                                          }
                                          placeholder="e.g., Principal Architect"
                                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-900"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                          Email
                                        </label>
                                        <input
                                          type="email"
                                          value={p.email ?? ''}
                                          onChange={(e) =>
                                            updateParticipant(p.id, {
                                              email: e.target.value || undefined,
                                            })
                                          }
                                          placeholder="name@org.com"
                                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-900"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                          Voice Style (private)
                                        </label>
                                        <select
                                          value={p.voiceStyle}
                                          onChange={(e) =>
                                            updateParticipant(p.id, {
                                              voiceStyle: e.target.value as VoiceStyle,
                                            })
                                          }
                                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-800"
                                        >
                                          {VOICE_STYLES.map((v) => (
                                            <option key={v.value} value={v.value}>
                                              {v.label}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                          Tags (comma-separated)
                                        </label>
                                        <input
                                          type="text"
                                          value={p.tags.join(', ')}
                                          onChange={(e) =>
                                            updateParticipant(p.id, {
                                              tags: e.target.value
                                                .split(',')
                                                .map((t) => t.trim())
                                                .filter(Boolean),
                                            })
                                          }
                                          placeholder="HQ, Region-East, Bilingual"
                                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-900"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                          Facilitator Notes (private)
                                        </label>
                                        <input
                                          type="text"
                                          value={p.notes}
                                          onChange={(e) =>
                                            updateParticipant(p.id, { notes: e.target.value })
                                          }
                                          placeholder="Context or dynamics tip…"
                                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-900"
                                        />
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB C: ROOM MIX ANALYTICS & PAIRING RULES */}
      {subTab === 'mix' && (
        <RoomMixAndRulesPanel
          participants={roster.participants}
          constraints={constraints}
          onAddConstraint={(rule) => {
            onUpdateRoster((prev) => ({
              ...prev,
              constraints: [
                ...(prev.constraints ?? []),
                { ...rule, id: makeLocalId('rule') },
              ],
            }));
            onNotify(`Added ${rule.type === 'apart' ? 'Keep Apart' : 'Keep Together'} pairing rule`);
          }}
          onRemoveConstraint={(id) => {
            onUpdateRoster((prev) => ({
              ...prev,
              constraints: (prev.constraints ?? []).filter((c) => c.id !== id),
            }));
          }}
        />
      )}

      {/* SMART IMPORT MODAL */}
      <SmartImportModal
        open={smartImportOpen}
        existingParticipants={roster.participants}
        onClose={() => setSmartImportOpen(false)}
        onCommit={handleSmartImportCommit}
      />

      {/* FULLSCREEN PROJECTABLE BREAKOUT ROOM PLAN (Privacy-Safe: hides voiceStyle & private notes) */}
      {projectRoundOpen && activeRound && (
        <div
          className="fixed inset-0 z-[60] bg-[#0B1120] text-white flex flex-col p-6 sm:p-8 overflow-y-auto no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Projected breakout room plan"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
                {workshopTitle || 'SAT Workshop Studio'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
                {activeRound.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-4 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    {timer.mode === 'break' ? 'Break' : 'Timer'}
                  </span>
                  <span className="font-mono text-xl font-bold tabular-nums text-amber-300">
                    {formatTimerClock(timer.remainSec)}
                  </span>
                </div>
                <div className="h-7 w-px bg-white/15" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    Back at
                  </span>
                  <span className="font-mono text-xl font-bold tabular-nums text-white">
                    {timer.endsAtClock}
                  </span>
                </div>
                <div className="h-7 w-px bg-white/15" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    Now
                  </span>
                  <span className="font-mono text-base font-semibold tabular-nums text-slate-300">
                    {formatWallClock(timer.nowMs, {
                      use24Hour: timer.use24Hour,
                      showSeconds: false,
                    })}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartBreakoutTimer(activeRound.durationMin, activeRound.title)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold cursor-pointer"
              >
                <Timer className="w-4 h-4" />
                Start {activeRound.durationMin}m
              </button>
              <button
                type="button"
                onClick={() => setProjectRoundOpen(false)}
                aria-label="Close breakout projection"
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 flex-1 content-start">
            {activeRound.groups.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl bg-white/[0.05] border border-white/12 p-5 space-y-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-white">{g.name}</h3>
                  {g.location && (
                    <span className="text-xs font-semibold text-amber-300">{g.location}</span>
                  )}
                </div>
                {g.topic && (
                  <p className="text-sm text-indigo-200 leading-snug bg-indigo-500/15 border border-indigo-400/20 rounded-lg px-3 py-2">
                    {g.topic}
                  </p>
                )}
                <ul className="space-y-2 pt-1">
                  {g.memberIds.map((mId) => {
                    const p = participantById.get(mId);
                    if (!p) return null;
                    const microRole = getMemberMicroRole(g, p.id);
                    const microLabel = microRole ? MICRO_ROLE_SHORT.get(microRole) : null;
                    return (
                      <li
                        key={p.id}
                        className={`flex items-center justify-between gap-2 text-base ${
                          p.present ? 'text-slate-100' : 'text-slate-500 line-through'
                        }`}
                      >
                        <span className="font-semibold">
                          {p.name}
                          {p.team && (
                            <span className="ml-2 text-xs font-normal text-slate-400">
                              {p.team}
                            </span>
                          )}
                          {!p.present && (
                            <span className="ml-2 text-xs font-normal text-rose-400 no-underline inline-block">
                              (Absent)
                            </span>
                          )}
                        </span>
                        {microLabel && p.present && (
                          <span
                            className={`text-xs font-semibold shrink-0 ${
                              microRole === 'reporter'
                                ? 'text-amber-300'
                                : microRole === 'challenger'
                                ? 'text-rose-300'
                                : microRole === 'host'
                                ? 'text-indigo-300'
                                : 'text-teal-300'
                            }`}
                          >
                            {microRole === 'reporter' ? '★ ' : ''}
                            {microLabel}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
