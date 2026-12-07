export type TabId = 'framework' | 'library' | 'builder' | 'scripts' | 'sandbox' | 'pdfstudio';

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
  | 'Kaner Participatory';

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
