import type {
  AchState,
  Blueprint,
  BoardId,
  BowtieState,
  ConvergenceState,
  DiamondZoneId,
  EnergyBlockId,
  FuturesState,
  IndicatorItem,
  KacCard,
  ParkingLotItem,
  PcffState,
  PdfMeta,
  PremortemState,
  RetroColumn,
  RetroState,
  WizardGoal,
  WizardRoomRisk,
} from '../types/workshop';

export interface DiamondZoneInfo {
  id: DiamondZoneId;
  name: string;
  subtitle: string;
  objective: string;
  rumelt: string;
  biases: string[];
  facilitation: string;
  satIds: string[];
}

export const DIAMOND_ZONES: Record<DiamondZoneId, DiamondZoneInfo> = {
  divergent: {
    id: 'divergent',
    name: '01. Divergent Zone',
    subtitle: 'Open the Aperture · Suspend Judgment',
    objective:
      'Break the group out of “Business as Usual” and surface the widest possible range of drivers, questions, assumptions, and perspectives before anyone evaluates them.',
    rumelt: 'Kernel Phase 1: Raw Diagnostic Inputs (fighting strategic myopia)',
    biases: ['Anchoring', 'Premature Closure', 'Mental Shotgun', 'Satisficing'],
    facilitation:
      'Start silent (index cards or 1-2-4-All), capture every point verbatim via Chartwriting, and enforce strict suspended judgment.',
    satIds: ['ls-124all', 'cluster-brainstorming', 'starbursting', 'outside-in', 'ls-triz'],
  },
  groan: {
    id: 'groan',
    name: '02. The Groan Zone',
    subtitle: 'Competing Frames · Build Shared Understanding',
    objective:
      'Hold the emotional container steady while competing mental models collide. Do not force premature consensus—help participants understand each other’s evidence and assumptions.',
    rumelt: 'Kernel Phase 1 → 2: Refining the Diagnosis & Testing Competing Theories',
    biases: ['Confirmation Bias', 'Groupthink', 'Mirror-Imaging', 'Positional Bargaining'],
    facilitation:
      'Normalize the discomfort (“It’s painful; it’s normal”). Use Chris Voss Labeling, Rosenberg NVC (OFNR), Fishbowl dialogue, and externalize disagreements into an ACH or KAC table.',
    satIds: ['kac', 'ach', 'red-hat', 'what-if', 'kaner-fishbowl', 'world-cafe'],
  },
  convergent: {
    id: 'convergent',
    name: '03. Convergent Zone',
    subtitle: 'Synthesize · Stress-Test · Strengthen Logic',
    objective:
      'Weave diverse insights into inclusive strategic options, stress-test them for hidden fragility (Taleb), and evaluate trade-offs against explicit objective criteria.',
    rumelt: 'Kernel Phase 2: Selecting the Guiding Policy & Stress-Testing Coherence',
    biases: ['Overconfidence', 'Planning Fallacy', 'Hindsight Bias', 'Creative Paradox'],
    facilitation:
      'Shift to directive questioning and structured critique. Use Premortem, How-Now-Wow, Troika Consulting, Bowtie Barriers, and Structured Self-Critique.',
    satIds: ['premortem', 'self-critique', 'alt-futures', 'gs-hownowwow', 'bowtie', 'pcff'],
  },
  closure: {
    id: 'closure',
    name: '04. Closure Zone',
    subtitle: 'Clear Decision Rules · Indicators & Action',
    objective:
      'Confirm true group support using Gradients of Agreement (Kaner), translate strategy into coherent actions, and define observable early-warning indicators.',
    rumelt: 'Kernel Phase 3: Coherent Actions & Observable Signposts',
    biases: ['Action Bias without Metrics', 'Sunk Cost Lock-in', 'False Consensus'],
    facilitation:
      'Test real buy-in with Gradients of Agreement (1–5), assign owners to Indicators, and close with a 5-minute Plus/Delta (+ / Δ) debrief.',
    satIds: ['kaner-gradients', 'indicators', 'force-field', 'opportunities-incubator'],
  },
};

export interface EnergyBlockInfo {
  id: EnergyBlockId;
  shortLabel: string;
  title: string;
  state: string;
  best: string;
  avoid: string;
  cx: number;
  cy: number;
  color: string;
}

export const ENERGY_BLOCKS: Record<EnergyBlockId, EnergyBlockInfo> = {
  morning: {
    id: 'morning',
    shortLabel: 'Morning Spike',
    title: 'Morning Spike (09:00 – 10:30)',
    state: 'Peak prefrontal glucose & attention',
    best: 'Open with Priya Parker’s “Magical Question” + 1-2-4-All, then run your highest-stakes Divergence or Diagnostic SATs: Outside-In Thinking, Key Assumptions Check, or Starbursting.',
    avoid: 'Long status updates or passive slide decks that waste peak cognitive energy.',
    cx: 115,
    cy: 38,
    color: '#D97706',
  },
  prelunch: {
    id: 'prelunch',
    shortLabel: 'Pre-Lunch',
    title: 'Late Morning / Pre-Lunch (10:45 – 12:15)',
    state: 'Focused analytical stamina (post 15-min break)',
    best: 'Enter the Groan Zone deliberately: Analysis of Competing Hypotheses (ACH), Red Hat Analysis, Fishbowl dialogue, or 2×2 Alternative Futures.',
    avoid: 'Skipping the 10:30 biological break—without it, Groan Zone friction turns into irritable bickering.',
    cx: 225,
    cy: 76,
    color: '#4338CA',
  },
  postlunch: {
    id: 'postlunch',
    shortLabel: 'Post-Lunch Dip',
    title: 'Post-Lunch Dip (13:15 – 14:30)',
    state: 'Digestive lull · lowest passive attention',
    best: 'Kinetic, standing, playful formats: TRIZ Creative Destruction, World Café rotations, Cluster Brainstorming wall-sorting, or How-Now-Wow Dotmocracy.',
    avoid: 'Seated plenary debates or dense matrix scoring—people will check phones or satisfice.',
    cx: 340,
    cy: 128,
    color: '#DC2626',
  },
  afternoon: {
    id: 'afternoon',
    shortLabel: 'Afternoon Peak',
    title: 'Afternoon Second Wind (14:45 – 16:00)',
    state: 'Renewed convergence focus (post coffee/fresh air)',
    best: 'Premortem Analysis, Structured Self-Critique, Bowtie Barriers, Troika Consulting, Force Field Analysis, and Weighted Decision Matrix scoring.',
    avoid: 'Re-opening broad brainstorming that destroys convergence momentum.',
    cx: 455,
    cy: 56,
    color: '#0D9488',
  },
  closing: {
    id: 'closing',
    shortLabel: 'Closing Peak',
    title: 'Closing Peak (16:00 – 16:30)',
    state: 'Need for clarity, ownership & goodwill',
    best: 'Run Gradients of Agreement (1–5) to verify genuine commitment, lock in Indicators & Signposts, and close with Plus/Delta (+ / Δ).',
    avoid: 'Rushing out at 16:30 with vague “we’ll circle back” commitments.',
    cx: 550,
    cy: 42,
    color: '#059669',
  },
};

export const SAT_TO_BOARD: Partial<Record<string, BoardId>> = {
  ach: 'ach',
  kac: 'kac',
  premortem: 'premortem',
  'alt-futures': 'futures',
  'gs-hownowwow': 'convergence',
  'kaner-gradients': 'convergence',
  bowtie: 'bowtie',
  pcff: 'pcff',
  indicators: 'indicators',
  'hyb-journey-kac': 'kac',
  'hyb-sailboat-bowtie': 'bowtie',
  'hyb-worldcafe-ach': 'ach',
  'hyb-hmw-premortem': 'premortem',
  'hyb-fishbowl-gradients': 'convergence',
  'gs-sailboat': 'retro',
};

export const BOARD_COUNT = 9;

export const RISK_TO_SCRIPT: Record<WizardRoomRisk, string> = {
  dominance: 'filibuster',
  groupthink: 'groupthink',
  deadlock: 'deadlock',
  mirroring: 'defensiveness',
  deception: 'fatigue',
};

export const GOAL_TO_BOARD: Record<WizardGoal, BoardId> = {
  strategy: 'futures',
  diagnosis: 'ach',
  stresstest: 'premortem',
  alignment: 'convergence',
  foresight: 'indicators',
  appraisal: 'pcff',
};

export const DESIGN_PILLARS = [
  {
    index: '01',
    title: 'Silent First, Social Second',
    body: 'Never open an SAT with an open floor. Start with silent index cards or 1-2-4-All to neutralize anchoring, loudness bias, and social loafing before voices collide.',
    source: 'Heuer & Pherson · Liberating Structures',
  },
  {
    index: '02',
    title: 'Externalize to the Wall',
    body: 'Use Spacious Writing (one idea per card, readable from 6 ft away) and visible matrices. When thinking lives on the wall, critique targets the artifact—never the person.',
    source: 'Holger Nils Pohl · Fisher & Ury',
  },
  {
    index: '03',
    title: 'String Formats Together',
    body: 'Chain format strings combining SATs (rigor) with Liberating Structures & Gamestorming (energy) across individual, pair, breakout, and plenary modes.',
    source: 'Sam Kaner · Rumelt’s Kernel',
  },
  {
    index: '04',
    title: 'Reframe Critique Safely',
    body: 'Replace adversarial Devil’s Advocacy with TRIZ, Premortems, and Structured Self-Critique where everyone wears the black hat together without defensiveness.',
    source: 'Pherson & Heuer · David Omand',
  },
  {
    index: '05',
    title: 'Respect Biological Energy',
    body: 'Enforce breaks every 60–90 minutes, schedule heavy diagnosis (ACH / KAC) in the Morning Spike, and use kinetic methods (World Café, How-Now-Wow) after lunch.',
    source: 'Rob Fitzpatrick · Priya Parker',
  },
];

export const TEAM_ROLES = [
  {
    role: 'Sponsor / Team Leader',
    responsibility:
      'Articulates the focal question, invites 1–2 independent “outsiders”, defines the decision rule up front, and owns post-workshop accountability.',
  },
  {
    role: 'Facilitator (Process Guardian)',
    responsibility:
      'Selects SATs & participatory formats, guards time & biological breaks, stays neutral on content, and holds the Groan Zone safe.',
  },
  {
    role: 'Analysts / SMEs & Outsiders',
    responsibility:
      'Bring domain evidence and challenge tacit mindsets. Cognitive heterogeneity lowers Groupthink, Satisficing, and polarization.',
  },
  {
    role: 'Scribe / Technologist',
    responsibility:
      'Captures matrices, assumptions, and indicators in real time into the Live Boards so the PDF synthesis report is ready immediately.',
  },
];

export const BLUEPRINTS: Blueprint[] = [
  {
    id: 'strategy-sprint',
    name: 'Strategy Kernel Sprint',
    durationLabel: '3.5 hrs',
    desc: 'Rumelt’s full arc: 1-2-4-All → Outside-In → KAC → 2×2 Futures → Force Field → Gradients.',
    title: 'Strategic Direction & Portfolio Sprint',
    startTime: '09:00',
    question:
      'What is our core strategic challenge over the next 3 years, and what coherent policy will overcome it?',
    participants: '8–12 leaders + 2 outsiders',
    items: [
      {
        type: 'sat',
        techId: 'ls-124all',
        title: '1-2-4-All (Opening & Magical Question)',
        zone: 'divergent',
        duration: 15,
        notes: 'Set purpose, decision rule, and get 100% of voices speaking immediately.',
      },
      {
        type: 'sat',
        techId: 'outside-in',
        title: 'Outside-In Thinking',
        zone: 'divergent',
        duration: 40,
        notes: 'Map external macro-forces before looking inward.',
      },
      {
        type: 'sat',
        techId: 'kac',
        title: 'Key Assumptions Check (KAC)',
        zone: 'groan',
        duration: 40,
        notes: 'Expose and sort tacit assumptions into Solid vs. Fragile.',
      },
      {
        type: 'break',
        title: 'Biological Break (Light, Air & Coffee)',
        zone: 'break',
        duration: 15,
        notes: 'Strict reset after 95 min of cognitive load.',
      },
      {
        type: 'sat',
        techId: 'alt-futures',
        title: 'Alternative Futures (2×2 Quadrant Crunching)',
        zone: 'convergent',
        duration: 50,
        notes: 'Abbreviated 2×2 wind-tunneling of strategic options.',
      },
      {
        type: 'sat',
        techId: 'force-field',
        title: 'Force Field & Weighted Decision Matrix',
        zone: 'closure',
        duration: 35,
        notes: 'Score guiding policies and neutralize top restraining forces.',
      },
      {
        type: 'sat',
        techId: 'kaner-gradients',
        title: 'Gradients of Agreement (1–5) & Plus/Delta',
        zone: 'closure',
        duration: 15,
        notes: 'Verify genuine support and confirm 30-day action owners.',
      },
    ],
  },
  {
    id: 'risk-stresstest',
    name: 'Risk & Fragility Stress-Test',
    durationLabel: '2.5 hrs',
    desc: 'TRIZ warm-up → KAC → Premortem → Bowtie & Observable Signposts.',
    title: 'Pre-Launch Strategy & Risk Stress-Test',
    startTime: '09:00',
    question:
      'Where is our proposed plan most fragile, and what early warnings will tell us it is failing?',
    participants: '6–10 project leads + 2 outsiders',
    items: [
      {
        type: 'sat',
        techId: 'ls-triz',
        title: 'TRIZ (Creative Destruction Warm-Up)',
        zone: 'divergent',
        duration: 25,
        notes: 'Playfully design how to guarantee failure and spot current habits.',
      },
      {
        type: 'sat',
        techId: 'kac',
        title: 'Key Assumptions Check (KAC)',
        zone: 'groan',
        duration: 35,
        notes: 'Identify the top 5 load-bearing assumptions in the proposal.',
      },
      {
        type: 'break',
        title: 'Biological Break',
        zone: 'break',
        duration: 15,
        notes: 'Reset before shifting into collaborative critique.',
      },
      {
        type: 'sat',
        techId: 'premortem',
        title: 'Premortem Analysis',
        zone: 'convergent',
        duration: 45,
        notes: 'Write the history of how this plan failed 18 months from now.',
      },
      {
        type: 'sat',
        techId: 'indicators',
        title: 'Indicators & Signposts Matrix',
        zone: 'closure',
        duration: 30,
        notes: 'Convert top failure modes into observable tripwires with owners.',
      },
    ],
  },
  {
    id: 'root-cause',
    name: 'Complex Mystery Diagnosis',
    durationLabel: '3 hrs',
    desc: 'Use ACH to separate signal from noise on an ambiguous problem.',
    title: 'Diagnostic Inquiry & Competing Explanations',
    startTime: '09:00',
    question:
      'What best explains the unexpected shift we are seeing, and what evidence actually discriminates?',
    participants: '5–8 analysts / SMEs',
    items: [
      {
        type: 'sat',
        techId: 'ls-124all',
        title: '1-2-4-All (Framing the Anomaly)',
        zone: 'divergent',
        duration: 15,
        notes: 'Align on the exact focal question and initial observations.',
      },
      {
        type: 'sat',
        techId: 'cluster-brainstorming',
        title: 'Cluster Brainstorming',
        zone: 'divergent',
        duration: 30,
        notes: 'Silently generate all plausible explanations and cluster into 4–5 hypotheses.',
      },
      {
        type: 'sat',
        techId: 'kac',
        title: 'Key Assumptions Check (KAC)',
        zone: 'groan',
        duration: 30,
        notes: 'Surface assumptions to include as rows in the ACH matrix.',
      },
      {
        type: 'break',
        title: 'Biological Break',
        zone: 'break',
        duration: 15,
        notes: 'Essential before deep ACH matrix scoring.',
      },
      {
        type: 'sat',
        techId: 'ach',
        title: 'Analysis of Competing Hypotheses (ACH)',
        zone: 'groan',
        duration: 50,
        notes: 'Score row-by-row for inconsistency; run sensitivity test.',
      },
      {
        type: 'sat',
        techId: 'self-critique',
        title: 'Structured Self-Critique',
        zone: 'convergent',
        duration: 20,
        notes: 'Black-hat check on evidence gaps and confidence calibration.',
      },
      {
        type: 'sat',
        techId: 'indicators',
        title: 'Indicators & Verification Signposts',
        zone: 'closure',
        duration: 20,
        notes: 'Assign owners to verify top intelligence gaps and watch for disconfirming signals.',
      },
    ],
  },
  {
    id: 'stakeholder-strategy',
    name: 'Stakeholder Alignment Lab',
    durationLabel: '3 hrs',
    desc: 'World Café + Fishbowl + Red Hat + Gradients of Agreement.',
    title: 'Stakeholder Alignment & Counterpart Strategy Lab',
    startTime: '09:30',
    question:
      'How do key stakeholders see this issue, and what inclusive solution earns durable buy-in?',
    participants: '10–24 stakeholders',
    items: [
      {
        type: 'sat',
        techId: 'ls-124all',
        title: '1-2-4-All Opening',
        zone: 'divergent',
        duration: 15,
        notes: 'Prime Fisher & Ury’s lens: interests, not positions.',
      },
      {
        type: 'sat',
        techId: 'world-cafe',
        title: 'World Café (Rotated Tables)',
        zone: 'groan',
        duration: 45,
        notes: 'Cross-pollinate stakeholder perspectives across 3 themed tables.',
      },
      {
        type: 'break',
        title: 'Biological Break',
        zone: 'break',
        duration: 15,
        notes: 'Reset before Red Hat & Fishbowl.',
      },
      {
        type: 'sat',
        techId: 'red-hat',
        title: 'Red Hat Analysis',
        zone: 'groan',
        duration: 40,
        notes: 'Think in first-person voice (“I/We”) from counterpart chairs.',
      },
      {
        type: 'sat',
        techId: 'gs-hownowwow',
        title: 'How-Now-Wow Matrix',
        zone: 'convergent',
        duration: 30,
        notes: 'Filter inclusive options into Now / Wow / How.',
      },
      {
        type: 'sat',
        techId: 'kaner-gradients',
        title: 'Gradients of Agreement (1–5)',
        zone: 'closure',
        duration: 15,
        notes: 'Test real consensus and surface final tweaks.',
      },
    ],
  },
  {
    id: 'rapid-90',
    name: 'Rapid 90-Min Clinic',
    durationLabel: '90 min',
    desc: 'High-velocity hybrid string across all 4 Diamond phases: Starbursting → KAC → Premortem → 15% Solutions.',
    title: '90-Minute Strategic Debiasing Clinic',
    startTime: '10:00',
    question: 'What are we taking for granted in this decision, and how could it unravel?',
    participants: '4–10 executives',
    items: [
      {
        type: 'sat',
        techId: 'starbursting',
        title: 'Starbursting (Rapid)',
        zone: 'divergent',
        duration: 20,
        notes: '10 min silent questions across 6 points + 10 min top-5 selection.',
      },
      {
        type: 'sat',
        techId: 'kac',
        title: 'Key Assumptions Check (KAC)',
        zone: 'groan',
        duration: 25,
        notes: 'Silent dump + ruthlessly flag top 3 unsupported assumptions.',
      },
      {
        type: 'sat',
        techId: 'premortem',
        title: 'Premortem Analysis',
        zone: 'convergent',
        duration: 30,
        notes: 'Imagine failure in 18 months + identify top 3 preventive fixes.',
      },
      {
        type: 'sat',
        techId: 'ls-15pct',
        title: '15% Solutions (Immediate Hedges)',
        zone: 'closure',
        duration: 15,
        notes: 'Every leader locks one concrete hedge they can initiate within 48 hours.',
      },
    ],
  },
  {
    id: 'hybrid-discovery-sprint',
    name: 'Hybrid Discovery & Experiment Sprint',
    durationLabel: '3.5 hrs',
    desc: 'Design Thinking × SAT hybrid: 1-2-4-All → Journey × KAC → HMW + Crazy 8s → Assumption Experiments → 15% Solutions.',
    title: 'Product & Service Discovery Hybrid Sprint',
    startTime: '09:00',
    question: 'Where does our customer experience silently break, and what cheap experiment validates our best fix?',
    participants: '6–12 product, ops & frontline staff',
    items: [
      {
        type: 'sat',
        techId: 'ls-124all',
        title: '1-2-4-All (Frontline Signal Check)',
        zone: 'divergent',
        duration: 15,
        notes: 'Surface the sharpest customer friction stories from every corner of the room.',
      },
      {
        type: 'sat',
        techId: 'hyb-journey-kac',
        title: 'Customer Journey × Key Assumptions Stress-Test',
        zone: 'groan',
        duration: 55,
        notes: 'Map lived emotional drop-offs and audit which beliefs about user behavior are Fragile.',
      },
      {
        type: 'break',
        title: 'Biological Break (Light, Air & Coffee)',
        zone: 'break',
        duration: 15,
        notes: 'Reset after 70 min before shifting into visual sketching.',
      },
      {
        type: 'sat',
        techId: 'dt-hmw-crazy8s',
        title: 'How Might We + Crazy 8s Sketching',
        zone: 'divergent',
        duration: 35,
        notes: 'Reframe top verified drop-offs into HMW prompts and sketch 8 visual fixes in 8 minutes.',
      },
      {
        type: 'sat',
        techId: 'dt-assumption-experiment',
        title: 'Assumption Mapping & Experiment Canvas',
        zone: 'convergent',
        duration: 45,
        notes: 'Plot Desirability/Viability/Feasibility risks and design 2-week falsifiable tests.',
      },
      {
        type: 'break',
        title: 'Short Stretch Break',
        zone: 'break',
        duration: 10,
        notes: 'Quick 10-minute reset before locking Monday-morning owners.',
      },
      {
        type: 'sat',
        techId: 'ls-15pct',
        title: '15% Solutions (Monday Experiment Launch)',
        zone: 'closure',
        duration: 25,
        notes: 'Each participant locks their immediate 48-hour action to kick off the experiment.',
      },
    ],
  },
  {
    id: 'systemic-turnaround',
    name: 'Systemic Root-Cause & Action Lab',
    durationLabel: '3 hrs',
    desc: 'Non-SAT & Hybrid turnaround: Sailboat → Systems Iceberg → TRIZ → 15% Pivot → Impact–Effort Roadmap.',
    title: 'Operating Model Reset & Systemic Turnaround Lab',
    startTime: '09:00',
    question: 'What hidden structures keep reproducing our bottlenecks, and what 3 moves break the cycle in 30 days?',
    participants: '8–16 cross-functional leads',
    items: [
      {
        type: 'sat',
        techId: 'gs-sailboat',
        title: 'Sailboat & Anchor Strategy Map',
        zone: 'divergent',
        duration: 35,
        notes: 'Align rapidly on shared Island goal, Wind strengths, internal Anchors, and looming Rocks.',
      },
      {
        type: 'sat',
        techId: 'sys-iceberg-loops',
        title: 'Systems Iceberg & Causal Loops',
        zone: 'groan',
        duration: 50,
        notes: 'Dive below firefighting events to map incentives, reinforcing loops, and mental models.',
      },
      {
        type: 'break',
        title: 'Biological Break (Light, Air & Coffee)',
        zone: 'break',
        duration: 15,
        notes: 'Essential cognitive reset after 85 minutes of systemic diagnosis.',
      },
      {
        type: 'sat',
        techId: 'hyb-triz-15pct',
        title: 'TRIZ → 15% Solutions (Anti-Fragile Action Pivot)',
        zone: 'convergent',
        duration: 45,
        notes: 'Expose sacred-cow habits safely and convert them into immediate personal stop/start moves.',
      },
      {
        type: 'sat',
        techId: 'sys-impact-effort',
        title: 'Impact–Effort & Now-Next-Later Roadmap',
        zone: 'closure',
        duration: 35,
        notes: 'Cap the 30-day Now lane at max 3 structural fixes and explicitly name Not-Doing trade-offs.',
      },
    ],
  },
  {
    id: 'hybrid-alignment-decision',
    name: 'Large-Group Hybrid Alignment & Risk',
    durationLabel: '3.5 hrs',
    desc: 'All-Hybrid power arc for 12–30 stakeholders: World Café × ACH → Sailboat × Bowtie → Fishbowl × Gradients.',
    title: 'Cross-Silo Hybrid Diagnosis, Risk & Alignment Lab',
    startTime: '09:00',
    question: 'What explains our performance gap, how do we shield the turnaround plan, and do we have real buy-in?',
    participants: '12–30 cross-functional stakeholders',
    items: [
      {
        type: 'sat',
        techId: 'hyb-worldcafe-ach',
        title: 'World Café Evidence Harvest × Rapid ACH',
        zone: 'groan',
        duration: 70,
        notes: 'Harvest cross-silo disconfirming facts at rotating café tables, then score live in ACH.',
      },
      {
        type: 'break',
        title: 'Biological Break (Light, Air & Coffee)',
        zone: 'break',
        duration: 15,
        notes: 'Reset after 70 min of intensive cross-silo diagnosis.',
      },
      {
        type: 'sat',
        techId: 'hyb-sailboat-bowtie',
        title: 'Sailboat Vision × Bowtie Risk Barriers',
        zone: 'convergent',
        duration: 50,
        notes: 'Scan turnaround rocks visually, then engineer preventive & recovery barriers for the #1 hazard.',
      },
      {
        type: 'break',
        title: 'Short Stretch Break',
        zone: 'break',
        duration: 15,
        notes: 'Reset chairs into Fishbowl inner/outer circles.',
      },
      {
        type: 'sat',
        techId: 'hyb-fishbowl-gradients',
        title: 'Stakeholder Fishbowl × Gradients & Commitment',
        zone: 'closure',
        duration: 45,
        notes: 'Surface competing stakeholder realities, revise until 4s/5s resolve, and lock 48-hour commitments.',
      },
    ],
  },
];

export interface GroanSituation {
  id: string;
  title: string;
  badge: string;
  trigger: string;
  diagnosis: string;
  script: string;
  followup: string;
}

export const GROAN_SITUATIONS: GroanSituation[] = [
  {
    id: 'filibuster',
    title: 'The Filibuster / Dominant Voice',
    badge: 'NVC (OFNR) + Kaner Stacking',
    trigger:
      'One senior or vocal participant monopolizes airtime during an SAT discussion, anchoring the room and silencing quieter analysts.',
    diagnosis: 'Unchecked airtime destroys cognitive diversity and triggers social loafing.',
    script:
      '“Excuse me, [Name]—I’m going to step in for a moment. I notice we have 12 minutes left for this matrix [Observation], and I’m concerned [Feeling] because I need to make sure we hear from the voices who haven’t weighed in yet [Need]. Would you be willing to hold that thought while I stack two other perspectives, and then we’ll come back? [Request]”',
    followup:
      'Use Kaner’s Stacking (“Maya, then David, then back to you”) or pivot to a 2-minute silent index-card round.',
  },
  {
    id: 'groupthink',
    title: 'Groupthink & Premature Closure',
    badge: 'David Omand + Silent Reset',
    trigger:
      'Everyone nods quickly around the first plausible answer or the boss’s preferred option (Satisficing).',
    diagnosis:
      'System 1 comfort + social conformity. Naming the bias playfully invites collective self-awareness.',
    script:
      '“Let’s pause for 30 seconds and ask a professional check-in question: Are we falling into groupthink here? Before we lock this in, let’s spend 4 silent minutes on index cards writing the single strongest reason this conclusion could be completely wrong.”',
    followup: 'Launch a 25-minute Premortem Analysis or run a 10-minute TRIZ reverse round.',
  },
  {
    id: 'defensiveness',
    title: 'Defensiveness During Critique',
    badge: 'Chris Voss Labeling + Fisher & Ury',
    trigger:
      'During KAC or Premortem, the author of a strategy reacts emotionally and defends their work instead of inquiring.',
    diagnosis:
      'System 1 threat response—critique of the artifact feels like critique of the person.',
    script:
      '“It sounds like you’ve put huge effort into building this plan, and it feels frustrating to watch us poke holes in it [Voss Label]. Remember our rule: we are hard on the problem and soft on the people. Let’s put the concern onto a sticky note on the wall so we’re looking at the board together, not at each other.”',
    followup:
      'Stand shoulder-to-shoulder facing the whiteboard and switch to Structured Self-Critique.',
  },
  {
    id: 'fatigue',
    title: 'Groan Zone Confusion & Impatience',
    badge: 'Sam Kaner Normalization',
    trigger:
      'Midway through ACH or Scenarios, energy drops, people sigh, and say “We’re going in circles—can we just decide?”',
    diagnosis:
      'Classic Groan Zone turbulence. Discomfort is the sound of competing mental models integrating.',
    script:
      '“I’m hearing frustration and impatience—and I want to name what’s happening. We are right in the middle of the Groan Zone. It’s painful, and it’s completely normal when smart people with different frames try to build one shared picture. Let’s take a strict 10-minute fresh-air break, then switch to pairs to synthesize our top 3 points of agreement.”',
    followup:
      'Enforce a biological break (Fitzpatrick) and switch participation format (plenary → pairs or Troika).',
  },
  {
    id: 'deadlock',
    title: 'Positional Deadlock Between Two Camps',
    badge: 'Getting to Yes + ACH Externalization',
    trigger:
      'Two subgroups dig into opposing positions and argue in circles, citing only supportive anecdotes.',
    diagnosis: 'Advocacy has replaced objective inquiry.',
    script:
      '“Right now we have two strong positions on the table. Let’s shift from arguing who is right to mapping what evidence would actually change our minds. Let’s put both positions as Column A and Column B, and list the 3 pieces of evidence or assumptions where you actually disagree.”',
    followup:
      'Mirror the last 3 words of each side, surface underlying Interests (Fisher & Ury), and score diagnosticity in Live Board 1 (ACH).',
  },
  {
    id: 'quiet',
    title: 'Quiet Experts & Uneven Participation',
    badge: '1-2-4-All + Making Space',
    trigger:
      'Subject-matter experts or junior analysts stay silent while louder generalists drive the room.',
    diagnosis:
      'Injunctions against “thinking in public” and status hierarchy suppress diverse insights.',
    script:
      '“Before we open this to the whole room, let’s run a quick 1-2-4-All: 1 minute silently writing your own view, 2 minutes comparing with a partner, 4 minutes in foursomes, then each table shares one insight we haven’t heard yet.”',
    followup:
      'Collect index cards anonymously and read them aloud so ideas are judged on merit, not seniority.',
  },
];

export const COGNITIVE_BIASES = [
  {
    bias: 'Groupthink',
    symptom: 'Rapid agreement, self-censorship of doubts, deferring to senior voice.',
    sat: 'Premortem · 1-2-4-All · TRIZ',
    move: 'Start silent on cards; invite 1–2 outsiders; ask Omand’s groupthink check.',
  },
  {
    bias: 'Confirmation Bias',
    symptom: 'Cherry-picking facts that support the favorite hypothesis; ignoring anomalies.',
    sat: 'ACH · Key Assumptions Check',
    move: 'Score ACH rows horizontally; hunt for inconsistencies, not confirmations.',
  },
  {
    bias: 'Satisficing',
    symptom: '“That’s good enough, let’s go with Option 1 and finish early.”',
    sat: 'Starbursting · How-Now-Wow',
    move: 'Require at least 3 mutually exclusive alternatives before any evaluation.',
  },
  {
    bias: 'Anchoring',
    symptom: 'The very first number, cause, or framing spoken dominates the next hour.',
    sat: 'Cluster Brainstorming · Outside-In',
    move: 'Ban verbal brainstorming until every person has written 3–5 silent cards.',
  },
  {
    bias: 'Mirror-Imaging',
    symptom: '“Any rational partner/competitor would obviously react the way we would.”',
    sat: 'Red Hat · Fishbowl',
    move: 'Enforce first-person (“I/We”) roleplay grounded in their real incentives.',
  },
  {
    bias: 'Planning Fallacy & Overconfidence',
    symptom: 'Best-case timelines, zero slack, dismissing tail risks as “unlikely.”',
    sat: 'Premortem · What If? / HILP',
    move: 'Assume failure already happened 18 months ahead and trace backward.',
  },
  {
    bias: 'Hindsight Bias',
    symptom: '“We always knew that would happen” (erodes learning & breeds arrogance).',
    sat: 'Indicators & Signposts Matrix',
    move: 'Record explicit predictions and observable signposts before events unfold.',
  },
  {
    bias: 'False Consensus',
    symptom: 'Silent nods in the room followed by quiet noncompliance afterward.',
    sat: 'Gradients of Agreement (1–5)',
    move: 'Use simultaneous 1–5 declaration to surface 3s and 4s before closing.',
  },
];

export const ACH_SAMPLE: AchState = {
  title: 'Why did regional partner adoption of the new compliance portal stall in Q3?',
  hypotheses: [
    'H1: Portal UX & Tech Friction',
    'H2: Partner Staff Turnover',
    'H3: Unclear Incentives / Mandate',
    'H4: Competing Donor Reporting Peak',
  ],
  evidence: [
    {
      id: 'e1',
      text: 'E1: Helpdesk tickets spiked 3x on login & document upload steps',
      excluded: false,
      ratings: ['++', '0', '0', '0'],
    },
    {
      id: 'e2',
      text: 'E2: High-capacity partners with zero staff turnover also stalled',
      excluded: false,
      ratings: ['+', '--', '+', '+'],
    },
    {
      id: 'e3',
      text: 'E3: Adoption jumped 40% immediately after Q3 donor deadline passed',
      excluded: false,
      ratings: ['-', '0', '-', '++'],
    },
    {
      id: 'e4',
      text: 'E4: 4 of 6 partner directors could not name the portal compliance date',
      excluded: false,
      ratings: ['0', '+', '++', '0'],
    },
    {
      id: 'e5',
      text: 'A1 (Assumption): Partners have reliable broadband in field offices',
      excluded: false,
      ratings: ['+', '0', '0', '0'],
    },
    {
      id: 'e6',
      text: 'E5: Both stalled and active partners attended the same Q2 launch webinar',
      excluded: false,
      ratings: ['0', '0', '0', '0'],
    },
  ],
};

export const KAC_SAMPLE: KacCard[] = [
  {
    id: 'k1',
    text: 'Core funding commitments remain unchanged over the next 24 months',
    status: 'fragile',
    opposite: 'Budget cut of 20% forces immediate scope triage',
  },
  {
    id: 'k2',
    text: 'Local implementing partners have dedicated M&E capacity',
    status: 'caveated',
    opposite: 'Reporting quality drops and requires extra technical assistance',
  },
  {
    id: 'k3',
    text: 'Existing legal framework permits multi-year agreements',
    status: 'solid',
    opposite: 'Annual renewals required by statute',
  },
  {
    id: 'k4',
    text: 'Target stakeholders prefer digital-first reporting over in-person workshops',
    status: 'fragile',
    opposite: 'Low adoption and silent disengagement',
  },
];

export const PREMORTEM_SAMPLE: PremortemState = {
  plan: 'Roll out the new 3-Year Regional Partner Strategy across 12 organizations',
  items: [
    {
      id: 'p1',
      cause: 'Key ministry or board champion rotated out 4 months into launch',
      votes: 4,
      fragility: 'catastrophic',
      fix: 'Build dual-track relationships with deputy directors',
      signpost: 'Rumors of leadership reshuffle in Q2',
    },
    {
      id: 'p2',
      cause: 'Reporting burden overwhelmed smaller partners, causing quiet drop-off',
      votes: 3,
      fragility: 'catastrophic',
      fix: 'Co-design simplified template with 3 small partners first',
      signpost: 'First quarterly submission >10 days late',
    },
    {
      id: 'p3',
      cause: 'FX volatility eroded local purchasing power by 18%',
      votes: 2,
      fragility: 'recoverable',
      fix: 'Include explicit FX contingency band in budget rules',
      signpost: 'Central bank rate moves >8% in 90 days',
    },
  ],
};

export const FUTURES_SAMPLE: FuturesState = {
  axisX: 'Donor Funding Stability (Fragmented / Volatile  ↔  Predictable / Pooled)',
  axisY: 'Local Institutional Capacity (Constrained  ↕  High Autonomy)',
  quadrants: [
    {
      id: 'q1',
      label: 'Top-Left · High Capacity + Volatile Funding',
      title: 'Agile Self-Reliance',
      story:
        'Strong local partners pivot rapidly across shifting funding streams, favoring modular short-cycle projects.',
      signposts:
        'Local coalitions launch independent pooled funds; donor cycles shrink to 12 months.',
    },
    {
      id: 'q2',
      label: 'Top-Right · High Capacity + Predictable Funding',
      title: 'Strategic Scale-Up',
      story:
        'Multi-year core support enables deep systemic reform and local ownership at scale.',
      signposts: 'Multi-year basket funds expand; partner staff retention exceeds 85%.',
    },
    {
      id: 'q3',
      label: 'Bottom-Left · Constrained Capacity + Volatile Funding',
      title: 'Triage & Survival',
      story:
        'Compliance bottlenecks and sudden budget freezes create high delivery risk and partner attrition.',
      signposts: 'Audit qualifications spike; 2+ partners request emergency bridge extensions.',
    },
    {
      id: 'q4',
      label: 'Bottom-Right · Constrained Capacity + Predictable Funding',
      title: 'Managed Capacity Build',
      story:
        'Stable budgets buy time for structured technical assistance, mentoring, and phased handover.',
      signposts: 'Dedicated TA budget lines approved; gradual reduction in audit findings.',
    },
  ],
  noRegret:
    '1) Invest early in lightweight digital financial controls; 2) Keep modular budget tranches that scale up or down cleanly; 3) Maintain quarterly indicator check-ins with all partners.',
};

export const CONVERGENCE_SAMPLE: ConvergenceState = {
  hnw: [
    {
      id: 'h1',
      text: 'Quarterly 1-page partner risk & indicator check-in',
      bucket: 'now',
    },
    {
      id: 'h2',
      text: 'Co-designed peer-learning Troika clinics between senior & emerging partners',
      bucket: 'wow',
    },
    {
      id: 'h3',
      text: 'Shared automated FX & compliance dashboard across all regional grantees',
      bucket: 'how',
    },
  ],
  gradProposal:
    'Adopt the Modular 2-Track Partner Strategy with quarterly indicator reviews starting Q1',
  gradVotes: [5, 3, 1, 0, 0],
};

export const BOWTIE_SAMPLE: BowtieState = {
  mode: 'risk',
  event: 'Multi-year partner program suffers major compliance failure or disbursement freeze',
  left: [
    {
      id: 'bl1',
      cause: 'Rapid partner finance staff turnover',
      barrier: 'Require dual-signatory handover & quarterly spot checks',
    },
    {
      id: 'bl2',
      cause: 'Unclear sub-grantee audit clauses',
      barrier: 'Pre-agreement walkthrough using standardized compliance kit',
    },
  ],
  right: [
    {
      id: 'br1',
      consequence: 'Reputational & donor trust loss',
      barrier: 'Pre-agreed transparent incident escalation protocol',
    },
    {
      id: 'br2',
      consequence: 'Service disruption for local beneficiaries',
      barrier: 'Ring-fenced bridge modality via vetted secondary partner',
    },
  ],
};

export const PCFF_SAMPLE: PcffState = {
  mode: 'both',
  proposal:
    'Shift 60% of partner portfolio from project grants to flexible multi-year core funding',
  pros: [
    {
      id: 'pr1',
      pro: 'Builds long-term local institutional capacity',
      fault: 'May mask weak financial controls without milestone gates',
    },
    {
      id: 'pr2',
      pro: 'Cuts administrative reporting overhead by ~35%',
      fault: 'Reduces early visibility into project-level delivery delays',
    },
  ],
  cons: [
    {
      id: 'cn1',
      con: 'Higher fiduciary exposure if leadership changes',
      fix: 'Add annual systems-audit condition & clear trigger clauses',
    },
    {
      id: 'cn2',
      con: 'Harder to attribute specific short-term outputs',
      fix: 'Pair core funding with 5 shared outcome indicators',
    },
  ],
};

export const INDICATORS_SAMPLE: IndicatorItem[] = [
  {
    id: 'ind1',
    signal: '2+ regional partners submit quarterly reports >10 days late',
    scenario: 'Triage & Survival / Premortem Risk #2',
    status: 'emerging',
    owner: 'Grants Lead',
    cadence: 'Monthly',
    triggerAction: 'Trigger rapid 1-on-1 reporting simplification clinic within 14 days',
  },
  {
    id: 'ind2',
    signal: 'Partner finance director turnover exceeds 25% across portfolio',
    scenario: 'Compliance Freeze (Bowtie Left)',
    status: 'watching',
    owner: 'Controller',
    cadence: 'Quarterly',
    triggerAction: 'Activate dual-signatory handover & external spot-check audit',
  },
  {
    id: 'ind3',
    signal: 'Multi-year basket fund expands with 2+ co-donors signing on',
    scenario: 'Strategic Scale-Up (Quadrant 2)',
    status: 'watching',
    owner: 'Program Director',
    cadence: 'Semi-Annual',
    triggerAction: 'Shift 3 high-capacity partners to core multi-year funding track',
  },
];

export const RETRO_COLUMNS: Array<{
  id: RetroColumn;
  label: string;
  prompt: string;
}> = [
  { id: 'keep', label: 'Keep', prompt: 'What works well and should stay?' },
  { id: 'develop', label: 'Develop', prompt: 'What works but needs strengthening?' },
  { id: 'stop', label: 'Stop', prompt: 'What costs more than it gives?' },
  { id: 'start', label: 'Start', prompt: 'What new practice should we try?' },
];

export const RETRO_SAMPLE: RetroState = {
  prompt: 'How we plan, run and follow up on our strategic workshops',
  cards: [
    { id: 'r1', text: 'Silent card-writing before open discussion', column: 'keep', votes: 4, owner: '' },
    { id: 'r2', text: 'Clear decision rule agreed with the sponsor in advance', column: 'keep', votes: 2, owner: '' },
    { id: 'r3', text: 'Faster turnaround of the synthesis report after each session', column: 'develop', votes: 3, owner: 'Scribe' },
    { id: 'r4', text: 'Status updates that could have been a short written note', column: 'stop', votes: 3, owner: '' },
    { id: 'r5', text: 'A rotating devil’s advocate role in every review', column: 'start', votes: 2, owner: 'Facilitator' },
  ],
};

export const PARKING_LOT_SAMPLE: ParkingLotItem[] = [
  {
    id: 'pl1',
    text: 'Clarify whether sub-grantees need separate audit clauses in Q2',
    tag: 'Open Question',
    owner: 'Controller',
    done: false,
  },
  {
    id: 'pl2',
    text: 'Share 2×2 scenario summary with regional steering committee by Friday',
    tag: 'Action Item',
    owner: 'Lead',
    done: false,
  },
];

export const DEFAULT_PDF_META: PdfMeta = {
  org: 'Strategy & Facilitation Unit',
  facilitator: 'Lead Facilitator',
  date: new Date().toISOString().slice(0, 10),
  decisionRule: 'Consultative — Sponsor Decides After Input',
  bluf: 'Our working diagnosis points to structural reporting friction rather than lack of partner commitment. We recommend adopting a phased 2-track strategy backed by quarterly indicator reviews and preventive bowtie controls.',
};
