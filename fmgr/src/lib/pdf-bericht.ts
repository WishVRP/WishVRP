import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import qr from "qrcode-generator";
import { MARK, WORD } from "@/components/ui/logo-paths";
import { euro, NACHTRAG } from "@/config/katalog";
import { abs, site, taxNote } from "@/config/site";
import { statusText } from "./check/messages";
import { nachPrio, offene, prioText, problem, stufe, stufeText, uebernahme, urteil, verbesserungen, weg, type Prio } from "./check/massnahmen";
import type { Finding, Report } from "./check/types";
import { getBetreiber, getKatalog } from "./inhalte";

const F = (n: string) => path.join(process.cwd(), "src/fonts", n);
const T = "#090e18", G = "#55606e", L = "#d9dcd3", A = "#d6fa53", K = "#3454eb", W = "#f5f6f2";
const farbe = { gut: "#1f7a3a", mittel: "#b36b00", schwach: "#b3361b", leer: "#8b93a1" } as const, prioFarbe: Record<Prio, string> = { hoch: "#b3361b", mittel: "#b36b00", niedrig: K };
const datum = (d: string) => new Date(d).toLocaleDateString("de-DE", { dateStyle: "long", timeZone: "Europe/Berlin" });

/** Mehrseitiger Bericht zum Website-Check. Enthält ausschließlich Werte aus dem übergebenen Ergebnis. */
export async function berichtPdf(r: Report): Promise<Buffer> {
  const [o, k] = await Promise.all([getBetreiber(), getKatalog()]), host = new URL(r.meta.shownUrl).host, ziel = weg(r, k.leistungen.seo.seiten), offen = offene(r);
  const d = new PDFDocument({ size: "A4", margins: { top: 100, bottom: 80, left: 56, right: 56 }, bufferPages: true, lang: "de-DE", info: { Title: `Website-Check ${host}`, Author: "FMGR", Subject: "Automatisierter Website-Check" } });
  d.registerFont("n", F("manrope-latin-400-normal.woff")); d.registerFont("b", F("manrope-latin-700-normal.woff")); d.registerFont("h", F("space-grotesk-latin-600-normal.woff"));
  const teile: Buffer[] = [], fertig = new Promise<Buffer>((ok, no) => { d.on("data", (x: Buffer) => teile.push(x)); d.on("end", () => ok(Buffer.concat(teile))); d.on("error", no); });
  const X = 56, B = d.page.width - 112, UNTEN = d.page.height - 84;
  const logo = (x: number, y: number, s: number, hell = true) => { d.save().translate(x, y).scale(s * 0.1).translate(-50, -40); d.path(MARK).fill(A, "even-odd"); d.translate(1380, 235); d.path(WORD).fill(hell ? "#ffffff" : T, "even-odd"); d.restore(); };
  const platz = (h: number) => { if (d.y + h > UNTEN) { d.addPage(); d.y = 100; } };
  const text = (t: string, o2: { f?: string; s?: number; c?: string; x?: number; w?: number; nach?: number } = {}) => { const { f = "n", s = 10, c = T, x = X, w = B, nach = 4 } = o2; d.font(f).fontSize(s); platz(Math.min(d.heightOfString(t, { width: w, lineGap: 1.5 }), 120)); d.fillColor(c).text(t, x, d.y, { width: w, lineGap: 1.5 }); d.y += nach; d.x = X; };
  const h2 = (t: string, rest = 90) => { platz(rest); d.y += 14; text(t, { f: "h", s: 17, nach: 8 }); };
  const ring = (x: number, y: number, rad: number, w: number | null, dick: number, zahl: number, c: string, spur: string, tx: string) => {
    d.circle(x, y, rad).lineWidth(dick).strokeColor(spur).stroke();
    if (w) { const e = Math.min(w, 99.99) / 100 * 2 * Math.PI - Math.PI / 2; d.path(`M ${x} ${y - rad} A ${rad} ${rad} 0 ${w > 50 ? 1 : 0} 1 ${x + rad * Math.cos(e)} ${y + rad * Math.sin(e)}`).lineWidth(dick).strokeColor(c).stroke(); }
    d.font("h").fontSize(zahl).fillColor(tx).text(w === null ? "–" : String(w), x - rad, y - zahl * 0.62, { width: rad * 2, align: "center", lineBreak: false });
  };

  // Seite 1: Ergebnis auf einen Blick
  d.rect(0, 0, d.page.width, 330).fill(T); logo(X, 40, 0.42);
  d.font("h").fontSize(27).fillColor("#ffffff").text("Ihr Website-Check", X, 118, { width: 300 });
  d.font("b").fontSize(13).fillColor(A).text(host, X, 158, { width: 300, ellipsis: true, height: 34 });
  d.font("n").fontSize(10).fillColor("#c4cad3").text(`Geprüfte Adresse: ${r.meta.shownUrl}\nGeprüft am ${datum(r.checkedAt)}${r.id ? `\nAnalyse-ID: ${r.id}` : ""}`, X, 200, { width: 300, lineGap: 3 });
  ring(d.page.width - X - 78, 180, 66, r.gesamt, 11, 40, A, "#263249", "#ffffff");
  d.font("n").fontSize(10).fillColor("#c4cad3").text("Gesamtwert von 100", d.page.width - X - 168, 262, { width: 180, align: "center" });
  d.y = 356; d.x = X;
  text(urteil(r), { f: "h", s: 15, nach: 10 });
  text(`Wir haben ${r.checkable} Kriterien automatisch bewertet. ${r.fulfilled} sind erfüllt, bei ${offen.length} sehen wir ${offen.length === 1 ? "eine mögliche Verbesserung" : "mögliche Verbesserungen"}.${r.website ? ` Dafür haben wir ${r.website.seiten.length} ${r.website.seiten.length === 1 ? "Seite" : "Seiten"} und ${r.website.links.geprueft} interne Links abgerufen.` : ""}`, { nach: 16 });
  const kachel = d.y, kb = B / 4 - 7.5;
  ([[String(r.fulfilled), "erfolgreiche Prüfungen", farbe.gut], [String(offen.filter((f) => f.gewicht >= 8).length), "kritische Probleme", prioFarbe.hoch], [String(offen.filter((f) => f.gewicht < 8).length), "weitere Verbesserungen", prioFarbe.mittel], [String(r.openChecks), "Fragen für einen Menschen", G]] as const).forEach(([n, t, c], i) => {
    const x = X + i * (kb + 10); d.roundedRect(x, kachel, kb, 66, 7).fill(W); d.font("h").fontSize(23).fillColor(c).text(n, x + 11, kachel + 9, { lineBreak: false }); d.font("n").fontSize(8.6).fillColor(G).text(t, x + 11, kachel + 42, { width: kb - 14 });
  });
  d.y = kachel + 86; d.x = X;
  text("Die fünf Bereiche", { f: "h", s: 13, nach: 12 });
  const y5 = d.y, b5 = B / 5;
  r.teilwerte.forEach((t, i) => { const x = X + b5 * i + b5 / 2, s = stufe(t.wert); ring(x, y5 + 34, 29, t.wert, 6, 18, farbe[s], "#e4e6df", T); d.font("b").fontSize(8.8).fillColor(T).text(t.name, x - b5 / 2, y5 + 74, { width: b5, align: "center" }); d.font("n").fontSize(8.2).fillColor(G).text(t.wert === null ? "nicht geprüft" : `${stufeText[s]}, ${t.erfuellt} von ${t.pruefbar}`, x - b5 / 2, y5 + 88, { width: b5, align: "center" }); });
  d.y = y5 + 112; d.x = X;

  // Probleme nach Priorität
  d.addPage(); d.y = 100;
  text(offen.length ? "Was Sie verbessern können" : "Keine offenen Punkte", { f: "h", s: 20, nach: 6 });
  text(offen.length ? "Sortiert nach möglicher Wirkung. Der Aufwand ist eine Schätzung für eine einzelne Seite." : "Bei den automatisch prüfbaren Kriterien haben wir nichts gefunden. Ob Inhalt und Angebot überzeugen, zeigt erst eine Prüfung durch einen Menschen.", { c: G, nach: 6 });
  let nr = 0;
  const block = (f: Finding, p: Prio) => {
    const zeilen: [string, string][] = ([["Festgestellt", `${f.befund}${f.beleg ? ` Beleg: ${f.beleg}` : ""}`], ["Warum das zählt", f.auswirkung], ["Was hilft", f.massnahme], ["Aufwand", f.aufwand], ["Durch FMGR", uebernahme(f.id)]] as [string, string | undefined][]).filter((x): x is [string, string] => !!x[1]);
    d.font("n").fontSize(9.6); const hoch = 34 + zeilen.reduce((a, [, t]) => a + d.heightOfString(t, { width: B - 118, lineGap: 1.5 }) + 5, 0);
    platz(Math.min(hoch, 500)); const y0 = d.y; nr++;
    d.font("h").fontSize(12).fillColor(T).text(`${nr}. ${problem(f)}`, X + 14, y0 + 6, { width: B - 20 }); d.y += 5;
    for (const [a, t] of zeilen) { const y = d.y; d.font("b").fontSize(9).fillColor(G).text(a, X + 14, y, { width: 92 }); d.font("n").fontSize(9.6).fillColor(T).text(t, X + 114, y, { width: B - 118, lineGap: 1.5 }); d.y += 5; }
    if (d.y > y0) d.rect(X, y0 + 4, 3.5, d.y - y0 - 8).fill(prioFarbe[p]);
    d.y += 8; d.x = X;
  };
  for (const { p, liste } of nachPrio(r)) { h2(`${prioText[p]} (${liste.length})`, 170); for (const f of liste) block(f, p); }

  // Alle Kriterien
  h2("Alle Kriterien im Überblick", 140);
  for (const f of r.findings) {
    platz(20); const y = d.y, c = f.status === "erfuellt" ? farbe.gut : f.status === "offen" ? prioFarbe[f.gewicht >= 8 ? "hoch" : f.gewicht >= 5 ? "mittel" : "niedrig"] : farbe.leer;
    d.circle(X + 4, y + 7, 3.2).fill(c); d.font("n").fontSize(9.6).fillColor(T).text(f.title, X + 16, y, { width: B - 130, height: 14, ellipsis: true }); d.font("b").fontSize(9).fillColor(c).text(statusText[f.status], X + B - 110, y, { width: 110, align: "right", lineBreak: false });
    d.moveTo(X, y + 16).lineTo(X + B, y + 16).lineWidth(0.5).strokeColor(L).stroke(); d.y = y + 19; d.x = X;
  }

  h2("So haben wir geprüft, und das sind die Grenzen", 150);
  text(`Der Check liest den HTML-Code der eingegebenen Seite und weniger weiterer Seiten derselben Website. Jedes Kriterium hat ein festes Gewicht. Der Wert ist der gewichtete Anteil erfüllter Kriterien. Nicht anwendbare Kriterien zählen nicht mit. Regelstand ${r.version}.`);
  text("Der Check ist eine Momentaufnahme. Er kennt keine Rankings, Besucherzahlen oder Mitbewerber und führt kein JavaScript aus. „KI-Lesbarkeit“ ist ein eigener Prüfwert von FMGR und keine Angabe eines KI-Anbieters. Ein hoher Wert garantiert keine gute Platzierung.");
  if (r.meta.truncated || r.website?.unvollstaendig) text("Diese Prüfung hat eine Zeit- oder Größengrenze erreicht. Das Ergebnis ist deshalb unvollständig.", { f: "b" });
  text(`Alle Kriterien mit Gewicht: ${abs("/seo-check/methodik/")}`, { c: G });

  // Angebot
  const s = k.leistungen.seo, link = abs(ziel === "gross" ? "/website-planen/?hilfe=seo&umfang=mehr" : ziel === "neu" ? "/website-relaunch/" : ziel === "keiner" || ziel === "ungewiss" ? "/kontakt/" : s.path);
  const [titel, absatz, preis, punkte]: [string, string, string, string[]] = ziel === "keiner" ? ["Eine Optimierung brauchen Sie wahrscheinlich nicht", "Es sind nur kleinere Punkte offen. Die Hinweise in diesem Bericht können Sie meist selbst umsetzen. Fragen beantworten wir gern.", "", []]
    : ziel === "gross" ? ["Ihr Weg: ein individuelles Angebot", `Ihre Sitemap nennt mehr als ${s.seiten} Inhaltsseiten. Dafür rechnen wir den Umfang aus und nennen vorab einen festen Betrag.`, "Preis nach Prüfung", []]
    : ziel === "neu" ? ["Eine neue Website könnte sinnvoller sein", "Der geprüften Seite fehlt die Grundlage für Smartphones. In alten Systemen lässt sich das oft nur schwer nachrüsten.", `ab ${euro(k.leistungen.onepager.cents)} einmalig`, ["Einmaliger Festpreis", "Darstellung für alle Bildschirme", "SEO- und GEO-Grundlagen", "Persönlicher Ansprechpartner"]]
    : ziel === "seo" ? [s.name, `Wir haben ${verbesserungen(offen.length)} gefunden. Sie möchten sich nicht selbst um die Umsetzung kümmern? Wir übernehmen das für Sie.`, `${euro(s.cents)} einmalig`, [`Bis zu ${s.seiten} bestehende Inhaltsseiten`, "Keine verpflichtende monatliche Betreuung", "Persönlicher Ansprechpartner", "Abschlussdokumentation"]]
    : ["Wir sehen uns das gern persönlich an", "Diese Seite ließ sich nicht vollständig automatisch bewerten.", "", []];
  platz(290); d.y += 18; const ya = d.y, ha = 210; d.roundedRect(X, ya, B, ha, 10).fill(T);
  d.font("h").fontSize(16).fillColor("#ffffff").text(titel, X + 22, ya + 22, { width: B - 180 }); d.font("n").fontSize(9.8).fillColor("#c4cad3").text(absatz, X + 22, d.y + 5, { width: B - 180, lineGap: 1.5 });
  if (preis) d.font("h").fontSize(19).fillColor(A).text(preis, X + 22, d.y + 8, { width: B - 180 });
  d.font("n").fontSize(9.5); for (const p of punkte) { const y = d.y + 3; d.moveTo(X + 23, y + 6).lineTo(X + 26, y + 9).lineTo(X + 32, y + 2).lineWidth(1.5).strokeColor(A).stroke(); d.fillColor("#ffffff").text(p, X + 39, y, { width: B - 200 }); }
  const q = qr(0, "M"); q.addData(link); q.make(); const n = q.getModuleCount(), qs = 104, m = qs / (n + 4), qx = X + B - qs - 20, qy = ya + 24;
  d.rect(qx, qy, qs, qs).fill("#ffffff"); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d.rect(qx + (x + 2) * m, qy + (y + 2) * m, m + 0.15, m + 0.15).fill(T);
  d.font("n").fontSize(8.4).fillColor("#c4cad3").text("Code scannen und online weiterlesen", qx - 8, qy + qs + 8, { width: qs + 16, align: "center" }); d.link(qx, qy, qs, qs, link);
  d.y = ya + ha + 12; d.x = X;
  if (preis) text(`Endpreis für den beschriebenen Umfang. ${taxNote} ${NACHTRAG} zahlen Sie separat beim jeweiligen Anbieter. Die Seitenzahl prüfen wir vor dem Angebot.`, { s: 8.8, c: G, nach: 10 });
  text("Kontakt", { f: "h", s: 13, nach: 4 });
  text([`${o.legalName}, Inhaber: ${o.represented}`, o.email, o.phone, abs("/kontakt/")].filter(Boolean).join("\n"));

  const seiten = d.bufferedPageRange().count;
  for (let i = 0; i < seiten; i++) {
    d.switchToPage(i); d.page.margins.bottom = 0;
    if (i) { d.rect(0, 0, d.page.width, 66).fill(T); logo(X, 20, 0.27); d.font("n").fontSize(8.8).fillColor("#c4cad3").text(host, X, 29, { width: B, align: "right", lineBreak: false }); }
    d.font("n").fontSize(8.3).fillColor(G).text(`${site.name} Website-Check · ${datum(r.checkedAt)}${r.id ? ` · ${r.id}` : ""}`, X, d.page.height - 46, { width: B - 90, lineBreak: false }).text(`Seite ${i + 1} von ${seiten}`, X, d.page.height - 46, { width: B, align: "right", lineBreak: false });
  }
  d.end();
  return fertig;
}
export const pdfName = (r: Report) => `website-check-${new URL(r.meta.shownUrl).host.replace(/^www\./, "").replace(/[^a-z0-9.-]/gi, "")}-${r.checkedAt.slice(0, 10)}.pdf`;
