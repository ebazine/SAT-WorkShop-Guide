import type { AiStarterKitPayload, WorkspaceSnapshot } from '../types/workshop';

/** Fill the live boards with AI-generated starter content (pure). */
export function applyStarterKit(ws: WorkspaceSnapshot, kit: AiStarterKitPayload, stamp = Date.now()): WorkspaceSnapshot {
  const next: WorkspaceSnapshot = { ...ws };
  if (kit.bluf) next.pdfMeta = { ...ws.pdfMeta, bluf: String(kit.bluf) };
  if (Array.isArray(kit.assumptions) && kit.assumptions.length > 0) {
    next.kac = kit.assumptions.map((a, i) => ({
      id: `aik_${stamp}_${i}`,
      text: String(a.text || ''),
      status: a.status === 'solid' || a.status === 'caveated' || a.status === 'fragile' ? a.status : 'fragile',
      opposite: String(a.opposite || ''),
    }));
  }
  if (Array.isArray(kit.hypotheses) && kit.hypotheses.length >= 2) {
    const hyps = kit.hypotheses.slice(0, 5).map(String);
    const evs =
      Array.isArray(kit.evidence) && kit.evidence.length > 0
        ? kit.evidence.map(String)
        : ['E1: Initial observation from pre-workshop brief'];
    next.ach = {
      title: ws.agenda.question || ws.ach.title,
      hypotheses: hyps,
      evidence: evs.map((ev, i) => ({
        id: `aie_${stamp}_${i}`,
        text: ev,
        excluded: false,
        ratings: hyps.map(() => '0' as const),
      })),
    };
  }
  if (Array.isArray(kit.premortemCauses) && kit.premortemCauses.length > 0) {
    next.premortem = {
      plan: ws.agenda.title || ws.premortem.plan,
      items: kit.premortemCauses.map((p, i) => ({
        id: `aip_${stamp}_${i}`,
        cause: String(p.cause || ''),
        votes: 1,
        fragility: p.fragility === 'catastrophic' ? 'catastrophic' : 'recoverable',
        fix: String(p.fix || ''),
        signpost: String(p.signpost || ''),
      })),
    };
  }
  if (kit.bowtieEvent) next.bowtie = { ...ws.bowtie, event: String(kit.bowtieEvent) };
  if (Array.isArray(kit.indicators) && kit.indicators.length > 0) {
    next.indicators = kit.indicators.map((ind, i) => ({
      id: `aii_${stamp}_${i}`,
      signal: String(ind.signal || ''),
      scenario: String(ind.scenario || 'Key Risk'),
      status: 'watching' as const,
      owner: 'TBD',
      cadence: String(ind.cadence || 'Monthly'),
      triggerAction: String(ind.trigger || ''),
    }));
  }
  return next;
}
