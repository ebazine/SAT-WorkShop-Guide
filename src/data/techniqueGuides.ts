import type { TechniqueGuide } from '../types/workshop';
import { PARTICIPATORY_AND_HYBRID_GUIDES } from './guides/participatoryAndHybridGuides';
import { SAT_CORE_GUIDES } from './guides/satCoreGuides';
import { SAT_EXTENDED_GUIDES } from './guides/satExtendedGuides';

/**
 * Complete registry of extended descriptions, sequencing handoffs, and
 * full-fledged worked examples for every technique in SAT_TECHNIQUES (50/50).
 */
export const TECHNIQUE_GUIDES: Record<string, TechniqueGuide> = {
  ...SAT_CORE_GUIDES,
  ...SAT_EXTENDED_GUIDES,
  ...PARTICIPATORY_AND_HYBRID_GUIDES,
};

export function getTechniqueGuide(techId: string): TechniqueGuide | undefined {
  return TECHNIQUE_GUIDES[techId];
}
