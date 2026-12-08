/**
 * Public PDF entry points used by the app. Each one builds the document with the
 * layout toolkit in ./pdf and triggers a download; the builders themselves are pure
 * and can be rendered in Node for tests.
 */
import type { Technique, WorkspaceSnapshot } from '../types/workshop';
import {
  buildFacilitatorPacket,
  buildParticipantWorkbook,
  buildSynthesisReport,
  buildTechniqueGuide,
  buildWallPosters,
  type BuiltPdf,
} from './pdf/documents';

function download({ kit, filename }: BuiltPdf): string {
  kit.save(filename);
  return filename;
}

export function generateFacilitatorPacketPdf(ws: WorkspaceSnapshot): string {
  return download(buildFacilitatorPacket(ws));
}

export function generateParticipantWorkbookPdf(ws: WorkspaceSnapshot): string {
  return download(buildParticipantWorkbook(ws));
}

export function generateSingleTechPdf(tech: Technique, org: string): string {
  return download(buildTechniqueGuide(tech, org));
}

export function generateSynthesisReportPdf(ws: WorkspaceSnapshot): string {
  return download(buildSynthesisReport(ws));
}

export function generateWallPostersPdf(ws: WorkspaceSnapshot): string {
  return download(buildWallPosters(ws));
}
