import type { TechniqueGuide } from '../../types/workshop';

/**
 * Extensive descriptions, sequencing roles, and full-fledged worked examples
 * for all 16 non-SAT participatory/design/systems methods AND all 6 purpose-built
 * Hybrid exercises.
 */
export const PARTICIPATORY_AND_HYBRID_GUIDES: Record<string, TechniqueGuide> = {
  // =========================================================================
  // EXISTING COMPLEMENTARY METHODS (8)
  // =========================================================================
  'ls-124all': {
    overview:
      '1-2-4-All is the foundational micro-structure of Liberating Structures, engineered by Henri Lipmanowicz and Keith McCandless to engage 100% of a room simultaneously in just 12–15 minutes. Starting with 1 minute of silent solo reflection ensures introverts and reflective thinkers form authentic thoughts before social influence kicks in.\n\nPairing up (2 min) creates immediate psychological safety; combining pairs into fours (4 min) cross-pollinates and filters out noise; sharing only the single sharpest insight per quad in plenary (5 min) harvests the collective intelligence of 8 or 800 people with zero microphone hogging.',
    whenToUse:
      'Use as the gold-standard opener for almost any workshop to surface focal issues, hidden concerns, or initial hypotheses rapidly, or mid-session to re-energize a quiet plenary. Deliverable: a clean plenary harvest of every table’s sharpest insight.',
    sequence: {
      position: 'Opener · Universal Engagement',
      upstream: [],
      downstream: ['cluster-brainstorming', 'starbursting', 'kac', 'gs-sailboat'],
      handoffNote: 'Collect each quad’s top 1–2 insights onto cards to seed Cluster Brainstorming, Starbursting, or Key Assumptions Check.',
    },
    workedExample: {
      title: 'Hospitality Group — Annual General Managers Kickoff (64 Participants)',
      context: 'Historically, the opening Q&A at the annual GM conference consisted of 3 vocal veterans talking while 60 managers checked phones.',
      focalQuestion: 'What is the single biggest guest-experience friction point your property faces right now that headquarters still underestimates?',
      roomSetup: '64 hotel GMs seated in flexible rounds of 4, 15 minutes, crisp chime timer.',
      artifactTitle: '1-2-4-All Plenary Harvest (16 Quads → Top 4 Recurring Signals)',
      walkthrough: [
        { label: '1 Min Solo + 2 Min Pair', content: 'Instant room buzz—every single GM spoke within the first 90 seconds instead of passively listening to slides.' },
        { label: 'Quad Synthesis #1 (Repeated by 9 of 16 Quads)', content: '“Mobile check-in promises skip-the-desk speed, yet ID-verification rules still force 70% of guests into a slower manual line.”' },
        { label: 'Quad Synthesis #2 (Repeated by 6 Quads)', content: '“Housekeeping tablet sync lags 45 minutes, causing front desk to assign uncleaned rooms.”' },
        { label: 'Quad Synthesis #3 (Outlier Gem)', content: '“New corporate booking portal stripped out loyalty room-preference notes.”' },
      ],
      outcome: 'In 15 minutes, HQ had 100% frontline participation and pivoted the afternoon workshop directly onto mobile check-in and housekeeping sync.',
    },
  },
  'ls-troika': {
    overview:
      'Troika Consulting is a brisk, high-trust peer-coaching Liberating Structure where groups of three rotate roles—one “Client” and two “Consultants”—through three 10-minute rounds. The secret ingredient is physical: after the Client presents a real challenge for 2 minutes and answers clarifying questions, the Client literally turns their back (or mutes camera/mic) while the two Consultants talk openly as if the Client isn’t there.\n\nBecause the Client cannot interrupt, defend, or say “yes, but…”, they actually HEAR fresh reframings and blind spots that normal advice-giving bounces off.',
    whenToUse:
      'Deploy mid-workshop when participants have personal or functional execution blockers, or when you need peer-to-peer energy and cross-silo empathy without facilitator bottlenecks. Deliverable: concrete next steps and fresh reframings for every person in the room.',
    sequence: {
      position: 'Groan / Convergent · Peer Coaching & Reframing',
      upstream: ['ls-124all', 'gs-sailboat', 'sys-iceberg-loops'],
      downstream: ['ls-15pct', 'hyb-triz-15pct', 'sys-impact-effort'],
      handoffNote: 'Have every participant distill the best suggestion they heard as Client into a concrete 15% Solution commitment.',
    },
    workedExample: {
      title: 'Cross-Functional Product Leaders — Unsticking Quarterly Roadmap Friction',
      context: 'Nine product managers felt stuck between impatient sales reps and overstretched engineering squads.',
      focalQuestion: 'What specific stakeholder or delivery bottleneck on your roadmap do you need fresh eyes on right now?',
      roomSetup: '9 PMs split into 3 trios sitting knee-to-knee, 30 minutes (3 × 10-minute rounds).',
      artifactTitle: 'Sample Troika Round — Enterprise Onboarding PM (Client)',
      walkthrough: [
        { label: 'Client Pitch (2 min)', content: '“Sales keeps promising custom data imports during deals, derailing our sprint every two weeks. Pushing back just escalates to the CRO.”' },
        { label: 'Clarifying Q&A (2 min)', content: 'Consultants asked: “Does Sales know what feature slips when they add a custom import? No—they never see the trade-off.”' },
        { label: 'Back-Turned Consultation (4 min)', content: 'Consultants noted: “She’s fighting a political battle with private emails. What if she gives Sales a 1-page ‘Swap Menu’—you can take custom import X if you pick which Q2 sales request moves to Q3?”' },
        { label: 'Client Reflection (2 min)', content: '“Sitting quietly without defending made me realize I never gave the CRO a visible swap choice—I only said no.”' },
      ],
      outcome: 'Within 48 hours the PM introduced the 1-page Swap Menu at Monday pipeline review, cutting unscheduled custom imports by 60% that quarter.',
    },
  },
  'ls-triz': {
    overview:
      'Liberating Structures TRIZ uses paradoxical “reverse brainstorming” to make discussing taboo organizational dysfunctions safe, hilarious, and brutally honest. Instead of asking “How can we improve?” (which invites polite platitudes), the facilitator asks: “How could we GUARANTEE the absolute worst possible result?”\n\nOnce the room fills a flipchart with absurdly effective sabotage tactics, Step 2 flips the mirror: “Star everything on this list that we are ALREADY doing, in whole or in part.” Laughter dissolves defensiveness, allowing sacred cows to be named and dismantled in Step 3.',
    whenToUse:
      'Use when a team is trapped in polite consensus, cynicism, or bureaucratic inertia and refuses to name the counterproductive habits everyone privately complains about. Deliverable: a candid list of self-sabotaging habits to stop immediately.',
    sequence: {
      position: 'Groan Zone · Sacred-Cow Demolition',
      upstream: ['ls-124all', 'gs-sailboat', 'sys-iceberg-loops'],
      downstream: ['ls-15pct', 'hyb-triz-15pct', 'force-field'],
      handoffNote: 'Immediately pair the starred “what we already do” list with 15% Solutions or Force Field so candid critique converts into concrete stop-doing actions.',
    },
    workedExample: {
      title: 'Public-Sector Digital Agency — Breaking 9-Month Procurement Paralysis',
      context: 'A 24-person transformation team had shipped zero citizen-facing updates in two quarters despite working overtime.',
      focalQuestion: 'What must we do to guarantee our digital services take 3 years to ship and delight nobody?',
      roomSetup: '24 participants at 6 tables of 4, 30 minutes.',
      artifactTitle: 'TRIZ Sabotage List → Starred Reality Check',
      walkthrough: [
        { label: 'Step 1 (Guaranteed Failure Ideas)', content: '“Require 7 sequential sign-offs from committees that meet monthly” · “Never let engineers talk to citizens” · “Write a 140-page spec before testing one screen.”' },
        { label: 'Step 2 (Starred — What We Already Do!)', content: '★ 5 of our 7 committees currently review sequentially · ★ Citizen testing only happens AFTER code freeze · ★ Every minor UI copy tweak triggers a full legal ticket.' },
        { label: 'Step 3 (First Stop-Doing Moves)', content: 'Replace sequential committee reviews with one 30-minute joint bi-weekly demo; pre-approve plain-language UI copy patterns with Legal.' },
        { label: 'Room Energy Shift', content: 'A silent, exhausted room broke into laughter in minute 4 and reached unanimous candor by minute 18.' },
      ],
      outcome: 'The agency replaced 4 sequential approval boards with one fortnightly joint showcase, cutting release lead time from 16 weeks to 3 weeks.',
    },
  },
  'gs-hownowwow': {
    overview:
      'How-Now-Wow is a Gamestorming convergence matrix that solves the “Creative Paradox”: after wild brainstorming, groups almost always vote only for safe, familiar ideas and kill anything genuinely original. By plotting options on two axes—Originality (Normal vs. Original) and Feasibility (Easy vs. Hard)—the room visually protects three distinct buckets.\n\n“Now” (blue) captures safe quick wins; “Wow” (yellow) spotlights original, doable breakthroughs worth immediate piloting; “How” (green) preserves bold long-term moonshots for R&D rather than throwing them away.',
    whenToUse:
      'Deploy right after divergent ideation (Cluster Brainstorming, Crazy 8s, or Opportunities Incubator) when you have 15–30 raw ideas and want a balanced portfolio that does not suffocate bold innovation. Deliverable: a 3-bucket idea portfolio (Now / Wow / How).',
    sequence: {
      position: 'Convergent · Balanced Idea Filtering',
      upstream: ['cluster-brainstorming', 'dt-hmw-crazy8s', 'opportunities-incubator'],
      downstream: ['dt-assumption-experiment', 'premortem', 'sys-impact-effort'],
      handoffNote: 'Move “Now” items straight to Impact–Effort quick execution and send top “Wow” breakthroughs to Experiment Canvas or Premortem.',
    },
    workedExample: {
      title: 'Retail Banking App — Reimagining Youth Savings Engagement',
      context: 'After Crazy 8s sketching, the product team had 24 concepts ranging from minor UI tweaks to wild gamified social accounts.',
      focalQuestion: 'Which of our 24 youth-savings concepts are quick wins (Now), doable breakthroughs (Wow), or future moonshots (How)?',
      roomSetup: '9 participants (Product, Design, Compliance, Marketing, Eng), 30 minutes, Studio Live Convergence Board.',
      artifactTitle: 'How-Now-Wow Matrix Selection (24 Cards → 6 Selected)',
      walkthrough: [
        { label: 'NOW (Normal + Easy)', content: '“Automated round-up spare change into savings vault” · “Clear progress bar on first-car goal.”' },
        { label: 'WOW (Original + Doable — Protected!)', content: '“Parent-matched micro-milestones: parent auto-matches $5 every time teen completes a 3-week streak” (originally dismissed as weird until plotted here).' },
        { label: 'HOW (Original + Hard — Parked for R&D)', content: '“Group friend-trip shared escrow wallet with split-bill rules” (requires complex multi-party KYC).' },
        { label: 'Portfolio Rule Applied', content: 'Team committed to shipping 2 Now items this sprint AND prototyping 1 Wow breakthrough next month.' },
      ],
      outcome: 'The protected “Wow” parent-match streak feature drove 3.1× higher 90-day active savings retention than standard round-ups in the beta launch.',
    },
  },
  ldj: {
    overview:
      'Lightning Decision Jam (LDJ), popularized by AJ&Smart from Google Ventures’ Design Sprint toolkit, compresses the entire problem-to-prioritized-action arc into 45 ruthless, mostly silent minutes. Every stage—celebrating what works, naming problems, dot-voting the single sharpest problem, reframing into “How Might We,” sketching/writing solutions, plotting on an Effort/Impact grid, and locking actionable tasks—replaces meandering status meetings with crisp visible decisions.\n\nBecause 70% of the jam runs silently on cards and timers, it eliminates circular debates and produces an actionable 2-week plan every single time.',
    whenToUse:
      'Use when a team of 4–10 people needs to turn a recurring operational annoyance into concrete, owned experiments inside a single 1-hour meeting slot. Deliverable: 1–3 high-impact/low-effort actions with owners ready for Monday.',
    sequence: {
      position: 'All-in-One Rapid Sprint · Divergent → Closure',
      upstream: [],
      downstream: ['ls-15pct', 'indicators'],
      handoffNote: 'Use standalone for 45-minute problem sprints, or follow up 2 weeks later with a quick What / So What / Now What check.',
    },
    workedExample: {
      title: 'Customer Success Team — Fixing Chaotic Enterprise Handover from Sales',
      context: 'Account Execs and CSMs had held four inconclusive 1-hour meetings complaining about sloppy post-sale handoffs.',
      focalQuestion: 'How can we eliminate surprises during the first 30 days of enterprise customer onboarding?',
      roomSetup: '8 participants (4 AEs, 4 CSMs), 45 minutes, wall + timer.',
      artifactTitle: 'LDJ 45-Minute Output Chain',
      walkthrough: [
        { label: 'Top Voted Problem (7 dots)', content: '“CSMs learn about custom verbal promises made during sales demos only after kickoff fails.”' },
        { label: 'Reframed HMW', content: '“How might we capture every deal promise and customer goal cleanly BEFORE the contract is countersigned?”' },
        { label: 'Winning Low-Effort / High-Impact Solution', content: '“Mandatory 5-minute Loom walkthrough + 4-field CRM Mutual Success Card required to trigger Deal-Closed commission credit.”' },
        { label: 'Actionable 2-Week Test', content: 'RevOps adds 4 CRM fields by Wednesday; 2 AE–CSM pairs pilot the Loom handoff on next 6 deals and score handoff readiness 1–5.' },
      ],
      outcome: 'Pilot cut onboarding kickoff escalations from 44% to 8% in three weeks and became standard process across all 30 reps.',
    },
  },
  'world-cafe': {
    overview:
      'World Café is a large-group participatory architecture (pioneered by Juanita Brown, David Isaacs, and integrated into Sam Kaner’s participatory practice) that recreates the informal cross-pollination of café table conversations at scale. Participants sit in groups of 4–5 around butcher-paper tablecloths exploring progressive questions; every 15–20 minutes, everyone EXCEPT one “Table Host” travels to a brand-new table.\n\nThe rotating travelers act as living cross-pollinators, weaving themes from across silos without ever needing a slow, exhausting plenary report-out from 10 breakouts.',
    whenToUse:
      'Choose World Café for 12–60+ participants when you need cross-silo discovery, cultural sense-making, or broad stakeholder input on 2–3 layered strategic questions. Deliverable: richly annotated table maps and a cross-pollinated plenary harvest of systemic themes.',
    sequence: {
      position: 'Divergent / Groan · Large-Group Cross-Pollination',
      upstream: ['ls-124all'],
      downstream: ['cluster-brainstorming', 'hyb-worldcafe-ach', 'kaner-fishbowl', 'sys-impact-effort'],
      handoffNote: 'Harvest the top 2 pattern cards per café table onto a central wall to cluster, score in ACH, or prioritize on an Impact–Effort grid.',
    },
    workedExample: {
      title: 'Post-Merger Integration — Uniting Two Regional Engineering Cultures (32 People)',
      context: 'After acquiring a nimble competitor, engineers from Company A (process-heavy) and Company B (move-fast) barely talked and duplicated tooling.',
      focalQuestion: 'Round 1: What engineering habits from our legacy org are worth protecting? · Round 2: Where do our two ways of working collide most painfully? · Round 3: What one shared operating standard would unlock both teams?',
      roomSetup: '32 engineers across 7 café tables with kraft tablecloths and colored markers, 60 minutes (3 × 15m rounds + 15m harvest).',
      artifactTitle: 'Cross-Pollinated Café Harvest (Top 3 Convergent Themes)',
      walkthrough: [
        { label: 'Table Pattern 1 · Shared CI/CD, Local Language Freedom', content: 'Both sides agreed deployment pipelines must unify, while resisting top-down standardization of internal service languages.' },
        { label: 'Table Pattern 2 · Architectural Decision Records (ADRs)', content: 'Company B liked Company A’s design rigor once reframed as lightweight 1-page ADRs rather than 30-page committees.' },
        { label: 'Table Pattern 3 · Cross-Company Pairing Rotations', content: 'Table 4’s idea of 2-week “embassy swaps” spread across 5 other tables by Round 3.' },
        { label: 'Social Breakthrough', content: 'By Round 3, every engineer had collaborated directly with 10+ peers from the acquired company.' },
      ],
      outcome: 'The group launched a 1-page ADR standard and 6 voluntary cross-company pairing swaps the following Monday, cutting integration friction sharply.',
    },
  },
  'kaner-fishbowl': {
    overview:
      'Sam Kaner’s Fishbowl creates deep listening across groups that normally talk past one another. Four or five chairs sit in an inner circle (plus one deliberately empty “hot seat”) surrounded by an outer ring of silent observers. Only the inner circle may speak; outer-circle participants must listen deeply without interrupting, and may only enter by stepping into the empty chair to offer a missing perspective before vacating it again.\n\nBy separating speaking from listening physically, Fishbowl dismantles defensive cross-talk and lets marginalized, frontline, or minority perspectives be heard in full.',
    whenToUse:
      'Deploy when 12–40 participants hold sharply different lived realities (e.g., HQ vs. Field, Clinical vs. Admin, Engineering vs. Sales) and normal plenary discussions turn into interrupting matches. Deliverable: shared empathy for competing constraints and surfaced non-negotiables.',
    sequence: {
      position: 'Groan Zone · Perspective & Empathy Exchange',
      upstream: ['world-cafe', 'ls-124all'],
      downstream: ['adversarial-collab', 'kaner-gradients', 'hyb-fishbowl-gradients', 'pcff'],
      handoffNote: 'Capture the unspoken constraints surfaced in the inner circle directly into proposal revisions or Gradients of Agreement.',
    },
    workedExample: {
      title: 'National Retail Chain — Store Managers vs. Merchandising HQ',
      context: 'HQ rolled out weekly planogram resets that looked great in spreadsheets but drove 38% store-manager burnout and missed display compliance.',
      focalQuestion: 'What is the real day-to-day reality of executing weekly floor resets—and what constraints is each side invisible to?',
      roomSetup: '26 participants (14 Store Managers, 12 HQ Merchandisers), 40 minutes (two 15-min swapped inner circles + 10-min joint debrief).',
      artifactTitle: 'Fishbowl Perspective Harvest',
      walkthrough: [
        { label: 'Inner Circle 1 (Store Managers Speaking, HQ Silent)', content: 'Revealed that Tuesday delivery trucks arrive 6 hours late in 40% of stores, forcing reset teams to rebuild aisles during peak evening rush.' },
        { label: 'Hot-Seat Intervention (Small-Format Manager)', content: 'Stepped into empty chair to show how 40% of HQ display fixtures literally do not fit urban store doorways.' },
        { label: 'Inner Circle 2 (HQ Speaking, Stores Silent)', content: 'Shared that vendor co-op funding contracts penalize HQ if seasonal displays miss national launch dates by >48 hours.' },
        { label: 'Joint Aha Moment', content: 'Neither side was lazy or rigid—both were trapped by uncoordinated delivery windows and vendor calendar cliffs.' },
      ],
      outcome: 'HQ and Store Ops co-created a 2-tier reset kit (Flagship vs. Compact) and shifted truck delivery SLAs to Monday morning, lifting compliance from 58% to 91%.',
    },
  },
  'kaner-gradients': {
    overview:
      'Sam Kaner’s Gradients of Agreement replaces the blunt, brittle binary of “Majority Vote” (which creates winners and resentful losers) or “Fake Unanimity” (where lukewarm skeptics nod politely and quietly stall execution). Every participant simultaneously signals their true level of support on a 1–5 scale: 1 (Wholehearted), 2 (Minor Reservations), 3 (Lukewarm / Live With It), 4 (Serious Concerns — Need Discussion), or 5 (Block).\n\nSimultaneous signaling eliminates bandwagon conformity, makes the room’s real alignment visible in 30 seconds, and focuses limited closing time exclusively on resolving the concrete objections of 4s and 5s.',
    whenToUse:
      'Use at the Closure stage of any decision workshop whenever a concrete proposal is on the table and durable post-workshop execution matters more than theatrical speed. Deliverable: verified alignment score, targeted proposal amendments, and documented decision rule.',
    sequence: {
      position: 'Closure · Nuanced Alignment & Decision Check',
      upstream: ['pcff', 'force-field', 'kaner-fishbowl', 'sys-impact-effort'],
      downstream: ['ls-15pct', 'indicators'],
      handoffNote: 'Once the proposal clears the pre-agreed Gradients rule, immediately lock individual 15% commitments or monitoring Indicators.',
    },
    workedExample: {
      title: 'Nonprofit Board — Adopting a New Multi-Year Reserve Policy',
      context: 'After 90 minutes of discussion, the Chair was about to call a quick “all in favor?” voice vote on raising operating reserves from 3 to 6 months.',
      focalQuestion: 'What is your true level of support (1–5) for locking 40% of next year’s unrestricted surplus into operating reserves until we hit 6 months?',
      roomSetup: '11 board members, 15 minutes, Studio Live Convergence Board (Gradients poll).',
      artifactTitle: 'Two-Round Gradients Poll & Targeted Amendment',
      walkthrough: [
        { label: 'Declared Decision Rule', content: '“Passes if zero 5s and at most two 4s; otherwise we hear every 4 and 5 and revise.”' },
        { label: 'Round 1 Simultaneous Poll', content: '1s: 4 · 2s: 3 · 3s: 1 · 4s: 2 · 5s: 1 (Program Committee Chair blocked!).' },
        { label: 'Hearing the 5 & 4s (Single Condition Asked)', content: 'Program Chair: “If a sudden grant cut hits our shelter mid-year, a rigid lock forces layoffs. Add a board supermajority emergency-release trigger and I’m a 2.”' },
        { label: 'Round 2 Re-Poll (After Adding 2-Line Release Clause)', content: '1s: 6 · 2s: 4 · 3s: 1 · 4s: 0 · 5s: 0 — Passed cleanly with zero silent saboteurs.' },
      ],
      outcome: 'What looked like a split vote resolved in 11 minutes into wholehearted alignment plus a smarter emergency governance clause.',
    },
  },

  // =========================================================================
  // NEW COMPLEMENTARY NON-SAT EXERCISES (8)
  // =========================================================================
  'dt-hmw-crazy8s': {
    overview:
      'How Might We (HMW) + Crazy 8s combines two iconic Design Thinking / Design Sprint rituals into one high-velocity divergent engine. First, HMW reframes depressing problems into optimistic, solution-open design prompts—broad enough to invite novel mechanisms, narrow enough to keep the team grounded. Then Crazy 8s puts a strict 8-minute clock on a sheet folded into 8 boxes (1 minute per sketch).\n\nThat ruthless 60-second pace is psychologically essential: panels 1–3 empty out the stale, obvious ideas already sitting in everyone’s head, forcing genuine creative leaps in panels 5–8. Visual sketching also neutralizes verbal dominance, letting quiet builders and engineers outshine smooth talkers during the silent Art Museum gallery dot-vote.',
    whenToUse:
      'Deploy right after a diagnostic or journey-mapping session when the room knows the core pain points but is stuck generating incremental, look-alike proposals. Deliverable: a visual heat-map gallery of 2–3 distinct prototype-ready solution concepts.',
    sequence: {
      position: 'Divergent · Rapid Visual Solution Ideation',
      upstream: ['dt-empathy-journey', 'hyb-journey-kac', 'starbursting'],
      downstream: ['gs-hownowwow', 'dt-assumption-experiment', 'hyb-hmw-premortem'],
      handoffNote: 'Take the top 3 heat-map sketch clusters into How-Now-Wow to filter feasibility or into Assumption Mapping to design a 1-week validation test.',
    },
    workedExample: {
      title: 'Telehealth Clinic — Redesigning Post-Visit Care Instructions for Elderly Patients',
      context: '42% of senior patients forgot medication changes within 72 hours of a video visit, driving preventable readmissions.',
      focalQuestion: 'How might we make post-visit medication instructions effortless for an 80-year-old patient and their caregiver to follow accurately?',
      roomSetup: '8 participants (Nurse Practitioner, Geriatrician, UX Designer, Care Coordinator, Engineer), 35 minutes, A4 paper + thick black Sharpies.',
      artifactTitle: 'Crazy 8s Art Museum Gallery (64 Sketches → Top 3 Heat-Map Clusters)',
      walkthrough: [
        { label: 'Panels 1–3 (Obvious Ideas Cleared Early)', content: 'PDF summary emails, larger fonts, push notifications—quickly exhausted by minute 3.' },
        { label: 'Heat-Map Winner #1 (9 dots · Panel 6)', content: '“1-Tap Caregiver Audio Note”: clinician records a 45-second plain-voice summary at visit close that texts directly to both patient and adult child.' },
        { label: 'Heat-Map Winner #2 (7 dots · Panel 7)', content: '“Visual Pill-Tray Diff Card”: side-by-side photo card showing ONLY what changed (“STOP Blue Pill → START Green Pill at Breakfast”).' },
        { label: 'Heat-Map Winner #3 (5 dots · Panel 8)', content: '“24-Hour Automated Voice Check-In” asking 2 simple yes/no confirmation questions.' },
      ],
      outcome: 'The team combined Winner #1 and #2 into a clickable mockup tested with 6 real patients 4 days later, cutting 72-hour medication confusion errors by 63%.',
    },
  },
  'dt-empathy-journey': {
    overview:
      'Empathy & Current-State Journey Mapping aligns siloed departments around the only timeline that actually matters: the lived, chronological experience of a real customer, citizen, or employee. Organizations naturally structure themselves into vertical silos (Marketing, Sales, Ops, Support), meaning no single department ever sees the cumulative friction a human suffers crossing handoffs.\n\nBy laying out Doing, Thinking, Feeling (as a visible emotion curve), and Backstage Causes along one shared wall strip—and explicitly tagging unverified guesses with “?” flags—the group pinpoints the 2–3 “Moments of Truth” where fixing one broken handoff transforms the entire relationship.',
    whenToUse:
      'Use early in service redesign, onboarding fixes, employee-experience labs, or churn workshops when different teams hold conflicting mental models of where users struggle. Deliverable: an end-to-end journey wall highlighting top emotional drop-offs, backstage causes, and evidence gaps.',
    sequence: {
      position: 'Early Divergent · Human-Centered Diagnosis',
      upstream: ['ls-124all', 'starbursting'],
      downstream: ['dt-hmw-crazy8s', 'kac', 'hyb-journey-kac', 'sys-iceberg-loops'],
      handoffNote: 'Turn the top 2–3 emotional drop-offs into HMW sketching prompts, and route every “?” guess flag directly into Key Assumptions Check.',
    },
    workedExample: {
      title: 'Municipal Permitting Office — Small Restaurant Opening Journey',
      context: 'Independent cafe owners waited an average of 134 days to open, yet Fire, Health, and Building departments each insisted their own review took “under 15 days.”',
      focalQuestion: 'What does a first-time cafe owner actually experience from signing a lease to passing final inspection?',
      roomSetup: '11 participants (Building Inspector, Health Officer, Fire Marshal, Intake Clerk, 2 Local Cafe Owners), 50 minutes, 5-meter butcher-paper strip.',
      artifactTitle: '7-Stage Current-State Journey & Emotion Valley Map',
      walkthrough: [
        { label: 'Stage 2 · Plan Submission (Emotion: −2)', content: 'Owner uploads identical floor plan to 3 separate portals in 3 incompatible file formats.' },
        { label: 'Stage 4 · Contradictory Corrections (Deepest Valley: −5)', content: 'Health orders hand-sink moved 2 meters left; 3 weeks later Fire rejects the new sink placement for blocking egress—neither department sees the other’s notes.' },
        { label: 'Backstage Cause Surfaced', content: 'Zero shared case ID across the 3 municipal software databases; applicants act as manual couriers between agencies.' },
        { label: 'Flagged Blind Spot (“?”)', content: 'Assumed owners wanted a 24/7 chatbot; invited owners said they actually wanted ONE pre-submission 20-minute joint checklist call.' },
      ],
      outcome: 'The city launched a single shared case number and a weekly 20-minute tri-agency pre-check clinic, slicing average cafe permitting time from 134 to 58 days.',
    },
  },
  'dt-assumption-experiment': {
    overview:
      'Popularized by David Bland and Alex Osterwalder in Testing Business Ideas, Assumption Mapping & Experiment Canvas bridges the gap between workshop ideation and real-world evidence. Instead of debating whether a new product, policy, or operating model “sounds good,” the team decomposes it across three lenses—Desirability (do people want it?), Viability (does the math/policy work?), and Feasibility (can we build/deliver it?)—and plots every belief on an Importance × Evidence 2×2.\n\nCards landing in the top-right quadrant (Mission-Critical + Zero Evidence) are “Leap-of-Faith” risks. Rather than writing a 6-month project charter, the room designs a cheap, falsifiable 5–10 day experiment with a hard numeric pass/fail bar defined upfront.',
    whenToUse:
      'Run right after selecting a promising concept (from Crazy 8s, How-Now-Wow, or Opportunities Incubator) and BEFORE allocating engineering, budget, or executive prestige. Deliverable: 1–3 owned rapid validation experiments with explicit kill/pivot criteria.',
    sequence: {
      position: 'Convergent · Evidence-First Validation',
      upstream: ['dt-hmw-crazy8s', 'gs-hownowwow', 'kac', 'opportunities-incubator'],
      downstream: ['sys-impact-effort', 'indicators', 'kaner-gradients'],
      handoffNote: 'Slot the 1–2 week experiments into the “Now” lane of your Roadmap and track their pass/fail metrics on the Indicators Board.',
    },
    workedExample: {
      title: 'B2B Logistics Platform — Launching Instant Cargo Micro-Insurance at Checkout',
      context: 'Product wanted to spend 5 months building an automated insurance underwriting engine inside its freight booking portal.',
      focalQuestion: 'What leap-of-faith assumptions must be true for instant cargo insurance to pay off, and how can we test the riskiest one in 10 days?',
      roomSetup: '7 participants (PM, Tech Lead, Sales, Insurance Partner, Legal), 45 minutes.',
      artifactTitle: 'Importance × Evidence 2×2 & Top-Right Experiment Card',
      walkthrough: [
        { label: 'Top-Right Leap of Faith #1 (Desirability)', content: '“Mid-size shippers will pay a 1.2% per-load fee at checkout instead of relying on their blanket annual policy.” (Critical · Zero Evidence).' },
        { label: 'Top-Right Leap of Faith #2 (Viability)', content: '“Dispatcher booking the truck actually has authority to approve an extra $140 insurance line item.” (Critical · Zero Evidence).' },
        { label: '10-Day Concierge Experiment Card', content: 'Add a clean “Add Instant All-Risk Coverage ($X)” checkbox on 200 live quotes; behind the scenes, operations binds policies manually via existing broker within 2 hours.' },
        { label: 'Pre-Agreed Pass / Pivot Threshold', content: 'Measure: Opt-in click + completed bind rate. Pass if >= 12% attach rate across 200 quotes; Pivot to “Account-Level Annual Toggle for Finance” if < 5%.' },
      ],
      outcome: 'The 10-day test saw 19% interest clicks but only 3% completed binds because dispatchers lacked spend authority—saving 5 months of wasted engineering and pivoting cleanly to a Finance pre-approval toggle.',
    },
  },
  'ls-15pct': {
    overview:
      '15% Solutions is one of the highest-leverage closing structures in Liberating Structures, inspired by systems thinker Gareth Morgan. Workshops often end with grand recommendations that depend on the “85%” controlled by absent executives, external regulators, or next year’s budget—guaranteeing post-workshop inertia and cynicism.\n\n15% Solutions flips focus onto the 15% of freedom, discretion, and resources every participant ALREADY controls today. Through silent reflection followed by brisk coaching in trios, vague good intentions sharpen into specific, fearless Monday-morning moves that generate immediate visible momentum.',
    whenToUse:
      'Use in the Closure phase of almost any workshop—especially large cross-functional rooms, retrospectives, or culture resets—to guarantee every participant walks out with personal agency rather than a wish list. Deliverable: public personal micro-commitments paired with 14-day accountability buddies.',
    sequence: {
      position: 'Closure · Distributed Personal Momentum',
      upstream: ['ls-triz', 'ls-w3', 'kaner-gradients', 'ls-troika'],
      downstream: [],
      handoffNote: 'Use as the final energizing action block after group decisions are locked, capturing buddy check-in dates before leaving the room.',
    },
    workedExample: {
      title: 'Global Pharma R&D — Closing a Cross-Site Collaboration Summit (48 Scientists)',
      context: 'After a full day diagnosing data-sharing silos, participants were grumbling that “IT needs to replace the global LIMS platform first.”',
      focalQuestion: 'Without waiting for global IT or extra headcount, what is YOUR 15% move this week to make assay data easier for another lab to reuse?',
      roomSetup: '48 scientists in 16 trios, 25 minutes, index cards + Commitment Wall.',
      artifactTitle: 'Sample Coached 15% Commitments (Before → After Trio Coaching)',
      walkthrough: [
        { label: 'Principal Scientist (Sharpened in Trio)', content: 'Before: “Push for unified templates.” → After 15%: “By Thursday 15:00, publish my team’s 1-page metadata checklist in our shared folder and walk Lab B through it for 15 minutes.”' },
        { label: 'Bioinformatics Lead', content: '“Add a 3-line README header to my next 5 assay notebooks so wet-lab colleagues can read outputs without emailing me.”' },
        { label: 'Site Operations Manager', content: '“Reserve 10 minutes at every Friday lab huddle for one guest lightning demo from the Boston site.”' },
        { label: 'Accountability Lock', content: 'Each trio scheduled a 10-minute calendar check-in 14 days later before closing notebooks.' },
      ],
      outcome: 'At the 14-day check-in, 41 of 48 scientists had completed their 15% move, creating grassroots metadata standards 8 months before global IT rolled out new software.',
    },
  },
  'ls-w3': {
    overview:
      'What, So What, Now What? (W³) is a classic experiential learning ladder adapted by Liberating Structures to prevent the #1 failure mode of group debriefs: jumping straight from an emotional reaction into competing solutions. By physically and temporally separating Stage 1 (WHAT — pure camera-observable facts), Stage 2 (SO WHAT — patterns, tensions, and meaning), and Stage 3 (NOW WHAT — concrete actions), W³ builds a shared reality before anyone argues over fixes.\n\nRunning each stage through a rapid 1-2-4-All pulse scales it effortlessly from a 6-person squad to a 60-person department review.',
    whenToUse:
      'Deploy after a product launch, pilot test, crisis response, customer research sprint, or dense analytical block (like ACH or Chronologies) to synthesize learning cleanly into next moves. Deliverable: a 3-column learning-to-action record.',
    sequence: {
      position: 'Convergent · Structured Sense-Making Debrief',
      upstream: ['chronologies', 'ach', 'dt-empathy-journey', 'world-cafe'],
      downstream: ['ls-15pct', 'sys-impact-effort', 'indicators'],
      handoffNote: 'Carry Stage 3 (“Now What?”) items straight into Impact–Effort prioritization or 15% personal commitments.',
    },
    workedExample: {
      title: 'EdTech Product Team — Debriefing a 4-Week School District Pilot',
      context: 'Teachers loved the lesson-planning tool in interviews, yet weekly active usage fell from 78% in Week 1 to 31% in Week 4.',
      focalQuestion: 'Looking at our 4-week pilot telemetry and classroom visits, what actually happened, what does it mean, and what do we change next?',
      roomSetup: '12 participants (Product, Curriculum, Eng, Customer Success), 35 minutes, 3 sequential flipcharts.',
      artifactTitle: '3-Stage W³ Synthesis Wall',
      walkthrough: [
        { label: '1 · WHAT? (Facts Only — Zero Blame)', content: '“Logins peaked Sunday evenings (62% of traffic)” · “Average time to import existing Google Slides was 19 minutes” · “Usage plunged after Week-2 district grading week.”' },
        { label: '2 · SO WHAT? (Shared Meaning)', content: '“Teachers don’t dislike the AI planner—they abandon it whenever migrating existing lessons takes longer than teaching from old slides under time pressure.”' },
        { label: '3 · NOW WHAT? (Concrete Next Moves)', content: '1) Build 1-click Google Slides importer before District #2 pilot · 2) Shift onboarding office hours to Sunday 18:00–20:00 · 3) Pause building new rubric builder until import time drops <2 minutes.' },
        { label: 'Facilitator Catch', content: 'Intercepted “teachers aren’t tech-savvy” in Stage 1 and reframed it into the observable 19-minute import-time fact.' },
      ],
      outcome: 'Building the 1-click Slides importer lifted Week-4 teacher retention in District #2 from 31% to 74%.',
    },
  },
  'sys-iceberg-loops': {
    overview:
      'The Systems Iceberg & Causal Loops tool (grounded in Donella Meadows and Peter Senge’s systems thinking) breaks chronic organizational firefighting. When the same failure keeps recurring despite talented people and repeated “action plans,” the problem is almost never at the tip of the iceberg (Events)—it lives underwater in repeating Patterns, reinforcing Structures/Incentives, and hidden Mental Models.\n\nSketching a tight 4–6 node causal feedback loop exposes how well-intentioned quick fixes accidentally amplify the exact problem they try to solve, guiding the group to a single high-leverage structural change instead of ten exhausting Band-Aids.',
    whenToUse:
      'Deploy when a team says “we fixed this twice last year and it’s back again” (recurring outages, perpetual burnout, chronic cross-team bottlenecks, stubborn churn). Deliverable: a 4-layer Iceberg map, 1–2 feedback loops, and 1–2 structural leverage interventions.',
    sequence: {
      position: 'Groan Zone · Structural Root-Cause Diagnosis',
      upstream: ['gs-sailboat', 'chronologies', 'cluster-brainstorming'],
      downstream: ['hyb-triz-15pct', 'force-field', 'kac', 'sys-impact-effort'],
      handoffNote: 'Test the high-leverage structural intervention using Force Field Analysis or turn counterproductive habits into a TRIZ → 15% pivot.',
    },
    workedExample: {
      title: 'B2B Cloud Platform — Chronic “Heroic Firefighting” Engineering Cycle',
      context: 'Despite hiring 15 more engineers, production incidents rose 30% YoY and roadmap delivery slipped every single quarter.',
      focalQuestion: 'What underlying structures, incentives, and feedback loops keep trapping our engineering org in endless firefighting?',
      roomSetup: '10 participants (VP Eng, 4 Tech Leads, PMs, SRE, HR), 50 minutes, Iceberg poster + causal loop board.',
      artifactTitle: '4-Layer Iceberg & Vicious “Fixes That Fail” Loop',
      walkthrough: [
        { label: 'Layer 1 & 2 · Events & Patterns', content: 'Event: Q3 flagship release slipped 6 weeks. Pattern: Every 2 months, urgent prod incidents hijack 40% of sprint capacity.' },
        { label: 'Layer 3 · Structures & Incentives', content: 'OKRs reward ONLY new feature launches; reliability debt has zero dedicated allocation; promotions celebrate “midnight outage heroes.”' },
        { label: 'Reinforcing Feedback Loop Drawn', content: 'Feature deadline pressure (+) → Skip automated tests/refactoring (+) → Rising prod outages (+) → Emergency firefighting steals sprint time (+) → Even worse feature deadline pressure!' },
        { label: 'Layer 4 · Mental Model & Leverage Point', content: 'Mental model: “Time spent on reliability is ‘non-productive.’” · Leverage Point: Cap feature allocation at 75% (25% protected stability budget) AND require zero-incident stability metrics for staff promotions.' },
      ],
      outcome: 'Changing the promotion rubric and protecting 25% stability capacity broke the loop within two quarters, cutting Sev-1 incidents 58% while increasing net feature velocity.',
    },
  },
  'gs-sailboat': {
    overview:
      'Sailboat & Anchor (from Luke Hohmann’s Innovation Games and Dave Gray’s Gamestorming) uses an immediately intuitive nautical metaphor to map strategic reality in 35 minutes: the Island (desired future vision), Wind (tailwinds and capabilities propelling us), Anchors (internal drag holding us back), and Rocks (upcoming external hazards).\n\nBecause visual metaphors bypass corporate jargon and defensiveness, mixed audiences—from executives to frontline staff—surface candid truths about internal drag and looming risks far faster than in formal SWOT or risk-register meetings.',
    whenToUse:
      'Use as a high-energy opening frame for quarterly resets, strategy kickoffs, or cross-functional project health checks with 5–20 participants. Deliverable: a shared visual diagnosis highlighting the #1 Anchor to cut and #1 Rock to navigate.',
    sequence: {
      position: 'Early Divergent · Visual Alignment & Risk Scan',
      upstream: ['ls-124all'],
      downstream: ['hyb-sailboat-bowtie', 'sys-iceberg-loops', 'force-field', 'sys-impact-effort'],
      handoffNote: 'Promote the top-voted Rock into Bowtie Risk Barriers (or the Sailboat × Bowtie hybrid) and feed top Anchors into Systems Iceberg or Force Field.',
    },
    workedExample: {
      title: 'Mid-Market Industrial Distributor — Q2 Commercial Turnaround Kickoff',
      context: 'Sales, Warehouse, and Pricing teams arrived at a half-day offsite blaming each other for flat margins.',
      focalQuestion: 'As we sail toward 18% EBITDA growth this year, what is pushing us forward, dragging us down, and threatening our hull ahead?',
      roomSetup: '14 participants, 35 minutes, large drawn sailboat wall canvas with 4 sticky colors.',
      artifactTitle: 'Completed Sailboat Canvas (44 Cards → Top Voted Forces)',
      walkthrough: [
        { label: 'ISLAND (Shared 12-Month Goal)', content: '“98% next-day fill rate on top-500 SKUs and 18% EBITDA without losing core mid-market accounts.”' },
        { label: 'WIND (Tailwinds)', content: '“20-year local driver relationships” · “New automated warehouse scanner rollout completed in Jan.”' },
        { label: 'TOP ANCHOR (11 dots · Internal Drag)', content: '“Reps still grant 12% ad-hoc discounts via email with zero visibility into real-time SKU margin.”' },
        { label: 'TOP ROCK (10 dots · Looming Hazard)', content: '“Two largest brass-valve suppliers facing Q3 port labor strike with only 14 days safety stock.”' },
      ],
      outcome: 'In 35 minutes, blame evaporated into two concrete afternoon workstreams: a real-time margin floor tool (cutting the Anchor) and a Bowtie barrier plan for the port strike (navigating the Rock).',
    },
  },
  'sys-impact-effort': {
    overview:
      'Impact–Effort & Now-Next-Later Roadmap solves the classic workshop hangover: walking away with 22 exciting “priorities” and zero capacity to execute them. First, the facilitator places ONE medium-sized anchor card dead center on a 2×2 matrix (Impact vs. Effort) so every other option is positioned RELATIVELY—preventing inflation where every pet project claims “high impact, low effort.”\n\nSecond, options move into strict capacity-capped lanes: Now (0–30 days, max 3 items), Next (30–90 days, max 4), Later (90d+), and an explicit “Not Doing” parking lane so trade-offs are transparent before anyone leaves the room.',
    whenToUse:
      'Deploy in the Closure phase whenever prior exercises have generated 8–20 strong actions, fixes, or initiatives and the group must leave with a realistic, owned execution sequence. Deliverable: a capacity-capped 30/90-day roadmap with named owners and explicit Not-Doing choices.',
    sequence: {
      position: 'Closure · Capacity-Capped Execution Roadmap',
      upstream: ['gs-hownowwow', 'dt-assumption-experiment', 'force-field', 'hyb-hmw-premortem'],
      downstream: ['kaner-gradients', 'ls-15pct'],
      handoffNote: 'Run a quick 5-minute Gradients check on the Now/Next lanes to confirm owners actually have capacity to deliver.',
    },
    workedExample: {
      title: 'B2B Customer Operations — Sequencing 14 Post-Workshop Improvement Plays',
      context: 'A 1-day operational excellence workshop generated 14 genuinely useful proposals, but Ops only had bandwidth for 3 simultaneous changes.',
      focalQuestion: 'Which 3 initiatives belong in our next 30 days (Now), what queues for Next, and what do we explicitly stop or defer?',
      roomSetup: '10 team leads, 35 minutes, 2×2 Impact–Effort grid beside 3-lane Now/Next/Later board.',
      artifactTitle: 'Capacity-Capped Portfolio (14 Cards → 3 Now / 3 Next / 4 Not-Doing)',
      walkthrough: [
        { label: 'Anchor Reference Card', content: 'Placed “Self-Serve Billing Portal Update” dead center (Medium Impact / Medium Effort) to calibrate all 13 other cards.' },
        { label: 'NOW Lane (Max 3 · 0–30 Days)', content: '1) Auto-route VIP tickets to senior queue (Owner: Maya) · 2) 5-min Loom Sales→CS handoff (Owner: Liam) · 3) Top-10 FAQ macro refresh (Owner: Priya).' },
        { label: 'NEXT Lane (30–90 Days)', content: 'Self-serve billing portal · Automated renewal health alerts · Tier-2 certification rubric.' },
        { label: 'EXPLICIT NOT-DOING (Crucial Trade-Off)', content: 'Paused custom internal dashboard rebuild and 24/7 live chat pilot for 6 months—freeing 18 hours/week for the Now lane.' },
      ],
      outcome: 'Because 4 initiatives were explicitly parked in Not-Doing, all 3 Now-lane actions shipped on schedule within 28 days.',
    },
  },

  // =========================================================================
  // PURPOSE-BUILT HYBRID EXERCISES (6)
  // =========================================================================
  'hyb-triz-15pct': {
    overview:
      'TRIZ → 15% Solutions fuses two complementary Liberating Structures into a single, anti-fragile behavioral pivot. Running TRIZ alone often leaves a room laughing loudly at its own bureaucracy—and then walking out feeling cynical because “management won’t change those policies.” Running 15% Solutions alone often produces polite, shallow tweaks because the real sacred cows were never named.\n\nFusing them creates an unbeatable emotional arc: Phase 1–2 uses playful sabotage to expose counterproductive habits with 100% candor, Phase 3 dot-votes the top 3 sacred cows, and Phase 4 immediately converts that liberated energy into concrete, coached personal Stop/Start actions everyone can execute Monday morning without waiting for permission.',
    whenToUse:
      'Deploy in transformation turnarounds, post-reorg resets, or quarterly retros whenever a group of 6–40 people is stuck in blame, cynicism, or “waiting for leadership.” Deliverable: top 3 organizational habits to stop + a wall of peer-coached personal 15% moves.',
    hybridRationale:
      'Fuses Liberating Structures TRIZ (safe candor to expose systemic self-sabotage) directly with 15% Solutions (immediate personal agency), preventing both “cynical venting without action” and “timid actions that ignore elephants in the room.”',
    sequence: {
      position: 'Convergent · Sacred-Cow Removal → Immediate Agency',
      upstream: ['sys-iceberg-loops', 'gs-sailboat', 'ls-124all'],
      downstream: ['kaner-gradients', 'indicators'],
      handoffNote: 'Track adherence to the top 3 stopped habits at your next 30-day retrospective or on the Indicators board.',
    },
    workedExample: {
      title: 'Global Financial Services IT — Breaking Meeting Overload & Slow Decisions',
      context: 'An internal survey showed engineers spent 22 hours/week in status meetings while delivery speed fell 18%. Leadership feared another “meeting hygiene” memo would be ignored.',
      focalQuestion: 'How could we guarantee our teams spend 100% of their week in meetings and ship nothing—and what is our 15% move to break that habit Monday?',
      roomSetup: '28 engineering & product leads across 7 tables of 4, 45 minutes.',
      artifactTitle: 'TRIZ Sacred Cows → Coached 15% Stop/Start Commitments',
      walkthrough: [
        { label: 'Phase 1–2 (TRIZ Mirror)', content: 'Top starred reality items: ★ “Invite 14 people ‘just in case’ to every review” ★ “Spend the first 35 minutes reading status slides aloud” ★ “Schedule recurring meetings with zero expiration dates.”' },
        { label: 'Phase 3 (Top 2 Sacred Cows Voted to Kill)', content: '1) Live slide-reading status meetings (19 dots) · 2) Default 60-minute calendar invites with >6 attendees (15 dots).' },
        { label: 'Phase 4 (Sample 15% Moves — Director)', content: '“Monday at 09:00, I will cancel my 14-person Tuesday status sync and replace it with a 5-bullet async Loom + optional 15-min blocker clinic.”' },
        { label: 'Phase 4 (Sample 15% Moves — Squad Lead)', content: '“Decline any invite lacking a written decision prompt and shrink all my team’s default bookings to 25 minutes starting this week.”' },
      ],
      outcome: 'Within 14 days, average meeting load across the 28 leads and their teams dropped by 6.4 hours/week without a single top-down HR policy memo.',
    },
  },
  'hyb-journey-kac': {
    overview:
      'Customer Journey × Key Assumptions Stress-Test fuses Design Thinking’s human-centered Journey Mapping with intelligence analysis’s Key Assumptions Check (KAC). Pure Design Thinking workshops frequently suffer from “empathy theater”—teams draw eloquent journey maps filled with internal guesses about why customers drop off, then rush straight into designing expensive features around unverified fiction.\n\nPure SAT KAC workshops, conversely, often produce dry, abstract assumptions disconnected from lived reality. By sketching the 6-stage journey first, planting blue “ASSUMED?” flags directly on emotional drop-offs, and pulling those exact beliefs into a Solid / Caveated / Fragile KAC audit + Opposite Flip, teams unite visceral empathy with surgical analytical rigor.',
    whenToUse:
      'Ideal for product discovery, service redesign, GTM revamps, and digital transformation workshops where user experience AND factual rigor both determine ROI. Deliverable: an annotated journey map paired with an audited KAC risk table and research priorities.',
    hybridRationale:
      'Combines Design Thinking Journey Mapping (grounds the team in chronological human friction) with SAT Key Assumptions Check (audits which journey beliefs are actually Fragile guesses before investing).',
    sequence: {
      position: 'Groan Zone · Empathy + Belief Audit',
      upstream: ['ls-124all', 'starbursting'],
      downstream: ['dt-hmw-crazy8s', 'dt-assumption-experiment', 'ach'],
      handoffNote: 'Turn Fragile journey assumptions into 1-week validation experiments in Assumption Mapping, and turn Solid pain points into Crazy 8s sketching prompts.',
    },
    workedExample: {
      title: 'Digital Insurance Carrier — Auto-Claims Mobile Submission Drop-Off',
      context: '58% of policyholders abandoned the new mobile photo-claims flow halfway through and called the expensive call center instead. Product assumed the photo-upload UX was too slow.',
      focalQuestion: 'Where do claimants drop out of our mobile claims journey, and which of our beliefs about WHY they call are actually fragile assumptions?',
      roomSetup: '9 participants (UX, Claims Adjusters, Call-Center Lead, Mobile Eng, Actuarial), 55 minutes, Journey Strip + Studio Live KAC Board.',
      artifactTitle: 'Journey Drop-Offs → Audited KAC Matrix',
      walkthrough: [
        { label: 'Journey Valley (Stage 3 · Damage Photo Step)', content: 'Sharpest drop-off occurs right after uploading bumper photos, before tapping “Submit Estimate Request.”' },
        { label: 'KAC #1 (Rated CAVEATED)', content: '“Upload latency on rural 4G frustrates users.” — Evidence: Telemetry shows only 11% of drop-offs had slow network speeds.' },
        { label: 'KAC #2 (Rated FRAGILE!)', content: '“Claimants understand tapping Submit won’t lock them into a final payout.” — Opposite: Claimants fear an AI photo estimate will lowball them permanently, so they call a human adjuster for reassurance.' },
        { label: 'KAC #3 (Rated SOLID)', content: '“Call-center agents ask the exact same 4 questions claimants already typed in-app.” — Confirmed by 20 recorded calls.' },
      ],
      outcome: 'Instead of a 3-month image-compression rewrite, UX added one plain-English reassurance line (“Preliminary estimate—a human adjuster reviews every claim”) plus agent screen-sync, cutting abandonment from 58% to 24%.',
    },
  },
  'hyb-sailboat-bowtie': {
    overview:
      'Sailboat Vision × Bowtie Risk Barriers pairs Gamestorming’s warm, accessible Sailboat metaphor with high-reliability Bowtie Risk Analysis. Many executive and operational rooms bounce off formal risk frameworks as “too heavy” at the start of a session, while pure Sailboat sessions end with cute sticky-note “Rocks” that never receive engineered controls.\n\nThis hybrid uses a rapid 12-minute Sailboat scan to align everyone around the Island (vision), Wind, Anchors, and Rocks in plain human language—then seamlessly lifts the single deadliest Rock straight into the center knot of a Bowtie to build verified Preventive Barriers (left), Recovery Playbooks (right), and GAP owners.',
    whenToUse:
      'Use for major launch readiness reviews, supply-chain resilience labs, operational turnarounds, or cross-functional kickoffs where mixed audiences need both accessible alignment and hard risk engineering. Deliverable: a visual team scan + a fully engineered Bowtie barrier map on the #1 existential hazard.',
    hybridRationale:
      'Blends Gamestorming Sailboat (fast, low-defense visual scanning of forces and hazards) with SAT Bowtie Analysis (rigorous preventive/recovery control engineering around the single deadliest rock).',
    sequence: {
      position: 'Convergent · Visual Scan → Engineered Risk Controls',
      upstream: ['ls-124all', 'outside-in'],
      downstream: ['indicators', 'sys-impact-effort', 'kaner-gradients'],
      handoffNote: 'Move every flagged Bowtie GAP directly into the “Now” execution lane and attach early warning triggers to the Indicators Tracker.',
    },
    workedExample: {
      title: 'Clean-Tech Hardware Scale-Up — First-Gen Commercial Factory Launch',
      context: 'Operations, Hardware Eng, and Commercial had never run a joint risk session 90 days before shipping their first 500 commercial heat-pump units.',
      focalQuestion: 'What rocks threaten our 500-unit launch, and what concrete barriers protect us from the single deadliest one?',
      roomSetup: '11 participants across Ops, Supply Chain, Firmware, Quality, and Sales, 50 minutes, Sailboat poster + Studio Live Bowtie Board.',
      artifactTitle: 'Sailboat Top Rock → Bowtie Barrier Map',
      walkthrough: [
        { label: 'Phase 1–2 (Sailboat Scan → #1 Voted Rock)', content: 'Rock (10 dots): “Field firmware bricking units during initial customer Wi-Fi provisioning.” Placed in Bowtie center knot.' },
        { label: 'Bowtie Left · Cause 1 → Preventive Barrier (GAP!)', content: 'Cause: “Power drop mid-OTA update corrupts flash memory.” → Barrier: Dual-bank A/B firmware rollback partition — currently NOT enabled in bootloader (GAP → Owner: Firmware Lead, Due Day 14).' },
        { label: 'Bowtie Left · Cause 2 → Preventive Barrier (Active)', content: 'Cause: “Factory flashes wrong regional config.” → Barrier: Automated barcode-to-firmware checksum gate on test rig.' },
        { label: 'Bowtie Right · Consequence → Recovery Barrier (GAP!)', content: 'Consequence: “Angry contractor pulls unit off wall.” → Recovery: Ship 1 USB local-recovery dongle in every 10-unit pallet + 15-min field hotline.' },
      ],
      outcome: 'Enabling the A/B bootloader rollback GAP saved 38 units during Month-1 installations when site electricians cycled breakers mid-setup.',
    },
  },
  'hyb-worldcafe-ach': {
    overview:
      'World Café Evidence Harvest × Rapid ACH solves the hardest scaling problem in structured analysis: classic ACH stalls with more than 8–10 people because quiet silos stop contributing evidence, while classic World Café excels at large-group energy (12–36 people) but struggles to reach rigorous, falsifiable analytical conclusions.\n\nIn this hybrid, each café table hosts one rival hypothesis (H1–H4) with a tablecloth split into “Supports” and “Contradicts.” Two brisk rotating café rounds cross-pollinate frontline, technical, and commercial facts across silos; table hosts then bring only the 6–8 sharpest DISCONFIRMING facts to the front screen for live plenary ACH inconsistency scoring.',
    whenToUse:
      'Deploy when 10–36 multi-department stakeholders face a complex diagnostic mystery (market share loss, recurring quality failure, citizen drop-off, security incident) and need both broad cross-silo buy-in and rigorous hypothesis falsification. Deliverable: cross-pollinated evidence inventory + live ACH matrix and sensitivity verdict.',
    hybridRationale:
      'Fuses Kaner/Brown’s World Café (large-group cross-silo evidence harvesting) with SAT ACH (disciplined horizontal falsification scoring) so large rooms achieve intelligence-grade diagnosis without plenary chaos.',
    sequence: {
      position: 'Groan Zone · Large-Group Forensic Diagnosis',
      upstream: ['circleboarding', 'chronologies'],
      downstream: ['self-critique', 'ls-w3', 'indicators'],
      handoffNote: 'Feed ACH’s top 2 unresolved intelligence gaps into 7-day verification owners and debrief implications with W³ or Indicators.',
    },
    workedExample: {
      title: 'Multinational Consumer Goods — Diagnosing 19% Loyalty-Program Attrition Across 4 Regions',
      context: '24 regional managers, CRM analysts, store leads, and digital marketers each arrived with a pet theory for falling repeat redemptions.',
      focalQuestion: 'Which competing explanation best accounts for our 19% loyalty redemption drop across all 4 regions?',
      roomSetup: '24 participants at 4 café tables (H1–H4), 70 minutes (2 × 12m café rounds + 28m Live ACH plenary scoring).',
      artifactTitle: 'Café Evidence Harvest → Live ACH Inconsistency Matrix',
      walkthrough: [
        { label: '4 Café Hypothesis Tables', content: 'H1: Points devaluation angered members · H2: New app login friction locked out casual buyers · H3: Rival grocery loyalty match · H4: Inflation shifted basket mix to discounters.' },
        { label: 'Disconfirming Gem from Café Rotation (Store Ops → Digital)', content: 'E1: “Redemptions fell 21% even in Region D where NO rival launched a competing program.” → Scored −− against H3.' },
        { label: 'Disconfirming Gem #2 (CRM Analyst)', content: 'E2: “Physical loyalty card holders showed ZERO drop (−1%); 94% of attrition came exclusively from app-only users after the v4.2 SSO update.” → Scored −− against H1 & H4, ++ for H2!' },
        { label: 'Sensitivity Verdict', content: 'H2 (App SSO login friction) survived with 0 inconsistency penalties vs. H1 (−4), H4 (−4), H3 (−5), holding firm even when E2 was toggled off.' },
      ],
      outcome: 'Marketing cancelled a costly $2.2M points-bonus promo and fixed the broken v4.2 biometric re-login flow in 10 days, restoring redemptions to baseline within 5 weeks.',
    },
  },
  'hyb-hmw-premortem': {
    overview:
      'How Might We × Premortem Resilience Design transforms SAT Premortem from a purely critical risk audit into an energizing creative redesign sprint. Standalone Premortems are brilliant at surfacing failure modes, yet teams sometimes run out of creative fuel during the “Fixes” column and slap on bland Band-Aids (“communicate better”, “add more training”).\n\nBy flipping the top 3 dot-voted catastrophic failure stories directly into affirmative Design Thinking “How Might We…” challenges—and giving small sub-teams 14 minutes to co-design structural workflow or product patches—this hybrid turns paranoia into breakthrough product/strategy design.',
    whenToUse:
      'Deploy right before committing to an ambitious launch, reorganization, or policy rollout when you want to both shatter optimism bias AND constructively harden the design with plan sponsors actively engaged. Deliverable: top 3 catastrophic risks redesigned into built-in structural safeguards + early signposts.',
    hybridRationale:
      'Combines SAT Premortem (prospective hindsight to break optimism bias) with Design Thinking HMW & Dotmocracy (inventive structural redesign instead of generic “more training” mitigations).',
    sequence: {
      position: 'Convergent · Risk-Driven Creative Redesign',
      upstream: ['dt-hmw-crazy8s', 'alt-futures', 'gs-hownowwow'],
      downstream: ['dt-assumption-experiment', 'sys-impact-effort', 'indicators'],
      handoffNote: 'Bake approved redesign patches straight into the project scope and log every early warning signpost on the Indicators Board.',
    },
    workedExample: {
      title: 'Enterprise HR Tech — Rolling Out Continuous Peer Feedback Across 4,000 Staff',
      context: 'Leadership wanted to replace annual appraisals with a sleek continuous feedback app; sponsors were enthusiastic while managers quietly feared weaponized reviews.',
      focalQuestion: 'It is 18 months post-launch and our continuous feedback rollout was abandoned after widespread distrust. Why did it fail—and how might we redesign it to thrive?',
      roomSetup: '12 participants (HR, Engineering Managers, Sales, Legal, Employee Reps), 50 minutes, Studio Live Premortem Board + 3 HMW redesign flipcharts.',
      artifactTitle: 'Top Premortem Killers Flipped into HMW Structural Redesigns',
      walkthrough: [
        { label: 'Killer Failure #1 (11 dots)', content: '“Managers weaponized peer feedback quotes in bonus cuts, so staff switched to empty polite praise.”' },
        { label: 'Flipped HMW #1 → Built-In Redesign', content: 'HMW make peer feedback genuinely safe for growth without triggering pay anxiety? → Redesign: Hard technical firewall separating developmental peer notes (private to recipient) from formal bi-annual comp calibration.' },
        { label: 'Killer Failure #2 (8 dots) → Flipped HMW #2', content: '“Alert fatigue killed adoption after Month 2.” → HMW weave feedback naturally into existing project closures? → Redesign: Auto-trigger a 2-question prompt ONLY when a Jira epic or client deal closes.' },
        { label: 'Early Signpost Added', content: 'Track % of feedback cards containing specific behavioral examples (target >60%) vs. 1-line generic praise.' },
      ],
      outcome: 'Adding the pay-firewall and project-close trigger shifted skeptical frontline managers into champions, sustaining 76% meaningful participation at Month 9.',
    },
  },
  'hyb-fishbowl-gradients': {
    overview:
      'Stakeholder Fishbowl × Gradients & Commitment fuses three high-trust participatory mechanics—Sam Kaner’s Fishbowl, Kaner’s Gradients of Agreement, and Liberating Structures’ 15% Solutions—into one cohesive closing architecture for politically charged rooms. Polling a tense room too early produces defensive blocks (5s) or fake compliance (polite 2s); debating endlessly in open plenary lets 3 loud voices burn the clock.\n\nFirst, a disciplined 15-minute Fishbowl ensures competing stakeholder realities are truly heard without interruption. Second, a simultaneous 1–5 Gradients vote reveals real alignment honestly. Third, every 4 and 5 names the SINGLE concrete safeguard needed to move to a 2–3, the proposal updates live, and everyone closes with a 48-hour 15% commitment.',
    whenToUse:
      'Use to close high-stakes alignment, governance, or cross-functional decision workshops with 10–35 participants where hidden reservations would otherwise derail execution after the room clears. Deliverable: an amended, genuinely supported decision + 48-hour individual action cards.',
    hybridRationale:
      'Unites Kaner Fishbowl (deep perspective listening), Gradients of Agreement (honest nuanced polling & targeted revision), and 15% Solutions (immediate post-decision ownership) into one seamless closure arc.',
    sequence: {
      position: 'Closure · High-Stakes Alignment & Execution Lock',
      upstream: ['world-cafe', 'pcff', 'hyb-worldcafe-ach', 'force-field'],
      downstream: ['indicators'],
      handoffNote: 'Record the amended decision rule and attach any agreed review safeguards directly to the Indicators Tracker.',
    },
    workedExample: {
      title: 'Regional Healthcare System — Standardizing On-Call Shift Scheduling Across 3 Clinics',
      context: 'Three newly merged clinics clashed bitterly over a unified weekend on-call rotation; two prior town halls ended in walkouts and rumors.',
      focalQuestion: 'How do we finalize a fair unified on-call rotation that protects patient coverage AND earns durable clinician support?',
      roomSetup: '22 participants (Physicians, Nurse Managers, Clinic Directors, Ops Scheduler), 45 minutes, 4+1 inner chairs + Studio Live Convergence Board.',
      artifactTitle: 'Fishbowl → Live Gradients Revision → 48-Hour Commitments',
      walkthrough: [
        { label: 'Phase 1 (Fishbowl Inner Circle)', content: 'Rural clinic physicians shared that 90-minute winter commutes made 12-hour split shifts unsafe; urban clinicians shared burnout from covering unstaffed holiday slots.' },
        { label: 'Phase 2 (Gradients Round 1 on Draft Rotation)', content: '1s: 5 · 2s: 6 · 3s: 4 · 4s: 5 · 5s: 2 (Two rural leads blocked).' },
        { label: 'Phase 3 (Targeted Revision from 4s & 5s)', content: 'Added two surgical amendments: 1) Rural sites keep 24-hr weekend blocks with Monday recovery day; 2) Transparent swap-credit ledger visible 60 days ahead. Re-poll: Zero 5s, one 4 (willing to pilot 90 days).' },
        { label: 'Phase 4 (48-Hour 15% Commitments)', content: 'Clinic directors committed to publishing Q3 blackout dates by Wednesday 17:00; lead nurse committed to onboarding 4 peer swap-coordinators.' },
      ],
      outcome: 'The amended rotation cleared the agreed decision rule cleanly and ran its 90-day pilot with 99.4% shift fill and zero clinician resignations.',
    },
  },
};
