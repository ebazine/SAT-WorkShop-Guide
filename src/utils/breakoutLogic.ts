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
import { inferParticipantAttributes, parseSmartParticipants } from './participantImport';

export const PARTICIPANT_ROLES: Array<{ value: ParticipantRole; label: string; shortLabel: string }> = [
  { value: 'participant', label: 'Participant', shortLabel: 'Participant' },
  { value: 'outsider', label: 'Outsider / Challenger', shortLabel: 'Outsider' },
  { value: 'sponsor', label: 'Decision Sponsor', shortLabel: 'Sponsor' },
  { value: 'facilitator', label: 'Facilitator', shortLabel: 'Facilitator' },
  { value: 'note-taker', label: 'Note-Taker', shortLabel: 'Note-Taker' },
];

export const SENIORITY_LEVELS: Array<{
  value: SeniorityLevel;
  label: string;
  shortLabel: string;
  rank: number;
}> = [
  { value: 'executive', label: 'Executive / VP / C-Suite', shortLabel: 'Executive', rank: 5 },
  { value: 'senior', label: 'Director / Senior Lead', shortLabel: 'Senior', rank: 4 },
  { value: 'mid', label: 'Manager / Team Lead', shortLabel: 'Mid / Lead', rank: 3 },
  { value: 'specialist', label: 'Specialist / Analyst / IC', shortLabel: 'Specialist', rank: 2 },
  { value: 'frontline', label: 'Frontline / Field Ops', shortLabel: 'Frontline', rank: 1 },
  { value: 'external', label: 'External / Advisor', shortLabel: 'External', rank: 3 },
];

export const EXPERIENCE_BANDS: Array<{ value: ExperienceBand; label: string; shortLabel: string }> = [
  { value: 'none', label: 'IC / Non-Manager', shortLabel: 'IC' },
  { value: 'emerging', label: '1–3 yrs Mgmt', shortLabel: '1–3y Mgmt' },
  { value: 'seasoned', label: '4–9 yrs Mgmt', shortLabel: '4–9y Mgmt' },
  { value: 'veteran', label: '10+ yrs Executive', shortLabel: '10+y Mgmt' },
];

export const TECHNICAL_DEPTHS: Array<{ value: TechnicalDepth; label: string; shortLabel: string }> = [
  { value: 'non-technical', label: 'Business / Policy', shortLabel: 'Business' },
  { value: 'hybrid', label: 'Hybrid / Bridge', shortLabel: 'Hybrid' },
  { value: 'specialist', label: 'Domain Specialist', shortLabel: 'Specialist' },
  { value: 'deep-tech', label: 'Deep Technical', shortLabel: 'Deep Tech' },
];

export const FUNCTION_AREAS: Array<{ value: FunctionArea; label: string; shortLabel: string }> = [
  { value: 'strategy', label: 'Strategy & Policy', shortLabel: 'Strategy' },
  { value: 'operations', label: 'Operations & Delivery', shortLabel: 'Operations' },
  { value: 'engineering', label: 'Tech / Engineering / Data', shortLabel: 'Engineering' },
  { value: 'product', label: 'Product & UX', shortLabel: 'Product/UX' },
  { value: 'finance', label: 'Finance / Risk / Legal', shortLabel: 'Finance/Risk' },
  { value: 'field', label: 'Field / Partner / Customer', shortLabel: 'Field/Partner' },
  { value: 'external', label: 'External / Advisory', shortLabel: 'External' },
];

export const VOICE_STYLES: Array<{ value: VoiceStyle; label: string; shortLabel: string }> = [
  { value: 'balanced', label: 'Balanced contributor', shortLabel: 'Balanced' },
  { value: 'vocal', label: 'High-airtime / Vocal', shortLabel: 'Vocal' },
  { value: 'quiet', label: 'Reflective / Quieter', shortLabel: 'Quiet' },
  { value: 'challenger', label: 'Constructive Skeptic', shortLabel: 'Challenger' },
];

export const GROUP_MICRO_ROLES: Array<{
  id: GroupMicroRole;
  label: string;
  shortLabel: string;
  brief: string;
}> = [
  {
    id: 'host',
    label: 'Table Host',
    shortLabel: 'Host',
    brief: 'Steers turn-taking and invites quieter voices first.',
  },
  {
    id: 'reporter',
    label: 'Reporter',
    shortLabel: 'Reporter',
    brief: 'Delivers the concise 2-minute plenary synthesis.',
  },
  {
    id: 'challenger',
    label: 'Devil’s Advocate',
    shortLabel: 'Challenger',
    brief: 'Questions hidden assumptions and tests counter-arguments.',
  },
  {
    id: 'scribe',
    label: 'Scribe',
    shortLabel: 'Scribe',
    brief: 'Captures evidence, sticky notes, and decisions cleanly.',
  },
  {
    id: 'timekeeper',
    label: 'Timekeeper',
    shortLabel: 'Timer',
    brief: 'Calls 5-min and 2-min wrap-up cues for the table.',
  },
];

export const BREAKOUT_STRATEGIES: Array<{
  value: Exclude<BreakoutStrategy, 'manual'>;
  label: string;
  shortLabel: string;
  facilitationWhy: string;
}> = [
  {
    value: 'diagonal-slice',
    label: 'Diagonal Slice (Mix Hierarchy + Functions)',
    shortLabel: 'Diagonal Slice',
    facilitationWhy:
      'Blends senior leaders, managers, specialists, and frontline voices across functions so strategy meets ground truth.',
  },
  {
    value: 'peer-hierarchy',
    label: 'Peer Level Cohorts (Psychological Safety)',
    shortLabel: 'Peer Cohorts',
    facilitationWhy:
      'Groups similar hierarchical levels together to eliminate executive deference ("HiPPO effect") during candid diagnosis.',
  },
  {
    value: 'tech-business-bridge',
    label: 'Tech × Business Bridge',
    shortLabel: 'Tech × Business',
    facilitationWhy:
      'Pairs deep-technical & specialist builders with business, policy, and frontline stakeholders at every table.',
  },
  {
    value: 'mix-teams',
    label: 'Cross-Functional Teams + Spread Outsiders',
    shortLabel: 'Cross-Functional',
    facilitationWhy:
      'Breaks departmental silos and distributes independent outsiders evenly to curb groupthink.',
  },
  {
    value: 'balance-voices',
    label: 'Balanced Airtime & Management Mix',
    shortLabel: 'Balance Voices',
    facilitationWhy:
      'Separates high-airtime vocal speakers, protects reflective voices, and mixes veteran managers with emerging leads.',
  },
  {
    value: 'red-vs-blue',
    label: 'Red Team vs. Blue Team (Adversarial)',
    shortLabel: 'Red vs. Blue',
    facilitationWhy:
      'Separates constructive plan builders (Blue) from independent challengers, risk/audit, and technical stress-testers (Red).',
  },
  {
    value: 'same-team',
    label: 'Intact Functional / Unit Deep-Dive',
    shortLabel: 'Intact Teams',
    facilitationWhy:
      'Keeps same teams or functions together to surface shared operational truths before cross-pollinating.',
  },
  {
    value: 'random',
    label: 'Fresh Rotation (Avoid Repeat Pairs)',
    shortLabel: 'Fresh Rotation',
    facilitationWhy:
      'Maximizes fresh connections by minimizing repeated pairings across all previous breakout rounds.',
  },
];

const SENIORITY_RANK = new Map(SENIORITY_LEVELS.map((s) => [s.value, s.rank]));

export interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  teams: string[];
  functions: FunctionArea[];
  outsidersPresent: number;
  assignableCount: number;
  executivesPresent: number;
  technicalPresent: number;
}

export interface GroupChemistry {
  memberCount: number;
  presentCount: number;
  uniqueFunctions: number;
  uniqueSeniorities: number;
  hasTech: boolean;
  hasBusiness: boolean;
  hasOutsider: boolean;
  vocalCount: number;
  quietCount: number;
  executiveCount: number;
  frontlineCount: number;
  highlights: string[];
  alerts: string[];
}

export interface RosterMixSummary {
  bySeniority: Array<{ key: SeniorityLevel; label: string; count: number }>;
  byFunction: Array<{ key: FunctionArea; label: string; count: number }>;
  byTechnical: Array<{ key: TechnicalDepth; label: string; count: number }>;
  byManagement: Array<{ key: ExperienceBand; label: string; count: number }>;
  byVoice: Array<{ key: VoiceStyle; label: string; count: number }>;
  insights: string[];
}

export interface BreakoutGenerateOptions {
  mode: 'by-count' | 'by-size';
  /** Number of rooms (when mode === 'by-count') or target members per room (when mode === 'by-size'). */
  value: number;
  strategy: Exclude<BreakoutStrategy, 'manual'>;
  roleDeck?: RoleDeckMode;
  excludeFacilitators?: boolean;
  previousRounds?: BreakoutRound[];
  existingGroups?: BreakoutGroup[];
  constraints?: PairingConstraint[];
  /** Optional deterministic seed for reproducible shuffling in tests. */
  seed?: number;
}

export function createEmptyRoster(): RoomRosterState {
  return {
    participants: [],
    rounds: [],
    activeRoundId: null,
    constraints: [],
  };
}

export function createDemoRoster(): RoomRosterState {
  const participants: Participant[] = [
    {
      id: 'p1',
      name: 'Elena Lindqvist',
      email: 'elena.lindqvist@org.example',
      title: 'VP of Strategy',
      team: 'Strategy',
      role: 'sponsor',
      seniority: 'executive',
      managementExp: 'veteran',
      technicalDepth: 'non-technical',
      functionArea: 'strategy',
      voiceStyle: 'vocal',
      tags: ['HQ', 'Decision Owner'],
      present: true,
      notes: 'Executive sponsor; keep brief in divergent phase so junior staff speak first.',
    },
    {
      id: 'p2',
      name: 'Marcus Chen',
      email: 'marcus.chen@org.example',
      title: 'Director of Regional Operations',
      team: 'Operations',
      role: 'participant',
      seniority: 'senior',
      managementExp: 'veteran',
      technicalDepth: 'hybrid',
      functionArea: 'operations',
      voiceStyle: 'vocal',
      tags: ['HQ', 'Delivery'],
      present: true,
      notes: 'Regional operations lead',
    },
    {
      id: 'p3',
      name: 'Amina Okafor',
      email: 'amina.okafor@org.example',
      title: 'Field Partner Liaison',
      team: 'Field Partners',
      role: 'participant',
      seniority: 'frontline',
      managementExp: 'none',
      technicalDepth: 'non-technical',
      functionArea: 'field',
      voiceStyle: 'quiet',
      tags: ['Region-West', 'Partner-Facing'],
      present: true,
      notes: 'Deep frontline insight on partner onboarding friction',
    },
    {
      id: 'p4',
      name: 'Henrik Solberg',
      email: 'henrik.solberg@org.example',
      title: 'Senior Compliance & Audit Lead',
      team: 'Finance',
      role: 'participant',
      seniority: 'senior',
      managementExp: 'seasoned',
      technicalDepth: 'specialist',
      functionArea: 'finance',
      voiceStyle: 'challenger',
      tags: ['Audit', 'Risk'],
      present: true,
      notes: 'Donor compliance & audit rules',
    },
    {
      id: 'p5',
      name: 'Priya Nair',
      email: 'priya.nair@org.example',
      title: 'Portal Product Manager',
      team: 'Digital & UX',
      role: 'participant',
      seniority: 'mid',
      managementExp: 'emerging',
      technicalDepth: 'hybrid',
      functionArea: 'product',
      voiceStyle: 'balanced',
      tags: ['Portal', 'UX'],
      present: true,
      notes: 'Bridges engineering & field partner workflows',
    },
    {
      id: 'p6',
      name: 'Tomás Herrera',
      email: 'tomas.herrera@org.example',
      title: 'Grant Delivery Manager',
      team: 'Operations',
      role: 'participant',
      seniority: 'mid',
      managementExp: 'seasoned',
      technicalDepth: 'non-technical',
      functionArea: 'operations',
      voiceStyle: 'balanced',
      tags: ['Region-South'],
      present: true,
      notes: 'Grant delivery & partner training',
    },
    {
      id: 'p7',
      name: 'Claire Beaumont',
      email: 'claire.beaumont@org.example',
      title: 'East Region Field Coordinator',
      team: 'Field Partners',
      role: 'participant',
      seniority: 'frontline',
      managementExp: 'emerging',
      technicalDepth: 'non-technical',
      functionArea: 'field',
      voiceStyle: 'quiet',
      tags: ['Region-East', 'Partner-Facing'],
      present: true,
      notes: 'East region coordinator',
    },
    {
      id: 'p8',
      name: 'David Kowalski',
      email: 'david.kowalski@org.example',
      title: 'Principal Data Integration Architect',
      team: 'Digital & UX',
      role: 'participant',
      seniority: 'senior',
      managementExp: 'emerging',
      technicalDepth: 'deep-tech',
      functionArea: 'engineering',
      voiceStyle: 'quiet',
      tags: ['API', 'Architecture'],
      present: true,
      notes: 'Backend data integration & portal architecture',
    },
    {
      id: 'p9',
      name: 'Dr. Nadia Mansour',
      email: 'nadia@external-review.example',
      title: 'Independent Evaluation Fellow',
      team: 'External Review',
      role: 'outsider',
      seniority: 'external',
      managementExp: 'veteran',
      technicalDepth: 'specialist',
      functionArea: 'external',
      voiceStyle: 'challenger',
      tags: ['Red-Team', 'External'],
      present: true,
      notes: 'Independent red-team voice',
    },
    {
      id: 'p10',
      name: 'Samuel Boateng',
      email: 'samuel@partner-net.example',
      title: 'Partner Network Executive Director',
      team: 'Partner Network',
      role: 'outsider',
      seniority: 'external',
      managementExp: 'veteran',
      technicalDepth: 'non-technical',
      functionArea: 'field',
      voiceStyle: 'challenger',
      tags: ['Partner-Facing', 'External'],
      present: true,
      notes: 'Frontline partner director — candid external perspective',
    },
    {
      id: 'p11',
      name: 'Sofia Rossi',
      email: 'sofia.rossi@org.example',
      title: 'Strategy & Insights Analyst',
      team: 'Strategy',
      role: 'note-taker',
      seniority: 'specialist',
      managementExp: 'none',
      technicalDepth: 'hybrid',
      functionArea: 'strategy',
      voiceStyle: 'balanced',
      tags: ['Synthesis', 'HQ'],
      present: true,
      notes: 'Board scribe & evidence synthesis',
    },
    {
      id: 'p12',
      name: 'Lead Facilitator',
      email: 'facilitator@org.example',
      title: 'Workshop Architect',
      team: 'Facilitation',
      role: 'facilitator',
      seniority: 'senior',
      managementExp: 'seasoned',
      technicalDepth: 'hybrid',
      functionArea: 'strategy',
      voiceStyle: 'balanced',
      tags: ['Neutral'],
      present: true,
      notes: 'Floats between tables',
    },
  ];

  const constraints: PairingConstraint[] = [
    {
      id: 'rule_1',
      type: 'apart',
      participantIds: ['p1', 'p2'],
      reason: 'Spread the two most vocal senior HQ leaders across separate tables',
    },
  ];

  const round1Groups = generateBreakoutGroups(participants, {
    mode: 'by-count',
    value: 3,
    strategy: 'diagonal-slice',
    roleDeck: 'full-roles',
    excludeFacilitators: true,
    constraints,
    seed: 42,
  });
  round1Groups[0].topic = 'Portal UX & Field Onboarding Assumptions';
  round1Groups[0].location = 'Table A (Window)';
  round1Groups[1].topic = 'Compliance & Donor Reporting Friction';
  round1Groups[1].location = 'Table B (Center)';
  round1Groups[2].topic = 'Partner Incentives & Capacity Constraints';
  round1Groups[2].location = 'Table C (Whiteboard)';

  const round1: BreakoutRound = {
    id: 'round_1',
    title: 'Round 1 · Diagonal Slice (Key Assumptions)',
    durationMin: 20,
    strategy: 'diagonal-slice',
    roleDeck: 'full-roles',
    groups: round1Groups,
  };

  const round2Groups = generateBreakoutGroups(participants, {
    mode: 'by-count',
    value: 3,
    strategy: 'peer-hierarchy',
    roleDeck: 'full-roles',
    excludeFacilitators: true,
    previousRounds: [round1],
    constraints,
    seed: 99,
  });
  round2Groups[0].topic = 'Senior Leadership & External Red-Team Premortem';
  round2Groups[0].location = 'Table A (Window)';
  round2Groups[1].topic = 'Delivery Managers & Technical Leads Stress-Test';
  round2Groups[1].location = 'Table B (Center)';
  round2Groups[2].topic = 'Frontline & Partner Reality Check (No-HiPPO Table)';
  round2Groups[2].location = 'Table C (Whiteboard)';

  const round2: BreakoutRound = {
    id: 'round_2',
    title: 'Round 2 · Peer Cohorts (Candid Premortem)',
    durationMin: 25,
    strategy: 'peer-hierarchy',
    roleDeck: 'full-roles',
    groups: round2Groups,
  };

  return {
    participants,
    rounds: [round1, round2],
    activeRoundId: round1.id,
    constraints,
  };
}

const VALID_ROLES = new Set<ParticipantRole>(PARTICIPANT_ROLES.map((r) => r.value));
const VALID_SENIORITIES = new Set<SeniorityLevel>(SENIORITY_LEVELS.map((s) => s.value));
const VALID_EXPERIENCES = new Set<ExperienceBand>(EXPERIENCE_BANDS.map((e) => e.value));
const VALID_TECH = new Set<TechnicalDepth>(TECHNICAL_DEPTHS.map((t) => t.value));
const VALID_FUNCTIONS = new Set<FunctionArea>(FUNCTION_AREAS.map((f) => f.value));
const VALID_VOICES = new Set<VoiceStyle>(VOICE_STYLES.map((v) => v.value));
const VALID_STRATEGIES = new Set<BreakoutStrategy>([
  ...BREAKOUT_STRATEGIES.map((s) => s.value),
  'manual',
]);
const VALID_MICRO_ROLES = new Set<GroupMicroRole>(GROUP_MICRO_ROLES.map((r) => r.id));

export function normalizeRoster(raw: unknown, fallback: RoomRosterState): RoomRosterState {
  if (!raw || typeof raw !== 'object') return fallback;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.participants) || !Array.isArray(r.rounds)) return fallback;

  const participants: Participant[] = r.participants
    .filter((p): p is Record<string, unknown> =>
      Boolean(p && typeof p === 'object' && typeof (p as Record<string, unknown>).name === 'string')
    )
    .map((p, idx) => {
      const role: ParticipantRole = VALID_ROLES.has(p.role as ParticipantRole)
        ? (p.role as ParticipantRole)
        : 'participant';
      const team = typeof p.team === 'string' ? p.team.trim() : '';
      const title = typeof p.title === 'string' && p.title.trim() ? p.title.trim() : undefined;
      const email = typeof p.email === 'string' && p.email.trim() ? p.email.trim() : undefined;
      const notes = typeof p.notes === 'string' ? p.notes : '';

      const inferred = inferParticipantAttributes({
        title,
        team,
        role,
        notes,
        seniority: VALID_SENIORITIES.has(p.seniority as SeniorityLevel)
          ? (p.seniority as SeniorityLevel)
          : null,
        managementExp: VALID_EXPERIENCES.has(p.managementExp as ExperienceBand)
          ? (p.managementExp as ExperienceBand)
          : null,
        technicalDepth: VALID_TECH.has(p.technicalDepth as TechnicalDepth)
          ? (p.technicalDepth as TechnicalDepth)
          : null,
        functionArea: VALID_FUNCTIONS.has(p.functionArea as FunctionArea)
          ? (p.functionArea as FunctionArea)
          : null,
        voiceStyle: VALID_VOICES.has(p.voiceStyle as VoiceStyle)
          ? (p.voiceStyle as VoiceStyle)
          : null,
      });

      const tags = Array.isArray(p.tags)
        ? [...new Set(p.tags.map((t) => String(t).trim()).filter(Boolean))]
        : [];

      return {
        id: typeof p.id === 'string' && p.id ? p.id : `p_${idx + 1}`,
        name: String(p.name).trim(),
        email,
        title,
        team,
        role,
        seniority: inferred.seniority,
        managementExp: inferred.managementExp,
        technicalDepth: inferred.technicalDepth,
        functionArea: inferred.functionArea,
        voiceStyle: inferred.voiceStyle,
        tags,
        present: typeof p.present === 'boolean' ? p.present : true,
        notes,
      };
    })
    .filter((p) => p.name.length > 0);

  const validIds = new Set(participants.map((p) => p.id));

  const rounds: BreakoutRound[] = r.rounds
    .filter((rd): rd is Record<string, unknown> =>
      Boolean(rd && typeof rd === 'object' && Array.isArray((rd as Record<string, unknown>).groups))
    )
    .map((rd, idx) => ({
      id: typeof rd.id === 'string' && rd.id ? rd.id : `round_${idx + 1}`,
      title: typeof rd.title === 'string' && rd.title.trim() ? rd.title.trim() : `Round ${idx + 1}`,
      durationMin: Math.max(5, Math.min(180, Number(rd.durationMin) || 20)),
      strategy: VALID_STRATEGIES.has(rd.strategy as BreakoutStrategy)
        ? (rd.strategy as BreakoutStrategy)
        : 'mix-teams',
      roleDeck: rd.roleDeck === 'full-roles' ? 'full-roles' : 'reporter-only',
      groups: (rd.groups as Array<Record<string, unknown>>)
        .filter((g) => Boolean(g && typeof g === 'object'))
        .map((g, gIdx) => {
          const memberIds = Array.isArray(g.memberIds)
            ? [...new Set(g.memberIds.map(String).filter((id) => validIds.has(id)))]
            : [];
          const rawAssignments =
            g.roleAssignments && typeof g.roleAssignments === 'object'
              ? (g.roleAssignments as Record<string, unknown>)
              : {};
          const roleAssignments: Partial<Record<GroupMicroRole, string>> = {};
          for (const [k, v] of Object.entries(rawAssignments)) {
            if (
              VALID_MICRO_ROLES.has(k as GroupMicroRole) &&
              typeof v === 'string' &&
              memberIds.includes(v)
            ) {
              roleAssignments[k as GroupMicroRole] = v;
            }
          }
          const reporterId =
            typeof g.reporterId === 'string' && memberIds.includes(g.reporterId)
              ? g.reporterId
              : roleAssignments.reporter;
          if (reporterId) roleAssignments.reporter = reporterId;

          return {
            id: typeof g.id === 'string' && g.id ? g.id : `grp_${idx + 1}_${gIdx + 1}`,
            name: typeof g.name === 'string' && g.name.trim() ? g.name.trim() : `Group ${gIdx + 1}`,
            location: typeof g.location === 'string' ? g.location : '',
            topic: typeof g.topic === 'string' ? g.topic : '',
            memberIds,
            reporterId,
            roleAssignments: Object.keys(roleAssignments).length > 0 ? roleAssignments : undefined,
          };
        }),
    }));

  const constraints: PairingConstraint[] = Array.isArray(r.constraints)
    ? r.constraints
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .map((c, idx) => {
          const pair = Array.isArray(c.participantIds) ? c.participantIds.map(String) : [];
          return {
            id: typeof c.id === 'string' && c.id ? c.id : `rule_${idx + 1}`,
            type: (c.type === 'together' ? 'together' : 'apart') as 'apart' | 'together',
            participantIds: [pair[0] || '', pair[1] || ''] as [string, string],
            reason: typeof c.reason === 'string' ? c.reason : undefined,
          };
        })
        .filter(
          (c) =>
            c.participantIds[0] !== c.participantIds[1] &&
            validIds.has(c.participantIds[0]) &&
            validIds.has(c.participantIds[1])
        )
    : [];

  const activeRoundId =
    typeof r.activeRoundId === 'string' && rounds.some((rd) => rd.id === r.activeRoundId)
      ? r.activeRoundId
      : rounds[0]?.id ?? null;

  return { participants, rounds, activeRoundId, constraints };
}

export function computeAttendanceStats(
  participants: Participant[],
  excludeFacilitators = true
): AttendanceStats {
  const presentList = participants.filter((p) => p.present);
  const teams = [...new Set(presentList.map((p) => p.team.trim()).filter(Boolean))];
  const functions = [...new Set(presentList.map((p) => p.functionArea))];
  const outsidersPresent = presentList.filter((p) => p.role === 'outsider').length;
  const assignableCount = presentList.filter(
    (p) => !(excludeFacilitators && p.role === 'facilitator')
  ).length;
  const executivesPresent = presentList.filter((p) => p.seniority === 'executive').length;
  const technicalPresent = presentList.filter(
    (p) => p.technicalDepth === 'deep-tech' || p.technicalDepth === 'specialist'
  ).length;

  return {
    total: participants.length,
    present: presentList.length,
    absent: participants.length - presentList.length,
    teams,
    functions,
    outsidersPresent,
    assignableCount,
    executivesPresent,
    technicalPresent,
  };
}

/**
 * Legacy helper retained for backwards compatibility — delegates to parseSmartParticipants.
 */
export function parseBulkParticipants(
  rawText: string,
  existing: Participant[] = []
): Omit<Participant, 'id'>[] {
  const preview = parseSmartParticipants(rawText, existing, 'text');
  return preview.candidates
    .filter((c) => !c.isDuplicate)
    .map(({ tempId: _t, isDuplicate: _d, selected: _s, inferredNote: _i, ...participant }) => participant);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function buildPriorPairCounts(previousRounds: BreakoutRound[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const round of previousRounds) {
    for (const grp of round.groups) {
      for (let i = 0; i < grp.memberIds.length; i += 1) {
        for (let j = i + 1; j < grp.memberIds.length; j += 1) {
          const k = pairKey(grp.memberIds[i], grp.memberIds[j]);
          counts.set(k, (counts.get(k) ?? 0) + 1);
        }
      }
    }
  }
  return counts;
}

function countPriorRoleUsage(previousRounds: BreakoutRound[]): Map<string, number> {
  const counts = new Map<string, number>();
  const bump = (id: string | undefined) => {
    if (!id) return;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  };
  for (const round of previousRounds) {
    for (const grp of round.groups) {
      bump(grp.reporterId);
      if (grp.roleAssignments) {
        for (const [role, id] of Object.entries(grp.roleAssignments)) {
          if (role !== 'reporter') bump(id);
        }
      }
    }
  }
  return counts;
}

function countPriorReporters(previousRounds: BreakoutRound[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const round of previousRounds) {
    for (const grp of round.groups) {
      const rep = grp.reporterId ?? grp.roleAssignments?.reporter;
      if (rep) counts.set(rep, (counts.get(rep) ?? 0) + 1);
    }
  }
  return counts;
}

function buildConstraintMaps(constraints: PairingConstraint[]) {
  const apart = new Set<string>();
  const togetherAdj = new Map<string, Set<string>>();
  for (const c of constraints) {
    const [a, b] = c.participantIds;
    if (!a || !b || a === b) continue;
    if (c.type === 'apart') {
      apart.add(pairKey(a, b));
    } else {
      if (!togetherAdj.has(a)) togetherAdj.set(a, new Set());
      if (!togetherAdj.has(b)) togetherAdj.set(b, new Set());
      togetherAdj.get(a)!.add(b);
      togetherAdj.get(b)!.add(a);
    }
  }
  return { apart, togetherAdj };
}

/**
 * Assigns rotating structured micro-roles (Host, Reporter, Challenger, Scribe, Timekeeper)
 * to members of a single breakout group based on participant strengths and prior rotation.
 */
export function assignTableMicroRoles(
  memberIds: string[],
  byId: Map<string, Participant>,
  roleDeck: RoleDeckMode,
  priorReporters: Map<string, number>,
  priorAllRoles: Map<string, number>
): { reporterId?: string; roleAssignments?: Partial<Record<GroupMicroRole, string>> } {
  if (memberIds.length === 0) return {};

  const taken = new Set<string>();
  const assignments: Partial<Record<GroupMicroRole, string>> = {};

  const pickBest = (scoreFn: (p: Participant) => number): string | undefined => {
    const pool = memberIds.filter((id) => !taken.has(id));
    if (pool.length === 0) return undefined;
    let bestId = pool[0];
    let bestScore = Infinity;
    for (const id of pool) {
      const p = byId.get(id);
      if (!p) continue;
      const s = scoreFn(p);
      if (s < bestScore) {
        bestScore = s;
        bestId = id;
      }
    }
    taken.add(bestId);
    return bestId;
  };

  // 1. Reporter: strongly prefer fewest prior reporter turns
  const reporterId = pickBest((p) => {
    const prior = (priorReporters.get(p.id) ?? 0) * 50;
    const roleBonus = p.role === 'sponsor' ? 8 : 0; // let others report before executive sponsor
    return prior + roleBonus;
  });
  if (reporterId) assignments.reporter = reporterId;

  if (roleDeck === 'full-roles') {
    // 2. Devil's Advocate / Challenger: prefer outsider or challenger voiceStyle
    const challengerId = pickBest((p) => {
      const prior = (priorAllRoles.get(p.id) ?? 0) * 10;
      const fit =
        p.role === 'outsider'
          ? -30
          : p.voiceStyle === 'challenger'
          ? -25
          : p.functionArea === 'finance'
          ? -8
          : 0;
      return prior + fit;
    });
    if (challengerId) assignments.challenger = challengerId;

    // 3. Table Host: prefer balanced voice + seasoned/veteran management (avoid vocal dominators)
    const hostId = pickBest((p) => {
      const prior = (priorAllRoles.get(p.id) ?? 0) * 10;
      const voiceFit = p.voiceStyle === 'balanced' ? -20 : p.voiceStyle === 'vocal' ? 18 : 0;
      const mgmtFit =
        p.managementExp === 'seasoned' || p.managementExp === 'veteran'
          ? -12
          : p.managementExp === 'emerging'
          ? -6
          : 0;
      return prior + voiceFit + mgmtFit;
    });
    if (hostId) assignments.host = hostId;

    // 4. Scribe: prefer note-taker or specialist/hybrid analyst
    const scribeId = pickBest((p) => {
      const prior = (priorAllRoles.get(p.id) ?? 0) * 10;
      const fit =
        p.role === 'note-taker'
          ? -35
          : p.technicalDepth === 'hybrid' || p.technicalDepth === 'specialist'
          ? -8
          : 0;
      return prior + fit;
    });
    if (scribeId) assignments.scribe = scribeId;

    // 5. Timekeeper: lowest prior role load
    const timerId = pickBest((p) => (priorAllRoles.get(p.id) ?? 0) * 10);
    if (timerId) assignments.timekeeper = timerId;
  }

  return { reporterId, roleAssignments: assignments };
}

/**
 * Generates breakout groups using 8 sociometric facilitation strategies,
 * honoring keep-apart / keep-together rules, spreading outsiders, rotating roles,
 * and minimizing repeat pairings across rounds.
 */
export function generateBreakoutGroups(
  participants: Participant[],
  options: BreakoutGenerateOptions
): BreakoutGroup[] {
  const {
    mode,
    value,
    strategy,
    roleDeck = 'reporter-only',
    excludeFacilitators = true,
    previousRounds = [],
    existingGroups = [],
    constraints = [],
    seed,
  } = options;

  const eligible = participants.filter(
    (p) => p.present && !(excludeFacilitators && p.role === 'facilitator')
  );
  const byId = new Map(participants.map((p) => [p.id, p]));

  const safeVal = Math.max(1, Math.round(value));
  const rawCount =
    eligible.length === 0
      ? Math.max(1, Math.min(12, mode === 'by-count' ? safeVal : 2))
      : mode === 'by-count'
      ? Math.max(1, Math.min(eligible.length, Math.min(16, safeVal)))
      : Math.max(1, Math.min(eligible.length, Math.round(eligible.length / Math.max(2, safeVal)) || 1));

  // Red vs. Blue needs at least 2 rooms when >= 2 eligible participants exist
  const groupCount = strategy === 'red-vs-blue' && eligible.length >= 2 ? Math.max(2, rawCount) : rawCount;

  const groups: BreakoutGroup[] = Array.from({ length: groupCount }, (_, i) => {
    const prev = existingGroups[i];
    const defaultName =
      strategy === 'red-vs-blue'
        ? i < Math.ceil(groupCount / 2)
          ? groupCount === 2
            ? 'Blue Team (Builders)'
            : `Blue Team ${i + 1}`
          : groupCount === 2
          ? 'Red Team (Challengers)'
          : `Red Team ${i - Math.ceil(groupCount / 2) + 1}`
        : `Group ${i + 1}`;
    return {
      id: prev?.id ?? `grp_${i + 1}`,
      name: prev?.name && strategy !== 'red-vs-blue' ? prev.name : defaultName,
      location: prev?.location || `Table ${String.fromCharCode(65 + (i % 26))}`,
      topic: prev?.topic || '',
      memberIds: [],
      reporterId: undefined,
      roleAssignments: undefined,
    };
  });

  if (eligible.length === 0) return groups;

  const rng = mulberry32(seed ?? Math.floor(Date.now() % 1000000));
  const priorPairs = buildPriorPairCounts(previousRounds);
  const priorReporters = countPriorReporters(previousRounds);
  const priorAllRoles = countPriorRoleUsage(previousRounds);
  const { apart, togetherAdj } = buildConstraintMaps(constraints);

  // Build atomic placement units so "keep together" pairs move into the same room
  const eligibleIdSet = new Set(eligible.map((p) => p.id));
  const visited = new Set<string>();
  const units: Participant[][] = [];
  for (const p of eligible) {
    if (visited.has(p.id)) continue;
    const cluster: Participant[] = [];
    const queue = [p.id];
    visited.add(p.id);
    while (queue.length > 0) {
      const curId = queue.shift()!;
      const cur = byId.get(curId);
      if (cur && eligibleIdSet.has(curId)) cluster.push(cur);
      const neighbors = togetherAdj.get(curId);
      if (neighbors) {
        for (const nId of neighbors) {
          if (!visited.has(nId) && eligibleIdSet.has(nId)) {
            visited.add(nId);
            queue.push(nId);
          }
        }
      }
    }
    units.push(cluster);
  }

  const apartPenaltyFor = (unit: Participant[], group: BreakoutGroup): number => {
    let hits = 0;
    for (const member of unit) {
      for (const existingId of group.memberIds) {
        if (apart.has(pairKey(member.id, existingId))) hits += 1;
      }
    }
    return hits * 2000;
  };

  const repeatPenaltyFor = (unit: Participant[], group: BreakoutGroup): number => {
    let sum = 0;
    for (const member of unit) {
      for (const existingId of group.memberIds) {
        sum += priorPairs.get(pairKey(member.id, existingId)) ?? 0;
      }
    }
    return sum;
  };

  const placeUnit = (
    unit: Participant[],
    extraScore: (g: BreakoutGroup, idx: number) => number,
    sizeWeight = 100
  ) => {
    let bestIdx = 0;
    let bestScore = Infinity;
    for (let i = 0; i < groups.length; i += 1) {
      const g = groups[i];
      const sizePenalty = g.memberIds.length * sizeWeight;
      const apartPenalty = apartPenaltyFor(unit, g);
      const score = sizePenalty + apartPenalty + extraScore(g, i) + i * 0.01;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    for (const m of unit) {
      groups[bestIdx].memberIds.push(m.id);
    }
  };

  if (strategy === 'same-team') {
    const byTeam = new Map<string, Participant[][]>();
    for (const unit of units) {
      const key = unit[0].team.trim().toLowerCase() || unit[0].functionArea;
      const bucket = byTeam.get(key) ?? [];
      bucket.push(unit);
      byTeam.set(key, bucket);
    }
    const orderedUnits = [...byTeam.values()]
      .sort((a, b) => b.length - a.length)
      .flatMap((bucket) => shuffleWithRng(bucket, rng));

    const maxPerGroup = Math.ceil(eligible.length / groupCount);
    for (const unit of orderedUnits) {
      const teamKey = unit[0].team.trim().toLowerCase();
      placeUnit(
        unit,
        (g) => {
          const overflow = g.memberIds.length + unit.length > maxPerGroup ? 800 : 0;
          const sameTeamCount = g.memberIds.filter(
            (id) => (byId.get(id)?.team.trim().toLowerCase() || '') === teamKey
          ).length;
          const emptyBonus = g.memberIds.length === 0 ? -10 : 0;
          return overflow + emptyBonus - sameTeamCount * 60 + g.memberIds.length * 4;
        },
        0
      );
    }
  } else if (strategy === 'peer-hierarchy') {
    // Sort units from highest seniority rank (Executive/Senior) down to Frontline
    // and pack each contiguous peer tier into its own cohort room (avoiding HiPPO deference).
    const ranked = shuffleWithRng(units, rng).sort((a, b) => {
      const rA = SENIORITY_RANK.get(a[0].seniority) ?? 3;
      const rB = SENIORITY_RANK.get(b[0].seniority) ?? 3;
      return rB - rA;
    });
    const baseCap = Math.floor(eligible.length / groupCount);
    const extraSlots = eligible.length % groupCount;
    const capFor = (idx: number) => baseCap + (idx < extraSlots ? 1 : 0);

    let cursor = 0;
    for (const unit of ranked) {
      while (groups[cursor].memberIds.length >= capFor(cursor) && cursor < groupCount - 1) {
        cursor += 1;
      }
      placeUnit(
        unit,
        (g, idx) => {
          const overflow = g.memberIds.length + unit.length > capFor(idx) ? 1200 : 0;
          const cohortOrderBias = Math.abs(idx - cursor) * 300;
          return overflow + cohortOrderBias + repeatPenaltyFor(unit, g) * 4;
        },
        0
      );
    }
  } else if (strategy === 'diagonal-slice') {
    // Place outsiders first, then executives/senior -> frontline so every table spans levels & functions
    const priority = (u: Participant[]) => {
      if (u.some((m) => m.role === 'outsider')) return 0;
      if (u.some((m) => m.seniority === 'executive')) return 1;
      if (u.some((m) => m.seniority === 'frontline')) return 2;
      if (u.some((m) => m.technicalDepth === 'deep-tech')) return 3;
      return 4;
    };
    const ordered = shuffleWithRng(units, rng).sort((a, b) => priority(a) - priority(b));

    for (const unit of ordered) {
      placeUnit(unit, (g) => {
        let penalty = repeatPenaltyFor(unit, g) * 6;
        for (const m of unit) {
          const sameSeniority = g.memberIds.filter((id) => byId.get(id)?.seniority === m.seniority).length;
          const sameFunc = g.memberIds.filter((id) => byId.get(id)?.functionArea === m.functionArea).length;
          const sameTeam = m.team
            ? g.memberIds.filter(
                (id) => byId.get(id)?.team.trim().toLowerCase() === m.team.trim().toLowerCase()
              ).length
            : 0;
          const sameOutsider =
            m.role === 'outsider'
              ? g.memberIds.filter((id) => byId.get(id)?.role === 'outsider').length
              : 0;
          penalty += sameSeniority * 24 + sameFunc * 20 + sameTeam * 12 + sameOutsider * 40;
        }
        return penalty;
      });
    }
  } else if (strategy === 'tech-business-bridge') {
    const isTech = (p: Participant) =>
      p.technicalDepth === 'deep-tech' || p.technicalDepth === 'specialist';
    const isHybrid = (p: Participant) => p.technicalDepth === 'hybrid';

    const priority = (u: Participant[]) => {
      if (u.some((m) => m.technicalDepth === 'deep-tech')) return 0;
      if (u.some(isTech)) return 1;
      if (u.some(isHybrid)) return 2;
      return 3;
    };
    const ordered = shuffleWithRng(units, rng).sort((a, b) => priority(a) - priority(b));

    for (const unit of ordered) {
      placeUnit(unit, (g) => {
        let penalty = repeatPenaltyFor(unit, g) * 5;
        for (const m of unit) {
          const sameTech = g.memberIds.filter(
            (id) => byId.get(id)?.technicalDepth === m.technicalDepth
          ).length;
          const sameFunc = g.memberIds.filter(
            (id) => byId.get(id)?.functionArea === m.functionArea
          ).length;
          const samePool = g.memberIds.filter(
            (id) => isTech(byId.get(id)!) === isTech(m)
          ).length;
          penalty += samePool * 28 + sameTech * 16 + sameFunc * 14;
        }
        return penalty;
      });
    }
  } else if (strategy === 'balance-voices') {
    const priority = (u: Participant[]) => {
      if (u.some((m) => m.voiceStyle === 'vocal')) return 0;
      if (u.some((m) => m.voiceStyle === 'challenger')) return 1;
      if (u.some((m) => m.managementExp === 'veteran')) return 2;
      if (u.some((m) => m.voiceStyle === 'quiet')) return 3;
      return 4;
    };
    const ordered = shuffleWithRng(units, rng).sort((a, b) => priority(a) - priority(b));

    for (const unit of ordered) {
      placeUnit(unit, (g) => {
        let penalty = repeatPenaltyFor(unit, g) * 6;
        for (const m of unit) {
          const sameVoice = g.memberIds.filter((id) => byId.get(id)?.voiceStyle === m.voiceStyle).length;
          const sameMgmt = g.memberIds.filter(
            (id) => byId.get(id)?.managementExp === m.managementExp
          ).length;
          const vocalCount = g.memberIds.filter((id) => byId.get(id)?.voiceStyle === 'vocal').length;
          // Strongly separate multiple vocal speakers and avoid stacking quiet speakers under heavy vocal presence
          const vocalPenalty = m.voiceStyle === 'vocal' ? vocalCount * 45 : 0;
          const quietUnderVocal = m.voiceStyle === 'quiet' && vocalCount >= 2 ? 30 : 0;
          penalty += sameVoice * 20 + sameMgmt * 16 + vocalPenalty + quietUnderVocal;
        }
        return penalty;
      });
    }
  } else if (strategy === 'red-vs-blue') {
    // Score each unit on Red-Team affinity (outsiders, challengers, audit/risk, deep-tech stress-testers)
    const redAffinity = (u: Participant[]) =>
      u.reduce((sum, m) => {
        let s = 0;
        if (m.role === 'outsider') s += 40;
        if (m.voiceStyle === 'challenger') s += 30;
        if (m.functionArea === 'finance' || m.functionArea === 'external') s += 18;
        if (m.technicalDepth === 'deep-tech') s += 12;
        if (m.role === 'sponsor' || m.functionArea === 'strategy' || m.functionArea === 'product') s -= 16;
        return sum + s;
      }, 0) / u.length;

    const blueRoomCount = Math.ceil(groupCount / 2);
    const ordered = shuffleWithRng(units, rng).sort((a, b) => redAffinity(b) - redAffinity(a));
    // Half of units with highest Red affinity go to Red rooms (indices >= blueRoomCount), rest to Blue
    const redQuota = Math.floor(ordered.length / 2);

    ordered.forEach((unit, uIdx) => {
      const wantsRed = uIdx < redQuota;
      placeUnit(unit, (g, idx) => {
        const isRedRoom = idx >= blueRoomCount;
        const sideMismatch = wantsRed !== isRedRoom ? 320 : 0;
        return sideMismatch + repeatPenaltyFor(unit, g) * 5;
      });
    });
  } else if (strategy === 'mix-teams') {
    const outsiders = shuffleWithRng(
      units.filter((u) => u.some((m) => m.role === 'outsider')),
      rng
    );
    const others = units.filter((u) => !u.some((m) => m.role === 'outsider'));

    const byTeam = new Map<string, Participant[][]>();
    for (const u of others) {
      const key = u[0].team.trim().toLowerCase() || '__general__';
      const bucket = byTeam.get(key) ?? [];
      bucket.push(u);
      byTeam.set(key, bucket);
    }
    const orderedOthers = [...byTeam.values()]
      .sort((a, b) => b.length - a.length)
      .flatMap((bucket) => shuffleWithRng(bucket, rng));

    for (const unit of [...outsiders, ...orderedOthers]) {
      placeUnit(unit, (g) => {
        let penalty = repeatPenaltyFor(unit, g) * 6;
        for (const m of unit) {
          const pTeam = m.team.trim().toLowerCase();
          const sameTeam = pTeam
            ? g.memberIds.filter((id) => (byId.get(id)?.team.trim().toLowerCase() || '') === pTeam).length
            : 0;
          const sameFunc = g.memberIds.filter((id) => byId.get(id)?.functionArea === m.functionArea).length;
          const sameOutsider =
            m.role === 'outsider'
              ? g.memberIds.filter((id) => byId.get(id)?.role === 'outsider').length
              : 0;
          penalty += sameTeam * 20 + sameFunc * 10 + sameOutsider * 35;
        }
        return penalty;
      });
    }
  } else {
    // 'random' minimizing repeat pairings across prior rounds
    const shuffled = shuffleWithRng(units, rng);
    for (const unit of shuffled) {
      placeUnit(unit, (g) => repeatPenaltyFor(unit, g) * 14 + rng() * 0.5);
    }
  }

  // Assign rotating reporter + optional full table micro-roles
  for (const g of groups) {
    const assigned = assignTableMicroRoles(g.memberIds, byId, roleDeck, priorReporters, priorAllRoles);
    g.reporterId = assigned.reporterId;
    g.roleAssignments = assigned.roleAssignments;
  }

  return groups;
}

/**
 * Moves a participant cleanly to a target group (or removes from all groups when targetGroupId is null),
 * updating reporter and micro-role assignments safely.
 */
export function moveParticipantToGroup(
  groups: BreakoutGroup[],
  participantId: string,
  targetGroupId: string | null
): BreakoutGroup[] {
  return groups.map((g) => {
    const filtered = g.memberIds.filter((id) => id !== participantId);
    const nextMembers =
      targetGroupId === g.id ? [...filtered, participantId] : filtered;

    const nextRoles: Partial<Record<GroupMicroRole, string>> = {};
    if (g.roleAssignments) {
      for (const [role, id] of Object.entries(g.roleAssignments)) {
        if (id && nextMembers.includes(id)) {
          nextRoles[role as GroupMicroRole] = id;
        }
      }
    }
    const nextReporter =
      g.reporterId && nextMembers.includes(g.reporterId)
        ? g.reporterId
        : nextRoles.reporter && nextMembers.includes(nextRoles.reporter)
        ? nextRoles.reporter
        : nextMembers[0];
    if (nextReporter) nextRoles.reporter = nextReporter;

    return {
      ...g,
      memberIds: nextMembers,
      reporterId: nextReporter,
      roleAssignments: Object.keys(nextRoles).length > 0 ? nextRoles : undefined,
    };
  });
}

/** Assigns or clears a specific micro-role for a participant inside a breakout group. */
export function setGroupMemberMicroRole(
  group: BreakoutGroup,
  participantId: string,
  role: GroupMicroRole | null
): BreakoutGroup {
  const nextRoles: Partial<Record<GroupMicroRole, string>> = { ...(group.roleAssignments ?? {}) };
  // Clear any existing role held by this participant first
  for (const [r, holder] of Object.entries(nextRoles)) {
    if (holder === participantId) {
      delete nextRoles[r as GroupMicroRole];
    }
  }
  if (role) {
    nextRoles[role] = participantId;
  }
  const nextReporter = nextRoles.reporter ?? (group.reporterId === participantId ? undefined : group.reporterId);
  return {
    ...group,
    reporterId: nextReporter,
    roleAssignments: Object.keys(nextRoles).length > 0 ? nextRoles : undefined,
  };
}

/** Returns the micro-role currently held by a participant in a group (if any). */
export function getMemberMicroRole(group: BreakoutGroup, participantId: string): GroupMicroRole | null {
  if (group.roleAssignments) {
    for (const [role, id] of Object.entries(group.roleAssignments)) {
      if (id === participantId) return role as GroupMicroRole;
    }
  }
  if (group.reporterId === participantId) return 'reporter';
  return null;
}

/** Returns present participants not currently placed in any group of the round. */
export function findUnassignedParticipants(
  round: BreakoutRound,
  participants: Participant[],
  excludeFacilitators = true
): Participant[] {
  const assigned = new Set(round.groups.flatMap((g) => g.memberIds));
  return participants.filter(
    (p) =>
      p.present &&
      !(excludeFacilitators && p.role === 'facilitator') &&
      !assigned.has(p.id)
  );
}

/**
 * Produces factual, transparent room-dynamics diagnostics for a single breakout group.
 */
export function analyzeGroupChemistry(
  group: BreakoutGroup,
  byId: Map<string, Participant>,
  constraints: PairingConstraint[] = [],
  rosterHasTech = false
): GroupChemistry {
  const members = group.memberIds
    .map((id) => byId.get(id))
    .filter((p): p is Participant => Boolean(p));
  const presentMembers = members.filter((p) => p.present);

  const functions = new Set(presentMembers.map((p) => p.functionArea));
  const seniorities = new Set(presentMembers.map((p) => p.seniority));
  const hasTech = presentMembers.some(
    (p) => p.technicalDepth === 'deep-tech' || p.technicalDepth === 'specialist' || p.technicalDepth === 'hybrid'
  );
  const hasBusiness = presentMembers.some(
    (p) => p.technicalDepth === 'non-technical' || p.technicalDepth === 'hybrid'
  );
  const hasOutsider = presentMembers.some(
    (p) => p.role === 'outsider' || p.voiceStyle === 'challenger'
  );
  const vocalCount = presentMembers.filter((p) => p.voiceStyle === 'vocal').length;
  const quietCount = presentMembers.filter((p) => p.voiceStyle === 'quiet').length;
  const executiveCount = presentMembers.filter((p) => p.seniority === 'executive').length;
  const frontlineCount = presentMembers.filter((p) => p.seniority === 'frontline').length;

  const highlights: string[] = [];
  if (functions.size >= 3) highlights.push(`${functions.size} functions`);
  if (seniorities.size >= 3) highlights.push(`${seniorities.size} levels`);
  if (hasTech && hasBusiness) highlights.push('Tech + Business');
  if (hasOutsider) highlights.push('Challenger voice');

  const alerts: string[] = [];
  const memberSet = new Set(group.memberIds);
  for (const c of constraints) {
    const [a, b] = c.participantIds;
    if (c.type === 'apart' && memberSet.has(a) && memberSet.has(b)) {
      const nA = byId.get(a)?.name.split(' ')[0] ?? 'Member';
      const nB = byId.get(b)?.name.split(' ')[0] ?? 'Member';
      alerts.push(`Keep-apart rule broken: ${nA} & ${nB}`);
    }
    if (c.type === 'together' && memberSet.has(a) !== memberSet.has(b)) {
      const nA = byId.get(a)?.name.split(' ')[0] ?? 'Member';
      const nB = byId.get(b)?.name.split(' ')[0] ?? 'Member';
      alerts.push(`Keep-together split: ${nA} & ${nB}`);
    }
  }

  if (vocalCount >= 2) {
    alerts.push(`${vocalCount} high-airtime voices together`);
  }
  if (executiveCount > 0 && frontlineCount > 0) {
    alerts.push('Executive + frontline gap — start with silent writing');
  }
  if (presentMembers.length >= 3 && functions.size === 1) {
    alerts.push('Single-function table (silo risk)');
  }
  if (rosterHasTech && presentMembers.length >= 3 && !hasTech) {
    alerts.push('No technical / hybrid voice at table');
  }

  return {
    memberCount: members.length,
    presentCount: presentMembers.length,
    uniqueFunctions: functions.size,
    uniqueSeniorities: seniorities.size,
    hasTech,
    hasBusiness,
    hasOutsider,
    vocalCount,
    quietCount,
    executiveCount,
    frontlineCount,
    highlights,
    alerts,
  };
}

/**
 * Summarizes room-wide participant composition and surfaces concrete facilitation guidance.
 */
export function analyzeRosterMix(participants: Participant[]): RosterMixSummary {
  const present = participants.filter((p) => p.present && p.role !== 'facilitator');

  const bySeniority = SENIORITY_LEVELS.map((s) => ({
    key: s.value,
    label: s.shortLabel,
    count: present.filter((p) => p.seniority === s.value).length,
  })).filter((x) => x.count > 0);

  const byFunction = FUNCTION_AREAS.map((f) => ({
    key: f.value,
    label: f.shortLabel,
    count: present.filter((p) => p.functionArea === f.value).length,
  })).filter((x) => x.count > 0);

  const byTechnical = TECHNICAL_DEPTHS.map((t) => ({
    key: t.value,
    label: t.shortLabel,
    count: present.filter((p) => p.technicalDepth === t.value).length,
  })).filter((x) => x.count > 0);

  const byManagement = EXPERIENCE_BANDS.map((m) => ({
    key: m.value,
    label: m.shortLabel,
    count: present.filter((p) => p.managementExp === m.value).length,
  })).filter((x) => x.count > 0);

  const byVoice = VOICE_STYLES.map((v) => ({
    key: v.value,
    label: v.shortLabel,
    count: present.filter((p) => p.voiceStyle === v.value).length,
  })).filter((x) => x.count > 0);

  const insights: string[] = [];
  const hasExec = present.some((p) => p.seniority === 'executive');
  const hasFrontline = present.some((p) => p.seniority === 'frontline');
  const vocalCount = present.filter((p) => p.voiceStyle === 'vocal').length;
  const outsiderCount = present.filter((p) => p.role === 'outsider').length;
  const deepTech = present.filter((p) => p.technicalDepth === 'deep-tech').length;
  const nonTech = present.filter((p) => p.technicalDepth === 'non-technical').length;

  if (hasExec && hasFrontline) {
    insights.push(
      'Hierarchy span detected (Executives + Frontline): use Peer Level Cohorts for candid diagnosis, or Diagonal Slice with silent 1-2-4-All writing.'
    );
  }
  if (deepTech > 0 && nonTech > 0) {
    insights.push(
      'Mixed technical & business room: use Tech × Business Bridge to prevent jargon silos and ensure feasible options.'
    );
  }
  if (vocalCount >= 2) {
    insights.push(
      `${vocalCount} high-airtime speakers tagged: use Balanced Airtime strategy or assign them as Scribes/Timekeepers while quieter voices act as Reporters.`
    );
  }
  if (present.length >= 5 && outsiderCount === 0) {
    insights.push(
      'No independent Outsider tagged yet — consider enabling Devil’s Advocate table roles to counter groupthink.'
    );
  }

  return {
    bySeniority,
    byFunction,
    byTechnical,
    byManagement,
    byVoice,
    insights,
  };
}

/** Formats a breakout round cleanly for pasting into Slack, Zoom chat, Teams, or email. */
export function formatBreakoutsMarkdown(
  round: BreakoutRound,
  participants: Participant[]
): string {
  const byId = new Map(participants.map((p) => [p.id, p]));
  const roleLabelById = new Map(GROUP_MICRO_ROLES.map((r) => [r.id, r.label]));
  const lines: string[] = [
    `## ${round.title} (${round.durationMin} min)`,
    '',
  ];

  for (const g of round.groups) {
    const loc = g.location.trim() ? ` · ${g.location.trim()}` : '';
    lines.push(`### ${g.name}${loc}`);
    if (g.topic.trim()) {
      lines.push(`**Prompt / Focus:** ${g.topic.trim()}`);
    }
    if (g.memberIds.length === 0) {
      lines.push('_No participants assigned_');
    } else {
      for (const id of g.memberIds) {
        const p = byId.get(id);
        if (!p) continue;
        const teamPart = p.team ? ` (${p.team})` : '';
        const micro = getMemberMicroRole(g, p.id);
        const roleTag = micro ? ` — ${roleLabelById.get(micro) ?? 'Reporter'}` : '';
        lines.push(`- ${p.name}${teamPart}${roleTag}`);
      }
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}
