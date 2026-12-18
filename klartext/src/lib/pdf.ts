import "server-only";
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import type { Report } from "./ai/schemas";
import { dateDe } from "./format";

const A4: [number, number] = [595.28, 841.89];
const M = 56;
const INK = rgb(0.08, 0.08, 0.13);
const MUTED = rgb(0.38, 0.37, 0.47);
const VIOLET = rgb(0.525, 0.341, 1);
const PINK = rgb(0.906, 0.42, 0.808);
const BLUE = rgb(0.33, 0.545, 1);

const STYLE_LABEL: Record<string, string> = { locker: "Locker", direkt: "Ehrlich & direkt", einfuehlsam: "Einfühlsam" };

/** Entfernt Zeichen, die die Standardschrift (WinAnsi) nicht darstellen kann (z. B. Emojis). */
function clean(font: PDFFont, text: string): string {
  const normalized = text.replace(/\r/g, "").replace(/[\u2028\u2029]/g, "\n").replace(/\t/g, " ");
  let out = "";
  for (const ch of normalized) {
    if (ch === "\n") {
      out += ch;
      continue;
    }
    try {
      font.encodeText(ch);
      out += ch;
    } catch {
      out += "";
    }
  }
  return out;
}

class Writer {
  page!: PDFPage;
  y = 0;
  pages: PDFPage[] = [];
  constructor(
    private doc: PDFDocument,
    private regular: PDFFont,
    private bold: PDFFont,
  ) {
    this.newPage();
  }
  newPage() {
    this.page = this.doc.addPage(A4);
    this.pages.push(this.page);
    this.y = A4[1] - M;
  }
  ensure(h: number) {
    if (this.y - h < M + 30) this.newPage();
  }
  wrap(text: string, font: PDFFont, size: number, width: number): string[] {
    const lines: string[] = [];
    for (const para of clean(font, text).split("\n")) {
      const words = para.split(/\s+/).filter(Boolean);
      let line = "";
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (font.widthOfTextAtSize(test, size) > width && line) {
          lines.push(line);
          line = w;
        } else line = test;
      }
      lines.push(line);
    }
    return lines;
  }
  text(text: string, opts: { size?: number; bold?: boolean; color?: ReturnType<typeof rgb>; indent?: number; gap?: number; lineHeight?: number } = {}) {
    const size = opts.size ?? 10.5;
    const font = opts.bold ? this.bold : this.regular;
    const indent = opts.indent ?? 0;
    const lh = size * (opts.lineHeight ?? 1.5);
    for (const line of this.wrap(text, font, size, A4[0] - 2 * M - indent)) {
      this.ensure(lh);
      this.page.drawText(line, { x: M + indent, y: this.y - size, size, font, color: opts.color ?? INK });
      this.y -= lh;
    }
    this.y -= opts.gap ?? 6;
  }
  bullet(text: string, marker = "•") {
    const size = 10.5;
    this.ensure(size * 1.5);
    this.page.drawText(marker, { x: M + 4, y: this.y - size, size, font: this.bold, color: VIOLET });
    this.text(text, { indent: 18, gap: 3 });
  }
  heading(text: string) {
    this.ensure(48);
    this.y -= 10;
    this.page.drawRectangle({ x: M, y: this.y - 16, width: 3, height: 16, color: VIOLET });
    this.text(text, { size: 15, bold: true, indent: 12, gap: 8 });
  }
  space(h: number) {
    this.y -= h;
  }
}

export async function renderReportPdf(params: { report: Report; productName: string; createdAt: Date }): Promise<Uint8Array> {
  const { report } = params;
  const doc = await PDFDocument.create();
  doc.setTitle(`KLARTEXT – ${params.productName}`);
  doc.setAuthor("KLARTEXT");
  doc.setCreator("KLARTEXT");
  doc.setProducer("KLARTEXT");
  doc.setLanguage("de-DE");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const w = new Writer(doc, regular, bold);

  // Kopfbereich
  const top = A4[1];
  w.page.drawRectangle({ x: 0, y: top - 150, width: A4[0], height: 150, color: rgb(0.03, 0.03, 0.06) });
  const stripe = A4[0] / 3;
  w.page.drawRectangle({ x: 0, y: top - 154, width: stripe, height: 4, color: BLUE });
  w.page.drawRectangle({ x: stripe, y: top - 154, width: stripe, height: 4, color: VIOLET });
  w.page.drawRectangle({ x: stripe * 2, y: top - 154, width: stripe, height: 4, color: PINK });
  w.page.drawText("KLARTEXT", { x: M, y: top - 60, size: 13, font: bold, color: rgb(1, 1, 1) });
  w.page.drawText(clean(regular, `${params.productName} · ${dateDe(params.createdAt, true)}`), { x: M, y: top - 80, size: 9.5, font: regular, color: rgb(0.7, 0.68, 0.82) });
  const titleLines = w.wrap(report.title, bold, 20, A4[0] - 2 * M).slice(0, 2);
  titleLines.forEach((l, i) => w.page.drawText(l, { x: M, y: top - 112 - i * 24, size: 20, font: bold, color: rgb(1, 1, 1) }));
  w.y = top - 185;

  if (report.safetyNote) {
    w.text("Wichtiger Hinweis", { bold: true, color: PINK, gap: 2 });
    w.text(report.safetyNote, { gap: 14 });
  }
  w.heading("Zusammenfassung");
  w.text(report.summary, { size: 11.5, gap: 10 });

  for (const s of report.sections) {
    w.heading(s.heading);
    for (const para of s.body.split(/\n{2,}/)) w.text(para, { color: MUTED });
    for (const b of s.bullets) w.bullet(b);
    w.space(4);
  }
  if (report.perspectives.length) {
    w.heading("Andere Perspektiven");
    for (const p of report.perspectives) {
      w.text(p.label, { bold: true, gap: 1 });
      w.text(p.text, { color: MUTED });
    }
  }
  w.heading("Deine nächsten Schritte");
  report.nextSteps.forEach((s, i) => w.bullet(s, `${i + 1}.`));
  if (report.replySuggestions.length) {
    w.heading("Antwortvorschläge");
    for (const r of report.replySuggestions) {
      w.text(STYLE_LABEL[r.style] ?? r.style, { bold: true, color: VIOLET, gap: 1 });
      w.text(`„${r.text}“`);
    }
  }
  w.heading("Was diese Analyse nicht wissen kann");
  w.text(report.uncertainty, { color: MUTED });

  // Fußzeile auf jeder Seite
  const total = w.pages.length;
  w.pages.forEach((p, i) => {
    p.drawLine({ start: { x: M, y: 40 }, end: { x: A4[0] - M, y: 40 }, thickness: 0.5, color: rgb(0.85, 0.84, 0.9) });
    p.drawText(clean(regular, "KI-generierte Einschätzung – ersetzt keine psychologische, medizinische, rechtliche oder finanzielle Beratung."), { x: M, y: 26, size: 7.5, font: regular, color: MUTED });
    p.drawText(`${i + 1} / ${total}`, { x: A4[0] - M - 24, y: 26, size: 7.5, font: regular, color: MUTED });
  });

  return doc.save();
}
