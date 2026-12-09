/**
 * Teaching notes for every technique: when it shines, where it breaks, how demanding it is
 * to run, and what to use instead. Shown in the library, the technique guide, the setup
 * flow's method step and the side-by-side comparison.
 */

export type EffortLevel = 1 | 2 | 3;

export interface TechniqueInsight {
  /** One line: the situation this technique is built for. */
  bestFor: string;
  strengths: string[];
  limitations: string[];
  avoidWhen: string[];
  /** 1 = light, 3 = heavy. */
  prep: EffortLevel;
  /** Facilitator skill needed. 1 = first-timer friendly, 3 = experienced facilitator. */
  skill: EffortLevel;
  /** Room energy. 1 = calm and analytical, 3 = lively and physical. */
  energy: EffortLevel;
  alternatives: Array<{ id: string; when: string }>;
}

export const EFFORT_LABELS = {
  prep: ['Little prep', 'Some prep', 'Heavy prep'],
  skill: ['Easy to run', 'Needs practice', 'Experienced facilitator'],
  energy: ['Calm, analytical', 'Mixed energy', 'High energy'],
} as const;

export const TECHNIQUE_INSIGHTS: Record<string, TechniqueInsight> = {
  'cluster-brainstorming': {
    bestFor: 'Generating many ideas or drivers quickly, without the loudest person setting the agenda.',
    strengths: [
      'Silent writing gives quiet people the same weight as senior voices',
      'Clustering makes patterns visible that nobody saw alone',
      'Very easy to explain; works with any group',
    ],
    limitations: [
      'Produces breadth, not depth: ideas are not tested or ranked',
      'Clusters can reflect whoever moves the cards most',
      'Quality depends on a sharp focal question',
    ],
    avoidWhen: [
      'The options are already known and the group needs to choose',
      'People lack shared basic facts about the problem',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'ngt', when: 'you also need a fair, anonymous ranking' },
      { id: 'starbursting', when: 'the problem is still unclear and questions matter more than ideas' },
    ],
  },
  starbursting: {
    bestFor: 'Mapping what you do not know before anyone proposes solutions.',
    strengths: [
      'Stops premature solutions: only questions are allowed',
      'Who/What/Where/When/Why/How exposes blind spots systematically',
      'Output is a ready research or pre-read agenda',
    ],
    limitations: [
      'Does not answer anything by itself',
      'Can feel slow to action-oriented groups',
      'Questions can pile up without priority unless you vote',
    ],
    avoidWhen: [
      'The group already understands the problem well',
      'You must reach a decision in the same session',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'circleboarding', when: 'you want facts, gaps and assumptions mapped in one pass' },
      { id: 'kac', when: 'the unknowns are really hidden assumptions' },
    ],
  },
  kac: {
    bestFor: 'Testing the beliefs a plan or judgement quietly depends on.',
    strengths: [
      'Turns invisible assumptions into an explicit, rated list',
      'Fragile assumptions become research tasks or indicators',
      'Low tech and quick to grasp',
    ],
    limitations: [
      'Insiders struggle to see their own assumptions',
      'Ratings can become opinion contests without evidence',
      'Easily turns into criticism of the plan’s author',
    ],
    avoidWhen: [
      'There is no draft plan or judgement yet to examine',
      'The author cannot tolerate open challenge in the room',
    ],
    prep: 2,
    skill: 2,
    energy: 1,
    alternatives: [
      { id: 'premortem', when: 'the group is over-confident and needs a safer way to criticise' },
      { id: 'self-critique', when: 'you want the whole team to audit its own conclusion' },
    ],
  },
  ach: {
    bestFor: 'Choosing between competing explanations when evidence is mixed or ambiguous.',
    strengths: [
      'Forces equal attention to every explanation, not just the favourite',
      'Focuses on disproving, which counters confirmation bias',
      'The matrix leaves an auditable record of reasoning',
    ],
    limitations: [
      'Time-consuming: 90 minutes is a minimum for a real case',
      'Weak if hypotheses overlap or evidence is poor',
      'Can create false precision if scores are over-read',
    ],
    avoidWhen: [
      'There is only one credible explanation',
      'The group cannot agree on a shared evidence list',
    ],
    prep: 3,
    skill: 3,
    energy: 1,
    alternatives: [
      { id: 'argument-mapping', when: 'there is one main claim to test rather than several rivals' },
      { id: 'adversarial-collab', when: 'two camps each hold a favourite explanation' },
    ],
  },
  'outside-in': {
    bestFor: 'Starting strategy from the outside world rather than from internal plans.',
    strengths: [
      'Widens the frame beyond what the team controls',
      'STEEP-style forces structure the conversation',
      'Good warm-up for scenarios and risk work',
    ],
    limitations: [
      'Lists of trends can stay generic',
      'Needs some external knowledge in the room',
      'Does not prioritise drivers on its own',
    ],
    avoidWhen: [
      'The issue is purely internal (process, team, budget)',
      'Time is too short to then use the drivers',
    ],
    prep: 2,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'cluster-brainstorming', when: 'you want drivers from the group without a framework' },
      { id: 'cross-impact', when: 'you already have drivers and need to see how they interact' },
    ],
  },
  'red-hat': {
    bestFor: 'Understanding how a counterpart, partner or competitor will really think and act.',
    strengths: [
      'Breaks mirror-imaging (“they will act like us”)',
      'First-person role play is memorable and engaging',
      'Surfaces motives and constraints the team ignored',
    ],
    limitations: [
      'Only as good as the group’s knowledge of the counterpart',
      'Can drift into caricature or stereotype',
      'Some participants find role play uncomfortable',
    ],
    avoidWhen: [
      'Nobody in the room knows the counterpart’s context',
      'The topic is politically sensitive to role-play openly',
    ],
    prep: 2,
    skill: 2,
    energy: 3,
    alternatives: [
      { id: 'structured-analogies', when: 'past cases are better evidence than imagination' },
      { id: 'outside-in', when: 'you need the wider environment rather than one actor' },
    ],
  },
  premortem: {
    bestFor: 'Finding a plan’s weak points when the group is confident or enthusiastic.',
    strengths: [
      '“It has already failed” makes criticism safe and creative',
      'Produces concrete fixes and warning signs, not only worries',
      'Works with most group sizes in under an hour',
    ],
    limitations: [
      'Needs a fairly concrete plan to imagine failing',
      'Can generate long lists unless you vote and focus',
      'Risks deflating momentum if not closed with fixes',
    ],
    avoidWhen: [
      'The plan is still a vague idea',
      'Morale is already low or the plan has just been attacked',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'ls-triz', when: 'you want a lighter, more playful version' },
      { id: 'bowtie', when: 'you need a structured risk picture with causes and barriers' },
    ],
  },
  'what-if': {
    bestFor: 'Preparing for unlikely but serious shocks without arguing about probability.',
    strengths: [
      'Skips “that will never happen” debates',
      'Backward tracing reveals early warning signs',
      'Builds readiness for surprises',
    ],
    limitations: [
      'Choice of scenario shapes everything; a bad pick wastes time',
      'Can feel speculative to evidence-driven groups',
      'Does not estimate how likely the event is',
    ],
    avoidWhen: [
      'The group needs a decision on today’s options',
      'Risk work has already been done recently',
    ],
    prep: 2,
    skill: 2,
    energy: 2,
    alternatives: [
      { id: 'premortem', when: 'the shock you fear is failure of your own plan' },
      { id: 'cone-of-plausibility', when: 'you want baseline and alternatives, not one shock' },
    ],
  },
  'self-critique': {
    bestFor: 'Stress-testing a draft conclusion with the team that wrote it.',
    strengths: [
      'Collective critique avoids singling out one Devil’s Advocate',
      'Checklist covers sources, logic and alternative views',
      'Raises confidence in the final product',
    ],
    limitations: [
      'Authors may still defend rather than examine',
      'Needs a written draft to audit',
      'Insiders share the same blind spots',
    ],
    avoidWhen: [
      'There is no draft yet',
      'Deadline pressure leaves no room to change the conclusion',
    ],
    prep: 2,
    skill: 2,
    energy: 1,
    alternatives: [
      { id: 'team-a-team-b', when: 'stakes are high and you can afford two independent teams' },
      { id: 'kac', when: 'the weak spot is likely an untested assumption' },
    ],
  },
  'alt-futures': {
    bestFor: 'Exploring several plausible futures and testing strategy against each.',
    strengths: [
      'Four distinct worlds escape the single-forecast trap',
      'Highly engaging in breakout groups',
      'Leads naturally to signposts and no-regret moves',
    ],
    limitations: [
      'Long: needs 90+ minutes to be worthwhile',
      'Axis choice is hard and makes or breaks the exercise',
      'Stories can become entertaining but not useful',
    ],
    avoidWhen: [
      'The horizon is short (under a year)',
      'Fewer than six people, or no time for breakouts',
    ],
    prep: 3,
    skill: 3,
    energy: 3,
    alternatives: [
      { id: 'cone-of-plausibility', when: 'you want a faster, more linear foresight exercise' },
      { id: 'futures-wheel', when: 'you are exploring consequences of one known change' },
    ],
  },
  indicators: {
    bestFor: 'Turning scenarios or risks into things you will actually watch after the workshop.',
    strengths: [
      'Gives every risk an observable signal, owner and trigger',
      'Makes the workshop’s output live on afterwards',
      'Easy to fold into regular monitoring',
    ],
    limitations: [
      'Depends on earlier work (scenarios, hypotheses or risks)',
      'Signals are often vague unless pushed to be observable',
      'Owners agreed in the room may not follow up',
    ],
    avoidWhen: [
      'Nothing earlier in the day produced risks or scenarios',
      'There is no monitoring routine to hand signals to',
    ],
    prep: 1,
    skill: 1,
    energy: 1,
    alternatives: [
      { id: 'bowtie', when: 'you still need to map causes and barriers first' },
      { id: 'opportunities-incubator', when: 'you want actions, not only watching' },
    ],
  },
  'force-field': {
    bestFor: 'Deciding how to make a change happen by weighing what helps and what blocks it.',
    strengths: [
      'Simple visual of driving vs restraining forces',
      'Weighted matrix makes criteria explicit and fair',
      'Leads directly to actions',
    ],
    limitations: [
      'Weights can be gamed to fit a preferred option',
      'Forces are often listed without evidence',
      'Can oversimplify complex political dynamics',
    ],
    avoidWhen: [
      'Options and criteria are still unclear',
      'The decision is political and criteria will not be respected',
    ],
    prep: 2,
    skill: 2,
    energy: 1,
    alternatives: [
      { id: 'pcff', when: 'you have one proposal and limited time' },
      { id: 'swot-match', when: 'you want to connect internal strengths to external openings' },
    ],
  },
  'ls-124all': {
    bestFor: 'Getting every person to contribute in minutes, especially at the start.',
    strengths: [
      'Everyone speaks within the first 10 minutes',
      'Scales from 4 to 100+ people',
      'Almost no materials or preparation',
    ],
    limitations: [
      'Ideas stay shallow without a follow-up method',
      'Plenary report-back can drag with many groups',
      'Needs a well-phrased invitation question',
    ],
    avoidWhen: [
      'The group is very small (under four)',
      'You need deep analysis rather than wide input',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'ngt', when: 'you also need a fair ranking of ideas' },
      { id: 'world-cafe', when: 'the group is large and the topic needs deeper conversation' },
    ],
  },
  'ls-troika': {
    bestFor: 'Peer advice on individual challenges, with frank but safe feedback.',
    strengths: [
      'Turning the client’s back lowers defensiveness',
      'Every participant gives and gets help',
      'Builds trust and practical solutions quickly',
    ],
    limitations: [
      'Advice quality depends on peers’ experience',
      'Not designed for shared, group-level decisions',
      'Some cultures find the turned-back format odd',
    ],
    avoidWhen: [
      'The issue is collective rather than individual',
      'Hierarchy makes frank peer advice risky',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'ls-124all', when: 'you want broad input on one shared question' },
      { id: 'kaner-fishbowl', when: 'the room should listen to a few people work through it' },
    ],
  },
  'ls-triz': {
    bestFor: 'Exposing harmful habits in a playful way when the group is defensive or tired.',
    strengths: [
      'Humour lowers defences; people admit uncomfortable truths',
      'High energy, good after lunch',
      'Ends with concrete things to stop doing',
    ],
    limitations: [
      'Can become cynical without a firm “what do we stop?” close',
      'Less suited to formal or very hierarchical settings',
      'Identifies what to stop, not what to start',
    ],
    avoidWhen: [
      'Trust is very low and jokes could hurt',
      'The group needs analysis of evidence, not behaviour change',
    ],
    prep: 1,
    skill: 2,
    energy: 3,
    alternatives: [
      { id: 'premortem', when: 'you need a more serious tone and concrete fixes' },
      { id: 'self-critique', when: 'the target is a written product rather than habits' },
    ],
  },
  'gs-hownowwow': {
    bestFor: 'Sorting a long idea list into quick wins, bold doable ideas and long shots.',
    strengths: [
      'Rewards originality and feasibility at the same time',
      'Visual and fast to run',
      'Helps groups avoid choosing only safe ideas',
    ],
    limitations: [
      'Placement on the matrix is subjective',
      'Needs a list of ideas to start from',
      'Does not assign owners or resources',
    ],
    avoidWhen: [
      'There are only two or three options',
      'Decision criteria are formal (budget, compliance)',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'force-field', when: 'you need explicit criteria and weights' },
      { id: 'ngt', when: 'a ranked list is enough' },
    ],
  },
  'world-cafe': {
    bestFor: 'Large groups that need to share perspectives and build common understanding.',
    strengths: [
      'Cross-pollinates ideas across many tables',
      'Comfortable, conversational format',
      'Scales well beyond 50 people',
    ],
    limitations: [
      'Hard to reach decisions; outputs are themes',
      'Harvesting insights takes skill and time',
      'Table hosts need briefing',
    ],
    avoidWhen: [
      'Fewer than about 12 participants',
      'The goal is a precise, analytical judgement',
    ],
    prep: 2,
    skill: 2,
    energy: 2,
    alternatives: [
      { id: 'ls-124all', when: 'you have 20 minutes, not an hour' },
      { id: 'kaner-fishbowl', when: 'a few voices should model the dialogue for others' },
    ],
  },
  'kaner-fishbowl': {
    bestFor: 'Working through disagreement in public so the whole room learns from it.',
    strengths: [
      'Makes differing views visible and respected',
      'Outer circle listens deeply; anyone can step in',
      'Good for the uncomfortable “groan zone”',
    ],
    limitations: [
      'Few people talk at a time',
      'Can feel exposing for inner-circle participants',
      'Needs a skilled facilitator to keep it safe',
    ],
    avoidWhen: [
      'Conflict is personal rather than about ideas',
      'The group is under about 10 people',
    ],
    prep: 1,
    skill: 3,
    energy: 2,
    alternatives: [
      { id: 'adversarial-collab', when: 'two camps should design a test together' },
      { id: 'world-cafe', when: 'everyone needs airtime rather than modelled dialogue' },
    ],
  },
  'kaner-gradients': {
    bestFor: 'Checking real support for a proposal before you call it agreed.',
    strengths: [
      'Shows lukewarm support that Yes/No votes hide',
      'Takes only minutes',
      'Invites reservations early while they can be fixed',
    ],
    limitations: [
      'Does not resolve disagreement; only reveals it',
      'Public voting can still create social pressure',
      'Needs a clearly worded proposal',
    ],
    avoidWhen: [
      'There is no concrete proposal yet',
      'The decision belongs to one person and will not change',
    ],
    prep: 1,
    skill: 1,
    energy: 1,
    alternatives: [
      { id: 'ngt', when: 'you are choosing among several options' },
      { id: 'pcff', when: 'support is low and the proposal needs fixing' },
    ],
  },
  ldj: {
    bestFor: 'Replacing a messy problem meeting with a fast, structured path to decisions.',
    strengths: [
      'Complete problem-to-action cycle in 45 minutes',
      'Silent work keeps it fair and quick',
      'Very easy to repeat as a team habit',
    ],
    limitations: [
      'Favours quick fixes over deep analysis',
      'Effort/impact estimates are rough guesses',
      'Breaks down with more than about 10 people',
    ],
    avoidWhen: [
      'The problem is strategic or politically complex',
      'Evidence needs careful weighing',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'gs-hownowwow', when: 'you want bolder ideas, not only quick fixes' },
      { id: 'force-field', when: 'the change needs a fuller decision analysis' },
    ],
  },
  ngt: {
    bestFor: 'Fair idea generation and ranking when a senior or loud voice could dominate.',
    strengths: [
      'Equal airtime by design (silent writing, round robin)',
      'Anonymous scoring reduces pressure from rank',
      'Produces a clear, defensible priority list',
    ],
    limitations: [
      'Can feel rigid and slow',
      'Little discussion means ideas are not combined or improved',
      'Ranking can hide strong minority views',
    ],
    avoidWhen: [
      'You need creative building on each other’s ideas',
      'The group is larger than about 12',
    ],
    prep: 1,
    skill: 1,
    energy: 1,
    alternatives: [
      { id: 'cluster-brainstorming', when: 'you want themes rather than a ranked list' },
      { id: 'delphi-method', when: 'experts are dispersed or hierarchy is extreme' },
    ],
  },
  circleboarding: {
    bestFor: 'A fast first look at what is known, unknown and assumed about a problem.',
    strengths: [
      'Quick (30 minutes) visual overview',
      'Separates facts from gaps and assumptions',
      'Good kick-off before deeper techniques',
    ],
    limitations: [
      'Covers the surface only',
      'Facts and assumptions get mixed up without firm facilitation',
      'Little guidance on what to do next',
    ],
    avoidWhen: [
      'The group already shares a detailed picture',
      'You need to generate solutions',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'starbursting', when: 'questions are the most useful output' },
      { id: 'chronologies', when: 'the sequence of events is the key to understanding' },
    ],
  },
  'cross-impact': {
    bestFor: 'Seeing how key drivers reinforce or weaken each other.',
    strengths: [
      'Reveals feedback loops and high-leverage drivers',
      'Disciplined pair-by-pair discussion',
      'Feeds scenario axes and indicators',
    ],
    limitations: [
      'Tedious beyond about 8 variables',
      'Ratings are judgement calls',
      'Hard to explain to newcomers',
    ],
    avoidWhen: [
      'Drivers have not yet been identified',
      'The audience needs a simple, quick output',
    ],
    prep: 2,
    skill: 3,
    energy: 1,
    alternatives: [
      { id: 'futures-wheel', when: 'you follow one change rather than many drivers' },
      { id: 'outside-in', when: 'you still need to find the drivers' },
    ],
  },
  'argument-mapping': {
    bestFor: 'Testing the logic behind one important claim or recommendation.',
    strengths: [
      'Makes reasoning and weak links visible',
      'Separates evidence from opinion',
      'Excellent for reviewing reports before sign-off',
    ],
    limitations: [
      'Slow; maps grow complicated quickly',
      'Requires practice to structure claims correctly',
      'Focuses on one claim at a time',
    ],
    avoidWhen: [
      'There are several rival explanations to compare',
      'The group needs creative input, not logic checks',
    ],
    prep: 2,
    skill: 3,
    energy: 1,
    alternatives: [
      { id: 'ach', when: 'you need to compare several hypotheses' },
      { id: 'self-critique', when: 'you want a broader quality check of a draft' },
    ],
  },
  chronologies: {
    bestFor: 'Understanding a situation through the order and timing of events.',
    strengths: [
      'Reveals clusters, gaps and suspicious silences',
      'Separates when things happened from when they were reported',
      'Concrete and easy to start',
    ],
    limitations: [
      'Needs good data; garbage in, garbage out',
      'Time-consuming to build in the room',
      'Patterns can be over-interpreted',
    ],
    avoidWhen: [
      'The question is about the future, not the past',
      'Events are not well documented',
    ],
    prep: 3,
    skill: 1,
    energy: 1,
    alternatives: [
      { id: 'circleboarding', when: 'you need a quick overview instead of a detailed timeline' },
      { id: 'ach', when: 'events support several explanations to compare' },
    ],
  },
  'deception-detection': {
    bestFor: 'Checking whether key information could be wrong, biased or manipulated.',
    strengths: [
      'Structured checklists catch red flags systematically',
      'Protects decisions built on a single source',
      'Useful for partner reports and due diligence',
    ],
    limitations: [
      'Can create suspicion of honest partners',
      'Needs knowledge of sources and their history',
      'Rarely proves deception; it flags risk',
    ],
    avoidWhen: [
      'There is no reason to doubt the information',
      'Partners are in the room and trust is fragile',
    ],
    prep: 2,
    skill: 3,
    energy: 1,
    alternatives: [
      { id: 'ach', when: 'you want to test “deception” as one hypothesis among others' },
      { id: 'kac', when: 'the doubt is about assumptions rather than sources' },
    ],
  },
  'structured-analogies': {
    bestFor: 'Learning from past cases without being captured by one vivid example.',
    strengths: [
      'Uses history systematically',
      'Requires equal attention to differences',
      'Grounds speculation in real cases',
    ],
    limitations: [
      'Good analogies are hard to find',
      'Needs research before the session',
      'Every case is unique; lessons may not transfer',
    ],
    avoidWhen: [
      'The situation is genuinely without precedent',
      'No one has time to prepare cases',
    ],
    prep: 3,
    skill: 2,
    energy: 1,
    alternatives: [
      { id: 'red-hat', when: 'the key question is how one actor will behave' },
      { id: 'outside-in', when: 'present forces matter more than past cases' },
    ],
  },
  'adversarial-collab': {
    bestFor: 'Two camps who disagree and need a fair way to settle it.',
    strengths: [
      'Shifts the goal from winning to finding the truth',
      'Produces agreed tests or evidence needs',
      'Builds respect between camps',
    ],
    limitations: [
      'Requires a trusted, neutral facilitator',
      'May not resolve the issue on the day',
      'Needs both camps to accept the process',
    ],
    avoidWhen: [
      'Disagreement is about values, not facts',
      'One side holds all the power to decide',
    ],
    prep: 2,
    skill: 3,
    energy: 2,
    alternatives: [
      { id: 'kaner-fishbowl', when: 'you want the whole room to understand both views' },
      { id: 'ach', when: 'evidence can be laid out and tested together' },
    ],
  },
  'delphi-method': {
    bestFor: 'Getting candid expert judgement, often before the workshop, without hierarchy.',
    strengths: [
      'Anonymity removes status and groupthink',
      'Works asynchronously across locations',
      'Highlights valuable outlier views',
    ],
    limitations: [
      'Takes days or weeks for several rounds',
      'Response rates drop each round',
      'No live debate to build on ideas',
    ],
    avoidWhen: [
      'You need results the same day',
      'Experts are few or unwilling to commit time',
    ],
    prep: 3,
    skill: 2,
    energy: 1,
    alternatives: [
      { id: 'ngt', when: 'experts are in the room and you have an hour' },
      { id: 'ls-124all', when: 'you only need wide input quickly' },
    ],
  },
  'futures-wheel': {
    bestFor: 'Exploring the knock-on effects of one change, decision or shock.',
    strengths: [
      'Reveals second- and third-order consequences',
      'Simple, visual and engaging',
      'Good for policy impact discussions',
    ],
    limitations: [
      'Can sprawl into unlikely chains',
      'No probability or priority built in',
      'One central event at a time',
    ],
    avoidWhen: [
      'Several uncertain drivers matter at once',
      'You need a quantified risk picture',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'alt-futures', when: 'two big uncertainties shape the future' },
      { id: 'bowtie', when: 'you also need causes and barriers' },
    ],
  },
  'cone-of-plausibility': {
    bestFor: 'A structured look at baseline and alternative futures in about an hour.',
    strengths: [
      'Faster than full scenario building',
      'Flipping assumptions creates credible alternatives',
      'Includes an opportunity world and a wild card',
    ],
    limitations: [
      'Baseline may anchor everything else',
      'Less vivid than four-quadrant scenarios',
      'Depends on clear driver and assumption lists',
    ],
    avoidWhen: [
      'Drivers have not been identified',
      'The audience needs rich stories to engage',
    ],
    prep: 2,
    skill: 2,
    energy: 1,
    alternatives: [
      { id: 'alt-futures', when: 'you have 90+ minutes and want rich scenarios' },
      { id: 'what-if', when: 'one specific shock is the real concern' },
    ],
  },
  bowtie: {
    bestFor: 'Mapping a key risk (or opportunity) with its causes, consequences and barriers.',
    strengths: [
      'Clear visual of prevention and recovery',
      'Links risks directly to controls and owners',
      'Familiar to risk and compliance audiences',
    ],
    limitations: [
      'One event at a time',
      'Can become a technical exercise for specialists',
      'Barriers listed are not always effective in reality',
    ],
    avoidWhen: [
      'You have not yet chosen which risk matters most',
      'The group needs creative exploration',
    ],
    prep: 2,
    skill: 2,
    energy: 1,
    alternatives: [
      { id: 'premortem', when: 'you still need to find the main risks' },
      { id: 'indicators', when: 'controls exist and you need warning signs' },
    ],
  },
  pcff: {
    bestFor: 'Quickly improving a single proposal by testing its pros and fixing its cons.',
    strengths: [
      'Corrects both over-enthusiasm and over-negativity',
      'Fast (about 35 minutes)',
      'Ends with an improved proposal, not a verdict',
    ],
    limitations: [
      'Works on one option at a time',
      'Shallow for complex, high-stakes choices',
      'Needs an honest read of the group’s mood',
    ],
    avoidWhen: [
      'Several options must be compared',
      'The proposal is not yet written down',
    ],
    prep: 1,
    skill: 1,
    energy: 1,
    alternatives: [
      { id: 'force-field', when: 'you compare several options against criteria' },
      { id: 'premortem', when: 'you want deeper failure analysis' },
    ],
  },
  'opportunities-incubator': {
    bestFor: 'Turning scenarios into concrete moves: who can act, and how.',
    strengths: [
      'Bridges foresight and action',
      'Maps actors by capability and intent',
      'Covers both seizing opportunities and blocking threats',
    ],
    limitations: [
      'Depends on good scenarios beforehand',
      'Actor mapping needs context knowledge',
      'Can produce more actions than anyone can own',
    ],
    avoidWhen: [
      'No scenario work was done earlier',
      'The group cannot commit to actions',
    ],
    prep: 2,
    skill: 2,
    energy: 2,
    alternatives: [
      { id: 'indicators', when: 'watching is enough for now' },
      { id: 'force-field', when: 'one change needs a decision and plan' },
    ],
  },
  'swot-match': {
    bestFor: 'Linking internal strengths and weaknesses to external opportunities and threats.',
    strengths: [
      'Familiar framework that everyone understands',
      'Scoring and matching avoid the usual flat list',
      'Produces strategic options, not only diagnosis',
    ],
    limitations: [
      'Lists can become generic',
      'Internal vs external categories get blurred',
      'Scores are subjective',
    ],
    avoidWhen: [
      'The organisation has done SWOT recently with little result',
      'The issue is a single, specific decision',
    ],
    prep: 1,
    skill: 1,
    energy: 1,
    alternatives: [
      { id: 'outside-in', when: 'you mainly need the external picture' },
      { id: 'force-field', when: 'a specific change needs planning' },
    ],
  },
  'team-a-team-b': {
    bestFor: 'High-stakes judgements where two strong competing cases deserve a fair hearing.',
    strengths: [
      'Builds the strongest version of each view',
      'Cross-examination exposes weak evidence',
      'Signals that dissent is valued',
    ],
    limitations: [
      'Resource-heavy: two teams plus an adjudicator',
      'Can harden positions instead of opening them',
      'Needs preparation time for both teams',
    ],
    avoidWhen: [
      'The group is small or time is short',
      'Relationships are already tense',
    ],
    prep: 3,
    skill: 3,
    energy: 2,
    alternatives: [
      { id: 'adversarial-collab', when: 'you want camps to cooperate rather than compete' },
      { id: 'self-critique', when: 'one team can audit its own view' },
    ],
  },
  'dt-hmw-crazy8s': {
    bestFor: 'Breaking verbal ruts by turning user pain points into visual, unexpected solution variations fast.',
    strengths: [
      'Visual sketching levels the room beyond articulate speakers',
      'Eight-minute clock forces teams past their first obvious idea',
      'Silent gallery dot-voting creates an instant heat map without debate',
    ],
    limitations: [
      'Some analytical participants resist sketching at first',
      'Produces rough concepts that still require validation',
      'Needs well-framed HMW prompts or sketches drift off-target',
    ],
    avoidWhen: [
      'You have not diagnosed the underlying problem yet',
      'The decision is binary or strictly policy/compliance driven',
    ],
    prep: 1,
    skill: 1,
    energy: 3,
    alternatives: [
      { id: 'cluster-brainstorming', when: 'the group prefers words over visual sketches' },
      { id: 'gs-hownowwow', when: 'you already have ideas and need to filter them' },
    ],
  },
  'dt-empathy-journey': {
    bestFor: 'Building shared ground truth around how customers, citizens, or staff actually experience a workflow end to end.',
    strengths: [
      'Unites siloed departments around one chronological reality',
      'Surfaces emotional drop-offs and backstage handoff failures',
      'Exposes where the team is guessing versus knowing',
    ],
    limitations: [
      'Turns into fiction if no real user quotes or metrics are brought in',
      'Can bog down in minor edge cases if scope is not bounded',
      'Needs a follow-up exercise to test assumptions or prioritize fixes',
    ],
    avoidWhen: [
      'The focal challenge has no clear end-user or human workflow',
      'You have less than 40 minutes on the clock',
    ],
    prep: 2,
    skill: 2,
    energy: 2,
    alternatives: [
      { id: 'hyb-journey-kac', when: 'you also need to stress-test fragile assumptions immediately' },
      { id: 'chronologies', when: 'you are reconstructing a historical incident rather than a user journey' },
    ],
  },
  'dt-assumption-experiment': {
    bestFor: 'Converting risky product, policy, or strategy bets into cheap, falsifiable 1–2 week tests before committing budget.',
    strengths: [
      'Balances Desirability, Viability, and Feasibility instead of tech-only thinking',
      'Makes leap-of-faith beliefs visually undeniable on a 2×2',
      'Ends with concrete owners, metrics, and kill/pivot thresholds',
    ],
    limitations: [
      'Teams often design mini-launches instead of cheap experiments',
      'Requires discipline to define pass/fail numbers upfront',
      'Can feel redundant if KAC was already run without narrowing options',
    ],
    avoidWhen: [
      'No concrete proposal, concept, or initiative exists yet',
      'The decision cannot be tested incrementally before launch',
    ],
    prep: 2,
    skill: 2,
    energy: 2,
    alternatives: [
      { id: 'kac', when: 'you are auditing analytical intelligence assumptions rather than product bets' },
      { id: 'premortem', when: 'you want to uncover failure scenarios rather than run field tests' },
    ],
  },
  'ls-15pct': {
    bestFor: 'Ending a workshop with immediate personal momentum instead of a list of escalations waiting on senior approval.',
    strengths: [
      'Works at any group size from 4 to 100+ with almost zero prep',
      'Shifts energy immediately from complaining to personal agency',
      'Peer coaching in trios sharpens vague intentions into Monday-morning moves',
    ],
    limitations: [
      'Does not solve systemic policy or capital allocation bottlenecks',
      'Commitments can stay trivial if coaches do not push gently',
      'Requires a 14-day follow-up buddy check to prevent fade-out',
    ],
    avoidWhen: [
      'The room needs one unified group decision rather than distributed actions',
      'Participants genuinely lack discretion until a central policy is settled',
    ],
    prep: 1,
    skill: 1,
    energy: 3,
    alternatives: [
      { id: 'hyb-triz-15pct', when: 'you first need to clear away counterproductive habits' },
      { id: 'sys-impact-effort', when: 'you need a shared team roadmap rather than individual moves' },
    ],
  },
  'ls-w3': {
    bestFor: 'Running a disciplined, blame-free debrief after a major project, incident, or complex diagnostic session.',
    strengths: [
      'Prevents premature prescriptions by separating facts from interpretations',
      'Scales effortlessly to large rooms via 1-2-4-All pacing',
      'Simple 3-question ladder that teams reuse without a facilitator',
    ],
    limitations: [
      'Participants constantly try to smuggle conclusions into the “What?” stage',
      'Can feel repetitive if the underlying data is already undisputed',
      'Needs strong timekeeping so “Now What?” is not squeezed out',
    ],
    avoidWhen: [
      'You need deep multi-hypothesis forensic testing (use ACH instead)',
      'The room has not yet had a shared experience or dataset to debrief',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'self-critique', when: 'you are auditing an analytical draft for bias and weak sources' },
      { id: 'chronologies', when: 'the exact timeline of events is still disputed' },
    ],
  },
  'sys-iceberg-loops': {
    bestFor: 'Diagnosing chronic, recurring organizational problems where quick fixes keep snapping back to the old pattern.',
    strengths: [
      'Moves blame off individuals and onto incentives, rules, and feedback loops',
      'Reveals high-leverage structural interventions instead of symptom firefighting',
      'Surfaces unspoken mental models that silently defend the status quo',
    ],
    limitations: [
      'Causal loop diagrams can grow tangled if not capped at 4–6 nodes',
      'Abstract systems language can lose practical operators if not grounded in concrete examples',
      'Requires an experienced facilitator to keep loops tight and legible',
    ],
    avoidWhen: [
      'The issue is a one-off tactical hiccup with an obvious fix',
      'You have fewer than 45 minutes and need quick prioritization',
    ],
    prep: 2,
    skill: 3,
    energy: 2,
    alternatives: [
      { id: 'cross-impact', when: 'you want a quantitative matrix of how external drivers interact' },
      { id: 'ls-triz', when: 'you want a faster, playful way to surface self-sabotaging structures' },
    ],
  },
  'gs-sailboat': {
    bestFor: 'Getting a mixed-background room rapidly aligned on goals, momentum, internal drag, and upcoming risks in plain language.',
    strengths: [
      'Visual metaphor lowers defensiveness and invites candid risk-naming',
      'Captures past/present drag and future hazards on one single canvas',
      'Very fast to explain and energizing as an opener or mid-quarter reset',
    ],
    limitations: [
      'Stays high-level unless paired with a rigorous diagnostic or barrier exercise',
      'Metaphor can feel light to skeptical executive audiences if not grounded in specifics',
      'Produces lists rather than sequenced decisions on its own',
    ],
    avoidWhen: [
      'The room already knows its risks and needs deep forensic analysis',
      'Stakeholders strongly prefer formal analytical matrices over visual metaphors',
    ],
    prep: 1,
    skill: 1,
    energy: 3,
    alternatives: [
      { id: 'hyb-sailboat-bowtie', when: 'you want to engineer real risk barriers around the top hazard' },
      { id: 'force-field', when: 'you need weighted scoring of driving vs. restraining forces' },
    ],
  },
  'sys-impact-effort': {
    bestFor: 'Turning a crowded wall of workshop ideas into a realistic, capacity-capped 30/90-day execution portfolio.',
    strengths: [
      'Relative anchoring prevents every idea from claiming “high impact, low effort”',
      'Strict Now / Next / Later caps force honest trade-offs and Not-Doing lists',
      'Clean visual artifact that leadership can act on immediately after the session',
    ],
    limitations: [
      'Impact and effort estimates are subjective unless sanity-checked by builders',
      'Can favor safe quick wins over transformative bets if used alone',
      'Breaks down if option cards are at wildly different levels of granularity',
    ],
    avoidWhen: [
      'Options have not been stress-tested or clearly defined yet',
      'You are trying to spark breakthrough novelty rather than trim scope',
    ],
    prep: 1,
    skill: 1,
    energy: 2,
    alternatives: [
      { id: 'gs-hownowwow', when: 'you want to protect original “Wow” breakthroughs alongside quick wins' },
      { id: 'ldj', when: 'you want an end-to-end 45-minute problem-to-roadmap sprint' },
    ],
  },
  'hyb-triz-15pct': {
    bestFor: 'Breaking organizational paralysis by exposing self-sabotaging habits safely and converting them into immediate personal moves.',
    strengths: [
      'Pairs TRIZ’s liberating candor with 15% Solutions’ immediate accountability',
      'Prevents cynicism by refusing to stop at naming what is broken',
      'Works brilliantly across hierarchical teams from 6 to 40 people',
    ],
    limitations: [
      'Needs disciplined pacing so TRIZ laughter does not eat up the 15% coaching phase',
      'Addresses local behaviors more directly than major capital reallocations',
      'Requires psychological safety so Phase 2 stays honest without blaming absent teams',
    ],
    avoidWhen: [
      'The problem is purely external market forecasting rather than internal habits',
      'Participants are already aligned on what to stop and just need technical risk mapping',
    ],
    prep: 1,
    skill: 2,
    energy: 3,
    alternatives: [
      { id: 'ls-triz', when: 'you only have 25 minutes to surface sacred cows' },
      { id: 'sys-iceberg-loops', when: 'you need deep structural and feedback-loop root-cause modeling' },
    ],
  },
  'hyb-journey-kac': {
    bestFor: 'Product, service, or transformation teams that need both human empathy and analytical rigor about unverified beliefs.',
    strengths: [
      'Anchors abstract KAC assumptions to specific, visible customer drop-off moments',
      'Stops Design Thinking teams from treating journey guesses as proven truth',
      'Directly outputs prioritized research questions and fragile-belief flips',
    ],
    limitations: [
      'Dense 55-minute run requires firm timeboxing between Journey and KAC phases',
      'Can overwhelm teams if more than 10 assumptions are pulled into KAC at once',
      'Needs at least a few frontline voices or real support tickets in the room',
    ],
    avoidWhen: [
      'There is no human customer, citizen, or employee journey involved',
      'You only have 30 minutes (run standalone KAC or Journey instead)',
    ],
    prep: 2,
    skill: 2,
    energy: 2,
    alternatives: [
      { id: 'dt-empathy-journey', when: 'you only need shared journey alignment before ideation' },
      { id: 'kac', when: 'the assumptions are macro-strategic rather than user-experience driven' },
    ],
  },
  'hyb-sailboat-bowtie': {
    bestFor: 'Moving a mixed operational and leadership group seamlessly from accessible visual risk-scanning to engineered risk barriers.',
    strengths: [
      'Uses Sailboat’s plain language to invite everyone in, then applies Bowtie rigor where it counts',
      'Focuses energy on the single hull-breaching hazard rather than shallow checklists',
      'Produces explicit preventive controls, recovery playbooks, and gap owners',
    ],
    limitations: [
      'Only goes deep on 1–2 top hazards in a single 50-minute block',
      'Requires firm facilitation to convert vague “be careful” notes into real barriers',
      'Visual transition from metaphor to formal Bowtie needs clear framing',
    ],
    avoidWhen: [
      'The hazard is already well-defined and you can jump straight into standalone Bowtie',
      'You are diagnosing a past failure rather than safeguarding a future plan',
    ],
    prep: 2,
    skill: 2,
    energy: 3,
    alternatives: [
      { id: 'bowtie', when: 'the central risk event is already agreed upon' },
      { id: 'hyb-hmw-premortem', when: 'you want creative plan redesigns rather than barrier controls' },
    ],
  },
  'hyb-worldcafe-ach': {
    bestFor: 'Large cross-functional groups (10–36 people) that need to test competing explanations without silo dominance or groupthink.',
    strengths: [
      'Solves ACH’s biggest weakness—getting rich cross-silo disconfirming evidence from large rooms',
      'Rotating café rounds cross-pollinate frontline and analytical facts before scoring',
      'Live ACH scoring in plenary creates transparent, auditable convergence',
    ],
    limitations: [
      'Requires 70 minutes and careful table-host orchestration',
      'Café tables can drift into storytelling unless prompted for disconfirming evidence',
      'Scoring in plenary must stay capped at 6–8 diagnostic rows to hold energy',
    ],
    avoidWhen: [
      'You have fewer than 8 people (run standalone ACH directly)',
      'You do not have distinct competing explanations to evaluate',
    ],
    prep: 3,
    skill: 3,
    energy: 3,
    alternatives: [
      { id: 'ach', when: 'the group is small (4–10) and evidence is already on the table' },
      { id: 'world-cafe', when: 'you are exploring broad themes rather than falsifying rival hypotheses' },
    ],
  },
  'hyb-hmw-premortem': {
    bestFor: 'Stress-testing an ambitious strategy or launch plan and immediately redesigning its weaknesses into strengths.',
    strengths: [
      'Transforms Premortem’s critical energy into constructive Design Thinking invention',
      'Prevents “risk theater” by demanding structural plan patches and early signposts',
      'Keeps plan sponsors engaged instead of defensive',
    ],
    limitations: [
      'Needs 50 minutes so redesign sub-teams have time beyond listing failures',
      'Sub-teams can default to generic “more comms/training” unless pushed to redesign',
      'Works best when a concrete draft plan already exists',
    ],
    avoidWhen: [
      'You do not have a draft plan or initiative yet',
      'You only need a 20-minute quick risk check before a minor release',
    ],
    prep: 1,
    skill: 2,
    energy: 3,
    alternatives: [
      { id: 'premortem', when: 'you have less time and only need a prioritized risk & signpost list' },
      { id: 'dt-assumption-experiment', when: 'you want to test market demand before redesigning execution' },
    ],
  },
  'hyb-fishbowl-gradients': {
    bestFor: 'Politically tense or multi-stakeholder rooms where silent reservations would otherwise sabotage execution after the meeting.',
    strengths: [
      'Fishbowl makes competing stakeholder realities heard before anyone votes',
      'Simultaneous 1–5 Gradients voting exposes hidden 4s and 5s honestly',
      'Closes with targeted proposal edits and 48-hour 15% commitments',
    ],
    limitations: [
      'Demands calm, neutral facilitation to keep the inner circle respectful',
      'Requires an explicit decision rule declared before the poll',
      'Needs at least 10 participants for the Fishbowl dynamic to shine',
    ],
    avoidWhen: [
      'The decision is already non-negotiable (polling creates cynicism)',
      'The group is tiny (4–6 people can use PCFF + Gradients directly)',
    ],
    prep: 2,
    skill: 3,
    energy: 2,
    alternatives: [
      { id: 'kaner-gradients', when: 'the discussion already happened and you just need a 15-minute alignment check' },
      { id: 'adversarial-collab', when: 'two technical camps are deadlocked over facts rather than stakeholder buy-in' },
    ],
  },
};

export function getInsight(techId: string): TechniqueInsight | undefined {
  return TECHNIQUE_INSIGHTS[techId];
}
