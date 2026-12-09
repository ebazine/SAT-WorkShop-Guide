import type { TechniqueGuide } from '../../types/workshop';

/**
 * Extensive descriptions, sequencing roles, and full-fledged worked examples
 * for the first 16 core Structured Analytic Techniques (SATs).
 */
export const SAT_CORE_GUIDES: Record<string, TechniqueGuide> = {
  'cluster-brainstorming': {
    overview:
      'Cluster Brainstorming splits idea generation into two strict cognitive phases—silent individual writing followed by visual affinity grouping—to defeat the production blocking and early anchoring that ruin traditional verbal brainstorming. When people speak aloud first, the first two vocal participants anchor the entire group’s memory retrieval; silent card writing forces every brain in the room to pull from its own distinct mental model simultaneously.\n\nIn the second phase, posting and silently grouping cards turns a room of competing opinions into a shared external memory on the wall. Naming clusters and scanning for conspicuously empty categories exposes blind spots before the group commits to hypotheses or scenarios.',
    whenToUse:
      'Use early in a workshop whenever you need a broad, unbiased inventory of drivers, risks, hypotheses, or options from 5–15 cross-functional stakeholders. It delivers labeled affinity themes and a dot-voted priority shortlist that feeds cleanly into Key Assumptions Check, ACH, or 2×2 Alternative Futures.',
    sequence: {
      position: 'Early Divergent · Broad Mapping',
      upstream: ['ls-124all', 'starbursting', 'circleboarding'],
      downstream: ['kac', 'ach', 'alt-futures', 'gs-hownowwow'],
      handoffNote: 'Take the top 3–5 dot-voted clusters as your candidate drivers for Alternative Futures, candidate hypotheses for ACH, or assumptions to audit in KAC.',
    },
    workedExample: {
      title: 'Regional Hospital Network — Emergency Department Wait-Time Surge',
      context: 'A 4-hospital regional health system saw average ER boarding times climb 41% over two quarters. Clinical leads blamed staffing shortages while IT blamed triage software and operations blamed discharge bottlenecks.',
      focalQuestion: 'What distinct operational, clinical, and external forces are driving our ER boarding surge over the past 6 months?',
      roomSetup: '11 participants (ER nurses, hospitalists, bed-flow manager, IT analyst, social worker), 40 minutes, 4-meter whiteboard wall with thick black markers.',
      artifactTitle: 'Wall Affinity Clusters & Dotmocracy Top 3 (64 Raw Cards → 6 Themes)',
      walkthrough: [
        { label: 'Cluster A · Downstream Discharge Friction (14 dots)', content: '“Post-acute rehab beds closed Fridays”, “Discharge summaries signed 4 hrs late”, “No evening transport vouchers”, “Family pickup delays after 17:00”.' },
        { label: 'Cluster B · Diagnostic & Lab Turnaround (9 dots)', content: '“CT contrast orders batched hourly”, “Night-shift radiology handoff gap”, “Repeat blood draws from unlabeled tubes”.' },
        { label: 'Cluster C · Primary-Care Spillover (6 dots)', content: '“Two local clinics cut walk-in hours”, “Uninsured patients using ER for chronic refills”, “Flu-season pediatric spike”.' },
        { label: 'Empty Category Check (Surprised the Room)', content: 'Facilitator asked “What is missing?” — zero cards mentioned ambulance diversion agreements with neighboring counties, revealing a major external driver.' },
      ],
      outcome: 'Instead of reflexively buying new triage software, the team saw 55% of cards clustered in downstream discharge friction and launched KAC + ACH on discharge delays vs. intake volume.',
    },
  },
  starbursting: {
    overview:
      'Starbursting deliberately bans answers and solutions so a team can map the full perimeter of what it does not yet know. Built around a six-pointed star—Who, What, Where, When, Why, and How—it exploits the fact that humans instinctively leap to premature closure when confronting ambiguity.\n\nBy forcing participants to populate all six interrogative points, Starbursting exposes asymmetrical curiosity: engineering teams often over-populate “How?” while leaving “Who is harmed?” or “Why now?” dangerously bare. The resulting prioritized question backlog becomes the research charter for the rest of the workshop.',
    whenToUse:
      'Deploy right at the start of an unfamiliar initiative, M&A diligence, policy launch, or ambiguous crisis when stakeholders are arguing over solutions before agreeing on what questions actually matter. Deliverable: a dot-voted list of 5–7 critical intelligence or discovery questions.',
    sequence: {
      position: 'Early Divergent · Question Framing',
      upstream: ['ls-124all', 'circleboarding'],
      downstream: ['kac', 'outside-in', 'dt-empathy-journey', 'indicators'],
      handoffNote: 'Turn the top 5 dot-voted questions into focal prompts for KAC, user interviews, or monitoring indicators.',
    },
    workedExample: {
      title: 'European Fintech — Launching Small-Business Credit in Poland',
      context: 'Leadership wanted to launch automated SME working-capital loans in a new EU market within 9 months, but product, risk, and legal teams had wildly different pictures of local requirements.',
      focalQuestion: 'What critical questions must we answer before committing €4M to launch SME credit in Poland?',
      roomSetup: '9 participants (Country GM, Credit Risk, Legal, Product, Growth), 35 minutes, large flipchart with 6-pointed star.',
      artifactTitle: '6-Point Starburst Wall (48 Questions → Top 4 Priorities)',
      walkthrough: [
        { label: 'WHO? (Thinnest at min 10 → Pushed)', content: '“Who actually signs loan guarantees in family-owned Polish SMEs—founder or accountant?” · “Which incumbent bank loses the most share?”' },
        { label: 'WHAT? & HOW?', content: '“What local credit bureau APIs expose real-time VAT delinquency?” · “How do fraud rings exploit newly registered sp. z o.o. entities?”' },
        { label: 'WHEN? & WHERE?', content: '“When in the quarterly tax cycle do SMEs face peak cash crunches?” · “Where do regional trade chambers influence trust more than digital ads?”' },
        { label: 'WHY? (Highest Voted)', content: '“Why have two well-funded digital lenders exited Polish SME credit since 2023?” (7 dots — became #1 pre-launch research sprint).' },
      ],
      outcome: 'The team uncovered that local accountants—not founders—gatekeep 60% of SME credit choices and commissioned a 10-day diligence study on the two exited competitors before finalizing product scope.',
    },
  },
  kac: {
    overview:
      'Key Assumptions Check (KAC) is one of the highest-return Structured Analytic Techniques in Richards Heuer and Randolph Pherson’s canon. Every strategic plan, forecast, or diagnosis rests on an invisible scaffold of unspoken beliefs that everyone treats as settled fact; when one load-bearing assumption quietly breaks, the entire conclusion collapses.\n\nKAC works by making hidden premises explicit on the wall, demanding concrete evidence for each, rating every belief as Solid, Caveated, or Fragile, and then forcing the room to articulate “What if the opposite were true?” That single inversion breaks confirmation bias and immediately points to early warning signposts.',
    whenToUse:
      'Run KAC immediately after framing a problem or whenever a group converges suspiciously fast around one narrative or business case. It outputs an audited assumption register (Solid / Caveated / Fragile) plus opposite-world triggers that feed directly into ACH, Premortem, or Indicators.',
    sequence: {
      position: 'Groan Zone · Belief Audit',
      upstream: ['starbursting', 'cluster-brainstorming', 'dt-empathy-journey'],
      downstream: ['ach', 'premortem', 'dt-assumption-experiment', 'indicators'],
      handoffNote: 'Promote every “Fragile” assumption into a competing hypothesis for ACH, a validation test in Experiment Canvas, or a red-flag indicator to monitor.',
    },
    workedExample: {
      title: 'B2B SaaS Enterprise Pricing Migration',
      context: 'A SaaS company planned to retire legacy seat-based pricing and move 1,400 mid-market customers to usage-based billing to lift net revenue retention by 12%.',
      focalQuestion: 'What unspoken assumptions must hold true for our usage-based pricing shift to grow net revenue without triggering >5% churn?',
      roomSetup: '8 participants (CFO, VP Product, Customer Success Lead, 2 Account Execs, RevOps), 45 minutes, Studio Live KAC Board.',
      artifactTitle: 'Audited Key Assumptions Table (9 Surfaced → 3 Fragile)',
      walkthrough: [
        { label: 'SOLID · Procurement Predictability', content: '“Customers can audit usage monthly in-app.” — Evidence: Telemetry dashboard already live for 94% of accounts.' },
        { label: 'CAVEATED · Sales Compensation Alignment', content: '“AEs will prioritize usage expansion over upfront seat discounts.” — Caveat: Current comp plan still pays 80% on Year-1 booked seats.' },
        { label: 'FRAGILE · CFO Budget Tolerance', content: '“Mid-market CFOs prefer variable bills tied to volume.” — Opposite: CFOs get penalized for budget variance and will defect to a fixed-price rival.' },
        { label: 'FRAGILE · Self-Serve Usage Growth', content: '“Accounts naturally expand API calls 20% YoY.” — Opposite: 62% of accounts hit a flat usage plateau after month 4 unless onboarded to Module B.' },
      ],
      outcome: 'Leadership paused the full cutover, redesigned the offer into “Committed Base Tier + Predictable Burst Packs” to neutralize CFO variance fears, and piloted it with 40 accounts first.',
    },
  },
  ach: {
    overview:
      'Analysis of Competing Hypotheses (ACH) counters the human brain’s deepest analytical flaw: confirmation bias. In normal debate, people pick their favorite explanation first and collect confirming anecdotes while explaining away inconvenient facts. Developed by Richards Heuer for intelligence analysis, ACH forces the exact opposite procedure.\n\nInstead of proving a pet theory, the group builds an explicit matrix of mutually exclusive hypotheses across columns and diagnostic evidence down rows, then scores horizontally to hunt for INCONSISTENCIES (red minuses). The winning explanation is not the one with the most supporting stories—it is the one that survives falsification with the fewest serious contradictions, verified by a sensitivity check.',
    whenToUse:
      'Use ACH when stakes are high, evidence is incomplete or conflicting, and factions are entrenched around rival explanations (incident root cause, competitive move, churn drop, fraud investigation). Deliverable: a transparent, auditable scoring matrix, surviving hypothesis, and prioritized intelligence gaps.',
    sequence: {
      position: 'Groan Zone · Forensic Diagnosis',
      upstream: ['kac', 'chronologies', 'cluster-brainstorming', 'world-cafe'],
      downstream: ['self-critique', 'indicators', 'pcff', 'ls-w3'],
      handoffNote: 'Turn the top 2–3 decisive evidence gaps from ACH into urgent research tasks or ongoing Indicators, and audit the winning explanation with Self-Critique.',
    },
    workedExample: {
      title: 'Industrial Robotics Maker — Sudden 28% Drop in Q3 European Deals',
      context: 'Sales blamed a new Chinese low-cost competitor; Engineering blamed a firmware bug from June; Finance blamed macro CapEx freezes.',
      focalQuestion: 'What is the primary driver behind our 28% Q3 European win-rate collapse?',
      roomSetup: '7 participants (EU Sales Director, Field Engineering, Product Marketing, Finance, Deal Desk), 60 minutes, Studio Live ACH Board.',
      artifactTitle: 'ACH Inconsistency Matrix (4 Hypotheses × 6 Diagnostic Evidence Rows)',
      walkthrough: [
        { label: 'Hypotheses Evaluated', content: 'H1: Low-cost rival undercutting price · H2: June firmware reliability scare · H3: Macro EU CapEx freeze · H4: New 6-step legal/compliance contract slowing closes.' },
        { label: 'E1 · Lost-deal buyers bought a rival within 30 days (not delayed)', content: 'H1: + | H2: 0 | H3: −− (contradicts CapEx freeze) | H4: −' },
        { label: 'E2 · Win rate dropped equally in segments where low-cost rival has ZERO product', content: 'H1: −− (strongly falsifies price rival) | H2: 0 | H3: 0 | H4: +' },
        { label: 'E3 · Average legal redline cycle jumped from 14 to 49 days after July template change', content: 'H1: 0 | H2: 0 | H3: 0 | H4: ++ · Penalty Totals: H4 (−0) leads over H2 (−2), H1 (−3), H3 (−4).' },
      ],
      outcome: 'Sensitivity check confirmed H4 survived even if E3 was discounted; General Counsel immediately restored a 2-page fast-track MSA for deals under €250k, recovering win rate within 6 weeks.',
    },
  },
  'outside-in': {
    overview:
      'Outside-In Thinking forces an executive or project team to step outside its internal org chart and scan the macro forces that could reshape its environment regardless of how well the team executes internally. Most strategic plans fail not from internal incompetence, but from exogenous shifts—regulatory rulings, supplier consolidation, demographic turns, or platform policy changes—that were invisible from inside the building.\n\nThe exercise systematically sweeps six external domains (STEEP + Competitive/Partner ecosystem), separates factors the organization can influence from uncontrollable boundary conditions, and surfaces the high-uncertainty forces that belong on a scenario grid.',
    whenToUse:
      'Run Outside-In early in annual strategy offsites, market entry planning, or 3–5 year foresight workshops whenever a group is overly fixated on internal operational tweaks. Deliverable: a prioritized map of external driving forces ranked by impact and uncertainty.',
    sequence: {
      position: 'Early Divergent · Macro Context Scan',
      upstream: ['starbursting', 'ls-124all'],
      downstream: ['cross-impact', 'alt-futures', 'cone-of-plausibility', 'swot-match'],
      handoffNote: 'Carry the top 2 highest-impact, highest-uncertainty external forces directly onto the X and Y axes of 2×2 Alternative Futures.',
    },
    workedExample: {
      title: 'National Rail Logistics Operator — 5-Year Freight Strategy',
      context: 'Internal planning focused solely on locomotive maintenance efficiency while ignoring looming EU carbon pricing and autonomous electric trucking pilots.',
      focalQuestion: 'What external forces outside our direct control could fundamentally reshape European intermodal rail demand by 2030?',
      roomSetup: '12 participants (Strategy, Operations, Regulatory Affairs, Commercial, Sustainability), 45 minutes, 6 STEEP+E flipcharts.',
      artifactTitle: 'External Forces Scan (38 Forces → Top 3 Critical Uncertainties)',
      walkthrough: [
        { label: 'Regulatory / Environmental (High Impact, High Certainty)', content: 'EU ETS2 road-freight carbon surcharges taking full effect in 2027—predictable tailwind for electrified rail.' },
        { label: 'Technology (High Impact, High Uncertainty)', content: 'Pace of megawatt-charging highway corridors enabling long-haul e-trucks to undercut short-haul rail (<500 km).' },
        { label: 'Geopolitical / Supply Chain (High Impact, High Uncertainty)', content: 'Nearshoring of Eastern European battery/auto supply chains shifting freight corridors north-south vs. east-west.' },
        { label: 'Control Split', content: 'Separated 2 uncontrollable macro shifts (ETS2, e-truck battery cost) from 1 influenceable lever (joint lobbying for cross-border signaling standards).' },
      ],
      outcome: 'The top two high-impact uncertainties—e-truck parity speed and corridor nearshoring—became the exact X/Y axes for the afternoon 2×2 Alternative Futures exercise.',
    },
  },
  'red-hat': {
    overview:
      'Red Hat Analysis (also known as Red Teaming the adversary or stakeholder) combats mirror imaging—the subtle assumption that competitors, regulators, customers, or adversaries share your values, constraints, and definition of rationality. When teams predict “they would never do X because it would hurt their margins,” they are usually projecting their own corporate playbook onto someone playing a different game.\n\nBy putting participants physically into the first-person persona (“I am the rival CEO / union leader / regulator, and here is how I win against you”), the technique unlocks visceral strategic insight that third-person analysis misses.',
    whenToUse:
      'Use before major competitive launches, pricing moves, labor/partner negotiations, regulatory filings, or security planning whenever your strategy depends on how an external actor will react. Deliverable: a realistic playbook of counter-moves and defensive adaptations.',
    sequence: {
      position: 'Groan Zone · Perspective Inversion',
      upstream: ['outside-in', 'kac'],
      downstream: ['premortem', 'bowtie', 'indicators', 'pcff'],
      handoffNote: 'Convert the Red Hat’s 2–3 nastiest counter-moves directly into Premortem failure triggers or early warning Indicators.',
    },
    workedExample: {
      title: 'Mid-Size Telecom — Launching Unlimited No-Contract 5G Home Broadband',
      context: 'Management assumed the dominant cable incumbent would protect its high ARPU and ignore a regional wireless challenger for at least 18 months.',
      focalQuestion: 'Speaking as the incumbent Cable CEO, how do we crush this wireless entrant before it reaches 5% market share?',
      roomSetup: '8 participants split into two Red Hat cells (Incumbent CEO/CFO cell + Municipal Regulator cell), 50 minutes.',
      artifactTitle: 'First-Person Adversary Playbook (“How I Beat You in 90 Days”)',
      walkthrough: [
        { label: 'Red Move 1 · Targeted Street-Level Winback', content: '“I will NOT cut prices nationally. I will geo-fence only the 14 zip codes where your 5G towers go live and offer 24-month gigabit locks at $39.”' },
        { label: 'Red Move 2 · Spectrum & HOA Friction', content: '“My local franchise attorneys will push apartment HOAs on exclusive wiring agreements and highlight peak-evening wireless throttling.”' },
        { label: 'Red Move 3 · Bundle Lock-In', content: '“I’ll bundle free mobile lines for any broadband household that renews before Q4, doubling your customer acquisition cost.”' },
        { label: 'Mirror-Imaging Blind Spot Exposed', content: 'The challenger had modeled a slow national price cut rather than hyper-local zip-code retaliation.' },
      ],
      outcome: 'The telecom redesigned its launch around multi-dwelling building partnerships before turning on tower ads and added a weekly zip-code promo scraper to its Indicators board.',
    },
  },
  premortem: {
    overview:
      'Conceived by cognitive psychologist Gary Klein, Premortem Analysis uses “prospective hindsight” to overcome overconfidence and social pressure to support a leader’s plan. Research shows that imagining a future event has ALREADY occurred increases a group’s ability to identify genuine causes by roughly 30% compared to asking “what might go wrong?”\n\nIn a Premortem, the facilitator announces that it is 18 months in the future and the plan has failed catastrophically. Because failure is stipulated as fact rather than a disloyal critique of the sponsor, silent skeptics gain psychological permission to name operational, cultural, and technical landmines—complete with fragility ratings, preventive fixes, and early signposts.',
    whenToUse:
      'Run a Premortem right before locking budget, signing off a launch plan, or kicking off a high-stakes transformation. Deliverable: a dot-voted risk register sorted by fragility (Catastrophic / Major / Minor) with concrete fixes and signposts.',
    sequence: {
      position: 'Convergent · Stress-Testing the Plan',
      upstream: ['gs-hownowwow', 'alt-futures', 'force-field', 'kac'],
      downstream: ['bowtie', 'indicators', 'hyb-hmw-premortem', 'kaner-gradients'],
      handoffNote: 'Send the #1 Catastrophic failure mode to Bowtie Analysis for barrier engineering, and copy every early signpost into the Indicators Tracker.',
    },
    workedExample: {
      title: 'Global Manufacturer — ERP Cutover Across 6 European Plants',
      context: 'An 18-month SAP migration had passed executive steering committee reviews with “all green” status, yet plant managers looked tense in hallways.',
      focalQuestion: 'It is October next year and our 6-plant ERP cutover halted shipments for 3 weeks and cost €18M. Why did it fail?',
      roomSetup: '14 participants (IT Architects, Plant Supervisors, Supply Chain, Warehouse Leads), 45 minutes, Studio Live Premortem Board.',
      artifactTitle: 'Premortem Fragility & Fix Register (29 Cards → Top 3 Catastrophic)',
      walkthrough: [
        { label: 'CATASTROPHIC (11 dots) · Dirty Legacy BOM Data', content: 'Cause: “30% of local bill-of-material substitutions live on paper clipboards, not ERP.” · Fix: 4-week floor audit + shadow run at Plant 1 first. · Signpost: >3% inventory variance in dry run.' },
        { label: 'CATASTROPHIC (9 dots) · Big-Bang Weekend Overload', content: 'Cause: “Cutting over all 6 plants in one weekend swamped the 8-person hypercare desk.” · Fix: Stagger into Wave 1 (1 plant) + Wave 2 (5 plants 6 weeks later).' },
        { label: 'MAJOR (6 dots) · Barcode Label Printer Mismatch', content: 'Cause: “Customs export labels failed on older warehouse printers at 04:00 Monday.” · Fix: End-to-end physical print test at every loading bay 21 days pre-cutover.' },
        { label: 'Room Shift', content: 'Plant supervisors who had stayed silent in green-light meetings wrote 70% of the top-voted cards during the 8-minute silent write.' },
      ],
      outcome: 'The steering committee cancelled the big-bang weekend in favor of a staged Wave-1 pilot, preventing a live shutdown when the dry run actually caught 1,400 unrecorded BOM variants.',
    },
  },
  'what-if': {
    overview:
      'What-If Analysis deliberately breaks linear, extrapolation-based thinking by forcing a team to take a low-probability, high-impact shock seriously—skipping endless debate over whether the shock is “likely” and working backward from the assumption that it has already struck.\n\nBy chaining first-, second-, and third-order consequences, the room discovers hidden dependencies and brittle single points of failure that normal risk matrices dismiss as “1% probability.” It then defines low-cost hedges and trigger indicators so the organization can move faster than competitors if the shock ever materializes.',
    whenToUse:
      'Deploy when leadership says “that’ll never happen” about a major regulatory, geopolitical, technological, or supplier shock, or when a strategy assumes uninterrupted stability. Deliverable: a consequence chain, early indicators, and pre-staged contingency playbook.',
    sequence: {
      position: 'Groan / Foresight · Shock Simulation',
      upstream: ['outside-in', 'kac'],
      downstream: ['bowtie', 'indicators', 'alt-futures'],
      handoffNote: 'Turn the sharpest first-order trigger into a live Indicator and use Bowtie Analysis if the shock requires engineered containment barriers.',
    },
    workedExample: {
      title: 'Cloud Payments Startup — What If Our Primary Sponsor Bank Freezes Onboarding?',
      context: 'The startup processed 85% of merchant volume through one partner bank and considered a backup bank “too expensive for this year.”',
      focalQuestion: 'What if our primary sponsor bank receives a regulatory consent order next quarter and pauses all new merchant onboarding for 12 months?',
      roomSetup: '7 participants (CEO, CTO, Compliance, Partnerships, Finance), 45 minutes.',
      artifactTitle: 'What-If Shock Chain & Contingency Hedges',
      walkthrough: [
        { label: 'Immediate (Days 1–30)', content: 'New merchant sign-ups stall 100%; $4.2M pipeline freezes; existing merchants panic over settlement rumor.' },
        { label: 'Second-Order (Months 2–4)', content: 'Series B investors pause term sheet; sales team attrition spikes; backup bank integration takes 6 months because API is tightly coupled.' },
        { label: 'Pre-Staged Low-Cost Hedge', content: 'Abstract payment-rail adapter layer now (3 engineering sprints) and sign a dormant “warm standby” agreement with Bank B.' },
        { label: 'Early Warning Indicator', content: 'Track sponsor bank’s public FDIC/OCC filings, compliance executive turnover, and SLA review delays exceeding 10 business days.' },
      ],
      outcome: 'CTO prioritized the 3-sprint bank-abstraction layer in Q2; when the sponsor bank actually tightened onboarding quotas 8 months later, the startup shifted volume to Bank B in 11 days.',
    },
  },
  'self-critique': {
    overview:
      'Structured Self-Critique is a disciplined quality-assurance audit designed to catch analytical blind spots, thin sourcing, and groupthink right before a major recommendation goes to senior decision-makers. Rather than casually asking “does everyone feel good about this?”, the facilitator guides the authors through a systematic interrogation of their own reasoning.\n\nParticipants hunt for their single weakest link, check whether alternative explanations received fair treatment, test how sensitive the conclusion is to one or two key sources, and identify what new information would force them to reverse course.',
    whenToUse:
      'Run near the end of an analytical workshop or before submitting a board memo, investment thesis, or intelligence assessment. Deliverable: a hardened recommendation with explicit confidence levels, caveats, and “what would change our mind” tripwires.',
    sequence: {
      position: 'Convergent · Analytical QA',
      upstream: ['ach', 'argument-mapping', 'team-a-team-b', 'pcff'],
      downstream: ['indicators', 'kaner-gradients', 'ls-w3'],
      handoffNote: 'Publish the “what would change our mind” tripwires directly to the Indicators Tracker and share the calibrated confidence level before final Gradients sign-off.',
    },
    workedExample: {
      title: 'Private Equity Deal Team — Final Investment Memo Audit',
      context: 'After 6 weeks of diligence on a logistics software target, the 6-person deal team was unanimously enthusiastic and ready to present a $120M bid to the Investment Committee.',
      focalQuestion: 'Where is our investment thesis most vulnerable to confirmation bias, stale data, or hidden single-source dependence?',
      roomSetup: '6 deal-team members + 1 neutral colleague acting as facilitator, 40 minutes.',
      artifactTitle: 'Self-Critique Vulnerability Audit (4 Findings)',
      walkthrough: [
        { label: 'Source Concentration Check', content: 'Discovered 75% of our “high customer stickiness” evidence came from 5 reference customers hand-picked by the seller.' },
        { label: 'Missing Disconfirming Inquiry', content: 'Zero interviews had been conducted with churned customers from the past 18 months.' },
        { label: 'Critical Assumption Dependency', content: 'IRR drops from 24% to 11% if gross margin expansion from AI routing slips by just 12 months.' },
        { label: 'Reversal Tripwire (“Change Our Mind”)', content: 'If blind calls with 8 non-reference customers show NPS < 20 or upcoming RFPs, reduce valuation multiple by 2.5× or walk away.' },
      ],
      outcome: 'The team delayed IC by 5 days to run 10 blind customer calls, uncovered an unannounced churn risk at two top-10 accounts, and negotiated a $14M earn-out protection clause.',
    },
  },
  'alt-futures': {
    overview:
      'Multiple Scenarios Generation (the classic 2×2 Alternative Futures matrix) replaces fragile single-point forecasting with structured preparation across four genuinely plausible worlds. Rather than trying to guess the future accurately, the group selects the two most impactful AND most uncertain driving forces, crosses them as perpendicular axes, and brings each resulting quadrant to life as a vivid, internally consistent world.\n\nThe strategic payoff happens after the four worlds are named: the team extracts “no-regret moves” (robust actions that pay off in ALL four worlds) alongside “contingent bets” linked to early signposts that reveal which world is actually unfolding.',
    whenToUse:
      'Ideal for 3–10 year strategy workshops, capital allocation under high macro uncertainty, or policy design where predicting one future is irresponsible. Deliverable: four named scenario narratives, a shared no-regret action core, and scenario-specific signposts.',
    sequence: {
      position: 'Convergent / Foresight · Scenario Strategy',
      upstream: ['outside-in', 'cross-impact', 'cluster-brainstorming'],
      downstream: ['opportunities-incubator', 'indicators', 'premortem', 'force-field'],
      handoffNote: 'Feed every scenario’s early warning signposts into the Indicators Board and test your no-regret moves with Premortem or Opportunities Incubator.',
    },
    workedExample: {
      title: 'University System — 2032 Enrollment & Campus Strategy',
      context: 'Trustees faced colliding uncertainties around AI-driven credential disruption and declining national high-school demographics.',
      focalQuestion: 'What four plausible higher-education worlds could we face by 2032, and what moves win across all of them?',
      roomSetup: '16 participants (4 breakout tables of 4, one quadrant per table), 80 minutes, Studio Live Futures Board.',
      artifactTitle: '2×2 Scenario Matrix (Axes: Employer Degree Requirement × Public Tuition Funding)',
      walkthrough: [
        { label: 'World A · “Guild Renaissance” (Skills-First + Tight Funding)', content: 'Employers drop 4-year degree filters; modular micro-credentials and apprenticeships boom; residential campuses shrink 30%.' },
        { label: 'World B · “Ivory Fortress” (Degree-Required + Strong Funding)', content: 'Accredited residential degrees remain the gold gatekeeper; competition shifts to prestige, research grants, and student amenities.' },
        { label: 'World C · “AI Tutor Commodity” (Skills-First + Strong Public Stipends)', content: 'Government lifelong-learning vouchers flood low-cost online AI providers; human mentorship becomes the sole differentiator.' },
        { label: 'No-Regret Core (Wins in All 4 Worlds)', content: '1) Modularize existing courses into stackable certificates · 2) Invest in employer co-op placement · 3) Convert underused dorm wing into flexible mixed-use partner space.' },
      ],
      outcome: 'The Board stopped arguing over a single enrollment forecast, paused a $45M single-use dormitory build, and funded the modular credential architecture plus 6 quarterly signposts.',
    },
  },
  indicators: {
    overview:
      'Indicators & Signposts turns static workshop conclusions into a living early-warning radar. Even brilliant scenario plans and premortems fail if no one notices the world shifting until it is too late to pivot—a phenomenon intelligence analysts call “creeping normality.”\n\nParticipants define concrete, observable, time-bound signals (things a camera, financial report, or telemetry feed can unambiguously verify) for each competing hypothesis or scenario, assign an explicit owner and review cadence, and pre-commit to the trigger action that fires the moment the signpost flips from Watching to Triggered.',
    whenToUse:
      'Deploy in the Closure phase of almost every strategy, foresight, or risk workshop so the room leaves with operational governance rather than a dusty slide deck. Deliverable: an owned Signpost Tracker with status, cadence, and pre-agreed trigger actions.',
    sequence: {
      position: 'Closure · Living Governance & Monitoring',
      upstream: ['alt-futures', 'premortem', 'ach', 'bowtie', 'cone-of-plausibility'],
      downstream: ['kaner-gradients', 'ls-15pct'],
      handoffNote: 'Verify commitment to the trigger thresholds using Gradients of Agreement and assign each owner’s first 15% check-in date.',
    },
    workedExample: {
      title: 'Renewable Utility — Battery Supply Chain Early-Warning Radar',
      context: 'Following a 2×2 Futures and Premortem workshop on grid-scale storage expansion, leadership needed concrete triggers to decide whether to lock a 3-year sodium-ion supplier contract.',
      focalQuestion: 'What observable signposts over the next 12 months will tell us early if lithium prices or tariff rules are breaking our baseline plan?',
      roomSetup: '8 participants (Procurement, Grid Engineering, Regulatory, Finance), 35 minutes, Studio Live Indicators Board.',
      artifactTitle: 'Active Signpost Radar (4 Owned Indicators)',
      walkthrough: [
        { label: 'SIGNAL 1 (Emerging) · Spot LFP Cell Price > $82/kWh for 30 days', content: 'Owner: Procurement Lead (Bi-weekly) · Trigger Action: Activate pre-negotiated sodium-ion option for 25% of Q4 projects.' },
        { label: 'SIGNAL 2 (Watching) · EU Customs Tariff Draft Adds >12% Duty on Imported Packs', content: 'Owner: Regulatory Affairs (Monthly) · Trigger Action: Accelerate domestic assembly RFP with Polish partner.' },
        { label: 'SIGNAL 3 (Watching) · Interconnection Queue Wait Exceeds 18 Months in 2+ Regions', content: 'Owner: Grid Ops (Monthly) · Trigger Action: Reallocate CapEx to co-located brownfield substation sites.' },
        { label: 'Audit Check (Diagnosticity)', content: 'Rejected vague indicator “market sentiment cools” and replaced it with hard numeric thresholds tied to named owners.' },
      ],
      outcome: 'Three months later, Signal 1 crossed $84/kWh for 30 days; because the trigger action was pre-approved in the workshop, Procurement executed the hedge in 48 hours without a crisis meeting.',
    },
  },
  'force-field': {
    overview:
      'Created by social psychologist Kurt Lewin, Force Field Analysis models any organizational change as a dynamic equilibrium held in place by opposing forces: Driving Forces pushing toward the desired state and Restraining Forces resisting it. Most teams reflexively try to “push harder” on driving forces (more memos, higher targets), which ironically triggers equal and opposite resistance.\n\nBy listing and scoring both sides on a 1–5 scale, teams discover that weakening one high-scoring restraining force (like a misaligned bonus rule or clunky approval gate) moves the system far faster and with less burnout than piling on new pressure.',
    whenToUse:
      'Use when a clear change direction is agreed in principle but implementation keeps stalling, or when deciding whether a proposed transformation is feasible before launch. Deliverable: a scored force balance sheet and an action plan focused on dismantling top restraining forces.',
    sequence: {
      position: 'Convergent · Change Feasibility & Action',
      upstream: ['sys-iceberg-loops', 'gs-sailboat', 'alt-futures', 'swot-match'],
      downstream: ['pcff', 'sys-impact-effort', 'kaner-gradients'],
      handoffNote: 'Feed the top 3 Restraining Force removal actions into Now-Next-Later prioritization or test them for buy-in via Gradients of Agreement.',
    },
    workedExample: {
      title: 'Engineering Organization — Adopting Trunk-Based Continuous Deployment',
      context: 'Six months after announcing a move from monthly release trains to daily deployments, only 2 of 14 squads had actually switched.',
      focalQuestion: 'What driving and restraining forces hold our squads on monthly release trains, and which barriers must we remove first?',
      roomSetup: '10 participants (Staff Engineers, QA Lead, Release Manager, Product Managers), 40 minutes.',
      artifactTitle: 'Scored Force Field (Drivers: 15 pts vs. Restraining: 19 pts)',
      walkthrough: [
        { label: 'DRIVING · Faster Customer Bug Fixes (Score: 5)', content: 'Urgent production patches currently wait 11 days for emergency CAB approval.' },
        { label: 'DRIVING · Developer Morale & Smaller Merge Conflicts (Score: 4)', content: 'Monthly merge freezes waste 2 full sprint days per squad.' },
        { label: 'RESTRAINING · Change Advisory Board (CAB) Sign-Off Rule (Score: 5)', content: 'Compliance policy still requires 48-hour manual ticket approval for every prod deploy.' },
        { label: 'RESTRAINING · Flaky End-to-End Test Suite (Score: 5)', content: '40% of CI runs fail falsely, making developers afraid to deploy daily.' },
      ],
      outcome: 'Instead of running more DevOps pep talks, leadership targeted the two 5-point restraining forces: automating SOC2 audit logs to replace manual CAB tickets and dedicating 2 sprints to fix flaky CI tests.',
    },
  },
  ngt: {
    overview:
      'Nominal Group Technique (NGT) is a rigorously structured group decision format invented by Andre Delbecq and Andrew Van de Ven to neutralize dominance, status hierarchies, and verbal charisma. In NGT, participants are a group “in name only” during generation: everyone writes silently, contributes strictly one idea per round-robin turn with zero interruption, clarifies wording without debating merit, and ranks options via private ballots.\n\nThis rigid choreography makes NGT the single most reliable democratic equalizer when junior specialists and senior executives must prioritize together in a single room.',
    whenToUse:
      'Choose NGT when hierarchy, politics, or extrovert dominance would otherwise distort prioritization, and you need a crisp, mathematically ranked shortlist of 3–5 priorities from 5–12 participants. Deliverable: a transparently scored priority ranking.',
    sequence: {
      position: 'Early Divergent or Convergent · Bias-Free Ranking',
      upstream: ['starbursting', 'circleboarding'],
      downstream: ['kac', 'pcff', 'sys-impact-effort'],
      handoffNote: 'Carry the top 2–3 ballot winners directly into Pros-Cons-Faults-and-Fixes (PCFF) or Impact-Effort sequencing.',
    },
    workedExample: {
      title: 'City Public Transit Authority — Selecting Q1 Rider-Safety Investments',
      context: 'A 10-person committee spanning union drivers, transit police, disability advocates, and finance directors had deadlocked in loud debates over a $3M safety grant.',
      focalQuestion: 'Which specific safety upgrades will most improve rider and operator safety across our bus network within 6 months?',
      roomSetup: '10 participants, 45 minutes, numbered flipchart sheets + private 5-4-3-2-1 ranking index cards.',
      artifactTitle: 'NGT Round-Robin List (22 Items → Top 3 Ballot Winners)',
      walkthrough: [
        { label: '#1 Ranked (34 pts) · Driver Partition Retrofit on Night Routes', content: 'Raised quietly by a night-shift operator during Round 2; won top-2 votes from 8 of 10 committee members.' },
        { label: '#2 Ranked (29 pts) · LED Shelter Lighting at Top-25 Incident Stops', content: 'Clarified during Q&A that 60% of assaults occur at just 25 unlit transfer stops.' },
        { label: '#3 Ranked (21 pts) · Silent Emergency Dispatch Button Upgrade', content: 'Combined two overlapping cards during the clarification step with author consent.' },
        { label: 'Outranked (6 pts) · AI Facial-Recognition Pilot', content: 'Had dominated two earlier verbal meetings because one vendor-friendly director spoke loudly, but scored near the bottom in private balloting.' },
      ],
      outcome: 'The committee unanimously approved funding the top 3 operational items within the $3M grant, closing a 3-month political stalemate in 45 minutes.',
    },
  },
  circleboarding: {
    overview:
      'Circleboarding is a fast, 30-minute visual framing canvas that organizes a messy problem into concentric or radial buckets—Problem Core, Known Facts, Critical Unknowns, and Unverified Assumptions—before a team invests hours in deeper analysis. Its visual simplicity lowers the barrier to entry while enforcing a vital epistemic hygiene: separating what we KNOW from what we ASSUME.\n\nBecause every card must land in an explicit zone, hidden disagreements surface immediately when one person puts a statement under “Known Facts” and a teammate challenges it into “Assumptions.”',
    whenToUse:
      'Use as a crisp opening frame for a half-day diagnostic or incident-response workshop when participants arrive with uneven background knowledge and need one shared map in 30 minutes. Deliverable: a visual inventory separating Facts, Gaps, and Assumptions.',
    sequence: {
      position: 'Early Divergent · Rapid Problem Framing',
      upstream: ['ls-124all'],
      downstream: ['starbursting', 'kac', 'chronologies', 'ach'],
      handoffNote: 'Move the “Assumptions” ring directly into KAC and the “Unknowns” ring into Starbursting or research assignments.',
    },
    workedExample: {
      title: 'E-Commerce Marketplace — Sudden Spike in Seller Chargebacks',
      context: 'Fraud, Support, and Merchant Ops entered an emergency war room with conflicting rumors after chargebacks doubled in 14 days.',
      focalQuestion: 'What do we actually know, not know, and assume about our two-week chargeback spike?',
      roomSetup: '8 participants across Fraud, Support, Engineering, and Legal, 30 minutes, whiteboard drawn with 3 concentric rings.',
      artifactTitle: 'Circleboard Snapshot (27 Cards Sorted Across 3 Rings)',
      walkthrough: [
        { label: 'Inner Ring · Verified Facts', content: '“Chargebacks rose from 0.4% to 0.92% since May 3” · “81% concentrated in Electronics category” · “Zero spike in EU region.”' },
        { label: 'Middle Ring · Critical Unknowns (Gaps)', content: '“Are disputes coming from new seller accounts or hijacked legacy accounts?” · “Did payment gateway change 3DS friction rules on May 1?”' },
        { label: 'Outer Ring · Unverified Assumptions (Moved from Facts!)', content: '“Organized bot ring is behind this” (challenged out of Facts—no IP cluster proof yet) · “Customers are receiving empty boxes.”' },
        { label: 'Immediate Alignment Gain', content: 'Prevented Engineering from immediately throttling all new sellers before verifying the gateway 3DS rule change.' },
      ],
      outcome: 'Within 20 minutes after the Circleboard, Fraud checked the #1 Unknown and discovered a silent payment-gateway 3DS timeout bug affecting US electronics checkouts.',
    },
  },
  'cross-impact': {
    overview:
      'Cross-Impact Matrix Analysis systematically examines how 5–8 key variables amplify, dampen, or trigger one another in a coupled system. Linear spreadsheets evaluate trends one at a time, missing the domino effects and reinforcing loops that actually destabilize markets, supply chains, or organizations.\n\nBy scoring every pairwise interaction (Row A’s effect on Column B from −2 to +2) and summing Active scores (how strongly a variable drives others) versus Passive scores (how strongly it is buffeted by others), the room separates true systemic leverage drivers from noisy lagging symptoms.',
    whenToUse:
      'Use after identifying 6–8 major drivers (via Outside-In or Cluster Brainstorming) when stakeholders disagree over which two variables matter most for scenarios or strategic investment. Deliverable: a scored interaction grid identifying the system’s highest-leverage drivers.',
    sequence: {
      position: 'Groan Zone · Systemic Interdependency Mapping',
      upstream: ['outside-in', 'cluster-brainstorming'],
      downstream: ['alt-futures', 'sys-iceberg-loops', 'indicators'],
      handoffNote: 'Use the top two highest-Active / high-uncertainty variables as the scenario axes in 2×2 Alternative Futures.',
    },
    workedExample: {
      title: 'Regional Airline — Fleet & Route Network Planning',
      context: 'Leadership listed 6 major trends (Pilot Shortage, Fuel Volatility, Sustainable Aviation Fuel Mandates, Rail Competition, Aircraft Delivery Delays, Corporate Travel Recovery) and couldn’t agree which drove the business most.',
      focalQuestion: 'How strongly does each of our 6 macro drivers accelerate or constrain the other five over the next 36 months?',
      roomSetup: '7 strategy & network planning leaders, 55 minutes, 6×6 wall matrix.',
      artifactTitle: '6×6 Cross-Impact Scores (Active Drive vs. Passive Sensitivity)',
      walkthrough: [
        { label: 'Aircraft Delivery Delays (Active: +9, Passive: +2 — Master Driver)', content: 'Strongly amplifies Pilot Shortage (+2, older fleet requires extra crew), Fuel Exposure (+2, delays fuel-efficient jets), and SAF cost (+2).' },
        { label: 'Pilot Shortage (Active: +6, Passive: +5 — Critical Amplifier)', content: 'Forces regional route cuts that push short-haul passengers directly onto High-Speed Rail (+2).' },
        { label: 'Corporate Travel Recovery (Active: +2, Passive: +8 — Lagging Symptom)', content: 'Heavily impacted by reliability, fares, and rail alternatives rather than driving them.' },
        { label: 'Key Strategic Surprise', content: 'Fuel price had been dominating board time, yet Aircraft Delivery Delays had 2× the cascading Active score across the entire network.' },
      ],
      outcome: 'Fleet team locked two 4-year extensions on leased mid-life aircraft immediately and built its scenario axes around OEM delivery timing × regional rail expansion.',
    },
  },
  'argument-mapping': {
    overview:
      'Argument Mapping turns dense prose memos and circular verbal debates into a visual tree of one Main Claim supported by Reasons, backed by Evidence, and challenged by Objections and Rebuttals. Humans are remarkably bad at auditing logic hidden inside persuasive paragraphs; laying out inferential links visually exposes leaps of faith, circular reasoning, and unsupported assertions in seconds.\n\nIt also lowers interpersonal heat: participants critique a specific box or arrow on the wall (“this evidence doesn’t actually support Reason 2”) rather than attacking the author’s intelligence or motives.',
    whenToUse:
      'Deploy when a single high-stakes recommendation, policy proposal, or technical architecture is polarizing the room and prose discussion is going in circles. Deliverable: a clean visual logic tree with weak inferential links flagged for verification.',
    sequence: {
      position: 'Groan / Convergent · Logic Stress-Test',
      upstream: ['kac', 'ach'],
      downstream: ['self-critique', 'pcff', 'kaner-gradients'],
      handoffNote: 'Pass any unresolved high-impact Objections into Pros-Cons-Faults-and-Fixes (PCFF) or Self-Critique before calling a decision vote.',
    },
    workedExample: {
      title: 'Healthcare Insurer — Proposal to Move Claims Adjudication to an In-House AI Engine',
      context: 'An executive slide deck made a polished case to replace a legacy vendor with a custom in-house ML claims system, but Actuary and Legal were uneasy without knowing exactly why.',
      focalQuestion: 'Does our evidence logically support the claim: “We should build an in-house AI claims engine over the next 18 months”?',
      roomSetup: '8 participants (CTO, Chief Actuary, Legal Counsel, Claims Ops, CFO), 45 minutes, color-coded cards (Blue = Claim, Green = Reason, Rose = Objection, Yellow = Evidence).',
      artifactTitle: 'Visual Logic Tree (1 Main Claim → 3 Reasons → 2 Unanswered Objections)',
      walkthrough: [
        { label: 'Main Claim', content: '“Building an in-house AI claims engine will save $14M/year by Year 3.”' },
        { label: 'Green Reason 1 + Yellow Evidence (Solid)', content: '“Current vendor charges $19M/year in rigid per-claim fees.” (Backed by audited 2025 invoices).' },
        { label: 'Rose Objection 1A (Unrebutted Gap!)', content: '“State insurance regulators require explainable audit trails for every denied claim; black-box neural models risk fines and mandatory manual re-review.”' },
        { label: 'Rose Objection 2A (Hidden Cost)', content: '“Cost model omits 14 full-time ML engineers + ongoing clinical-coding drift monitoring (~$4.8M/yr).”' },
      ],
      outcome: 'Visualizing the missing rebuttal on regulatory explainability shifted the room from “build full replacement” to a hybrid rule-engine + explainable ML pilot on low-risk dental claims first.',
    },
  },
};
