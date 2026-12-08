import type {
  OutcomeId,
  SetupStepId,
  WizardGoal,
  WizardGroupSize,
  WizardRoomRisk,
  WorkshopFormat,
} from '../types/workshop';

export interface SetupStepGuide {
  id: SetupStepId;
  number: number;
  label: string;
  /** The one question this step answers. */
  question: string;
  /** Short teaching text: why the step matters. */
  why: string;
  /** Where the idea comes from, for the curious. */
  source: string;
}

export const SETUP_STEPS: SetupStepGuide[] = [
  {
    id: 'purpose',
    number: 1,
    label: 'Purpose',
    question: 'Why are we meeting, and what single question will the room work on?',
    why: 'Groups drift when each person carries a different question in their head. One shared, neutral focal question keeps every technique pointed at the same target, and it stops the workshop from becoming a general discussion.',
    source: 'Sam Kaner, Facilitator’s Guide to Participatory Decision-Making; Heuer & Pherson, Structured Analytic Techniques',
  },
  {
    id: 'people',
    number: 2,
    label: 'People',
    question: 'Who will be in the room, and what could go wrong between them?',
    why: 'A method that works for eight peers can fail with thirty people or with one dominant senior voice. Naming the likely group dynamics now lets you pick techniques that counter them, instead of firefighting on the day.',
    source: 'Priya Parker, The Art of Gathering; Kaner on group dynamics',
  },
  {
    id: 'outcomes',
    number: 3,
    label: 'Outcomes',
    question: 'What must exist when people walk out of the room?',
    why: 'Start from the end. If you cannot name the output, the last hour turns into a summary instead of a decision. Agreeing in advance how decisions are made (and by whom) prevents the most common post-workshop dispute: “I thought we had agreed…”.',
    source: 'Kaner, decision rules; Liberating Structures “purpose to outcome”',
  },
  {
    id: 'methods',
    number: 4,
    label: 'Methods',
    question: 'Which techniques will take the group from question to outcome?',
    why: 'Strong workshops follow a diamond shape: first open up (many ideas, no judgement), then work through the uncomfortable middle where views clash (the “groan zone”), then narrow down, and finally close with a decision. Pick at least one technique to open up and one to close.',
    source: 'Kaner’s Diamond of Participatory Decision-Making',
  },
  {
    id: 'agenda',
    number: 5,
    label: 'Agenda',
    question: 'How will the time be spent?',
    why: 'Attention drops after 60–90 minutes of focused work, so breaks are part of the design, not a luxury. The groan zone almost always takes longer than planned: protect its time rather than squeezing it to fit more techniques.',
    source: 'Facilitation practice on cognitive load and pacing',
  },
  {
    id: 'ready',
    number: 6,
    label: 'Ready',
    question: 'Is everything in place for the day?',
    why: 'Most workshops that fail, fail before they start: unclear decision rights, the wrong people, no materials, or a question nobody agreed. Run this check a few days ahead so there is still time to fix gaps.',
    source: 'Pre-flight checklists used by experienced facilitators',
  },
];

export const STEP_ORDER: SetupStepId[] = SETUP_STEPS.map((s) => s.id);

export const FOCAL_QUESTION_EXAMPLES: Array<{ weak: string; strong: string; lesson: string }> = [
  {
    weak: 'How do we fix partner reporting?',
    strong: 'What best explains the uneven quality of partner reports, and what should we change first?',
    lesson: 'The weak version assumes there is one fix. The strong one asks for the cause first.',
  },
  {
    weak: 'Should we approve the new strategy?',
    strong: 'Which parts of the draft strategy are robust, and which need rework before approval?',
    lesson: 'Yes/no questions split the room into camps. Open questions invite analysis.',
  },
  {
    weak: 'Risks of the programme',
    strong: 'How could this programme fail in the next 18 months, and what would warn us early?',
    lesson: 'A topic is not a question. Add a time frame and what you need to learn.',
  },
];

export const GOAL_OPTIONS: Array<{
  id: WizardGoal;
  title: string;
  plain: string;
  example: string;
}> = [
  {
    id: 'strategy',
    title: 'Set a direction',
    plain: 'Agree priorities or a strategy for the coming years.',
    example: 'e.g. priorities for a new country strategy period',
  },
  {
    id: 'diagnosis',
    title: 'Understand a problem',
    plain: 'Work out what is really causing something before acting.',
    example: 'e.g. why a programme is under-spending',
  },
  {
    id: 'stresstest',
    title: 'Stress-test a plan',
    plain: 'Find weak points and risks before you commit.',
    example: 'e.g. a new partner’s work plan before approval',
  },
  {
    id: 'alignment',
    title: 'Bring people together',
    plain: 'Build shared understanding between groups who see things differently.',
    example: 'e.g. donors and partners on reporting demands',
  },
  {
    id: 'foresight',
    title: 'Prepare for the future',
    plain: 'Explore how things could change and what to watch for.',
    example: 'e.g. how the funding landscape may shift by 2030',
  },
  {
    id: 'appraisal',
    title: 'Choose between options',
    plain: 'Compare options and decide which one to pursue.',
    example: 'e.g. which of three programme designs to fund',
  },
];

export const OUTCOME_OPTIONS: Array<{ id: OutcomeId; title: string; plain: string }> = [
  { id: 'decision', title: 'A decision', plain: 'The group leaves with a clear choice made.' },
  { id: 'options', title: 'A ranked shortlist', plain: 'Options are generated and put in order.' },
  { id: 'diagnosis', title: 'A shared diagnosis', plain: 'Agreement on what is going on and why.' },
  { id: 'tested-plan', title: 'A stress-tested plan', plain: 'Risks found and fixes agreed.' },
  { id: 'scenarios', title: 'Scenarios & warning signs', plain: 'Possible futures and what to monitor.' },
  { id: 'action-plan', title: 'Actions with owners', plain: 'Who does what, by when.' },
  { id: 'alignment', title: 'Shared understanding', plain: 'People grasp each other’s views, even if they still differ.' },
];

export const RISK_OPTIONS: Array<{
  id: WizardRoomRisk;
  title: string;
  looksLike: string;
  counter: string;
}> = [
  {
    id: 'groupthink',
    title: 'Everyone agrees too fast',
    looksLike: 'Little challenge, enthusiasm for one option, doubts kept private.',
    counter: 'Premortem, TRIZ or Structured Self-Critique make criticism safe.',
  },
  {
    id: 'dominance',
    title: 'One voice dominates',
    looksLike: 'A senior or loud person sets the direction; others go quiet.',
    counter: 'Silent writing first: Nominal Group Technique or 1-2-4-All.',
  },
  {
    id: 'deadlock',
    title: 'Two camps are stuck',
    looksLike: 'The same arguments repeat; people defend positions.',
    counter: 'Adversarial Collaboration, ACH or a Fishbowl move the debate to evidence.',
  },
  {
    id: 'mirroring',
    title: 'We assume others think like us',
    looksLike: 'Plans rely on partners or counterparts reacting “as we would”.',
    counter: 'Red Hat Analysis or Outside-In Thinking widen the view.',
  },
  {
    id: 'deception',
    title: 'Information may be unreliable',
    looksLike: 'Key facts come from one source, or someone gains from a certain answer.',
    counter: 'Deception Detection checklists and ACH test the evidence.',
  },
];

export const DECISION_RULES: Array<{ value: string; title: string; plain: string }> = [
  {
    value: 'Consultative — Sponsor Decides After Input',
    title: 'Sponsor decides after input',
    plain: 'The group advises; one named person decides. Say so at the start to avoid disappointment.',
  },
  {
    value: 'Consent / Gradients of Agreement (No Blocks)',
    title: 'Consent (no one blocks)',
    plain: 'Agreed when nobody has a serious objection. Use the 1–5 Gradients of Agreement to check.',
  },
  {
    value: 'Unanimous Consensus',
    title: 'Full consensus',
    plain: 'Everyone actively supports it. Strong buy-in, but slow and easily blocked.',
  },
  {
    value: 'Majority Vote',
    title: 'Majority vote',
    plain: 'Fast and clear, but the minority may disengage afterwards.',
  },
  {
    value: 'Recommendation Only — Decision Taken Later',
    title: 'Recommendation only',
    plain: 'The workshop produces advice; the decision is taken elsewhere later.',
  },
];

export const GROUP_SIZE_OPTIONS: Array<{ id: WizardGroupSize; title: string; plain: string }> = [
  { id: 'small', title: '4–8 people', plain: 'Everyone can talk in one circle.' },
  { id: 'medium', title: '9–16 people', plain: 'Needs sub-groups for real participation.' },
  { id: 'large', title: '17+ people', plain: 'Needs scalable formats and table hosts.' },
];

export const FORMAT_OPTIONS: Array<{ id: WorkshopFormat; title: string; plain: string }> = [
  { id: 'in-person', title: 'In person', plain: 'Walls, cards and dots.' },
  { id: 'hybrid', title: 'Hybrid', plain: 'Some in the room, some online — the hardest format.' },
  { id: 'remote', title: 'Online', plain: 'Shared whiteboard and breakout rooms.' },
];

export const DURATION_OPTIONS: Array<{ minutes: number; title: string; plain: string }> = [
  { minutes: 90, title: '1.5 hours', plain: 'One focused question, two or three techniques.' },
  { minutes: 210, title: 'Half day', plain: 'Room for the full diamond and one break.' },
  { minutes: 360, title: 'Full day', plain: 'Several techniques, lunch and energy changes.' },
];

/** Diamond phases used to group techniques in the Methods step. */
export const PHASES: Array<{ zone: 'divergent' | 'groan' | 'convergent' | 'closure'; title: string; plain: string }> = [
  { zone: 'divergent', title: 'Open up', plain: 'Generate ideas and perspectives without judging them.' },
  { zone: 'groan', title: 'Work through', plain: 'Test assumptions and wrestle with differing views.' },
  { zone: 'convergent', title: 'Narrow down', plain: 'Evaluate, stress-test and select.' },
  { zone: 'closure', title: 'Close', plain: 'Decide, commit and plan follow-up.' },
];

/**
 * Built-in question guide the coach falls back to when the AI service is unavailable.
 * Each question is asked in order; quick replies are offered as tappable answers.
 */
export const OFFLINE_COACH_SCRIPT: Record<
  SetupStepId,
  Array<{ text: string; insight: string; quickReplies?: string[] }>
> = {
  purpose: [
    {
      text: 'What is happening right now that makes this workshop necessary? Describe it as you would to a colleague.',
      insight: 'Starting from the situation, not the solution, keeps options open.',
    },
    {
      text: 'If the workshop goes really well, what will be different the week after?',
      insight: 'This reveals the real purpose behind the meeting request.',
      quickReplies: ['A decision is made', 'We understand the problem', 'People are aligned', 'We have a plan'],
    },
    {
      text: 'Is there an answer some people already expect or want? Who, and what is it?',
      insight: 'Hidden preferred answers are the biggest threat to an honest workshop.',
      quickReplies: ['Yes, the sponsor has a favourite', 'Some camps exist', 'No, it is genuinely open'],
    },
    {
      text: 'Try writing the focal question as an open question that does not presuppose the answer. What is your draft?',
      insight: 'Compare with the weak/strong examples in the step.',
    },
  ],
  people: [
    {
      text: 'Who needs to be in the room for the outcome to stick — and who is missing today?',
      insight: 'People who will implement the result should help shape it.',
    },
    {
      text: 'Who has the most power over the final decision, and will they attend the whole session?',
      insight: 'A sponsor who drops in only at the end often reopens everything.',
      quickReplies: ['Yes, all day', 'Only part of it', 'They will not attend'],
    },
    {
      text: 'Think of the last meeting with this group. What went wrong in the conversation?',
      insight: 'Past dynamics predict the risks to design against.',
      quickReplies: ['A few people dominated', 'We agreed too fast', 'We went in circles', 'Nothing in particular'],
    },
    {
      text: 'Is there someone outside the team who could challenge your assumptions?',
      insight: 'One or two outsiders are the cheapest protection against groupthink.',
      quickReplies: ['Yes, I can invite someone', 'No, it must stay internal'],
    },
  ],
  outcomes: [
    {
      text: 'Picture the last ten minutes of the workshop. What is written on the wall?',
      insight: 'A concrete picture of the end product makes outcome choices easier.',
    },
    {
      text: 'Who decides in the end — the group, or someone after hearing the group?',
      insight: 'Unclear decision rights cause most post-workshop disputes.',
      quickReplies: ['The group decides', 'The sponsor decides', 'It is only a recommendation'],
    },
    {
      text: 'What would make you say afterwards that it was a waste of time?',
      insight: 'Naming failure sharpens what success must include.',
    },
  ],
  methods: [
    {
      text: 'Do you have more ideas than you can handle, or too few to choose from?',
      insight: 'Too few → spend more time opening up. Too many → invest in narrowing down.',
      quickReplies: ['Too few ideas', 'Too many ideas', 'About right'],
    },
    {
      text: 'Which part of the diamond worries you most: opening up, the debate, narrowing down, or closing?',
      insight: 'Put your strongest technique where you expect the most difficulty.',
      quickReplies: ['Opening up', 'The debate', 'Narrowing down', 'Closing'],
    },
    {
      text: 'Have you run any of the recommended techniques before? Which feel comfortable?',
      insight: 'A familiar technique run well beats an advanced one run nervously.',
    },
  ],
  agenda: [
    {
      text: 'What time of day will people be most tired, and what will you schedule then?',
      insight: 'Use energetic formats after lunch; save heavy analysis for the morning.',
      quickReplies: ['After lunch', 'Late afternoon', 'It is a short session'],
    },
    {
      text: 'If you run 20 minutes late, which block would you shorten?',
      insight: 'Deciding this now makes you calmer on the day.',
    },
  ],
  ready: [
    {
      text: 'Have participants received the focal question and any pre-reading?',
      insight: 'A question seen in advance gets better thinking on the day.',
      quickReplies: ['Yes', 'Not yet', 'No pre-read needed'],
    },
    {
      text: 'What will happen to the outputs the day after? Who writes them up and who follows up?',
      insight: 'Without a follow-up owner, workshop energy fades within a week.',
    },
  ],
};
