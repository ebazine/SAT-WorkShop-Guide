import React, { useEffect, useRef, useState } from 'react';
import { CalendarPlus, Copy, Download, FileDown, Mail, RotateCcw, Upload } from 'lucide-react';
import { SAT_TECHNIQUES } from '../data/techniques';
import type { PdfMeta } from '../types/workshop';

interface PdfStudioViewProps {
  pdfMeta: PdfMeta;
  onUpdatePdfMeta: (updater: (prev: PdfMeta) => PdfMeta) => void;
  onDownloadFacilitator: () => void;
  onDownloadWorkbook: () => void;
  onDownloadSynthesis: () => void;
  onDownloadSingleTech: (techId: string) => void;
  onDownloadPosters: () => void;
  onCopyParticipantInvite: () => void;
  onDownloadCalendarIcs: () => void;
  onCopyFullReport: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetDemo: () => void;
}

export const PdfStudioView: React.FC<PdfStudioViewProps> = ({
  pdfMeta,
  onUpdatePdfMeta,
  onDownloadFacilitator,
  onDownloadWorkbook,
  onDownloadSynthesis,
  onDownloadSingleTech,
  onDownloadPosters,
  onCopyParticipantInvite,
  onDownloadCalendarIcs,
  onCopyFullReport,
  onExportJson,
  onImportJson,
  onResetDemo,
}) => {
  const [singleTechId, setSingleTechId] = useState(SAT_TECHNIQUES[0].id);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!confirmReset) return;
    const id = window.setTimeout(() => setConfirmReset(false), 4500);
    return () => window.clearTimeout(id);
  }, [confirmReset]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-emerald-700">Instant Client-Side PDF Engine</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            PDF &amp; Printable Handout Studio
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl">
            Generate clean, multi-page downloadable PDFs, participant pre-reads, and calendar invites
            directly from your live workshop.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCopyFullReport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Report (.md)
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Save JSON Kit
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Load JSON Kit
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportJson(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              setConfirmReset(false);
              onResetDemo();
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              confirmReset
                ? 'border-rose-600 bg-rose-600 hover:bg-rose-700 text-white'
                : 'border-rose-200 bg-white hover:bg-rose-50 text-rose-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {confirmReset ? 'Confirm Reset?' : 'Reset to Demo Data'}
          </button>
        </div>
      </div>

      {/* Document Governance & BLUF */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="font-display text-sm font-bold text-slate-900">
          Document Header, Governance &amp; Executive BLUF
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="pdf-org" className="block text-xs font-medium text-slate-600 mb-1">
              Organization / Unit
            </label>
            <input
              id="pdf-org"
              type="text"
              value={pdfMeta.org}
              onChange={(e) => onUpdatePdfMeta((p) => ({ ...p, org: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="pdf-fac" className="block text-xs font-medium text-slate-600 mb-1">
              Facilitator Name
            </label>
            <input
              id="pdf-fac"
              type="text"
              value={pdfMeta.facilitator}
              onChange={(e) => onUpdatePdfMeta((p) => ({ ...p, facilitator: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="pdf-date" className="block text-xs font-medium text-slate-600 mb-1">
              Workshop Date
            </label>
            <input
              id="pdf-date"
              type="date"
              value={pdfMeta.date}
              onChange={(e) => onUpdatePdfMeta((p) => ({ ...p, date: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono text-slate-900 tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="pdf-rule" className="block text-xs font-medium text-slate-600 mb-1">
              Pre-Agreed Decision Rule
            </label>
            <select
              id="pdf-rule"
              value={pdfMeta.decisionRule}
              onChange={(e) => onUpdatePdfMeta((p) => ({ ...p, decisionRule: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-900"
            >
              <option value="Consultative — Sponsor Decides After Input">
                Consultative (Sponsor Decides)
              </option>
              <option value="Consent / Gradients of Agreement (No Blocks)">
                Consent / Gradients of Agreement
              </option>
              <option value="Unanimous Consensus">Unanimous Consensus</option>
              <option value="Majority Vote">Majority Vote</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="pdf-bluf" className="block text-xs font-medium text-slate-600 mb-1">
              BLUF — Bottom Line Up Front (Prints at top of Synthesis Report PDF)
            </label>
            <textarea
              id="pdf-bluf"
              rows={2}
              value={pdfMeta.bluf}
              onChange={(e) => onUpdatePdfMeta((p) => ({ ...p, bluf: e.target.value }))}
              placeholder="Put your main strategic conclusion, confidence level, and immediate recommendation in 2–3 crisp sentences..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
            />
          </div>
        </div>
      </section>

      {/* 5 PDF Deliverable Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs font-semibold text-[#3730A3]">01.</p>
            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
              Complete Facilitator Packet
            </h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              A colour-coded timeline of the day, the timed run of show, a step-by-step script for
              every technique in your agenda (with online tips and pitfalls), and rescue scripts for
              difficult moments.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadFacilitator}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download Facilitator Packet (.pdf)
          </button>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs font-semibold text-amber-700">02.</p>
            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
              Participant Blank Workbook
            </h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Print-ready handouts: the focal question, ground rules and agenda, then one worksheet
              per page with room to write: KAC, ACH grid, Premortem, 2×2 futures, Bowtie and Keep ·
              Develop · Stop · Start.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadWorkbook}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download Participant Workbook (.pdf)
          </button>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs font-semibold text-emerald-700">03.</p>
            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
              Post-Workshop Synthesis Report
            </h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Turns your BLUF and live boards into an executive-ready report with key-figure tiles,
              an ACH score chart and evidence matrix, risk tables, 2×2 worlds, Bowtie, PCFF,
              indicators and actions. Empty boards are left out.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadSynthesis}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download Synthesis Report (.pdf)
          </button>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div>
              <p className="font-mono text-xs font-semibold text-slate-500">04.</p>
              <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                Single-Technique Guide
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Pick any technique to export a standalone guide: when to use it, strengths and
                limitations, timed steps, materials, online tips and pitfalls.
              </p>
            </div>
            <select
              aria-label="Select technique for single PDF card"
              value={singleTechId}
              onChange={(e) => setSingleTechId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] text-xs font-medium text-slate-800"
            >
              {SAT_TECHNIQUES.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.methodology}] {t.name} ({t.duration}m)
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => onDownloadSingleTech(singleTechId)}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download Technique Guide (.pdf)
          </button>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs font-semibold text-rose-700">05.</p>
            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
              Room Wall Posters &amp; Ground Rules Pack
            </h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Landscape posters in large type to tape onto the walls: your focal question, ground
              rules, the groan zone (“you are here”), card-writing rules and the 1–5 gradients of
              agreement scale.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadPosters}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download Wall Posters (.pdf)
          </button>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs font-semibold text-[#3730A3]">06.</p>
            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
              Participant Pre-Read &amp; Calendar Invite
            </h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Send participants a clean session brief (focal question, timed flow, decision rule,
              and 5-minute prep prompts—without internal facilitator notes) or drop a calendar block
              straight into Outlook, Google Calendar, or Apple Calendar.
            </p>
          </div>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCopyParticipantInvite}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              Copy Pre-Read
            </button>
            <button
              type="button"
              onClick={onDownloadCalendarIcs}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Calendar (.ics)
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
