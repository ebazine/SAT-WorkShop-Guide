import {
  ACH_SAMPLE,
  BLUEPRINTS,
  BOWTIE_SAMPLE,
  CONVERGENCE_SAMPLE,
  DEFAULT_PDF_META,
  FUTURES_SAMPLE,
  INDICATORS_SAMPLE,
  KAC_SAMPLE,
  PARKING_LOT_SAMPLE,
  PCFF_SAMPLE,
  PREMORTEM_SAMPLE,
  RETRO_SAMPLE,
} from '../data/referenceData';
import type {
  SavedWorkshop,
  WorkshopAgenda,
  WorkshopLibrary,
  WorkspaceSnapshot,
} from '../types/workshop';
import { createDemoRoster, createEmptyRoster, normalizeRoster } from './breakoutLogic';
import { createDefaultBrief, normalizeBrief } from './setupLogic';

export const WORKSPACE_VERSION = 6;
export const LEGACY_STORAGE_KEY = 'sat_workshop_studio_v4';
export const LIBRARY_STORAGE_KEY = 'sat_workshop_studio_library_v5';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Today's date as YYYY-MM-DD in the user's own time zone (not UTC). */
export function localIsoDate(d: Date = new Date()): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createBlueprintAgenda(bpId: string): WorkshopAgenda {
  const bp = BLUEPRINTS.find((b) => b.id === bpId) ?? BLUEPRINTS[0];
  return {
    title: bp.title,
    startTime: bp.startTime,
    question: bp.question,
    participants: bp.participants,
    items: bp.items.map((it, idx) => ({ ...it, uid: `bp_${bp.id}_${idx}` })),
  };
}

/** The fully populated demo kit (sample data on every board). */
export function createDemoWorkspace(): WorkspaceSnapshot {
  const agenda = createBlueprintAgenda('strategy-sprint');
  return {
    version: WORKSPACE_VERSION,
    pdfMeta: { ...DEFAULT_PDF_META, date: localIsoDate() },
    agenda,
    ach: clone(ACH_SAMPLE),
    kac: clone(KAC_SAMPLE),
    premortem: clone(PREMORTEM_SAMPLE),
    futures: clone(FUTURES_SAMPLE),
    convergence: clone(CONVERGENCE_SAMPLE),
    bowtie: clone(BOWTIE_SAMPLE),
    pcff: clone(PCFF_SAMPLE),
    indicators: clone(INDICATORS_SAMPLE),
    retro: clone(RETRO_SAMPLE),
    parkingLot: clone(PARKING_LOT_SAMPLE),
    roster: createDemoRoster(),
    brief: createDefaultBrief({
      context:
        'Partner adoption of the new reporting portal and compliance reporting have been uneven across the portfolio. Leadership wants a clear direction for the next three years.',
      goal: 'strategy',
      groupSize: 'medium',
      format: 'in-person',
      roomRisks: ['groupthink'],
      hasOutsiders: true,
      sponsor: 'Head of Unit',
      outcomes: ['decision', 'tested-plan', 'action-plan'],
      successLooksLike:
        'A direction the sponsor can sign off, the three biggest risks with fixes, and named owners for the first 90 days.',
      shortlist: agenda.items.map((i) => i.techId).filter((id): id is string => Boolean(id)),
      durationMin: agenda.items.reduce((s, i) => s + i.duration, 0),
    }),
  };
}

/** An empty workshop: opening + closing blocks and clean boards. */
export function createBlankWorkspace(title = 'Untitled Workshop'): WorkspaceSnapshot {
  const stamp = Date.now().toString(36);
  return {
    version: WORKSPACE_VERSION,
    pdfMeta: {
      ...DEFAULT_PDF_META,
      date: localIsoDate(),
      bluf: '',
    },
    agenda: {
      title,
      startTime: '09:00',
      question: '',
      participants: '',
      items: [
        {
          uid: `open_${stamp}`,
          type: 'opening',
          title: 'Opening: Magical Question & 1-2-4-All',
          zone: 'divergent',
          duration: 15,
          notes: 'Connect participants to purpose and engage 100% of voices.',
        },
        {
          uid: `close_${stamp}`,
          type: 'closing',
          title: 'Closing: Coherent Actions & Plus/Delta (+ / Δ)',
          zone: 'closure',
          duration: 15,
          notes: 'Confirm owners, deadlines, and debrief.',
        },
      ],
    },
    ach: {
      title: '',
      hypotheses: ['H1: Hypothesis 1', 'H2: Hypothesis 2', 'H3: Hypothesis 3'],
      evidence: [],
    },
    kac: [],
    premortem: { plan: '', items: [] },
    futures: {
      axisX: '',
      axisY: '',
      quadrants: FUTURES_SAMPLE.quadrants.map((q) => ({
        id: q.id,
        label: q.label,
        title: '',
        story: '',
        signposts: '',
      })),
      noRegret: '',
    },
    convergence: { hnw: [], gradProposal: '', gradVotes: [0, 0, 0, 0, 0] },
    bowtie: { mode: 'risk', event: '', left: [], right: [] },
    pcff: { mode: 'both', proposal: '', pros: [], cons: [] },
    indicators: [],
    retro: { prompt: '', cards: [] },
    parkingLot: [],
    roster: createEmptyRoster(),
    brief: createDefaultBrief(),
  };
}

type Loose = Record<string, unknown> & { [k: string]: any };

/**
 * Validate an untrusted snapshot (localStorage, imported JSON) section by section,
 * falling back to `fallback` for anything missing or malformed.
 */
export function normalizeWorkspace(raw: unknown, fallback: WorkspaceSnapshot): WorkspaceSnapshot {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Loose;
  const fb = fallback;
  const agenda: WorkshopAgenda = d.agenda && Array.isArray(d.agenda.items) ? d.agenda : fb.agenda;
  // Workshops saved before the guided setup existed: derive the brief from their own agenda.
  const derivedBrief = () =>
    createDefaultBrief({
      shortlist: agenda.items.map((i) => i.techId).filter((id): id is string => Boolean(id)),
      durationMin: agenda.items.reduce((sum, i) => sum + (Number(i.duration) || 0), 0) || 210,
    });
  return {
    version: WORKSPACE_VERSION,
    pdfMeta: d.pdfMeta && typeof d.pdfMeta === 'object' ? { ...fb.pdfMeta, ...d.pdfMeta } : fb.pdfMeta,
    agenda,
    ach: d.ach && Array.isArray(d.ach.hypotheses) && Array.isArray(d.ach.evidence) ? d.ach : fb.ach,
    kac: Array.isArray(d.kac) ? d.kac : fb.kac,
    premortem: d.premortem && Array.isArray(d.premortem.items) ? d.premortem : fb.premortem,
    futures:
      d.futures && Array.isArray(d.futures.quadrants) && d.futures.quadrants.length === 4
        ? d.futures
        : fb.futures,
    convergence:
      d.convergence && Array.isArray(d.convergence.hnw) && Array.isArray(d.convergence.gradVotes)
        ? d.convergence
        : fb.convergence,
    bowtie:
      d.bowtie && Array.isArray(d.bowtie.left) && Array.isArray(d.bowtie.right) ? d.bowtie : fb.bowtie,
    pcff: d.pcff && Array.isArray(d.pcff.pros) && Array.isArray(d.pcff.cons) ? d.pcff : fb.pcff,
    indicators: Array.isArray(d.indicators) ? d.indicators : fb.indicators,
    retro: d.retro && Array.isArray(d.retro.cards) ? d.retro : fb.retro,
    parkingLot: Array.isArray(d.parkingLot) ? d.parkingLot : fb.parkingLot,
    roster: normalizeRoster(d.roster, fb.roster),
    brief: d.brief && typeof d.brief === 'object' ? normalizeBrief(d.brief) : derivedBrief(),
  };
}

export function createSavedWorkshop(data: WorkspaceSnapshot): SavedWorkshop {
  const now = new Date().toISOString();
  return { id: makeId('ws'), createdAt: now, updatedAt: now, data };
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * Load the multi-workshop library. Migrates the single v4 workspace if present,
 * otherwise seeds the library with the demo kit.
 */
export function loadLibrary(storage: StorageLike | null): WorkshopLibrary {
  const seed = (data: WorkspaceSnapshot): WorkshopLibrary => {
    const w = createSavedWorkshop(data);
    return { activeId: w.id, workshops: [w] };
  };
  if (!storage) return seed(createDemoWorkspace());
  try {
    const raw = storage.getItem(LIBRARY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Loose;
      if (Array.isArray(parsed.workshops) && parsed.workshops.length > 0) {
        const demo = createDemoWorkspace();
        const workshops: SavedWorkshop[] = parsed.workshops
          .filter((w: Loose) => w && typeof w.id === 'string')
          .map((w: Loose) => ({
            id: w.id,
            createdAt: String(w.createdAt ?? new Date().toISOString()),
            updatedAt: String(w.updatedAt ?? new Date().toISOString()),
            data: normalizeWorkspace(w.data, demo),
          }));
        if (workshops.length > 0) {
          const activeId = workshops.some((w) => w.id === parsed.activeId)
            ? String(parsed.activeId)
            : workshops[0].id;
          return { activeId, workshops };
        }
      }
    }
    const legacy = storage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      return seed(normalizeWorkspace(JSON.parse(legacy), createDemoWorkspace()));
    }
  } catch {
    // fall through to a fresh library
  }
  return seed(createDemoWorkspace());
}

export function saveLibrary(storage: StorageLike | null, library: WorkshopLibrary): boolean {
  if (!storage) return false;
  try {
    storage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(library));
    return true;
  } catch {
    return false;
  }
}

/** Replace the active workshop's data in the library (pure). */
export function upsertActive(library: WorkshopLibrary, data: WorkspaceSnapshot): WorkshopLibrary {
  const now = new Date().toISOString();
  return {
    ...library,
    workshops: library.workshops.map((w) =>
      w.id === library.activeId ? { ...w, data, updatedAt: now } : w
    ),
  };
}

export function totalAgendaMinutes(ws: WorkspaceSnapshot): number {
  return ws.agenda.items.reduce((sum, it) => sum + (Number(it.duration) || 0), 0);
}
