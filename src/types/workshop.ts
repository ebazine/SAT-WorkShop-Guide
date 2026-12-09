export type TabId =
  | 'setup'
  | 'framework'
  | 'library'
  | 'builder'
  | 'people'
  | 'scripts'
  | 'sandbox'
  | 'pdfstudio';

export type BoardId =
  | 'ach'
  | 'kac'
  | 'premortem'
  | 'futures'
  | 'convergence'
  | 'bowtie'
  | 'pcff'
  | 'indicators'
  | 'retro';

export type DiamondZoneId = 'divergent' | 'groan' | 'convergent' | 'closure';
export type AgendaZoneId = DiamondZoneId | 'break';
export type EnergyBlockId = 'morning' | 'prelunch' | 'postlunch' | 'afternoon' | 'closing';

export type Methodology =
  | 'SAT'
  | 'Liberating Structures'
  | 'Gamestorming'
  | 'Kaner Participatory'
  | 'Design Thinking'
  | 'Systems & Strategy'
  | 'Hybrid';

export type TechniqueFamily =
  | 'Exploration'
  | 'Diagnostic'
  | 'Reframing'
  | 'Foresight'
  | 'Decision Support'
  | 'Participatory Format';

export type ActivityTag =
  | 'framing'
  | 'assumptions'
  | 'diagnosis'
  | 'stresstest'
  | 'foresight'
  | 'decision'
  | 'alignment';

export interface TechniqueStep {
  min: number;
  title: string;
  prompt: string;
}

export interface Technique {
  id: string;
  name: string;
  methodology: Methodology;
  family: TechniqueFamily;
  zone: DiamondZoneId;
  activities: ActivityTag[];
  duration: number;
  groupSize: string;
  rumelt: string;
  materials: string;
  remoteTip: string;
  biases: string[];
  summary: string;
  steps: TechniqueStep[];
  pitfalls: string[];
  pairsWith: string[];
  /** For Hybrid exercises: the 2+ source frameworks/methods fused together. */
  hybridOrigins?: string[];
}

export interface SequenceRole {
  /** Where in a workshop arc this exercise shines (e.g., "Early Divergent · Framing"). */
  position: string;
  /** Exercise IDs whose artifacts feed directly into this exercise. */
  upstream: string[];
  /** Exercise IDs that naturally consume this exercise's output. */
  downstream: string[];
  /** One-sentence explanation of how artifacts hand off into and out of this exercise. */
  handoffNote: string;
}

export interface WorkedExampleItem {
  /** Card, column, row, or step label shown on the workshop wall/board. */
  label: string;
  /** Concrete sample text written by participants in the example session. */
  content: string;
}

export interface WorkedExample {
  title: string;
  /** Realistic organization, team, and stakes. */
  context: string;
  /** Exact focal question put on the wall. */
  focalQuestion: string;
  /** Participants, room setup, and timebox used in the example. */
  roomSetup: string;
  /** Name of the physical/digital artifact produced (e.g. "Completed ACH Matrix Snapshot"). */
  artifactTitle: string;
  /** 3–5 concrete wall/board artifacts from the worked session. */
  walkthrough: WorkedExampleItem[];
  /** Concrete breakthrough, decision, owner, or next step produced in the room. */
  outcome: string;
}

export interface TechniqueGuide {
  /** Deep conceptual explanation of mechanics and cognitive/social dynamics. */
  overview: string;
  /** Practical guidance on when to deploy it, what deliverable it creates, and how it differs from neighbors. */
  whenToUse: string;
  /** For hybrid exercises (or key cross-framework pairings): why combining the methods outperforms running them separately. */
  hybridRationale?: string;
  sequence: SequenceRole;
  workedExample: WorkedExample;
}

export interface AgendaItem {
  uid: string;
  type: 'sat' | 'break' | 'opening' | 'closing' | 'custom';
  techId?: string;
  title: string;
  zone: AgendaZoneId;
  duration: number;
  notes: string;
}

export interface WorkshopAgenda {
  title: string;
  startTime: string;
  question: string;
  participants: string;
  items: AgendaItem[];
}

export interface Blueprint {
  id: string;
  name: string;
  durationLabel: string;
  desc: string;
  title: string;
  startTime: string;
  question: string;
  participants: string;
  items: Omit<AgendaItem, 'uid'>[];
}

export type AchRating = '0' | '+' | '++' | '-' | '--' | 'N/A';

export interface AchEvidenceRow {
  id: string;
  text: string;
  excluded: boolean;
  ratings: AchRating[];
}

export interface AchState {
  title: string;
  hypotheses: string[];
  evidence: AchEvidenceRow[];
}

export type KacStatus = 'solid' | 'caveated' | 'fragile';

export interface KacCard {
  id: string;
  text: string;
  status: KacStatus;
  opposite: string;
}

export type FragilityLevel = 'catastrophic' | 'recoverable';

export interface PremortemItem {
  id: string;
  cause: string;
  votes: number;
  fragility: FragilityLevel;
  fix: string;
  signpost: string;
}

export interface PremortemState {
  plan: string;
  items: PremortemItem[];
}

export interface FutureQuadrant {
  id: string;
  label: string;
  title: string;
  story: string;
  signposts: string;
}

export interface FuturesState {
  axisX: string;
  axisY: string;
  quadrants: FutureQuadrant[];
  noRegret: string;
}

export type HnwBucket = 'now' | 'wow' | 'how';

export interface HnwItem {
  id: string;
  text: string;
  bucket: HnwBucket;
}

export interface ConvergenceState {
  hnw: HnwItem[];
  gradProposal: string;
  gradVotes: [number, number, number, number, number];
}

export interface BowtieLeftItem {
  id: string;
  cause: string;
  barrier: string;
}

export interface BowtieRightItem {
  id: string;
  consequence: string;
  barrier: string;
}

export interface BowtieState {
  mode: 'risk' | 'opportunity';
  event: string;
  left: BowtieLeftItem[];
  right: BowtieRightItem[];
}

export interface PcffProItem {
  id: string;
  pro: string;
  fault: string;
}

export interface PcffConItem {
  id: string;
  con: string;
  fix: string;
}

export interface PcffState {
  mode: 'both' | 'faults' | 'fixes';
  proposal: string;
  pros: PcffProItem[];
  cons: PcffConItem[];
}

export type IndicatorStatus = 'watching' | 'emerging' | 'triggered';

export interface IndicatorItem {
  id: string;
  signal: string;
  scenario: string;
  status: IndicatorStatus;
  owner: string;
  cadence: string;
  triggerAction: string;
}

export type RetroColumn = 'keep' | 'develop' | 'stop' | 'start';

export interface RetroCard {
  id: string;
  text: string;
  column: RetroColumn;
  votes: number;
  owner: string;
}

export interface RetroState {
  prompt: string;
  cards: RetroCard[];
}

export interface ParkingLotItem {
  id: string;
  text: string;
  tag: 'Parked Topic' | 'Action Item' | 'Open Question' | 'Signpost / Risk';
  owner: string;
  done: boolean;
}

export interface PdfMeta {
  org: string;
  facilitator: string;
  date: string;
  decisionRule: string;
  bluf: string;
}

export type WizardGoal =
  | 'strategy'
  | 'diagnosis'
  | 'stresstest'
  | 'alignment'
  | 'foresight'
  | 'appraisal';

export type WizardRoomRisk =
  | 'groupthink'
  | 'dominance'
  | 'deadlock'
  | 'mirroring'
  | 'deception';

export type WizardGroupSize = 'small' | 'medium' | 'large';

export interface WizardConfig {
  topic: string;
  org: string;
  roughChallenge: string;
  focalQuestion: string;
  goal: WizardGoal;
  roomRisk: WizardRoomRisk;
  hasOutsiders: 'yes' | 'no';
  groupSize: WizardGroupSize;
  duration: 90 | 210 | 360;
  startTime: string;
  decisionRule: string;
}

export type ParticipantRole =
  | 'participant'
  | 'facilitator'
  | 'sponsor'
  | 'outsider'
  | 'note-taker';

export type SeniorityLevel =
  | 'executive'
  | 'senior'
  | 'mid'
  | 'specialist'
  | 'frontline'
  | 'external';

export type ExperienceBand = 'none' | 'emerging' | 'seasoned' | 'veteran';

export type TechnicalDepth =
  | 'non-technical'
  | 'hybrid'
  | 'specialist'
  | 'deep-tech';

export type FunctionArea =
  | 'strategy'
  | 'operations'
  | 'engineering'
  | 'product'
  | 'finance'
  | 'field'
  | 'external';

export type VoiceStyle = 'balanced' | 'vocal' | 'quiet' | 'challenger';

export type GroupMicroRole =
  | 'host'
  | 'reporter'
  | 'challenger'
  | 'scribe'
  | 'timekeeper';

export type RoleDeckMode = 'reporter-only' | 'full-roles';

export interface Participant {
  id: string;
  name: string;
  email?: string;
  title?: string;
  team: string;
  role: ParticipantRole;
  seniority: SeniorityLevel;
  managementExp: ExperienceBand;
  technicalDepth: TechnicalDepth;
  functionArea: FunctionArea;
  voiceStyle: VoiceStyle;
  tags: string[];
  present: boolean;
  notes: string;
}

export interface PairingConstraint {
  id: string;
  type: 'apart' | 'together';
  participantIds: [string, string];
  reason?: string;
}

export type BreakoutStrategy =
  | 'mix-teams'
  | 'diagonal-slice'
  | 'peer-hierarchy'
  | 'tech-business-bridge'
  | 'balance-voices'
  | 'red-vs-blue'
  | 'same-team'
  | 'random'
  | 'manual';

export interface BreakoutGroup {
  id: string;
  name: string;
  location: string;
  topic: string;
  memberIds: string[];
  reporterId?: string;
  /** Optional structured table roles (host, reporter, challenger, scribe, timekeeper). */
  roleAssignments?: Partial<Record<GroupMicroRole, string>>;
}

export interface BreakoutRound {
  id: string;
  title: string;
  durationMin: number;
  strategy: BreakoutStrategy;
  roleDeck?: RoleDeckMode;
  groups: BreakoutGroup[];
}

export interface RoomRosterState {
  participants: Participant[];
  rounds: BreakoutRound[];
  activeRoundId: string | null;
  constraints?: PairingConstraint[];
}

export interface WorkspaceSnapshot {
  version: number;
  pdfMeta: PdfMeta;
  agenda: WorkshopAgenda;
  ach: AchState;
  kac: KacCard[];
  premortem: PremortemState;
  futures: FuturesState;
  convergence: ConvergenceState;
  bowtie: BowtieState;
  pcff: PcffState;
  indicators: IndicatorItem[];
  retro: RetroState;
  parkingLot: ParkingLotItem[];
  roster: RoomRosterState;
  brief: WorkshopBrief;
}

/** The six steps of the guided setup. */
export type SetupStepId = 'purpose' | 'people' | 'outcomes' | 'methods' | 'agenda' | 'ready';

/** What must exist when the workshop ends. */
export type OutcomeId =
  | 'decision'
  | 'options'
  | 'diagnosis'
  | 'tested-plan'
  | 'scenarios'
  | 'action-plan'
  | 'alignment';

export type WorkshopFormat = 'in-person' | 'hybrid' | 'remote';

export interface CoachSuggestion {
  id: string;
  field:
    | 'title'
    | 'focalQuestion'
    | 'context'
    | 'goal'
    | 'participants'
    | 'sponsor'
    | 'decisionRule'
    | 'successLooksLike'
    | 'outcome'
    | 'roomRisk'
    | 'addTechnique'
    | 'removeTechnique';
  value: string;
  why: string;
  status: 'open' | 'applied' | 'dismissed';
}

export interface CoachMessage {
  id: string;
  role: 'coach' | 'user';
  text: string;
  step: SetupStepId | 'general';
  /** Tappable answers the coach offers. */
  quickReplies?: string[];
  /** Short teaching note: why the coach is asking. */
  insight?: string;
  suggestions?: CoachSuggestion[];
  /** True when the reply came from the built-in question guide rather than the AI. */
  offline?: boolean;
}

/** Answers collected by the guided setup (title, question etc. live on the agenda itself). */
export interface WorkshopBrief {
  context: string;
  goal: WizardGoal | null;
  groupSize: WizardGroupSize;
  format: WorkshopFormat;
  roomRisks: WizardRoomRisk[];
  hasOutsiders: boolean | null;
  sponsor: string;
  outcomes: OutcomeId[];
  successLooksLike: string;
  /** Technique ids chosen in the Methods step. */
  shortlist: string[];
  durationMin: number;
}

/** Starter content for the live boards produced by the AI kit generator. */
export interface AiStarterKitPayload {
  assumptions?: Array<{ text: string; status: string; opposite: string }>;
  hypotheses?: string[];
  evidence?: string[];
  premortemCauses?: Array<{ cause: string; fragility: string; fix: string; signpost: string }>;
  bowtieEvent?: string;
  indicators?: Array<{ signal: string; scenario: string; cadence: string; trigger: string }>;
  bluf?: string;
}

export interface SavedWorkshop {
  id: string;
  createdAt: string;
  updatedAt: string;
  data: WorkspaceSnapshot;
}

export interface WorkshopLibrary {
  activeId: string;
  workshops: SavedWorkshop[];
}
