import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Mail,
  Sparkles,
  Upload,
  UserPlus,
  X,
  Calendar,
} from 'lucide-react';
import type {
  ExperienceBand,
  FunctionArea,
  Participant,
  ParticipantRole,
  SeniorityLevel,
  TechnicalDepth,
} from '../types/workshop';
import {
  EXPERIENCE_BANDS,
  FUNCTION_AREAS,
  PARTICIPANT_ROLES,
  SENIORITY_LEVELS,
  TECHNICAL_DEPTHS,
} from '../utils/breakoutLogic';
import {
  IMPORT_SAMPLES,
  applyTableMapping,
  buildParticipantCsvTemplate,
  parseSmartParticipants,
  type DetectedImportFormat,
  type ImportCandidate,
  type ImportFormat,
  type TableColumnField,
} from '../utils/participantImport';

interface SmartImportModalProps {
  open: boolean;
  existingParticipants: Participant[];
  onClose: () => void;
  onCommit: (additions: Omit<Participant, 'id'>[]) => void;
}

const FORMAT_TABS: Array<{
  id: ImportFormat;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'auto', label: 'Auto-Detect', icon: Sparkles },
  { id: 'table', label: 'CSV / Excel', icon: FileSpreadsheet },
  { id: 'email-list', label: 'Email To / CC', icon: Mail },
  { id: 'ics', label: 'Calendar (.ics)', icon: Calendar },
  { id: 'text', label: 'Smart List', icon: FileText },
];

const COLUMN_FIELD_OPTIONS: Array<{ value: TableColumnField; label: string }> = [
  { value: 'name', label: 'Full Name' },
  { value: 'email', label: 'Email' },
  { value: 'title', label: 'Job Title' },
  { value: 'team', label: 'Team / Unit' },
  { value: 'seniority', label: 'Seniority Level' },
  { value: 'managementExp', label: 'Mgmt Experience' },
  { value: 'technicalDepth', label: 'Technical Depth' },
  { value: 'functionArea', label: 'Function Area' },
  { value: 'role', label: 'Workshop Role' },
  { value: 'voiceStyle', label: 'Voice Style' },
  { value: 'tags', label: 'Tags' },
  { value: 'notes', label: 'Notes' },
  { value: 'ignore', label: 'Ignore column' },
];

const FORMAT_BADGE_LABELS: Record<DetectedImportFormat, string> = {
  table: 'Spreadsheet / CSV table',
  'email-list': 'Email recipient list',
  ics: 'Calendar invite (.ics)',
  text: 'Smart text / org list',
};

export const SmartImportModal: React.FC<SmartImportModalProps> = ({
  open,
  existingParticipants,
  onClose,
  onCommit,
}) => {
  const [formatMode, setFormatMode] = useState<ImportFormat>('auto');
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [customMapping, setCustomMapping] = useState<TableColumnField[] | null>(null);
  const [overrides, setOverrides] = useState<Record<string, Partial<ImportCandidate>>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const basePreview = useMemo(() => {
    const parsed = parseSmartParticipants(rawText, existingParticipants, formatMode);
    if (
      parsed.detectedFormat === 'table' &&
      parsed.table &&
      customMapping &&
      customMapping.length === parsed.table.headers.length
    ) {
      return applyTableMapping(parsed.table, customMapping, existingParticipants);
    }
    return parsed;
  }, [rawText, existingParticipants, formatMode, customMapping]);

  const candidates: ImportCandidate[] = useMemo(() => {
    return basePreview.candidates.map((c) => {
      const ov = overrides[c.tempId];
      return ov ? { ...c, ...ov } : c;
    });
  }, [basePreview.candidates, overrides]);

  const selectedCandidates = useMemo(
    () => candidates.filter((c) => c.selected),
    [candidates]
  );

  if (!open) return null;

  const handleTextChange = (next: string) => {
    setRawText(next);
    setCustomMapping(null);
    setOverrides({});
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      handleTextChange(content);
      if (/\.ics$/i.test(file.name)) {
        setFormatMode('ics');
      } else if (/\.(csv|tsv)$/i.test(file.name)) {
        setFormatMode('table');
      } else {
        setFormatMode('auto');
      }
    };
    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const csv = buildParticipantCsvTemplate();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop_participants_template.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const updateCandidate = (tempId: string, patch: Partial<ImportCandidate>) => {
    setOverrides((prev) => ({
      ...prev,
      [tempId]: { ...(prev[tempId] ?? {}), ...patch },
    }));
  };

  const handleCommit = () => {
    if (selectedCandidates.length === 0) return;
    const additions: Omit<Participant, 'id'>[] = selectedCandidates.map(
      ({ tempId: _t, isDuplicate: _d, selected: _s, inferredNote: _i, ...p }) => p
    );
    onCommit(additions);
    setRawText('');
    setFileName(null);
    setCustomMapping(null);
    setOverrides({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Smart import participants"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[90vh] rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Smart Participant Import
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload CSV/TSV or calendar invites (.ics), paste Excel tables, Outlook/Gmail To &amp; CC headers, or org lists. Job titles automatically infer hierarchy, management, and technical profiles.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close smart import"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-5">
          {/* Format Mode Selector + File Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
              role="tablist"
              aria-label="Import source format"
            >
              {FORMAT_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = formatMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setFormatMode(tab.id);
                      setCustomMapping(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt,.ics"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload CSV / .ics
              </button>
              <button
                type="button"
                onClick={downloadTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                CSV Template
              </button>
            </div>
          </div>

          {/* Paste / Drop Area */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label htmlFor="smart-import-input" className="font-semibold text-slate-700">
                Paste data or try a sample format
                {fileName && (
                  <span className="ml-2 font-normal text-slate-500">· Loaded {fileName}</span>
                )}
              </label>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="text-slate-400">Try sample:</span>
                {(Object.keys(IMPORT_SAMPLES) as DetectedImportFormat[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setFileName(null);
                      setFormatMode('auto');
                      handleTextChange(IMPORT_SAMPLES[key].text);
                    }}
                    className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
                  >
                    {IMPORT_SAMPLES[key].label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="smart-import-input"
              rows={5}
              value={rawText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder={`Paste anything here:\n• Excel / Google Sheets rows (with or without headers)\n• Outlook / Gmail To: & CC: recipients (e.g. Jane Doe <jane@org.com>; ...)\n• Calendar invite (.ics) text or uploaded file\n• Free-text list (e.g. 1. Dr. Nadia Mansour — Principal Architect, External Review (Outsider))`}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30"
            />
          </div>

          {/* Column Mapper when tabular input is detected */}
          {basePreview.detectedFormat === 'table' && basePreview.table && basePreview.table.headers.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-800">
                  Detected Columns ({basePreview.table.headers.length}) — verify or remap fields
                </p>
                <span className="text-[11px] text-slate-500">
                  {basePreview.table.hasHeader ? 'Header row detected' : 'No header row — all lines imported'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {basePreview.table.headers.map((header, idx) => (
                  <div key={`${header}-${idx}`} className="space-y-1">
                    <span className="block text-[11px] font-medium text-slate-500 truncate" title={header}>
                      {header}
                    </span>
                    <select
                      aria-label={`Map column ${header}`}
                      value={(customMapping ?? basePreview.table!.mapping)[idx] ?? 'ignore'}
                      onChange={(e) => {
                        const baseMap = [...(customMapping ?? basePreview.table!.mapping)];
                        baseMap[idx] = e.target.value as TableColumnField;
                        setCustomMapping(baseMap);
                      }}
                      className="w-full px-2 py-1 rounded-md border border-slate-200 bg-white text-[11px] font-medium text-slate-800"
                    >
                      {COLUMN_FIELD_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Review Table */}
          {rawText.trim() && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-slate-600">
                  <span className="font-semibold text-slate-900">
                    Preview ({selectedCandidates.length} selected of {candidates.length} detected)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Format: {FORMAT_BADGE_LABELS[basePreview.detectedFormat]}</span>
                  {basePreview.duplicateCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 font-medium">
                        {basePreview.duplicateCount} duplicate{basePreview.duplicateCount === 1 ? '' : 's'} skipped by default
                      </span>
                    </>
                  )}
                </div>
                {candidates.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const allSelected = candidates.every((c) => c.selected);
                      const next: Record<string, Partial<ImportCandidate>> = {};
                      candidates.forEach((c) => {
                        next[c.tempId] = {
                          ...(overrides[c.tempId] ?? {}),
                          selected: !allSelected,
                        };
                      });
                      setOverrides(next);
                    }}
                    className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                  >
                    {candidates.every((c) => c.selected) ? 'Deselect all' : 'Select all'}
                  </button>
                )}
              </div>

              {candidates.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                  No participant names could be extracted from the current text. Try switching the format tab above or clicking one of the sample formats.
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 overflow-x-auto custom-scroll">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-500">
                        <th className="py-2 px-2.5 w-8">
                          <span className="sr-only">Include</span>
                        </th>
                        <th className="py-2 px-2.5 font-semibold">Person &amp; Title</th>
                        <th className="py-2 px-2.5 font-semibold">Team</th>
                        <th className="py-2 px-2.5 font-semibold">Hierarchy</th>
                        <th className="py-2 px-2.5 font-semibold">Mgmt Exp</th>
                        <th className="py-2 px-2.5 font-semibold">Tech Depth</th>
                        <th className="py-2 px-2.5 font-semibold">Function</th>
                        <th className="py-2 px-2.5 font-semibold">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {candidates.map((c) => (
                        <tr
                          key={c.tempId}
                          className={`${!c.selected ? 'opacity-50 bg-slate-50/60' : 'bg-white'}`}
                        >
                          <td className="py-2 px-2.5">
                            <input
                              type="checkbox"
                              aria-label={`Include ${c.name}`}
                              checked={c.selected}
                              onChange={(e) =>
                                updateCandidate(c.tempId, { selected: e.target.checked })
                              }
                              className="rounded border-slate-300 text-[#3730A3] cursor-pointer"
                            />
                          </td>
                          <td className="py-2 px-2.5 min-w-[165px]">
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              <span>{c.name}</span>
                              {c.isDuplicate && (
                                <span className="text-[10px] font-semibold text-amber-700">
                                  (Duplicate)
                                </span>
                              )}
                            </div>
                            {(c.title || c.email) && (
                              <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                                {[c.title, c.email].filter(Boolean).join(' · ')}
                              </div>
                            )}
                          </td>
                          <td className="py-2 px-2.5 text-slate-700 min-w-[100px]">
                            {c.team || '—'}
                          </td>
                          <td className="py-2 px-2.5">
                            <select
                              aria-label={`Seniority for ${c.name}`}
                              value={c.seniority}
                              onChange={(e) =>
                                updateCandidate(c.tempId, {
                                  seniority: e.target.value as SeniorityLevel,
                                })
                              }
                              className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800"
                            >
                              {SENIORITY_LEVELS.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.shortLabel}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2.5">
                            <select
                              aria-label={`Management experience for ${c.name}`}
                              value={c.managementExp}
                              onChange={(e) =>
                                updateCandidate(c.tempId, {
                                  managementExp: e.target.value as ExperienceBand,
                                })
                              }
                              className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800"
                            >
                              {EXPERIENCE_BANDS.map((m) => (
                                <option key={m.value} value={m.value}>
                                  {m.shortLabel}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2.5">
                            <select
                              aria-label={`Technical depth for ${c.name}`}
                              value={c.technicalDepth}
                              onChange={(e) =>
                                updateCandidate(c.tempId, {
                                  technicalDepth: e.target.value as TechnicalDepth,
                                })
                              }
                              className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800"
                            >
                              {TECHNICAL_DEPTHS.map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.shortLabel}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2.5">
                            <select
                              aria-label={`Function for ${c.name}`}
                              value={c.functionArea}
                              onChange={(e) =>
                                updateCandidate(c.tempId, {
                                  functionArea: e.target.value as FunctionArea,
                                })
                              }
                              className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800"
                            >
                              {FUNCTION_AREAS.map((f) => (
                                <option key={f.value} value={f.value}>
                                  {f.shortLabel}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2.5">
                            <select
                              aria-label={`Workshop role for ${c.name}`}
                              value={c.role}
                              onChange={(e) =>
                                updateCandidate(c.tempId, {
                                  role: e.target.value as ParticipantRole,
                                })
                              }
                              className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] text-slate-800"
                            >
                              {PARTICIPANT_ROLES.map((r) => (
                                <option key={r.value} value={r.value}>
                                  {r.shortLabel}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] text-slate-500">
            All parsing happens locally in your browser — no attendee data leaves your device.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCommit}
              disabled={selectedCandidates.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3730A3] hover:bg-[#312E81] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Import {selectedCandidates.length} Participant{selectedCandidates.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
