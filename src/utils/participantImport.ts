import type {
  ExperienceBand,
  FunctionArea,
  Participant,
  ParticipantRole,
  SeniorityLevel,
  TechnicalDepth,
  VoiceStyle,
} from '../types/workshop';

export type ImportFormat = 'auto' | 'table' | 'email-list' | 'ics' | 'text';
export type DetectedImportFormat = Exclude<ImportFormat, 'auto'>;

export type TableColumnField =
  | 'ignore'
  | 'name'
  | 'email'
  | 'title'
  | 'team'
  | 'role'
  | 'seniority'
  | 'managementExp'
  | 'technicalDepth'
  | 'functionArea'
  | 'voiceStyle'
  | 'tags'
  | 'notes';

export interface ImportCandidate extends Omit<Participant, 'id'> {
  tempId: string;
  isDuplicate: boolean;
  selected: boolean;
  inferredNote?: string;
}

export interface ParsedTableData {
  delimiter: ',' | '\t' | ';';
  hasHeader: boolean;
  headers: string[];
  rows: string[][];
  mapping: TableColumnField[];
}

export interface SmartImportPreview {
  detectedFormat: DetectedImportFormat;
  candidates: ImportCandidate[];
  duplicateCount: number;
  table?: ParsedTableData;
}

export const IMPORT_SAMPLES: Record<DetectedImportFormat, { label: string; text: string }> = {
  table: {
    label: 'Spreadsheet / CSV',
    text: `Name,Email,Title,Team,Seniority,Management,Technical,Function,Role,Tags
Dr. Amara Osei,amara.osei@policy.org,VP of Strategy,Executive Office,Executive,10+ yrs,Non-Technical,Strategy,Sponsor,HQ; Board
Liam Gallagher,liam@platform.io,Principal Systems Architect,Core Platform,Senior,1-3 yrs,Deep Technical,Engineering,Participant,Cloud; Security
Mei-Ling Zhou,meiling@field.org,Regional Field Coordinator,East Field Ops,Frontline,IC,Non-Technical,Field,Participant,Bilingual; Region-East
Soren Lindholm,soren@advisory.dk,Independent Strategy Advisor,External Review,External,10+ yrs,Hybrid,External,Outsider,Red-Team`,
  },
  'email-list': {
    label: 'Outlook / Gmail To & CC',
    text: `Elena Vance <elena.vance@strategy-hq.org>; "Dr. Mateo Silva" <m.silva@analytics.org>,
Priya Deshmukh <priya.deshmukh@field-ops.org>;
karen.alberts@finance-audit.org; Raj Patel <raj.patel@engineering.io>`,
  },
  ics: {
    label: 'Calendar Invite (.ics)',
    text: `BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Annual Portfolio & Risk Workshop
ORGANIZER;CN="Helena Lind":mailto:helena.lind@hq-strategy.org
ATTENDEE;CUTYPE=INDIVIDUAL;CN="Omar Farooq (Engineering Lead)":mailto:omar.farooq@tech.org
ATTENDEE;CUTYPE=INDIVIDUAL;CN="Claire Dubois":mailto:claire.dubois@field.org
ATTENDEE;CUTYPE=ROOM;CN="Conference Room B":mailto:room-b@hq-strategy.org
ATTENDEE;CN=Kenji Takahashi:mailto:kenji.takahashi@finance.org
END:VEVENT
END:VCALENDAR`,
  },
  text: {
    label: 'Smart Text / Org List',
    text: `1. Jordan Alvarez — Director of Operations, Delivery Unit
2. Dr. Hannah Brooks | Principal Data Scientist, Digital & AI (Outsider)
3. Tariq Al-Mansoor — Frontline Partner Coordinator, Field Partners
4. Ingrid Solheim, CFO / Finance & Risk (Sponsor)
5. Lucas Meyer — Product Manager, Digital Portal`,
  },
};

export function normalizeRoleToken(raw: string): ParticipantRole | null {
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (/(outsider|challenger|red[- ]?team|external reviewer|skeptic|devil)/.test(v)) return 'outsider';
  if (/(sponsor|decision owner|decider|exec sponsor)/.test(v)) return 'sponsor';
  if (/(facilitator|moderator|host)/.test(v)) return 'facilitator';
  if (/(note[- ]?taker|scribe|recorder|rapporteur)/.test(v)) return 'note-taker';
  if (/(participant|member|attendee|contributor)/.test(v)) return 'participant';
  return null;
}

export function normalizeSeniorityToken(raw: string): SeniorityLevel | null {
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (/(^exec|c-suite|ceo|cfo|coo|cto|cio|chief|vp\b|vice president|svp|evp|president|partner|head of|managing director|md\b)/.test(v)) {
    return 'executive';
  }
  if (/(external|advisor|consultant|guest|independent|board|academic|professor|fellow)/.test(v)) {
    return 'external';
  }
  if (/(director|senior manager|sr\.?\s*manager|principal|staff\b|senior lead|sr\.?\s*lead|senior\b)/.test(v)) {
    return 'senior';
  }
  if (/(manager|team lead|lead\b|supervisor|chapter lead|mid\b|mid-level)/.test(v)) {
    return 'mid';
  }
  if (/(frontline|field|coordinator|operator|support|representative|rep\b|liaison|associate|junior|intern)/.test(v)) {
    return 'frontline';
  }
  if (/(specialist|analyst|engineer|architect|scientist|designer|researcher|ic\b|individual|expert)/.test(v)) {
    return 'specialist';
  }
  return null;
}

export function normalizeExperienceToken(raw: string): ExperienceBand | null {
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (/(veteran|10\+|10\s*yrs|12\+|15\+|executive|vp|director|chief|head of|c-suite)/.test(v)) {
    return 'veteran';
  }
  if (/(seasoned|4-9|5\+|5-9|4\+|6\+|7\+|8\+|senior manager|manager)/.test(v)) {
    return 'seasoned';
  }
  if (/(emerging|1-3|2\+|3\+|lead\b|supervisor|new manager)/.test(v)) {
    return 'emerging';
  }
  if (/(none|ic\b|non-manager|individual|0\s*yrs|no mgmt)/.test(v)) {
    return 'none';
  }
  return null;
}

export function normalizeTechnicalToken(raw: string): TechnicalDepth | null {
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (/(deep[- ]?tech|architect|engineer|developer|devops|ml\b|ai\b|data scientist|systems|infrastructure|cyber|security|sre|cto)/.test(v)) {
    return 'deep-tech';
  }
  if (/(specialist|analyst|ux\b|research|audit|legal|compliance|scientist|clinical|economist|domain)/.test(v)) {
    return 'specialist';
  }
  if (/(hybrid|bridge|product|digital|tech-adjacent|pm\b|transformation|analytics|bi\b|scrum|agile)/.test(v)) {
    return 'hybrid';
  }
  if (/(non-tech|business|policy|generalist|commercial|communications|hr\b|people|field|admin)/.test(v)) {
    return 'non-technical';
  }
  return null;
}

export function normalizeFunctionToken(raw: string): FunctionArea | null {
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (/(external|advisory|review|partner network|consultant|ngo|academic|independent)/.test(v)) return 'external';
  if (/(engineering|tech|it\b|data|ai\b|cloud|platform|security|software|devops|systems|infrastructure)/.test(v)) return 'engineering';
  if (/(product|ux\b|design|digital|portal|experience)/.test(v)) return 'product';
  if (/(finance|audit|risk|legal|compliance|procurement|cfo|budget|accounting|governance)/.test(v)) return 'finance';
  if (/(field|customer|client|partner|sales|support|community|regional|frontline|liaison|outreach)/.test(v)) return 'field';
  if (/(operations|ops\b|delivery|supply|logistics|program|project|implementation|grant)/.test(v)) return 'operations';
  if (/(strategy|policy|executive|leadership|planning|ceo|board|corporate|innovation|facilitation)/.test(v)) return 'strategy';
  return null;
}

export function normalizeVoiceToken(raw: string): VoiceStyle | null {
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (/(vocal|dominant|loud|high[- ]?airtime|extrovert|outspoken)/.test(v)) return 'vocal';
  if (/(quiet|reflective|introvert|reserved|listener|soft[- ]?spoken)/.test(v)) return 'quiet';
  if (/(challenger|skeptic|devil|contrarian|critical|red[- ]?team)/.test(v)) return 'challenger';
  if (/(balanced|bridge|collaborative|steady)/.test(v)) return 'balanced';
  return null;
}

/**
 * Infers workshop categorization attributes from job title, team/unit, role, and notes
 * when explicit columns are not supplied.
 */
export function inferParticipantAttributes(input: {
  title?: string;
  team?: string;
  role?: ParticipantRole;
  notes?: string;
  seniority?: SeniorityLevel | null;
  managementExp?: ExperienceBand | null;
  technicalDepth?: TechnicalDepth | null;
  functionArea?: FunctionArea | null;
  voiceStyle?: VoiceStyle | null;
}): {
  role: ParticipantRole;
  seniority: SeniorityLevel;
  managementExp: ExperienceBand;
  technicalDepth: TechnicalDepth;
  functionArea: FunctionArea;
  voiceStyle: VoiceStyle;
  inferredFields: string[];
} {
  const combined = `${input.title ?? ''} ${input.team ?? ''} ${input.notes ?? ''}`.trim();
  const inferredFields: string[] = [];

  const role: ParticipantRole =
    input.role ?? normalizeRoleToken(`${input.title ?? ''} ${input.notes ?? ''}`) ?? 'participant';

  let seniority = input.seniority ?? null;
  if (!seniority) {
    if (role === 'outsider') {
      seniority = 'external';
    } else if (role === 'sponsor') {
      seniority = normalizeSeniorityToken(combined) ?? 'executive';
    } else {
      seniority = normalizeSeniorityToken(combined) ?? 'specialist';
    }
    if (combined) inferredFields.push('level');
  }

  let managementExp = input.managementExp ?? null;
  if (!managementExp) {
    const fromText = normalizeExperienceToken(combined);
    if (fromText) {
      managementExp = fromText;
    } else if (seniority === 'executive') {
      managementExp = 'veteran';
    } else if (seniority === 'senior') {
      managementExp = 'seasoned';
    } else if (seniority === 'mid') {
      managementExp = 'emerging';
    } else if (seniority === 'external') {
      managementExp = 'seasoned';
    } else {
      managementExp = 'none';
    }
    if (combined) inferredFields.push('mgmt');
  }

  let technicalDepth = input.technicalDepth ?? null;
  if (!technicalDepth) {
    technicalDepth = normalizeTechnicalToken(combined) ?? 'non-technical';
    if (combined) inferredFields.push('tech');
  }

  let functionArea = input.functionArea ?? null;
  if (!functionArea) {
    if (role === 'outsider') {
      functionArea = normalizeFunctionToken(input.team ?? '') ?? 'external';
    } else {
      functionArea = normalizeFunctionToken(combined) ?? 'operations';
    }
    if (combined) inferredFields.push('function');
  }

  let voiceStyle = input.voiceStyle ?? null;
  if (!voiceStyle) {
    voiceStyle =
      normalizeVoiceToken(input.notes ?? '') ??
      (role === 'outsider' ? 'challenger' : 'balanced');
  }

  return {
    role,
    seniority,
    managementExp,
    technicalDepth,
    functionArea,
    voiceStyle,
    inferredFields,
  };
}

/** Auto-detects whether raw input is an ICS invite, email header list, CSV/TSV table, or free-text list. */
export function detectImportFormat(raw: string): DetectedImportFormat {
  const trimmed = raw.trim();
  if (!trimmed) return 'text';

  if (/BEGIN:VCALENDAR|BEGIN:VEVENT|^ATTENDEE[;:]/im.test(trimmed)) {
    return 'ics';
  }

  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return 'text';

  // Tab-separated table pasted from Excel / Google Sheets
  if (lines.filter((l) => l.includes('\t')).length >= Math.max(1, Math.floor(lines.length * 0.6))) {
    return 'table';
  }

  // Email header list: angle-bracketed emails or semicolon/comma-separated addresses without table headers
  const emailMatches = trimmed.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? [];
  const hasAngleEmails = /<[^<>\s]+@[^<>\s]+>/.test(trimmed);
  const firstLineLower = lines[0].toLowerCase();
  const looksLikeCsvHeader =
    /^(full\s*)?name\s*[,;]|email\s*[,;]|department\s*[,;]|team\s*[,;]|title\s*[,;]|seniority\s*[,;]/.test(
      firstLineLower
    );

  if (looksLikeCsvHeader) return 'table';

  if (hasAngleEmails || (emailMatches.length >= 2 && lines.every((l) => l.includes('@') || l.includes(';')))) {
    // Unless it is clearly a multi-column CSV with 3+ commas per line
    const avgCommas =
      lines.reduce((s, l) => s + (l.match(/,/g)?.length ?? 0), 0) / Math.max(1, lines.length);
    if (!hasAngleEmails && avgCommas >= 2.5 && lines.length >= 2) {
      return 'table';
    }
    return 'email-list';
  }

  // Multi-row CSV with consistent >= 2 delimiters per line
  if (lines.length >= 2) {
    const commaCounts = lines.slice(0, 6).map((l) => countUnquotedDelimiter(l, ','));
    if (commaCounts.every((c) => c >= 2) && Math.max(...commaCounts) - Math.min(...commaCounts) <= 1) {
      return 'table';
    }
    const semiCounts = lines.slice(0, 6).map((l) => countUnquotedDelimiter(l, ';'));
    if (semiCounts.every((c) => c >= 2) && Math.max(...semiCounts) - Math.min(...semiCounts) <= 1) {
      return 'table';
    }
  }

  return 'text';
}

function countUnquotedDelimiter(line: string, delim: string): number {
  let inQuotes = false;
  let count = 0;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && ch === delim) {
      count += 1;
    }
  }
  return count;
}

function parseCsvLine(line: string, delim: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function guessColumnField(header: string, colIdx: number, sampleValues: string[]): TableColumnField {
  const h = header.trim().toLowerCase();
  if (/^(full\s*)?name$|^participant$|^person$|^attendee$|^member$/.test(h)) return 'name';
  if (/email|e-mail|mail/.test(h)) return 'email';
  if (/job\s*title|^title$|^position$|^designation$/.test(h)) return 'title';
  if (/team|dept|department|unit|org|division|group/.test(h)) return 'team';
  if (/workshop\s*role|^role$/.test(h)) return 'role';
  if (/seniority|hierarchy|level|grade|rank|band/.test(h)) return 'seniority';
  if (/manage|mgmt|leadership|exp/.test(h)) return 'managementExp';
  if (/tech|technical|domain|depth|skill/.test(h)) return 'technicalDepth';
  if (/func|discipline|area|stream/.test(h)) return 'functionArea';
  if (/voice|style|airtime|dynamic|personality/.test(h)) return 'voiceStyle';
  if (/tag|label|cohort|region/.test(h)) return 'tags';
  if (/note|comment|context|bio/.test(h)) return 'notes';

  // Fallback heuristics from sample data when no recognizable header
  const nonEmpty = sampleValues.filter(Boolean);
  if (nonEmpty.length > 0 && nonEmpty.every((v) => /@/.test(v))) return 'email';
  if (colIdx === 0) return 'name';
  if (colIdx === 1) return 'team';
  return 'ignore';
}

export function parseDelimitedTable(raw: string): ParsedTableData {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) {
    return { delimiter: ',', hasHeader: false, headers: [], rows: [], mapping: [] };
  }

  const first = lines[0];
  const tabCount = countUnquotedDelimiter(first, '\t');
  const commaCount = countUnquotedDelimiter(first, ',');
  const semiCount = countUnquotedDelimiter(first, ';');

  const delimiter: ',' | '\t' | ';' =
    tabCount >= commaCount && tabCount >= semiCount && tabCount > 0
      ? '\t'
      : semiCount > commaCount
      ? ';'
      : ',';

  const parsedLines = lines.map((l) => parseCsvLine(l, delimiter));
  const maxCols = Math.max(...parsedLines.map((r) => r.length));
  const padded = parsedLines.map((r) => {
    const copy = [...r];
    while (copy.length < maxCols) copy.push('');
    return copy;
  });

  const firstRow = padded[0];
  const headerKeywords = /^(full\s*)?name$|^email$|^e-mail$|^title$|^job\s*title$|^team$|^department$|^unit$|^role$|^seniority$|^level$|^management|^technical|^function|^voice|^tags?$|^notes?$/i;
  const headerMatches = firstRow.filter((cell) => headerKeywords.test(cell.trim())).length;
  const hasHeader = headerMatches >= 1 && padded.length >= 2;

  const headers = hasHeader
    ? firstRow.map((c, idx) => c || `Column ${idx + 1}`)
    : firstRow.map((_, idx) => `Column ${idx + 1}`);
  const rows = hasHeader ? padded.slice(1) : padded;

  const mapping: TableColumnField[] = headers.map((h, idx) =>
    guessColumnField(
      hasHeader ? h : '',
      idx,
      rows.slice(0, 5).map((r) => r[idx] || '')
    )
  );

  // Ensure at least one column is mapped to 'name'
  if (!mapping.includes('name') && mapping.length > 0) {
    mapping[0] = 'name';
  }

  return { delimiter, hasHeader, headers, rows, mapping };
}

function titleCaseName(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] || '';
  const cleaned = local.replace(/[._+-]+/g, ' ').replace(/\d+/g, '').trim();
  return titleCaseName(cleaned || email);
}

function teamFromEmailDomain(email: string): string {
  const domain = (email.split('@')[1] || '').toLowerCase();
  if (!domain) return '';
  const generic = new Set(['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'proton.me', 'me.com']);
  if (generic.has(domain)) return '';
  const root = domain.split('.')[0] || '';
  if (!root || root.length < 2) return '';
  return root
    .split(/[-_]+/)
    .map((seg) => (seg.length <= 2 ? seg.toUpperCase() : seg[0].toUpperCase() + seg.slice(1)))
    .join(' ');
}

/** Parses Outlook / Gmail / Teams To/CC recipient strings. */
export function parseEmailHeaderList(raw: string): Array<{ name: string; email?: string; team?: string; title?: string }> {
  // Split on semicolons, newlines, or commas outside quotes
  const tokens: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      cur += ch;
    } else if (!inQuotes && (ch === ';' || ch === '\n' || ch === '\r' || ch === ',')) {
      if (cur.trim()) tokens.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) tokens.push(cur.trim());

  const out: Array<{ name: string; email?: string; team?: string; title?: string }> = [];
  for (const tok of tokens) {
    const cleaned = tok.replace(/^(to|cc|bcc)\s*:\s*/i, '').trim();
    if (!cleaned) continue;

    const angle = /^(.*?)<([^<>\s]+@[^<>\s]+)>/.exec(cleaned);
    if (angle) {
      let rawName = angle[1].replace(/^["'\s]+|["'\s]+$/g, '').trim();
      const email = angle[2].trim().toLowerCase();
      // Handle "Last, First" inside quotes
      if (/^[^,]+,\s*[^,]+$/.test(rawName)) {
        const [last, first] = rawName.split(',').map((s) => s.trim());
        rawName = `${first} ${last}`;
      }
      // Extract parenthetical title/team e.g. "Omar Farooq (Engineering Lead)"
      let title: string | undefined;
      const paren = /\(([^)]+)\)\s*$/.exec(rawName);
      if (paren) {
        title = paren[1].trim();
        rawName = rawName.slice(0, paren.index).trim();
      }
      out.push({
        name: rawName || nameFromEmail(email),
        email,
        title,
        team: teamFromEmailDomain(email),
      });
      continue;
    }

    const bareEmail = /([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i.exec(cleaned);
    if (bareEmail) {
      const email = bareEmail[1].toLowerCase();
      out.push({
        name: nameFromEmail(email),
        email,
        team: teamFromEmailDomain(email),
      });
    }
  }
  return out;
}

/** Parses RFC 5545 .ics calendar invites to extract ATTENDEE and ORGANIZER records. */
export function parseIcsAttendees(raw: string): Array<{ name: string; email?: string; title?: string; team?: string; roleHint?: ParticipantRole }> {
  // Unfold RFC 5545 folded lines
  const unfolded = raw.replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);
  const out: Array<{ name: string; email?: string; title?: string; team?: string; roleHint?: ParticipantRole }> = [];

  for (const line of lines) {
    const isOrganizer = /^ORGANIZER[;:]/i.test(line);
    const isAttendee = /^ATTENDEE[;:]/i.test(line);
    if (!isOrganizer && !isAttendee) continue;

    // Skip meeting rooms and equipment resources
    if (/CUTYPE=(ROOM|RESOURCE)/i.test(line)) continue;

    const mailMatch = /mailto:([^\s;]+)/i.exec(line);
    const email = mailMatch ? mailMatch[1].trim().toLowerCase() : undefined;

    const cnQuoted = /CN="([^"]+)"/i.exec(line);
    const cnPlain = /CN=([^;:]+)/i.exec(line);
    let rawName = (cnQuoted?.[1] ?? cnPlain?.[1] ?? '').trim();
    if (/^[^,]+,\s*[^,]+$/.test(rawName)) {
      const [last, first] = rawName.split(',').map((s) => s.trim());
      rawName = `${first} ${last}`;
    }

    let title: string | undefined;
    const paren = /\(([^)]+)\)\s*$/.exec(rawName);
    if (paren) {
      title = paren[1].trim();
      rawName = rawName.slice(0, paren.index).trim();
    }

    const name = rawName || (email ? nameFromEmail(email) : '');
    if (!name) continue;

    out.push({
      name,
      email,
      title,
      team: email ? teamFromEmailDomain(email) : '',
      roleHint: isOrganizer ? 'facilitator' : undefined,
    });
  }
  return out;
}

function buildCandidatesFromTable(
  table: ParsedTableData,
  existing: Participant[]
): ImportCandidate[] {
  const existingNames = new Set(existing.map((p) => p.name.trim().toLowerCase()));
  const existingEmails = new Set(
    existing.map((p) => p.email?.trim().toLowerCase()).filter(Boolean) as string[]
  );
  const seenInBatch = new Set<string>();
  const candidates: ImportCandidate[] = [];

  table.rows.forEach((row, rowIdx) => {
    const rec: Partial<Record<TableColumnField, string>> = {};
    table.mapping.forEach((field, colIdx) => {
      if (field === 'ignore') return;
      const val = (row[colIdx] || '').trim();
      if (val && !rec[field]) rec[field] = val;
    });

    const rawName = (rec.name || '').trim() || (rec.email ? nameFromEmail(rec.email) : '');
    if (!rawName) return;

    const email = rec.email ? rec.email.toLowerCase() : undefined;
    const title = rec.title || undefined;
    const team = rec.team || (email ? teamFromEmailDomain(email) : '');
    const tags = rec.tags
      ? rec.tags
          .split(/[;|/]/)
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const inferred = inferParticipantAttributes({
      title,
      team,
      notes: rec.notes,
      role: rec.role ? normalizeRoleToken(rec.role) ?? undefined : undefined,
      seniority: rec.seniority ? normalizeSeniorityToken(rec.seniority) : null,
      managementExp: rec.managementExp ? normalizeExperienceToken(rec.managementExp) : null,
      technicalDepth: rec.technicalDepth ? normalizeTechnicalToken(rec.technicalDepth) : null,
      functionArea: rec.functionArea ? normalizeFunctionToken(rec.functionArea) : null,
      voiceStyle: rec.voiceStyle ? normalizeVoiceToken(rec.voiceStyle) : null,
    });

    const normKey = rawName.toLowerCase();
    const isDuplicate =
      existingNames.has(normKey) ||
      (email ? existingEmails.has(email) : false) ||
      seenInBatch.has(normKey);
    seenInBatch.add(normKey);

    candidates.push({
      tempId: `imp_t_${rowIdx}`,
      name: rawName,
      email,
      title,
      team,
      role: inferred.role,
      seniority: inferred.seniority,
      managementExp: inferred.managementExp,
      technicalDepth: inferred.technicalDepth,
      functionArea: inferred.functionArea,
      voiceStyle: inferred.voiceStyle,
      tags,
      present: true,
      notes: rec.notes || '',
      isDuplicate,
      selected: !isDuplicate,
      inferredNote:
        inferred.inferredFields.length > 0
          ? `Auto-inferred: ${inferred.inferredFields.join(', ')}`
          : undefined,
    });
  });

  return candidates;
}

/**
 * Re-computes table candidates when the user adjusts column mappings in the Smart Import UI.
 */
export function applyTableMapping(
  table: ParsedTableData,
  mapping: TableColumnField[],
  existing: Participant[] = []
): SmartImportPreview {
  const updatedTable: ParsedTableData = { ...table, mapping };
  const candidates = buildCandidatesFromTable(updatedTable, existing);
  return {
    detectedFormat: 'table',
    candidates,
    duplicateCount: candidates.filter((c) => c.isDuplicate).length,
    table: updatedTable,
  };
}

/**
 * Smart universal parser supporting CSV/TSV tables, Outlook/Gmail email lists,
 * RFC 5545 .ics calendar invites, and free-text/org-chart lists with job-title inference.
 */
export function parseSmartParticipants(
  rawText: string,
  existing: Participant[] = [],
  forcedMode: ImportFormat = 'auto'
): SmartImportPreview {
  const detectedFormat: DetectedImportFormat =
    forcedMode === 'auto' ? detectImportFormat(rawText) : forcedMode;

  if (!rawText.trim()) {
    return { detectedFormat, candidates: [], duplicateCount: 0 };
  }

  if (detectedFormat === 'table') {
    const table = parseDelimitedTable(rawText);
    const candidates = buildCandidatesFromTable(table, existing);
    return {
      detectedFormat: 'table',
      candidates,
      duplicateCount: candidates.filter((c) => c.isDuplicate).length,
      table,
    };
  }

  const existingNames = new Set(existing.map((p) => p.name.trim().toLowerCase()));
  const existingEmails = new Set(
    existing.map((p) => p.email?.trim().toLowerCase()).filter(Boolean) as string[]
  );
  const seenInBatch = new Set<string>();
  const candidates: ImportCandidate[] = [];

  if (detectedFormat === 'email-list' || detectedFormat === 'ics') {
    const entries: Array<{
      name: string;
      email?: string;
      title?: string;
      team?: string;
      roleHint?: ParticipantRole;
    }> = detectedFormat === 'ics' ? parseIcsAttendees(rawText) : parseEmailHeaderList(rawText);

    entries.forEach((entry, idx) => {
      const norm = entry.name.trim().toLowerCase();
      const isDuplicate =
        existingNames.has(norm) ||
        (entry.email ? existingEmails.has(entry.email) : false) ||
        seenInBatch.has(norm);
      seenInBatch.add(norm);

      const inferred = inferParticipantAttributes({
        title: entry.title,
        team: entry.team,
        role: entry.roleHint,
      });

      candidates.push({
        tempId: `imp_e_${idx}`,
        name: entry.name.trim(),
        email: entry.email,
        title: entry.title,
        team: entry.team || '',
        role: inferred.role,
        seniority: inferred.seniority,
        managementExp: inferred.managementExp,
        technicalDepth: inferred.technicalDepth,
        functionArea: inferred.functionArea,
        voiceStyle: inferred.voiceStyle,
        tags: [],
        present: true,
        notes: '',
        isDuplicate,
        selected: !isDuplicate,
        inferredNote:
          inferred.inferredFields.length > 0
            ? `Auto-inferred: ${inferred.inferredFields.join(', ')}`
            : undefined,
      });
    });

    return {
      detectedFormat,
      candidates,
      duplicateCount: candidates.filter((c) => c.isDuplicate).length,
    };
  }

  // Free-text / numbered / bulleted list with job-title and role inference
  const lines = rawText.split(/\r?\n/);
  lines.forEach((rawLine, idx) => {
    const cleaned = rawLine.replace(/^[\s\-*•\d.)]+/, '').trim();
    if (!cleaned) return;

    let work = cleaned;
    let email: string | undefined;
    const emailMatch = /<([^<>\s]+@[^<>\s]+)>|\b([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})\b/i.exec(work);
    if (emailMatch) {
      email = (emailMatch[1] || emailMatch[2]).toLowerCase();
      work = work.replace(emailMatch[0], '').trim();
    }

    let roleOverride: ParticipantRole | undefined;
    const roleParen = /\((outsider|challenger|sponsor|facilitator|note-taker|scribe)\)\s*$/i.exec(work);
    if (roleParen) {
      roleOverride = normalizeRoleToken(roleParen[1]) ?? undefined;
      work = work.slice(0, roleParen.index).trim();
    }

    // Split on em-dash / en-dash / pipe / spaced hyphen first to separate Name from Title/Team
    const majorParts = work.split(/\s*(?:\||–|—|\s-\s)\s*/).filter(Boolean);
    let name = '';
    let title: string | undefined;
    let team = '';
    let extraNote = '';

    if (majorParts.length >= 2) {
      name = majorParts[0].trim();
      const restParts = majorParts
        .slice(1)
        .flatMap((seg) => seg.split(/\s*,\s*/))
        .map((s) => s.trim())
        .filter(Boolean);

      if (restParts.length === 1) {
        // Decide if single segment is a title (e.g., "VP Operations") or team (e.g., "External Review")
        const seg = restParts[0];
        if (normalizeSeniorityToken(seg) || /engineer|manager|director|lead|analyst|architect|coordinator|officer|vp\b|cfo|cto|ceo|head/i.test(seg)) {
          title = seg;
        } else {
          team = seg;
        }
      } else if (restParts.length >= 2) {
        title = restParts[0];
        team = restParts[1];
        if (restParts.length > 2) extraNote = restParts.slice(2).join(', ');
      }
    } else {
      const commaParts = work.split(/\s*,\s*/).map((s) => s.trim()).filter(Boolean);
      name = commaParts[0] || '';
      if (commaParts.length === 2) {
        const seg = commaParts[1];
        if (/^(cfo|cto|ceo|coo|vp\b|director|manager|head of|lead\b|architect|engineer|analyst)/i.test(seg)) {
          title = seg;
        } else {
          team = seg;
        }
      } else if (commaParts.length >= 3) {
        title = commaParts[1];
        team = commaParts[2];
        if (commaParts.length > 3) extraNote = commaParts.slice(3).join(', ');
      }
    }

    if (!name && email) name = nameFromEmail(email);
    if (!name) return;
    if (!team && email) team = teamFromEmailDomain(email);

    const norm = name.toLowerCase();
    const isDuplicate =
      existingNames.has(norm) ||
      (email ? existingEmails.has(email) : false) ||
      seenInBatch.has(norm);
    seenInBatch.add(norm);

    const inferred = inferParticipantAttributes({
      title,
      team,
      role: roleOverride,
      notes: extraNote,
    });

    candidates.push({
      tempId: `imp_x_${idx}`,
      name,
      email,
      title,
      team,
      role: inferred.role,
      seniority: inferred.seniority,
      managementExp: inferred.managementExp,
      technicalDepth: inferred.technicalDepth,
      functionArea: inferred.functionArea,
      voiceStyle: inferred.voiceStyle,
      tags: [],
      present: true,
      notes: extraNote,
      isDuplicate,
      selected: !isDuplicate,
      inferredNote:
        inferred.inferredFields.length > 0
          ? `Auto-inferred: ${inferred.inferredFields.join(', ')}`
          : undefined,
    });
  });

  return {
    detectedFormat: 'text',
    candidates,
    duplicateCount: candidates.filter((c) => c.isDuplicate).length,
  };
}

function csvEscape(val: string): string {
  if (/[",\r\n]/.test(val)) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function exportParticipantsCsv(participants: Participant[]): string {
  const headers = [
    'Name',
    'Email',
    'Title',
    'Team',
    'Role',
    'Seniority',
    'Management',
    'Technical',
    'Function',
    'Voice',
    'Tags',
    'Present',
    'Notes',
  ];
  const rows = participants.map((p) =>
    [
      p.name,
      p.email ?? '',
      p.title ?? '',
      p.team,
      p.role,
      p.seniority,
      p.managementExp,
      p.technicalDepth,
      p.functionArea,
      p.voiceStyle,
      p.tags.join('; '),
      p.present ? 'Yes' : 'No',
      p.notes,
    ]
      .map(csvEscape)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function buildParticipantCsvTemplate(): string {
  return IMPORT_SAMPLES.table.text;
}
