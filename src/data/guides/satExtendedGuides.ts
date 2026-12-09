import type { TechniqueGuide } from '../../types/workshop';

/**
 * Extensive descriptions, sequencing roles, and full-fledged worked examples
 * for the remaining 12 Structured Analytic Techniques (SATs).
 */
export const SAT_EXTENDED_GUIDES: Record<string, TechniqueGuide> = {
  chronologies: {
    overview:
      'Chronologies & Timelines reconstructs a messy sequence of events across parallel tracks (internal actions, external events, customer signals, system logs) onto a single shared axis. Humans have notoriously unreliable temporal memory—we compress intervals, conflate coincidence with causation, and forget critical silences.\n\nSeeing events lined up across swimlanes exposes causal impossibilities (“the churn spike started 10 days BEFORE the price change”), highlights eerie quiet gaps where data should exist, and creates an undisputed factual baseline before hypothesis testing begins.',
    whenToUse:
      'Run Chronologies at the start of any post-incident review, turnaround diagnosis, customer churn investigation, or competitive post-mortem where teams disagree on “what triggered what.” Deliverable: a multi-track timeline highlighting inflection points and inexplicable gaps.',
    sequence: {
      position: 'Early Divergent / Diagnostic · Factual Baseline',
      upstream: ['circleboarding'],
      downstream: ['ach', 'ls-w3', 'deception-detection', 'sys-iceberg-loops'],
      handoffNote: 'Carry the timeline’s key inflection points and timing contradictions directly into ACH evidence rows or a What / So What / Now What debrief.',
    },
    workedExample: {
      title: 'SaaS Infrastructure Provider — Anatomy of a 4-Hour Multi-Region Outage',
      context: 'Post-incident Slack threads blamed a database migration, while DBAs blamed an automated DNS failover script and Support blamed an unannounced customer load spike.',
      focalQuestion: 'What exact sequence of technical, operational, and customer events produced the March 14 outage?',
      roomSetup: '9 participants (SRE, DBA, Network Eng, Incident Commander, Support Lead), 45 minutes, 3-swimlane butcher-paper wall (Infra / Human Actions / Customer Impact).',
      artifactTitle: '3-Track Incident Chronology (08:00–13:15 UTC)',
      walkthrough: [
        { label: '08:12 UTC · Track 1 (Infra)', content: 'Routine read-replica schema migration starts; latency rises modestly (+18ms) — unnoticed.' },
        { label: '08:47 UTC · Track 3 (Customer — Crucial Gap!)', content: 'First 14 enterprise API timeout tickets arrive in Support, but PagerDuty threshold only triggers on >5% global 5xx errors.' },
        { label: '09:14 UTC · Track 2 (Human Action)', content: 'On-call triggers DNS failover script expecting healthy Region B, unaware Region B shares the same central auth cache now saturated by retries.' },
        { label: 'Causal Reversal Discovered', content: 'The schema migration did NOT crash the DB—the retry storm during the 27-minute blind spot between Support tickets and SRE alerts caused the cascading auth failure.' },
      ],
      outcome: 'Teams dropped blame immediately and implemented two high-leverage fixes: piping Support ticket spikes into SRE alerting and adding jittered backoff to the failover script.',
    },
  },
  'deception-detection': {
    overview:
      'Deception Detection provides a structured 4-part checklist (MOM: Motive, Opportunity, Means; POP: Past Opposition Practices; MOSES: My Own Sources’ Evaluation; EVE: Evaluation of Evidence) to guard against manipulated information, selective disclosure, or flattering vendor/competitor narratives.\n\nWithout a structured framework, analysts oscillate between naive credulity and unhelpful cynicism. This technique channels healthy skepticism into concrete verification questions about source vulnerability, corroborated channels, and anomalies that would be costly to fake.',
    whenToUse:
      'Deploy during high-stakes M&A due diligence, supplier audits, cybersecurity/threat investigations, competitive intelligence reviews, or any situation where an external actor has strong financial or political incentives to distort facts. Deliverable: a deception risk profile and targeted verification tasks.',
    sequence: {
      position: 'Groan Zone · Source & Signal Integrity Audit',
      upstream: ['chronologies', 'kac'],
      downstream: ['ach', 'self-critique', 'indicators'],
      handoffNote: 'Tag low-confidence or single-channel items before scoring them in ACH, and turn high-cost-to-fake signals into Indicators.',
    },
    workedExample: {
      title: 'Medical Device Acquisition — Auditing Target’s Surging Q4 Distribution Revenue',
      context: 'An acquisition target reported 48% YoY Q4 growth right before entering sale negotiations, citing “breakthrough hospital adoption.”',
      focalQuestion: 'Could the target’s sudden Q4 revenue surge reflect channel stuffing or selective disclosure rather than genuine hospital demand?',
      roomSetup: '6 diligence leads (Corp Dev, Forensic Accounting, Commercial, Legal), 45 minutes.',
      artifactTitle: 'MOM / POP / MOSES / EVE Audit Scorecard',
      walkthrough: [
        { label: 'MOM (Motive, Opportunity, Means)', content: 'High motive (earn-out threshold tied to $50M ARR) + high means (flexible distributor return clauses signed in November).' },
        { label: 'MOSES (Source Vulnerability)', content: 'All three “enthusiastic distributor” calls were arranged and attended by the seller’s VP Sales.' },
        { label: 'EVE (Corroboration & Anomalies)', content: 'Accounts receivable days spiked from 42 to 89 days while hospital consumable re-orders (hard to fake) grew only 9%.' },
        { label: 'Verification Move', content: 'Demanded independent audit of distributor warehouse sell-through and side-letter return agreements.' },
      ],
      outcome: 'Forensic audit uncovered $6.8M in conditional Q4 distributor shipments with unpublished 90-day return rights, saving the buyer $32M in purchase price.',
    },
  },
  'structured-analogies': {
    overview:
      'Humans constantly reason by analogy (“this is just like Blockbuster” or “just like the 2008 crash”), usually grabbing the first vivid story that confirms their bias. Structured Analogies disciplines this instinct by requiring the team to generate 3–5 genuinely diverse historical precedents—including ones that contradict the room’s favorite narrative—and score each explicitly on structural similarities AND critical differences.\n\nBy inspecting where analogies break down rather than just where they rhyme, teams extract sharper base rates and avoid fighting the last war.',
    whenToUse:
      'Use when entering an emerging category, navigating regulatory disruption, or planning a turnaround where fresh data is scarce but analogous transitions exist in adjacent industries or past eras. Deliverable: a comparative similarity/difference matrix and adjusted strategic base rate.',
    sequence: {
      position: 'Groan Zone · Historical Base-Rate Calibration',
      upstream: ['outside-in', 'starbursting'],
      downstream: ['kac', 'alt-futures', 'premortem'],
      handoffNote: 'Convert the critical “Differences” column into KAC fragile assumptions and Premortem failure warnings.',
    },
    workedExample: {
      title: 'Legacy Automotive Dealer Group — Predicting EV Direct-to-Consumer Impact',
      context: 'Executives split between optimists (“EVs are just like hybrids—dealers stay central”) and doom-sayers (“this is Kodak”).',
      focalQuestion: 'Which historical retail transitions best illuminate how EV direct sales will reshape our dealership margin over the next 7 years?',
      roomSetup: '9 executives, 50 minutes, comparative 4-analogy wall grid.',
      artifactTitle: '4-Analogy Comparison Matrix (Similarities vs. Breaking Differences)',
      walkthrough: [
        { label: 'Analogy 1 · Travel Agencies vs. Online Booking (High Similarity)', content: 'Similar: Standardized price comparison crushed transaction commissions. Difference: Cars still require physical test drives, trade-ins, and safety recalls.' },
        { label: 'Analogy 2 · Independent Bookstores vs. Amazon (Medium)', content: 'Similar: Massive inventory advantage online. Difference: State franchise laws slow direct OEM rollout by 5–10 years.' },
        { label: 'Analogy 3 · Apple Authorized Service Providers (High Operational Fit)', content: 'Similar: Brand controls retail price/UX while certified local partners earn recurring margin on repair, financing, and fleet uptime.' },
        { label: 'Synthesized Base Rate', content: 'Front-end new-car commission compresses 40–60%, while certified EV battery service, fleet management, and used-EV reconditioning remain durable profit pools.' },
      ],
      outcome: 'The group stopped lobbying exclusively on franchise laws and invested $8M in high-voltage EV service bays and commercial fleet maintenance contracts.',
    },
  },
  'adversarial-collab': {
    overview:
      'Pioneered by Daniel Kahneman, Adversarial Collaboration replaces performative point-scoring between entrenched camps with a jointly authored research protocol. Instead of letting Team A and Team B cherry-pick data to defend their tribes, the facilitator asks both camps to stand at the same whiteboard and answer two disarming questions: “What do we actually agree on?” and “What single piece of future evidence would make YOU concede?”\n\nOnce both camps co-design the decisive test BEFORE seeing the outcome, neither side can move the goalposts afterward, turning political deadlock into shared scientific discovery.',
    whenToUse:
      'Deploy when two senior leaders, functions, or technical factions are locked in a recurring stalemate (e.g., Build vs. Buy, Centralized vs. Federated, Growth vs. Margin) and normal debate only hardens positions. Deliverable: a joint statement of shared ground + a pre-agreed decisive test.',
    sequence: {
      position: 'Groan Zone · Deadlock Resolution',
      upstream: ['ach', 'kaner-fishbowl'],
      downstream: ['dt-assumption-experiment', 'kaner-gradients', 'indicators'],
      handoffNote: 'Run the jointly designed test via the Assumption Experiment Canvas and publish the concession criteria on the Indicators Tracker.',
    },
    workedExample: {
      title: 'Consumer Media Brand — Paywall Tightening vs. Ad-Supported Reach',
      context: 'Subscription VP wanted a hard 1-article meter; Ad Sales VP insisted tightening the paywall would collapse programmatic revenue by 35%.',
      focalQuestion: 'Can we co-design one unambiguous 6-week test that settles whether a hard meter increases or destroys net total revenue?',
      roomSetup: '6 participants (3 per camp) + 1 neutral facilitator, 55 minutes.',
      artifactTitle: 'Joint Protocol & Pre-Agreed Concession Thresholds',
      walkthrough: [
        { label: 'Shared Ground (Agreed in 10 min)', content: 'Both camps agreed mobile-search bounce visitors rarely subscribe and generate 45% of ad impressions.' },
        { label: 'Core Crux of Disagreement', content: 'Whether repeat readers (3+ visits/month) convert at >2.4% under a strict 2-article meter without cratering ad pageviews.' },
        { label: 'Co-Designed Clean Test', content: '6-week geo-split A/B test on repeat readers ONLY (excluding 1st-visit search traffic), audited by Finance.' },
        { label: 'Signed Concession Rule', content: 'If combined net revenue (Sub LTV + Ad Rev) rises >= +6%, Ad VP backs full rollout; if < +2%, Sub VP drops hard meter for dynamic propensity paywalls.' },
      ],
      outcome: 'The test delivered +9.4% net revenue on repeat readers while protecting search ad reach; both VPs jointly presented the rollout plan to the CEO.',
    },
  },
  'delphi-method': {
    overview:
      'The Delphi Method harvests collective wisdom from subject-matter experts through multiple rounds of anonymous estimation and controlled feedback. Developed by the RAND Corporation, it eliminates every social distortion of face-to-face meetings: seniority deference, charisma, bandwagon pressure, and fear of contradicting a boss.\n\nIn Round 1, experts submit independent estimates and brief rationales privately. The facilitator shares the anonymized distribution (median, interquartile range, and the anonymous arguments from high/low outliers), then runs Round 2 so experts can update their views strictly on the merit of evidence rather than who spoke loudest.',
    whenToUse:
      'Use when estimating uncertain timelines, probabilities, market sizes, or risk likelihoods across geographically dispersed or hierarchically mixed experts. Deliverable: a calibrated consensus range plus documented rationales for any persistent minority dissent.',
    sequence: {
      position: 'Groan / Convergent · Calibrated Estimation',
      upstream: ['outside-in', 'kac'],
      downstream: ['alt-futures', 'bowtie', 'indicators'],
      handoffNote: 'Use the converged median and outlier bounds to set quantitative thresholds in Alternative Futures or Bowtie risk prioritization.',
    },
    workedExample: {
      title: 'Biotech Portfolio Committee — Forecasting Phase-3 Regulatory Approval Window',
      context: 'In open meetings, the charismatic Chief Medical Officer always anchored launch dates aggressively, causing commercial teams to over-hire 9 months early.',
      focalQuestion: 'What is our realistic P10 / P50 / P90 timeline (in months) to FDA approval for Compound BX-402, and what drives the outliers?',
      roomSetup: '11 specialists (Regulatory, Biostats, CMC Manufacturing, Clinical Ops, External Advisor), 2 anonymous 15-minute rounds via live form + 20-minute outlier synthesis.',
      artifactTitle: '2-Round Anonymous Delphi Convergence',
      walkthrough: [
        { label: 'Round 1 Spread (Wide Disagreement)', content: 'Median: 22 months · Interquartile Range: 16–31 months · Lowest: 14m · Highest: 36m.' },
        { label: 'Anonymous Outlier Rationale (36m — CMC Specialist)', content: '“Sterile fill-finish partner has a 9-month FDA inspection backlog that Clinical hasn’t factored into the timeline.”' },
        { label: 'Anonymous Outlier Rationale (14m — Clinical)', content: '“Assumes Breakthrough Therapy priority review AND zero manufacturing queries.”' },
        { label: 'Round 2 Re-Estimate (After Reading Rationales)', content: 'Median shifted cleanly to 27 months (IQR tightened to 24–30 months) once everyone saw the fill-finish bottleneck.' },
      ],
      outcome: 'Commercial deferred 40 field-sales hires by 6 months, saving $7.2M in burn while CMC immediately qualified a backup fill-finish facility.',
    },
  },
  'futures-wheel': {
    overview:
      'Created by futurist Jerome Glenn, the Futures Wheel is a rapid, visual mind-map of ripple effects radiating outward from a single trend, policy shift, or disruptive event. Most teams stop at first-order impacts (“AI cuts support ticket time by 40%”) and get blindsided by second- and third-order consequences (“junior staff lose their training ground, creating a senior talent drought 3 years later”).\n\nBy forcing participants to map Ring 1 (direct effects), Ring 2 (consequences of those effects), and Ring 3 (systemic side effects), the wheel uncovers both hidden traps and unexpected strategic openings in under 40 minutes.',
    whenToUse:
      'Use when one specific disruption, technology, regulation, or bold strategic move is already on the table and you need to trace its cascading ripples rapidly. Deliverable: a multi-ring consequence map flagging top threats and surprise opportunities.',
    sequence: {
      position: 'Divergent / Foresight · Ripple-Effect Mapping',
      upstream: ['outside-in', 'starbursting'],
      downstream: ['alt-futures', 'opportunities-incubator', 'premortem', 'indicators'],
      handoffNote: 'Send positive Ring-2/3 surprises to Opportunities Incubator and negative Ring-2/3 traps to Premortem or Bowtie.',
    },
    workedExample: {
      title: 'B2B Software Firm — Introducing Autonomous AI Tier-1 Support',
      context: 'Support leadership proposed automating 70% of Tier-1 tickets to save $2.5M/year, treating it as a straightforward cost-reduction project.',
      focalQuestion: 'If we automate 70% of Tier-1 support tickets within 12 months, what are the 1st-, 2nd-, and 3rd-order consequences?',
      roomSetup: '8 participants (Support, Product, HR, Sales, Engineering), 35 minutes, large radial whiteboard diagram.',
      artifactTitle: '3-Ring Futures Wheel Snapshot',
      walkthrough: [
        { label: 'Ring 1 · Direct Effects', content: 'Response time drops to 30 sec · Tier-1 headcount needs fall 55% · Remaining tickets are 100% complex escalations.' },
        { label: 'Ring 2 · Consequences of Ring 1', content: 'Remaining Tier-2 agents burn out faster (zero “easy” recovery tickets) · Product team loses qualitative customer-confusion feedback loop.' },
        { label: 'Ring 3 · Hidden Systemic Trap', content: 'Historically 65% of our Solutions Engineers were promoted from Tier-1 Support—closing that pipeline starves Sales Engineering in 24 months.' },
        { label: 'Ring 3 · Surprise Opportunity', content: 'Rich structured AI ticket logs can auto-flag UX friction inside onboarding flows weekly.' },
      ],
      outcome: 'Leadership kept the automation plan but reinvested 20% of savings into a Rotational Apprentice track for Solutions Engineering and a weekly AI-friction digest for Product.',
    },
  },
  'cone-of-plausibility': {
    overview:
      'The Cone of Plausibility stretches a group’s mental horizon beyond its single “official baseline” forecast by building four disciplined futures from shared drivers and explicit assumptions: the Baseline (momentum continues), a Best/Upside World, a Downside/Stress World, and a Wild Card shock.\n\nUnlike 2×2 Alternative Futures (which picks just two uncertain axes), the Cone works brilliantly when 4–6 known drivers are already moving together and you need to define the plausible envelope of outcomes—plus the exact signposts that signal the organization is drifting off the center line.',
    whenToUse:
      'Deploy in 45–60 minute strategy or financial planning workshops when leadership needs a faster, driver-based alternative to a full 2×2 scenario offsite. Deliverable: a 4-track plausibility cone anchored to explicit drivers and drift signposts.',
    sequence: {
      position: 'Convergent / Foresight · Forecast Envelope',
      upstream: ['outside-in', 'kac'],
      downstream: ['indicators', 'bowtie', 'opportunities-incubator'],
      handoffNote: 'Attach 2 concrete early signposts per cone track directly to the Indicators Tracker so leadership detects drift off baseline early.',
    },
    workedExample: {
      title: 'Municipal Water Utility — 10-Year Demand & Drought Capacity Plan',
      context: 'City planners relied on a single historical rainfall average to size a $180M treatment plant expansion.',
      focalQuestion: 'Given climate volatility, data-center growth, and conservation mandates, what plausible demand envelope must our 2035 water plan cover?',
      roomSetup: '10 participants (Hydrologists, City Finance, Economic Dev, Operations), 50 minutes.',
      artifactTitle: '2035 Cone of Plausibility (4 Anchored Tracks)',
      walkthrough: [
        { label: 'Baseline Track (Momentum)', content: 'Population grows 1.2%/yr, mild summer peaks; existing reservoirs hold until 2033.' },
        { label: 'Upside / High-Demand Track', content: 'Two regional AI data centers + 3-year dry spell push peak demand +28% above baseline by 2029.' },
        { label: 'Downside / Stranded-CapEx Track', content: 'State industrial recycling mandate cuts commercial draw 18%, leaving a giant centralized plant under-utilized and raising household rates.' },
        { label: 'Wild Card Track', content: 'Upstream industrial PFAS contamination forces emergency filtration retrofit within 12 months.' },
      ],
      outcome: 'Council rejected the monolithic $180M plant in favor of modular 3-phase treatment units that scale up or pause cleanly based on tracked data-center permitting signposts.',
    },
  },
  bowtie: {
    overview:
      'Originally developed for high-reliability aviation and energy safety, Bowtie Analysis gives teams a crystal-clear visual diagram of a single critical Risk Event (or Opportunity Event) placed in the center knot. The Left Wing maps upstream Causes alongside Preventive Barriers that stop the event from ever occurring; the Right Wing maps downstream Consequences alongside Recovery Barriers that contain damage if the knot is breached.\n\nIts visual rigor immediately exposes “paper controls” and glaring single-point GAPS—places where a realistic cause has zero verified barrier standing between it and catastrophe.',
    whenToUse:
      'Use when one specific high-impact risk (cyber breach, supply outage, regulatory fine, launch failure) or high-value opportunity needs concrete engineering rather than a generic risk list. Deliverable: an owned Barrier Architecture highlighting every preventive and recovery GAP.',
    sequence: {
      position: 'Convergent · Control & Barrier Engineering',
      upstream: ['premortem', 'gs-sailboat', 'what-if', 'hyb-sailboat-bowtie'],
      downstream: ['indicators', 'sys-impact-effort'],
      handoffNote: 'Convert every red GAP barrier into an owned action item on the Roadmap and monitor barrier health via Indicators.',
    },
    workedExample: {
      title: 'Online Pharmacy — Safeguarding Cold-Chain Insulin Delivery During Summer Heatwaves',
      context: 'Two regional summer heatwaves caused spoiled shipments, patient harm risks, and regulatory scrutiny.',
      focalQuestion: 'What preventive and recovery barriers protect our cold-chain knot: “Patient receives temperature-compromised insulin”?',
      roomSetup: '8 participants (Fulfillment Ops, Packaging Eng, Carrier Mgmt, Clinical Safety, QA), 50 minutes, Studio Live Bowtie Board.',
      artifactTitle: 'Cold-Chain Bowtie Architecture (3 Causes / 3 Consequences)',
      walkthrough: [
        { label: 'Left Cause 1 → Preventive Barrier', content: 'Cause: “Carrier hub delay >24 hrs in >35°C heat” → Barrier: Upgraded 72-hr phase-change gel packs auto-triggered when destination forecast >32°C (ACTIVE).' },
        { label: 'Left Cause 2 → GAP FLAGGED!', content: 'Cause: “Friday afternoon dispatch sits in uncooled depot over weekend” → Barrier: NONE (GAP) → Fix: Automatic Friday hold rule unless Saturday air-priority paid.' },
        { label: 'Right Consequence 1 → Recovery Barrier', content: 'Consequence: “Patient injects degraded insulin unknowingly” → Barrier: Irreversible color-change thermal indicator strip inside lid + bold SMS check.' },
        { label: 'Right Consequence 2 → Recovery Barrier', content: 'Consequence: “Patient runs out of medication” → Barrier: Pre-authorized local retail pharmacy emergency voucher auto-issued within 2 hours of carrier exception.' },
      ],
      outcome: 'Closing the Friday-dispatch GAP and adding thermal strips cut summer spoilage claims by 86% the following quarter.',
    },
  },
  pcff: {
    overview:
      'Pros-Cons-Faults-and-Fixes (PCFF) upgrades the classic pro/con list—which almost always devolves into confirmation-biased advocacy—into a two-step adversarial refinement engine. First, teams list Pros and Cons for a concrete proposal. Then comes the twist: every Pro must be attacked with a “Fault” (how could this supposed benefit fail to materialize or backfire?), and every Con must be met with a concrete “Fix” (how could we engineer around this drawback?).\n\nBy forcing advocates to critique their own Pros and skeptics to engineer Fixes for Cons, PCFF transforms polarized debate into collaborative proposal hardening.',
    whenToUse:
      'Deploy right before a Go/No-Go vote or when comparing 1–2 concrete finalists (vendor selection, org restructure, policy change) to make the chosen option stronger before approving it. Deliverable: a stress-tested option with explicit fixes built in.',
    sequence: {
      position: 'Convergent · Proposal Hardening',
      upstream: ['ngt', 'gs-hownowwow', 'force-field', 'swot-match'],
      downstream: ['kaner-gradients', 'premortem', 'sys-impact-effort'],
      handoffNote: 'Fold the accepted “Fixes” into the final proposal wording before calling a Gradients of Agreement alignment vote.',
    },
    workedExample: {
      title: 'Consulting Firm — Moving to a 4-Day Client-Delivery Week Pilot',
      context: 'Partners were split: HR championed retention upside while Practice Leads feared billable utilization collapse.',
      focalQuestion: 'Should we pilot a 4-day client-delivery week (Fridays reserved for deep IP & rest) across two practice units in Q3?',
      roomSetup: '9 participants (Partners, Engagement Managers, HR, Finance), 40 minutes, Studio Live PCFF Board.',
      artifactTitle: 'PCFF Matrix (Pros → Faults / Cons → Fixes)',
      walkthrough: [
        { label: 'PRO → FAULT (Challenged Optimism)', content: 'Pro: “Cuts consultant burnout and turnover 25%.” → Fault: “If workload isn’t trimmed, teams will just cram 50 hours into 4 days and burn out harder.”' },
        { label: 'PRO → FAULT', content: 'Pro: “Differentiates recruiting.” → Fault: “Rivals may frame us to clients as ‘unavailable on Fridays.’”' },
        { label: 'CON → FIX (Engineered Solution)', content: 'Con: “Clients expect Friday responsiveness during peak launches.” → Fix: “Stagger teams on A/B schedules (Mon–Thu vs. Tue–Fri) so client coverage stays 5 days/week.”' },
        { label: 'CON → FIX', content: 'Con: “Utilization revenue risk.” → Fix: “Run 12-week pilot on fixed-fee engagements only and track margin + CSAT weekly.”' },
      ],
      outcome: 'The staggered A/B coverage fix resolved Practice Leads’ main objection, moving the group from deadlock to a 1–2 Gradients approval on the 12-week fixed-fee pilot.',
    },
  },
  'opportunities-incubator': {
    overview:
      'Most analytical workshops skew heavily toward threat hunting, leaving rooms anxious and defensive. Opportunities Incubator flips the lens: taking the trends, uncertainties, or disruptions already mapped on the wall, it systematically asks where competitors are paralyzed, where customer needs are newly unserved, and what asymmetric upside bets can be shaped while risk stays bounded.\n\nEach raw opportunity is shaped into an actionable concept card specifying the target advantage, triggering condition, minimum viable entry cost, and asymmetric payoff.',
    whenToUse:
      'Run right after Alternative Futures, Outside-In, or Futures Wheel to ensure a strategy workshop generates offensive growth moves—not just defensive risk mitigations. Deliverable: 3–5 concrete, asymmetric strategic opportunity plays.',
    sequence: {
      position: 'Convergent / Foresight · Offensive Strategy Design',
      upstream: ['alt-futures', 'futures-wheel', 'outside-in'],
      downstream: ['dt-assumption-experiment', 'gs-hownowwow', 'sys-impact-effort'],
      handoffNote: 'Take the top 2–3 opportunity plays into Assumption Mapping & Experiment Canvas to validate demand cheaply before scaling.',
    },
    workedExample: {
      title: 'Commercial HVAC Service Company — Turning New Building Emissions Fines into Growth',
      context: 'Following an Outside-In scan, executives viewed new municipal building-carbon fines purely as a compliance headache for customers.',
      focalQuestion: 'How can we turn upcoming municipal building-carbon penalties into an asymmetric new revenue engine over the next 24 months?',
      roomSetup: '8 participants (Commercial Sales, Field Engineering, Finance, Partnerships), 40 minutes.',
      artifactTitle: 'Incubated Asymmetric Opportunity Plays (Top 3)',
      walkthrough: [
        { label: 'Play 1 · “Compliance-as-a-Service” Zero-CapEx Retrofit', content: 'Partner with green lenders so building owners pay zero upfront and share 40% of avoided carbon fines + energy savings over 5 years.' },
        { label: 'Play 2 · Fast-Track Energy Audit Bundle', content: 'Offer a $1,500 48-hour sensor diagnostic (credited toward retrofit) to lock in owners 12 months before inspection deadlines.' },
        { label: 'Play 3 · Competitor Roll-Up Talent Pool', content: 'Acquire two retiring mom-and-pop mechanical shops lacking smart-controls engineers to double installation capacity.' },
        { label: 'Bounded Downside Check', content: 'Play 2 costs <$18k to pilot with 15 existing clients and validates willingness-to-pay for Play 1 within 45 days.' },
      ],
      outcome: 'The company launched the 48-hour audit pilot with 20 building owners, converting 11 into multi-year retrofit contracts worth $4.6M.',
    },
  },
  'swot-match': {
    overview:
      'Standard SWOT fails in 90% of corporate workshops because teams spend 45 minutes filling four generic boxes and stop there—producing a static list with zero strategic choice. Second-Stage SWOT Matching & Converting (TOWS/Scored SWOT) forces action by capping box-filling at 10–12 minutes, scoring each factor 1–5 by real leverage, and spending 75% of the session crossing quadrants.\n\n“Matching” pairs top Strengths with top Opportunities to craft offensive plays; “Converting” asks how an external Opportunity or partnership can transform an internal Weakness into an asset.',
    whenToUse:
      'Use when an executive team expects a familiar SWOT structure or needs a crisp 45-minute bridge from situational assessment to concrete strategic options. Deliverable: scored SWOT factors plus 4–6 concrete Matched/Converted strategic plays.',
    sequence: {
      position: 'Convergent · Strategic Option Synthesis',
      upstream: ['outside-in', 'cluster-brainstorming'],
      downstream: ['pcff', 'force-field', 'sys-impact-effort'],
      handoffNote: 'Carry the top Matched and Converted plays into PCFF or Impact–Effort prioritization to select the Q1–Q2 portfolio.',
    },
    workedExample: {
      title: 'Regional Specialty Coffee Roaster — Grocery vs. Direct Subscription Growth',
      context: 'A 12-cafe roaster wanted to double wholesale/retail revenue but kept rehashing generic strengths and weaknesses.',
      focalQuestion: 'How do we convert our strongest internal capabilities and external market openings into 3 winning growth plays?',
      roomSetup: '7 leaders (Founder, Head Roaster, Retail Ops, Ecommerce, Finance), 45 minutes.',
      artifactTitle: 'Second-Stage Matching & Converting Plays',
      walkthrough: [
        { label: 'Scored Top Factors', content: 'S1 (5): 48-hr local roast freshness · W1 (5): No cold-brew canning line · O1 (5): Regional grocers cutting national brands for local craft · T1 (4): Green bean price volatility.' },
        { label: 'MATCH (S1 × O1) · “Roasted Yesterday” End-Cap Guarantee', content: 'Pitch 35 regional grocers a direct-store-delivery program guaranteeing bags hit shelves within 48 hours of roasting—impossible for national conglomerates.' },
        { label: 'CONVERT (O1 × W1) · Co-Packer Branded Cold Brew', content: 'Instead of spending $600k on a canning line, partner with a local craft brewery’s idle daytime canning line to launch ready-to-drink cold brew in 90 days.' },
        { label: 'SHIELD (S2 × T1) · Direct-Farm Multi-Year Co-Op Contracts', content: 'Lock 60% of flagship bean volume via 24-month fixed-collar contracts with two partner cooperatives.' },
      ],
      outcome: 'The brewery co-packing conversion saved $550k in CapEx and landed 28 regional grocery stores within one quarter.',
    },
  },
  'team-a-team-b': {
    overview:
      'Team A / Team B Analysis institutionalizes healthy dissent on existential decisions by chartering two independent analytical teams with the exact same evidence dossier. Team A builds the strongest possible case for the baseline strategy or intelligence view; Team B builds the strongest plausible challenger case—not as a token “devil’s advocate,” but as a fully resourced rival brief.\n\nAfter structured presentations and evidence-focused cross-examination, the facilitator deliberately DISSOLVES both teams for the final 15 minutes so everyone collaborates on one whiteboard to isolate the 2–3 load-bearing assumptions that actually caused the split.',
    whenToUse:
      'Reserve for high-stakes, irreversible strategic bets (major M&A, market exits, national security/policy assessments, multi-year platform rewrites) with 8–16 participants and at least 75 minutes. Deliverable: two stress-tested competing cases, shared facts, and decisive signposts.',
    sequence: {
      position: 'Groan Zone · High-Stakes Competing Briefs',
      upstream: ['kac', 'outside-in'],
      downstream: ['self-critique', 'ach', 'indicators', 'kaner-gradients'],
      handoffNote: 'Capture the 2–3 assumptions that separated Team A and Team B into an ACH matrix or Indicators Watchlist before final board decision.',
    },
    workedExample: {
      title: 'Enterprise Software Vendor — Rewriting Legacy Monolith vs. Strangler-Fig Modernization',
      context: 'An $18M architectural decision had split senior leadership for months; prior meetings turned into ad-hoc hallway lobbying.',
      focalQuestion: 'Given identical telemetry, customer churn data, and engineering capacity, should we fund an 18-month ground-up rewrite (Team A) or incremental strangler-fig modernization (Team B)?',
      roomSetup: '12 senior leaders (2 teams of 5 + CTO & CFO as adjudicators), 75 minutes.',
      artifactTitle: 'Team A vs. Team B Adjudication Synthesis',
      walkthrough: [
        { label: 'Team A Case (Ground-Up Rewrite)', content: 'Argued legacy database locks cap throughput at 2× current load and deter enterprise deals; estimated 18-month delivery with dedicated 25-person tiger team.' },
        { label: 'Team B Case (Strangler-Fig)', content: 'Cited industry base rates (70% of full rewrites slip 2×) and proved 82% of customer latency comes from just 2 of 19 legacy modules.' },
        { label: 'Cross-Examination Turning Point', content: 'When Team B asked Team A what happens to feature parity for top-20 enterprise accounts during the 18-month freeze, Team A conceded 14 custom connectors had not been scoped.' },
        { label: 'Dissolved-Team Joint Synthesis', content: 'Both teams agreed to strangler-extract the 2 bottleneck modules in 6 months while building a shared event bus—achieving 5× throughput without a feature freeze.' },
      ],
      outcome: 'Dissolving the teams produced an unexpected third architecture supported unanimously by both camps, avoiding an estimated 14-month revenue freeze.',
    },
  },
};
