/**
 * A small layout toolkit on top of jsPDF.
 *
 * Every block is measured before it is drawn, so text never runs into the next block:
 * heights come from the wrapped line count, and a block that does not fit on the
 * current page moves to the next one as a whole (long paragraphs and tables break
 * between lines/rows instead).
 */
import { jsPDF } from 'jspdf';
import type { AgendaZoneId } from '../../types/workshop';

export type RGB = readonly [number, number, number];

export const COLORS = {
  ink: [15, 23, 42],
  body: [51, 65, 85],
  muted: [100, 116, 139],
  faint: [148, 163, 184],
  line: [226, 232, 240],
  lineStrong: [203, 213, 225],
  panel: [248, 250, 252],
  panelDeep: [241, 245, 249],
  white: [255, 255, 255],
  brand: [55, 48, 163],
  brandBright: [79, 70, 229],
  brandSoft: [238, 242, 255],
  brandLine: [199, 210, 254],
  brandMuted: [165, 180, 252],
} as const satisfies Record<string, RGB>;

export type Tone = 'brand' | 'emerald' | 'amber' | 'rose' | 'slate' | 'sky' | 'teal';

export const TONES: Record<Tone, { solid: RGB; soft: RGB; line: RGB; text: RGB }> = {
  brand: { solid: [55, 48, 163], soft: [238, 242, 255], line: [199, 210, 254], text: [49, 46, 129] },
  emerald: { solid: [5, 150, 105], soft: [236, 253, 245], line: [167, 243, 208], text: [6, 78, 59] },
  amber: { solid: [217, 119, 6], soft: [255, 251, 235], line: [253, 230, 138], text: [120, 53, 15] },
  rose: { solid: [225, 29, 72], soft: [255, 241, 242], line: [254, 205, 211], text: [136, 19, 55] },
  slate: { solid: [71, 85, 105], soft: [248, 250, 252], line: [226, 232, 240], text: [30, 41, 59] },
  sky: { solid: [2, 132, 199], soft: [240, 249, 255], line: [186, 230, 253], text: [12, 74, 110] },
  teal: { solid: [13, 148, 136], soft: [240, 253, 250], line: [153, 246, 228], text: [19, 78, 74] },
};

export const ZONE_COLORS: Record<AgendaZoneId, { fill: RGB; text: RGB; tone: Tone }> = {
  divergent: { fill: [251, 191, 36], text: [69, 26, 3], tone: 'amber' },
  groan: { fill: [79, 70, 229], text: [255, 255, 255], tone: 'brand' },
  convergent: { fill: [20, 184, 166], text: [255, 255, 255], tone: 'teal' },
  closure: { fill: [5, 150, 105], text: [255, 255, 255], tone: 'emerald' },
  break: { fill: [226, 232, 240], text: [71, 85, 105], tone: 'slate' },
};

// ---------------------------------------------------------------------------
// Text safety: the built-in Helvetica covers WinAnsi only.
// ---------------------------------------------------------------------------

const CHAR_MAP: Record<string, string> = {
  '−': '-',
  '→': '->',
  '←': '<-',
  '↔': '<->',
  '↕': '<->',
  '✓': '',
  '✔': '',
  '✗': 'x',
  '★': '*',
  'Δ': 'Delta',
  '≥': '>=',
  '≤': '<=',
  '≈': '~',
  ' ': ' ',
  ' ': ' ',
  ' ': ' ',
  '\t': ' ',
};
const WINANSI_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';

/** Replace characters the standard PDF fonts cannot draw. */
export function pdfSafe(input: unknown): string {
  let out = '';
  for (const ch of String(input ?? '')) {
    if (CHAR_MAP[ch] !== undefined) {
      out += CHAR_MAP[ch];
      continue;
    }
    const c = ch.codePointAt(0) ?? 0;
    if (c === 10 || (c >= 32 && c <= 126) || (c >= 160 && c <= 255) || WINANSI_EXTRA.includes(ch)) out += ch;
  }
  return out;
}

type FontStyle = 'normal' | 'bold' | 'italic' | 'bolditalic';

export interface TextOpts {
  size?: number;
  style?: FontStyle;
  color?: RGB;
  /** Line height as a multiple of the font size. */
  leading?: number;
  align?: 'left' | 'center' | 'right';
}

export interface TableColumn {
  header: string;
  /** Share of the content width (all columns should add up to 1). */
  width: number;
  align?: 'left' | 'center' | 'right';
}

export type TableCell =
  | string
  | {
      text: string;
      sub?: string;
      bold?: boolean;
      color?: RGB;
      dot?: RGB;
      chip?: { text: string; tone: Tone };
      align?: 'left' | 'center' | 'right';
      fill?: RGB;
    };

export interface CardSpec {
  eyebrow?: string;
  title?: string;
  body?: string;
  bullets?: string[];
  footer?: string;
  tone?: Tone;
  /** 'soft' fills the card with the tone's light colour. */
  fill?: 'white' | 'soft';
  accent?: 'top' | 'left' | 'none';
  minHeight?: number;
}

export interface KitOptions {
  docTitle: string;
  org: string;
  author?: string;
  orientation?: 'portrait' | 'landscape';
}

export class PdfKit {
  readonly doc: jsPDF;
  readonly W: number;
  readonly H: number;
  readonly mx: number;
  readonly top: number;
  readonly bottom: number;
  y: number;
  private bare = new Set<number>();
  private headerless = new Set<number>();
  private finished = false;

  constructor(private readonly opts: KitOptions) {
    this.doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: opts.orientation ?? 'portrait' });
    this.W = this.doc.internal.pageSize.getWidth();
    this.H = this.doc.internal.pageSize.getHeight();
    this.mx = opts.orientation === 'landscape' ? 48 : 54;
    this.top = 74;
    this.bottom = this.H - 64;
    this.y = this.top;
    this.doc.setProperties({
      title: pdfSafe(opts.docTitle),
      subject: pdfSafe(opts.org),
      author: pdfSafe(opts.author ?? ''),
      creator: 'SAT Workshop Studio',
    });
    this.doc.setLineJoin('round');
  }

  get cw(): number {
    return this.W - this.mx * 2;
  }

  get pageNumber(): number {
    return this.doc.getCurrentPageInfo().pageNumber;
  }

  /** Pages marked bare get no running header/footer (covers, posters). */
  markBare(): void {
    this.bare.add(this.pageNumber);
  }

  /**
   * Dark band across the top of the current page with kicker, title and subtitle.
   * The page keeps its footer but skips the running header.
   */
  coverBand(o: { kicker: string; title: string; subtitle?: string; size?: 'full' | 'compact'; diamond?: boolean; highlight?: AgendaZoneId }): void {
    const full = o.size === 'full';
    const titleSize = full ? 30 : 23;
    const diamondW = o.diamond ? (full ? 150 : 118) : 0;
    const textW = this.cw - (diamondW ? diamondW + 24 : 0);
    const title = this.measure(o.title, textW, { size: titleSize, style: 'bold', leading: 1.18 });
    const sub = o.subtitle ? this.measure(o.subtitle, textW, { size: 10, leading: 1.5 }) : null;
    const padTop = full ? 120 : 44;
    let h = padTop + 18 + title.height + (sub ? 10 + sub.height : 0) + (full ? 56 : 32);
    if (full) h = Math.max(h, this.H * 0.46);
    this.fill(COLORS.ink);
    this.doc.rect(0, 0, this.W, h, 'F');
    this.fill(COLORS.brand);
    this.doc.rect(0, h - 5, this.W, 5, 'F');
    const textTop = full ? h - 56 - (sub ? 10 + sub.height : 0) - title.height - 18 : padTop;
    this.setFont(8, 'bold', COLORS.brandMuted);
    this.doc.text(pdfSafe(o.kicker.toUpperCase()), this.mx, textTop + 8);
    this.drawLines(title.lines, this.mx, textTop + 18, textW, { size: titleSize, style: 'bold', color: COLORS.white, leading: 1.18 });
    if (sub) this.drawLines(sub.lines, this.mx, textTop + 18 + title.height + 10, textW, { size: 10, color: [203, 213, 225], leading: 1.5 });
    if (o.diamond) {
      const dh = full ? 92 : 70;
      this.diamond(this.mx + this.cw - diamondW, (h - dh) / 2 - 2, diamondW - 16, dh, { highlight: o.highlight, dark: true });
    }
    this.headerless.add(this.pageNumber);
    this.y = h + (full ? 34 : 26);
  }

  // ---------------------------------------------------------------- text basics

  setFont(size: number, style: FontStyle = 'normal', color: RGB = COLORS.body): void {
    this.doc.setFont('helvetica', style);
    this.doc.setFontSize(size);
    this.doc.setTextColor(color[0], color[1], color[2]);
  }

  fill(c: RGB): void {
    this.doc.setFillColor(c[0], c[1], c[2]);
  }

  stroke(c: RGB, width = 0.6): void {
    this.doc.setDrawColor(c[0], c[1], c[2]);
    this.doc.setLineWidth(width);
  }

  split(text: string, size: number, width: number, style: FontStyle = 'normal'): string[] {
    const clean = pdfSafe(text).trim();
    if (!clean) return [];
    this.doc.setFont('helvetica', style);
    this.doc.setFontSize(size);
    return (this.doc.splitTextToSize(clean, Math.max(10, width)) as string[]).map((l) => l.trimEnd());
  }

  textWidth(text: string, size: number, style: FontStyle = 'normal'): number {
    this.doc.setFont('helvetica', style);
    this.doc.setFontSize(size);
    return this.doc.getTextWidth(pdfSafe(text));
  }

  ellipsize(text: string, size: number, width: number, style: FontStyle = 'normal'): string {
    const clean = pdfSafe(text).replace(/\s+/g, ' ').trim();
    if (this.textWidth(clean, size, style) <= width) return clean;
    let lo = 0;
    let hi = clean.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (this.textWidth(clean.slice(0, mid).trimEnd() + '…', size, style) <= width) lo = mid;
      else hi = mid - 1;
    }
    return lo <= 0 ? '' : clean.slice(0, lo).trimEnd() + '…';
  }

  /** Clamp to at most `maxLines` lines, ending with an ellipsis when cut. */
  clampLines(text: string, size: number, width: number, maxLines: number, style: FontStyle = 'normal'): string[] {
    const lines = this.split(text, size, width, style);
    if (lines.length <= maxLines) return lines;
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = this.ellipsize(kept[maxLines - 1] + ' ' + lines[maxLines], size, width, style);
    if (!kept[maxLines - 1].endsWith('…')) kept[maxLines - 1] = this.ellipsize(kept[maxLines - 1] + '…', size, width, style);
    return kept;
  }

  /** Draw pre-split lines with their line box starting at `top`. Returns the block height. */
  drawLines(lines: string[], x: number, top: number, width: number, o: TextOpts = {}): number {
    const size = o.size ?? 10;
    const lh = size * (o.leading ?? 1.45);
    this.setFont(size, o.style ?? 'normal', o.color ?? COLORS.body);
    lines.forEach((ln, i) => {
      const base = top + i * lh + lh / 2 + size * 0.32;
      if (o.align === 'center') this.doc.text(ln, x + width / 2, base, { align: 'center' });
      else if (o.align === 'right') this.doc.text(ln, x + width, base, { align: 'right' });
      else this.doc.text(ln, x, base);
    });
    return lines.length * lh;
  }

  measure(text: string, width: number, o: TextOpts = {}): { lines: string[]; height: number } {
    const size = o.size ?? 10;
    const lines = this.split(text, size, width, o.style ?? 'normal');
    return { lines, height: lines.length * size * (o.leading ?? 1.45) };
  }

  textAt(text: string, x: number, top: number, width: number, o: TextOpts = {}): number {
    return this.drawLines(this.measure(text, width, o).lines, x, top, width, o);
  }

  // ---------------------------------------------------------------- flow control

  newPage(): void {
    this.doc.addPage();
    this.y = this.top;
  }

  /** Start a new page if fewer than `h` points remain. Returns true when it broke. */
  ensure(h: number): boolean {
    if (this.y + h > this.bottom && this.y > this.top) {
      this.newPage();
      return true;
    }
    return false;
  }

  space(n: number): void {
    if (this.y > this.top) this.y += n;
  }

  get remaining(): number {
    return this.bottom - this.y;
  }

  // ---------------------------------------------------------------- shapes

  roundRect(x: number, y: number, w: number, h: number, r: number, fill?: RGB, line?: RGB, lw = 0.6): void {
    if (fill) this.fill(fill);
    if (line) this.stroke(line, lw);
    const style = fill && line ? 'FD' : fill ? 'F' : 'S';
    this.doc.roundedRect(x, y, w, h, r, r, style);
  }

  poly(points: Array<[number, number]>, fill: RGB): void {
    if (points.length < 3) return;
    this.fill(fill);
    const [x0, y0] = points[0];
    const segs: number[][] = [];
    for (let i = 1; i < points.length; i += 1) {
      segs.push([points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]]);
    }
    this.doc.lines(segs, x0, y0, [1, 1], 'F', true);
  }

  /** Draw a chip; returns its width. `y` is the chip's top edge. */
  chip(text: string, x: number, y: number, tone: Tone, size = 7.6): number {
    const t = TONES[tone];
    const label = pdfSafe(text);
    const w = this.textWidth(label, size, 'bold') + 12;
    const h = size + 7;
    this.roundRect(x, y, w, h, h / 2, t.soft, t.line, 0.5);
    this.setFont(size, 'bold', t.text);
    this.doc.text(label, x + 6, y + h / 2 + size * 0.34);
    return w;
  }

  chipHeight(size = 7.6): number {
    return size + 7;
  }

  /** A row of chips that wraps; returns the height used. */
  chipRow(items: Array<{ text: string; tone: Tone }>, x: number, y: number, width: number, size = 7.6): number {
    let cx = x;
    let cy = y;
    const h = this.chipHeight(size);
    items.forEach((it) => {
      const w = this.textWidth(pdfSafe(it.text), size, 'bold') + 12;
      if (cx > x && cx + w > x + width) {
        cx = x;
        cy += h + 5;
      }
      this.chip(it.text, cx, cy, it.tone, size);
      cx += w + 5;
    });
    return items.length ? cy - y + h : 0;
  }

  chipRowHeight(items: Array<{ text: string; tone: Tone }>, width: number, size = 7.6): number {
    let cx = 0;
    let rows = items.length ? 1 : 0;
    items.forEach((it) => {
      const w = this.textWidth(pdfSafe(it.text), size, 'bold') + 12;
      if (cx > 0 && cx + w > width) {
        cx = 0;
        rows += 1;
      }
      cx += w + 5;
    });
    return rows ? rows * this.chipHeight(size) + (rows - 1) * 5 : 0;
  }

  /** Thin writing lines for worksheets. */
  ruledLines(x: number, y: number, w: number, h: number, gap = 20): void {
    this.stroke(COLORS.line, 0.5);
    for (let ly = y + gap; ly < y + h - 4; ly += gap) this.doc.line(x, ly, x + w, ly);
  }

  checkbox(x: number, y: number, s: number, checked = false, tone: Tone = 'emerald'): void {
    if (checked) {
      this.roundRect(x, y, s, s, 2, TONES[tone].solid);
      this.stroke(COLORS.white, 1.2);
      this.doc.line(x + s * 0.22, y + s * 0.52, x + s * 0.42, y + s * 0.72);
      this.doc.line(x + s * 0.42, y + s * 0.72, x + s * 0.78, y + s * 0.3);
    } else {
      this.roundRect(x, y, s, s, 2, COLORS.white, COLORS.lineStrong, 0.8);
    }
  }

  /**
   * Kaner's diamond: opens up (divergent), the groan zone at its widest, narrows
   * (convergent) and lands on a closure point.
   */
  diamond(x: number, y: number, w: number, h: number, opts: { highlight?: AgendaZoneId; labels?: boolean; dark?: boolean } = {}): void {
    const cy = y + h / 2;
    const topAt = (f: number) => cy - (h / 2) * (f <= 0.5 ? f / 0.5 : (1 - f) / 0.5);
    const botAt = (f: number) => cy + (h / 2) * (f <= 0.5 ? f / 0.5 : (1 - f) / 0.5);
    const xs = (f: number) => x + f * w * 0.92;
    const slices: Array<[number, number, AgendaZoneId]> = [
      [0, 0.36, 'divergent'],
      [0.36, 0.64, 'groan'],
      [0.64, 1, 'convergent'],
    ];
    slices.forEach(([a, b, zone]) => {
      const pts: Array<[number, number]> = [[xs(a), topAt(a)]];
      if (a < 0.5 && b > 0.5) pts.push([xs(0.5), topAt(0.5)]);
      pts.push([xs(b), topAt(b)], [xs(b), botAt(b)]);
      if (a < 0.5 && b > 0.5) pts.push([xs(0.5), botAt(0.5)]);
      pts.push([xs(a), botAt(a)]);
      const dim = opts.highlight && opts.highlight !== zone;
      const base = ZONE_COLORS[zone].fill;
      const bg = opts.dark ? 30 : 191;
      const c: RGB = dim ? [Math.round(base[0] * 0.25 + bg), Math.round(base[1] * 0.25 + bg), Math.round(base[2] * 0.25 + bg)] : base;
      this.poly(pts, c);
    });
    // closure point
    const cx = x + w * 0.92 + Math.min(h * 0.09, 9) + 3;
    this.fill(opts.highlight && opts.highlight !== 'closure' ? (opts.dark ? [31, 67, 62] : [168, 214, 196]) : ZONE_COLORS.closure.fill);
    this.doc.circle(cx, cy, Math.min(h * 0.09, 9), 'F');
    if (opts.labels) {
      const size = Math.max(6.5, Math.min(9, h * 0.09));
      const labels: Array<[string, number]> = [
        ['Open up', 0.18],
        ['Groan zone', 0.5],
        ['Narrow down', 0.82],
      ];
      labels.forEach(([label, f]) => {
        this.setFont(size, 'bold', COLORS.muted);
        this.doc.text(label, xs(f), y + h + size + 6, { align: 'center' });
      });
      this.doc.text('Close', cx, y + h + size + 6, { align: 'center' });
    }
  }

  // ---------------------------------------------------------------- flow blocks

  /** Numbered section heading with a short accent rule and optional intro. */
  section(title: string, opts: { number?: number | string; intro?: string; keep?: number } = {}): void {
    const hasNum = opts.number !== undefined;
    const tx = this.mx + (hasNum ? 34 : 0);
    const titleLines = this.split(title, 15, this.cw - (tx - this.mx), 'bold');
    const titleH = titleLines.length * 15 * 1.25;
    const intro = opts.intro ? this.measure(opts.intro, this.cw, { size: 9.5, leading: 1.5 }) : null;
    const headH = Math.max(titleH, hasNum ? 24 : 0);
    const blockH = headH + 12 + (intro ? intro.height + 4 : 0);
    if (this.y > this.top) this.y += 20;
    this.ensure(blockH + (opts.keep ?? 80));
    if (hasNum) {
      this.roundRect(this.mx, this.y, 24, 24, 6, COLORS.brand);
      this.setFont(11, 'bold', COLORS.white);
      this.doc.text(pdfSafe(String(opts.number)), this.mx + 12, this.y + 12 + 11 * 0.34, { align: 'center' });
    }
    this.drawLines(titleLines, tx, this.y + (headH - titleH) / 2, this.cw, { size: 15, style: 'bold', color: COLORS.ink, leading: 1.25 });
    this.y += headH + 6;
    this.roundRect(this.mx, this.y, 28, 2.2, 1.1, COLORS.brand);
    this.y += 8;
    if (intro) {
      this.drawLines(intro.lines, this.mx, this.y, this.cw, { size: 9.5, color: COLORS.muted, leading: 1.5 });
      this.y += intro.height + 4;
    }
    this.y += 6;
  }

  subheading(text: string, opts: { keep?: number; meta?: string } = {}): void {
    const metaW = opts.meta ? this.textWidth(opts.meta, 8.5, 'bold') + 14 : 0;
    const m = this.measure(text, this.cw - metaW, { size: 11.5, style: 'bold', leading: 1.3 });
    this.space(12);
    this.ensure(m.height + (opts.keep ?? 50));
    this.drawLines(m.lines, this.mx, this.y, this.cw, { size: 11.5, style: 'bold', color: COLORS.ink, leading: 1.3 });
    if (opts.meta) {
      this.setFont(8.5, 'bold', COLORS.muted);
      this.doc.text(pdfSafe(opts.meta), this.mx + this.cw, this.y + 11.5 * 0.65 + 2, { align: 'right' });
    }
    this.y += m.height + 6;
  }

  eyebrow(text: string, tone: Tone = 'slate'): void {
    this.ensure(30);
    this.setFont(7.5, 'bold', tone === 'slate' ? COLORS.muted : TONES[tone].text);
    this.doc.text(pdfSafe(text.toUpperCase()), this.mx, this.y + 8);
    this.y += 14;
  }

  paragraph(text: string, o: TextOpts & { indent?: number; after?: number } = {}): void {
    const size = o.size ?? 10;
    const lh = size * (o.leading ?? 1.5);
    const x = this.mx + (o.indent ?? 0);
    const width = this.cw - (o.indent ?? 0);
    const lines = this.split(text, size, width, o.style ?? 'normal');
    let i = 0;
    while (i < lines.length) {
      if (this.y + lh > this.bottom) this.newPage();
      const fit = Math.max(1, Math.floor((this.bottom - this.y) / lh));
      const chunk = lines.slice(i, i + fit);
      this.y += this.drawLines(chunk, x, this.y, width, { ...o, size, leading: o.leading ?? 1.5 });
      i += chunk.length;
    }
    this.y += o.after ?? 6;
  }

  bullets(items: string[], o: { size?: number; tone?: Tone; indent?: number; gap?: number; color?: RGB } = {}): void {
    const size = o.size ?? 9.8;
    const lh = size * 1.45;
    const indent = o.indent ?? 0;
    const width = this.cw - indent - 14;
    items.forEach((item) => {
      const lines = this.split(item, size, width);
      if (!lines.length) return;
      this.ensure(Math.min(lines.length * lh, 3 * lh));
      this.fill(TONES[o.tone ?? 'brand'].solid);
      this.doc.circle(this.mx + indent + 3, this.y + lh / 2, 1.8, 'F');
      let i = 0;
      while (i < lines.length) {
        if (this.y + lh > this.bottom) this.newPage();
        const fit = Math.max(1, Math.floor((this.bottom - this.y) / lh));
        const chunk = lines.slice(i, i + fit);
        this.y += this.drawLines(chunk, this.mx + indent + 14, this.y, width, { size, color: o.color ?? COLORS.body, leading: 1.45 });
        i += chunk.length;
      }
      this.y += o.gap ?? 4;
    });
    this.y += 2;
  }

  /** Tinted box with a coloured left bar. */
  callout(text: string, o: { tone?: Tone; title?: string; size?: number; style?: FontStyle; after?: number } = {}): void {
    const t = TONES[o.tone ?? 'brand'];
    const size = o.size ?? 10;
    const padX = 16;
    const padY = 12;
    const innerW = this.cw - padX * 2 - 3;
    const title = o.title ? this.measure(o.title.toUpperCase(), innerW, { size: 7.5, style: 'bold', leading: 1.3 }) : null;
    const body = this.measure(text, innerW, { size, style: o.style, leading: 1.5 });
    const h = padY * 2 + (title ? title.height + 4 : 0) + body.height;
    this.ensure(h);
    this.roundRect(this.mx, this.y, this.cw, h, 6, t.soft);
    this.roundRect(this.mx, this.y, 3.5, h, 1.75, t.solid);
    let cy = this.y + padY;
    if (title) {
      this.drawLines(title.lines, this.mx + padX + 3, cy, innerW, { size: 7.5, style: 'bold', color: t.text, leading: 1.3 });
      cy += title.height + 4;
    }
    this.drawLines(body.lines, this.mx + padX + 3, cy, innerW, { size, style: o.style, color: COLORS.ink, leading: 1.5 });
    this.y += h + (o.after ?? 12);
  }

  /** Label/value grid on a light panel; rows grow to fit wrapped values. */
  keyValues(pairs: Array<[string, string]>, o: { cols?: number; after?: number } = {}): void {
    const cols = o.cols ?? 2;
    const pad = 14;
    const gap = 18;
    const colW = (this.cw - pad * 2 - gap * (cols - 1)) / cols;
    const rows: Array<Array<{ label: string; value: string[] }>> = [];
    pairs
      .filter(([, v]) => pdfSafe(v).trim() !== '')
      .forEach((p, i) => {
        if (i % cols === 0) rows.push([]);
        rows[rows.length - 1].push({
          label: this.ellipsize(p[0].toUpperCase(), 7.2, colW, 'bold'),
          value: this.split(p[1], 9.8, colW),
        });
      });
    if (!rows.length) return;
    const rowH = rows.map((r) => 13 + Math.max(...r.map((c) => c.value.length)) * 9.8 * 1.4);
    const h = pad * 2 + rowH.reduce((s, v) => s + v, 0) + (rows.length - 1) * 10;
    this.ensure(h);
    this.roundRect(this.mx, this.y, this.cw, h, 6, COLORS.panel, COLORS.line);
    let ry = this.y + pad;
    rows.forEach((r, ri) => {
      r.forEach((c, ci) => {
        const x = this.mx + pad + ci * (colW + gap);
        this.setFont(7.2, 'bold', COLORS.muted);
        this.doc.text(c.label, x, ry + 7);
        this.drawLines(c.value, x, ry + 12, colW, { size: 9.8, color: COLORS.ink, leading: 1.4 });
      });
      ry += rowH[ri] + 10;
    });
    this.y += h + (o.after ?? 14);
  }

  /** Tiles with a big number and a label. */
  statTiles(tiles: Array<{ value: string; label: string; sub?: string; tone?: Tone }>): void {
    if (!tiles.length) return;
    const gap = 10;
    const w = (this.cw - gap * (tiles.length - 1)) / tiles.length;
    const inner = w - 24;
    const measured = tiles.map((t) => ({
      label: this.clampLines(t.label, 8.4, inner, 2, 'bold'),
      sub: t.sub ? this.clampLines(t.sub, 8, inner, 2) : [],
    }));
    const h = 16 + 26 + Math.max(...measured.map((m) => m.label.length * 8.4 * 1.35 + (m.sub.length ? 3 + m.sub.length * 8 * 1.4 : 0))) + 14;
    this.ensure(h);
    tiles.forEach((t, i) => {
      const x = this.mx + i * (w + gap);
      const tone = TONES[t.tone ?? 'brand'];
      this.roundRect(x, this.y, w, h, 6, tone.soft);
      this.setFont(22, 'bold', tone.solid);
      this.doc.text(this.ellipsize(t.value, 22, inner, 'bold'), x + 12, this.y + 16 + 18);
      let cy = this.y + 16 + 26;
      cy += this.drawLines(measured[i].label, x + 12, cy, inner, { size: 8.4, style: 'bold', color: tone.text, leading: 1.35 });
      if (measured[i].sub.length) this.drawLines(measured[i].sub, x + 12, cy + 3, inner, { size: 8, color: COLORS.muted, leading: 1.4 });
    });
    this.y += h + 14;
  }

  // ---------------------------------------------------------------- tables

  private cellMeasure(cell: TableCell, width: number, size: number) {
    const c = typeof cell === 'string' ? { text: cell } : cell;
    const textW = width - (c.dot ? 10 : 0);
    const text = c.text ? this.split(c.text, size, textW, c.bold ? 'bold' : 'normal') : [];
    const sub = c.sub ? this.split(c.sub, size - 1, textW) : [];
    const chipH = c.chip ? this.chipHeight(7.2) : 0;
    const h = Math.max(text.length * size * 1.4 + (sub.length ? 2 + sub.length * (size - 1) * 1.4 : 0), chipH);
    return { c, text, sub, h, textW };
  }

  table(columns: TableColumn[], rows: TableCell[][], o: { size?: number; zebra?: boolean; rowFill?: (i: number) => RGB | undefined; after?: number } = {}): void {
    const size = o.size ?? 9;
    const padX = 8;
    const padY = 7;
    const widths = columns.map((c) => c.width * this.cw);
    const headers = columns.map((c, i) => this.split(c.header.toUpperCase(), 7, widths[i] - padX * 2, 'bold'));
    const headH = Math.max(...headers.map((h) => h.length)) * 7 * 1.35 + 14;

    const drawHeader = () => {
      this.roundRect(this.mx, this.y, this.cw, headH, 4, COLORS.panelDeep);
      let x = this.mx;
      headers.forEach((lines, i) => {
        this.drawLines(lines, x + padX, this.y + 7, widths[i] - padX * 2, { size: 7, style: 'bold', color: COLORS.muted, leading: 1.35, align: columns[i].align });
        x += widths[i];
      });
      this.y += headH;
    };

    this.ensure(headH + 40);
    drawHeader();
    rows.forEach((row, ri) => {
      const cells = row.map((cell, ci) => this.cellMeasure(cell, widths[ci] - padX * 2, size));
      const rowH = Math.max(...cells.map((c) => c.h)) + padY * 2;
      if (this.y + rowH > this.bottom) {
        this.newPage();
        drawHeader();
      }
      const fillC = o.rowFill?.(ri) ?? (o.zebra !== false && ri % 2 === 1 ? COLORS.panel : undefined);
      if (fillC) {
        this.fill(fillC);
        this.doc.rect(this.mx, this.y, this.cw, rowH, 'F');
      }
      let x = this.mx;
      cells.forEach((m, ci) => {
        const align = (typeof row[ci] === 'object' && (row[ci] as { align?: 'left' | 'center' | 'right' }).align) || columns[ci].align;
        if (m.c.fill) {
          this.fill(m.c.fill);
          this.doc.rect(x + 1, this.y + 1, widths[ci] - 2, rowH - 2, 'F');
        }
        let cx = x + padX;
        const cy = this.y + padY;
        if (m.c.chip) {
          const cw = this.textWidth(pdfSafe(m.c.chip.text), 7.2, 'bold') + 12;
          const chipX = align === 'center' ? x + (widths[ci] - cw) / 2 : cx;
          this.chip(m.c.chip.text, chipX, cy, m.c.chip.tone, 7.2);
        }
        if (m.c.dot) {
          this.fill(m.c.dot);
          this.doc.circle(cx + 3, cy + size * 0.7, 3, 'F');
          cx += 10;
        }
        let ty = cy;
        if (m.text.length) {
          ty += this.drawLines(m.text, cx, ty, m.textW, { size, style: m.c.bold ? 'bold' : 'normal', color: m.c.color ?? COLORS.ink, leading: 1.4, align });
        }
        if (m.sub.length) {
          this.drawLines(m.sub, cx, ty + 2, m.textW, { size: size - 1, color: COLORS.muted, leading: 1.4, align });
        }
        x += widths[ci];
      });
      this.stroke(COLORS.line, 0.6);
      this.doc.line(this.mx, this.y + rowH, this.mx + this.cw, this.y + rowH);
      this.y += rowH;
    });
    this.y += o.after ?? 14;
  }

  // ---------------------------------------------------------------- cards

  private cardMeasure(card: CardSpec, width: number) {
    const inner = width - 28;
    const eyebrow = card.eyebrow ? this.split(card.eyebrow.toUpperCase(), 7.2, inner, 'bold') : [];
    const title = card.title ? this.split(card.title, 10.5, inner, 'bold') : [];
    const body = card.body ? this.split(card.body, 9.2, inner) : [];
    const bullets = (card.bullets ?? []).map((b) => this.split(b, 9, inner - 11));
    const footer = card.footer ? this.split(card.footer, 8, inner) : [];
    let h = 14 + (card.accent === 'top' ? 3 : 0);
    if (eyebrow.length) h += eyebrow.length * 7.2 * 1.35 + 4;
    if (title.length) h += title.length * 10.5 * 1.3 + 5;
    if (body.length) h += body.length * 9.2 * 1.48 + 4;
    bullets.forEach((b) => (h += b.length * 9 * 1.42 + 4));
    if (footer.length) h += 4 + footer.length * 8 * 1.4;
    h += 10;
    return { eyebrow, title, body, bullets, footer, h: Math.max(h, card.minHeight ?? 0), inner };
  }

  cards(specs: CardSpec[], o: { cols?: number; gap?: number; after?: number } = {}): Array<{ y: number; h: number; xs: number[]; w: number }> {
    const placed: Array<{ y: number; h: number; xs: number[]; w: number }> = [];
    const cols = o.cols ?? 2;
    const gap = o.gap ?? 12;
    const w = (this.cw - gap * (cols - 1)) / cols;
    for (let i = 0; i < specs.length; i += cols) {
      const row = specs.slice(i, i + cols);
      const ms = row.map((c) => this.cardMeasure(c, w));
      const h = Math.max(...ms.map((m) => m.h));
      this.ensure(h);
      placed.push({ y: this.y, h, w, xs: row.map((_, ci) => this.mx + ci * (w + gap)) });
      row.forEach((card, ci) => {
        const m = ms[ci];
        const t = TONES[card.tone ?? 'slate'];
        const x = this.mx + ci * (w + gap);
        const fillC = card.fill === 'soft' ? t.soft : COLORS.white;
        this.roundRect(x, this.y, w, h, 6, fillC, card.fill === 'soft' ? undefined : COLORS.line);
        if (card.accent === 'top') this.roundRect(x, this.y, w, 3.5, 1.75, t.solid);
        if (card.accent === 'left') this.roundRect(x, this.y, 3.5, h, 1.75, t.solid);
        let cy = this.y + 14 + (card.accent === 'top' ? 3 : 0);
        const cx = x + 14;
        if (m.eyebrow.length) cy += this.drawLines(m.eyebrow, cx, cy, m.inner, { size: 7.2, style: 'bold', color: t.text, leading: 1.35 }) + 4;
        if (m.title.length) cy += this.drawLines(m.title, cx, cy, m.inner, { size: 10.5, style: 'bold', color: COLORS.ink, leading: 1.3 }) + 5;
        if (m.body.length) cy += this.drawLines(m.body, cx, cy, m.inner, { size: 9.2, color: COLORS.body, leading: 1.48 }) + 4;
        m.bullets.forEach((b) => {
          this.fill(t.solid);
          this.doc.circle(cx + 2.5, cy + (9 * 1.42) / 2, 1.6, 'F');
          cy += this.drawLines(b, cx + 11, cy, m.inner - 11, { size: 9, color: COLORS.body, leading: 1.42 }) + 4;
        });
        if (m.footer.length) this.drawLines(m.footer, cx, cy + 4, m.inner, { size: 8, color: COLORS.muted, leading: 1.4 });
      });
      this.y += h + gap;
    }
    this.y += (o.after ?? 14) - gap;
    return placed;
  }

  /** A row of chips in the flow. */
  chipsFlow(items: Array<{ text: string; tone: Tone }>, after = 12): void {
    if (!items.length) return;
    const h = this.chipRowHeight(items, this.cw);
    this.ensure(h);
    this.chipRow(items, this.mx, this.y, this.cw);
    this.y += h + after;
  }

  /** Tinted box holding a short bulleted list. */
  listBox(items: string[], o: { title: string; tone?: Tone; size?: number; after?: number }): void {
    const list = items.filter((i) => pdfSafe(i).trim());
    if (!list.length) return;
    const t = TONES[o.tone ?? 'amber'];
    const size = o.size ?? 9.4;
    const lh = size * 1.45;
    const inner = this.cw - 32 - 3 - 12;
    const title = this.measure(o.title.toUpperCase(), inner, { size: 7.5, style: 'bold', leading: 1.3 });
    const ms = list.map((i) => this.split(i, size, inner));
    const h = 24 + title.height + 4 + ms.reduce((s2, m) => s2 + m.length * lh + 4, 0) - 4;
    this.ensure(Math.min(h, this.bottom - this.top));
    this.roundRect(this.mx, this.y, this.cw, h, 6, t.soft);
    this.roundRect(this.mx, this.y, 3.5, h, 1.75, t.solid);
    let cy = this.y + 12;
    cy += this.drawLines(title.lines, this.mx + 19, cy, inner, { size: 7.5, style: 'bold', color: t.text, leading: 1.3 }) + 4;
    ms.forEach((lines) => {
      this.fill(t.solid);
      this.doc.circle(this.mx + 22, cy + lh / 2, 1.7, 'F');
      cy += this.drawLines(lines, this.mx + 31, cy, inner, { size, color: COLORS.ink, leading: 1.45 }) + 4;
    });
    this.y += h + (o.after ?? 12);
  }

  /** Numbered steps joined by a thin line, with an optional minutes chip. */
  steps(items: Array<{ title: string; minutes?: number; text?: string }>, o: { tone?: Tone } = {}): void {
    const t = TONES[o.tone ?? 'brand'];
    const tx = this.mx + 32;
    items.forEach((it, i) => {
      const chip = it.minutes !== undefined ? `${it.minutes} min` : '';
      const chipW = chip ? this.textWidth(chip, 7.2, 'bold') + 12 : 0;
      const tw = this.cw - 32 - (chipW ? chipW + 10 : 0);
      const title = this.measure(it.title, tw, { size: 10, style: 'bold', leading: 1.3 });
      const body = it.text ? this.measure(it.text, this.cw - 32, { size: 9.3, leading: 1.5 }) : null;
      const contentH = Math.max(title.height, 13) + (body ? 3 + body.height : 0);
      const h = Math.max(20, contentH) + 14;
      this.ensure(h);
      if (i < items.length - 1) {
        this.stroke(t.line, 1.2);
        this.doc.line(this.mx + 10, this.y + 22, this.mx + 10, this.y + h + 1);
      }
      this.fill(t.solid);
      this.doc.circle(this.mx + 10, this.y + 10, 10, 'F');
      this.setFont(8.5, 'bold', COLORS.white);
      this.doc.text(String(i + 1), this.mx + 10, this.y + 10 + 8.5 * 0.34, { align: 'center' });
      const titleTop = this.y + 10 - Math.min(title.height, 13) / 2;
      this.drawLines(title.lines, tx, titleTop, tw, { size: 10, style: 'bold', color: COLORS.ink, leading: 1.3 });
      if (chip) this.chip(chip, this.mx + this.cw - chipW, this.y + 2.5, 'slate', 7.2);
      if (body) this.drawLines(body.lines, tx, titleTop + title.height + 3, this.cw - 32, { size: 9.3, color: COLORS.body, leading: 1.5 });
      this.y += h;
    });
    this.y += 6;
  }

  /** One horizontal bar split into proportional segments, with a legend underneath. */
  stackedBar(segments: Array<{ value: number; color: RGB; label: string }>): void {
    const total = segments.reduce((s2, x) => s2 + x.value, 0);
    const legendItems = segments.map((sg) => `${sg.label}: ${sg.value}`);
    let legendRows = 1;
    let lx = 0;
    legendItems.forEach((l) => {
      const w = this.textWidth(l, 8) + 26;
      if (lx > 0 && lx + w > this.cw) {
        legendRows += 1;
        lx = 0;
      }
      lx += w;
    });
    const h = 18 + 10 + legendRows * 14;
    this.ensure(h);
    this.roundRect(this.mx, this.y, this.cw, 18, 5, COLORS.panelDeep);
    if (total > 0) {
      let x = this.mx;
      segments.forEach((sg) => {
        if (sg.value <= 0) return;
        const w = (sg.value / total) * this.cw;
        this.fill(sg.color);
        this.doc.rect(x, this.y, w, 18, 'F');
        if (w > 18) {
          this.setFont(8, 'bold', COLORS.white);
          this.doc.text(String(sg.value), x + w / 2, this.y + 9 + 8 * 0.34, { align: 'center' });
        }
        x += w;
      });
    }
    let cx = this.mx;
    let cy = this.y + 18 + 14;
    segments.forEach((sg, i) => {
      const w = this.textWidth(legendItems[i], 8) + 26;
      if (cx > this.mx && cx + w > this.mx + this.cw) {
        cx = this.mx;
        cy += 14;
      }
      this.fill(sg.color);
      this.doc.roundedRect(cx, cy - 6, 8, 8, 2, 2, 'F');
      this.setFont(8, 'normal', COLORS.body);
      this.doc.text(pdfSafe(legendItems[i]), cx + 12, cy + 1);
      cx += w;
    });
    this.y += h + 8;
  }

  // ---------------------------------------------------------------- charts

  /** Proportional, zone-coloured agenda bar with clock ticks and a legend. */
  timeline(items: Array<{ title: string; minutes: number; zone: AgendaZoneId }>, startClock: string, toClock: (m: number) => string): void {
    const total = items.reduce((s, i) => s + i.minutes, 0);
    if (total <= 0) return;
    const barH = 40;
    const h = barH + 18 + 20;
    this.ensure(h);
    const gap = 1.5;
    const usable = this.cw - gap * (items.length - 1);
    let x = this.mx;
    items.forEach((it, i) => {
      const w = (it.minutes / total) * usable;
      const zc = ZONE_COLORS[it.zone];
      this.fill(zc.fill);
      if (i === 0 || i === items.length - 1) this.doc.roundedRect(x, this.y, w, barH, 4, 4, 'F');
      else this.doc.rect(x, this.y, w, barH, 'F');
      if (i === 0 && items.length > 1) this.doc.rect(x + w - 4, this.y, 4, barH, 'F');
      if (i === items.length - 1 && items.length > 1) this.doc.rect(x, this.y, 4, barH, 'F');
      if (w > 40) {
        const label = this.ellipsize(it.title.replace(/\s*\(.*\)\s*$/, ''), 7, w - 8, 'bold');
        this.setFont(7, 'bold', zc.text);
        this.doc.text(label, x + 4, this.y + 15);
      }
      if (w > 20) {
        this.setFont(6.8, 'normal', zc.text);
        this.doc.text(`${it.minutes}m`, x + 4, this.y + 28);
      }
      x += w + gap;
    });
    const by = this.y + barH;
    this.setFont(7, 'normal', COLORS.muted);
    this.doc.text(pdfSafe(startClock), this.mx, by + 11);
    this.doc.text(pdfSafe(toClock(total)), this.mx + this.cw, by + 11, { align: 'right' });
    const [sh, sm] = startClock.split(':').map((v) => parseInt(v, 10));
    const startMin = (Number.isFinite(sh) ? sh : 9) * 60 + (Number.isFinite(sm) ? sm : 0);
    for (let t = Math.ceil(startMin / 60) * 60; t < startMin + total; t += 60) {
      const pct = (t - startMin) / total;
      if (pct < 0.08 || pct > 0.92) continue;
      const tx = this.mx + pct * this.cw;
      this.stroke(COLORS.lineStrong, 0.5);
      this.doc.line(tx, by + 2, tx, by + 5);
      this.doc.text(`${String(Math.floor(t / 60) % 24).padStart(2, '0')}:00`, tx, by + 11, { align: 'center' });
    }
    // legend
    let lx = this.mx;
    const ly = by + 24;
    (['divergent', 'groan', 'convergent', 'closure', 'break'] as AgendaZoneId[]).forEach((z) => {
      const label = { divergent: 'Open up', groan: 'Groan zone', convergent: 'Narrow down', closure: 'Close', break: 'Break' }[z];
      this.fill(ZONE_COLORS[z].fill);
      this.doc.roundedRect(lx, ly - 5, 7, 7, 1.5, 1.5, 'F');
      this.setFont(7.4, 'normal', COLORS.muted);
      this.doc.text(label, lx + 11, ly + 1);
      lx += this.textWidth(label, 7.4) + 26;
    });
    this.y += h + 8;
  }

  /** Horizontal bars with labels on the left and values on the right. */
  hbars(rows: Array<{ label: string; value: number; display: string; tone: Tone; strong?: boolean }>, o: { max?: number; labelShare?: number } = {}): void {
    const labelW = this.cw * (o.labelShare ?? 0.42);
    const valueW = 54;
    const barX = this.mx + labelW + 12;
    const barW = this.cw - labelW - 12 - valueW;
    const max = Math.max(o.max ?? 0, ...rows.map((r) => r.value), 1);
    rows.forEach((r) => {
      const lines = this.clampLines(r.label, 9, labelW, 2, r.strong ? 'bold' : 'normal');
      const h = Math.max(lines.length * 9 * 1.35, 14) + 8;
      this.ensure(h);
      const cy = this.y + h / 2;
      this.drawLines(lines, this.mx, cy - (lines.length * 9 * 1.35) / 2, labelW, { size: 9, style: r.strong ? 'bold' : 'normal', color: COLORS.ink, leading: 1.35 });
      this.roundRect(barX, cy - 5, barW, 10, 5, COLORS.panelDeep);
      const w = Math.max(r.value > 0 ? 10 : 0, (r.value / max) * barW);
      if (w > 0) this.roundRect(barX, cy - 5, w, 10, 5, TONES[r.tone].solid);
      else {
        // A zero value still gets a visible marker so a leading row never looks empty.
        this.fill(TONES[r.tone].solid);
        this.doc.circle(barX + 5, cy, 5, 'F');
      }
      this.setFont(9, 'bold', TONES[r.tone].text);
      this.doc.text(pdfSafe(r.display), barX + barW + valueW, cy + 3, { align: 'right' });
      this.y += h;
    });
    this.y += 10;
  }

  // ---------------------------------------------------------------- output

  /** Running header and footer on every page that is not marked bare. */
  private chrome(): void {
    if (this.finished) return;
    this.finished = true;
    const total = this.doc.getNumberOfPages();
    for (let i = 1; i <= total; i += 1) {
      if (this.bare.has(i)) continue;
      this.doc.setPage(i);
      if (!this.headerless.has(i)) this.drawHeader();
      this.stroke(COLORS.line, 0.6);
      this.doc.line(this.mx, this.H - 44, this.mx + this.cw, this.H - 44);
      this.setFont(7.5, 'normal', COLORS.faint);
      this.doc.text('SAT Workshop Studio', this.mx, this.H - 30);
      this.doc.text(`${i} / ${total}`, this.mx + this.cw, this.H - 30, { align: 'right' });
    }
  }

  private drawHeader(): void {
    {
      this.roundRect(this.mx, 32, 7, 7, 1.5, COLORS.brand);
      this.setFont(7.5, 'bold', COLORS.ink);
      this.doc.text(this.ellipsize(this.opts.docTitle, 7.5, this.cw * 0.6, 'bold'), this.mx + 13, 38.5);
      this.setFont(7.5, 'normal', COLORS.muted);
      this.doc.text(this.ellipsize(this.opts.org, 7.5, this.cw * 0.35), this.mx + this.cw, 38.5, { align: 'right' });
      this.stroke(COLORS.line, 0.6);
      this.doc.line(this.mx, 48, this.mx + this.cw, 48);
    }
  }

  output(): ArrayBuffer {
    this.chrome();
    return this.doc.output('arraybuffer');
  }

  save(filename: string): void {
    this.chrome();
    this.doc.save(filename);
  }
}
