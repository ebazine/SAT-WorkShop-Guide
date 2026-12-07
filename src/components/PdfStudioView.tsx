import React, { useRef, useState } from 'react';
import { Copy, Download, FileDown, RotateCcw, Upload } from 'lucide-react';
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
  onCopyFullReport,
  onExportJson,
  onImportJson,
  onResetDemo,
}) => {
  const [singleTechId, setSingleTechId] = useState(SAT_TECHNIQUES[0].id);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">Instant Client-Side PDF Engine</p>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            PDF &amp; Printable Handout Studio
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Generate clean, multi-page downloadable PDFs directly from your live agenda, techniques,
            and interactive workshop boards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Demo Data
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
              Full timed Run-of-Show from your Agenda Builder, step-by-step verbatim prompts,
              remote/hybrid adaptations for every included technique, and Groan Zone rescue scripts.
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
              Ready-to-print participant handouts: Focal Question cover, Ground Rules, plus clean
              blank canvases for KAC, ACH grid, Premortem, 2×2 Futures, and Bowtie Analysis.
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
              Compiles BLUF and all live data from your boards &amp; Parking Lot into an
              executive-ready PDF: ACH leader, KAC buckets, Premortem risks, 2×2 Worlds, Bowtie,
              PCFF, Indicators, and Keep · Develop · Stop · Start.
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
                Single-Technique Instruction Card
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Pick any of the 36 techniques to export a standalone facilitator card with timing,
                prompts, materials, and remote tips.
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
            Download Instruction Card (.pdf)
          </button>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between md:col-span-2">
          <div>
            <p className="font-mono text-xs font-semibold text-rose-700">05.</p>
            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
              Room Wall Posters &amp; Ground Rules Pack
            </h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed max-w-2xl">
              Generates a 3-page printable poster set to tape onto your workshop room walls: (Page
              1) Safe-Space Ground Rules &amp; Inquiry Norms (Omand + Fisher &amp; Ury + Kaner),
              (Page 2) The Groan Zone Normalization Guide, and (Page 3) Holger Nils Pohl’s Spacious
              Writing &amp; Card Rules.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadPosters}
            className="mt-6 sm:self-start inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download 3-Page Wall Posters (.pdf)
          </button>
        </article>
      </div>
    </div>
  );
};
