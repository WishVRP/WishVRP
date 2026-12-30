import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import { euro } from "@/config/katalog";
import { getBetreiber } from "./inhalte";
import { offerTotal, type OfferRow } from "./business";
const F = (n: string) => path.join(process.cwd(), "src/fonts", n);
const T = "#090e18", G = "#55606e", L = "#d9dcd3", A = "#d6fa53";
const datum = (d: string | Date) => new Date(d).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" });

/** Angebot als PDF im FMGR-Design. Fehlende Betreiberangaben werden als offen gekennzeichnet, nie ersetzt. */
export async function angebotPdf(o: OfferRow): Promise<Buffer> {
  const betreiber = await getBetreiber();
  const d = new PDFDocument({ size: "A4", margins: { top: 120, bottom: 90, left: 56, right: 56 }, bufferPages: true, info: { Title: `Angebot ${o.number}`, Author: "FMGR" }, lang: "de-DE" });
  d.registerFont("n", F("manrope-latin-400-normal.woff")); d.registerFont("b", F("manrope-latin-700-normal.woff")); d.registerFont("h", F("space-grotesk-latin-600-normal.woff"));
  const teile: Buffer[] = [], fertig = new Promise<Buffer>((ok, no) => { d.on("data", (x: Buffer) => teile.push(x)); d.on("end", () => ok(Buffer.concat(teile))); d.on("error", no); });
  const links = 56, breite = d.page.width - 112;
  const platz = (h: number) => { if (d.y + h > d.page.height - 95) d.addPage(); };
  const h2 = (t: string) => { platz(60); d.moveDown(1.1).font("h").fontSize(13).fillColor(T).text(t, links); d.moveDown(0.35); };
  const zeile = (a: string, b: string, fett = false) => {
    d.font(fett ? "b" : "n").fontSize(10.5); const hoch = d.heightOfString(a, { width: breite - 130 }) + 14; platz(hoch);
    const y = d.y; d.fillColor(T).text(a, links, y + 6, { width: breite - 130 }).text(b, links + breite - 120, y + 6, { width: 120, align: "right" });
    d.moveTo(links, y + hoch).lineTo(links + breite, y + hoch).lineWidth(fett ? 1.2 : 0.6).strokeColor(fett ? T : L).stroke(); d.y = y + hoch; d.x = links;
  };
  const punkte = (xs: string[]) => { for (const x of xs) { d.font("n").fontSize(10); platz(d.heightOfString(x, { width: breite - 14 }) + 4); const y = d.y; d.rect(links, y + 5, 4, 4).fill(T); d.fillColor(T).text(x, links + 14, y, { width: breite - 14 }); d.y += 3; d.x = links; } };

  d.font("h").fontSize(24).fillColor(T).text(`Angebot ${o.number}`, links, 120); d.moveDown(0.3);
  const y0 = d.y;
  d.font("n").fontSize(10.5).text([o.company, o.contact_name, o.address].filter(Boolean).join("\n"), links, y0, { width: breite * 0.55 });
  const y1 = d.y;
  d.fillColor(G).text([`Datum: ${datum(o.sent_at ?? o.created_at)}`, `Gültig bis: ${datum(o.valid_until)}`, `Kundennummer: ${o.customer_number}`, ...(o.project_number ? [`Projektnummer: ${o.project_number}`] : [])].join("\n"), links + breite * 0.58, y0, { width: breite * 0.42, align: "right" });
  d.y = Math.max(y1, d.y) + 8; d.x = links;

  h2("Leistung und Preis");
  const pos = o.items.length ? o.items : [{ titel: o.title, cents: o.price_cents }];
  for (const p of pos) zeile(p.titel, euro(p.cents, true));
  if (o.discount_cents) zeile(`Rabatt: ${o.discount_reason}`, `−${euro(o.discount_cents, true)}`);
  zeile(o.billing === "monatlich" ? "Preis pro Monat" : "Einmaliger Preis", euro(o.price_cents, true), true);
  if (o.support_months) {
    zeile(`Optionaler Support, ${o.support_months} ${o.support_months === 1 ? "Monat" : "Monate"} je ${euro(o.support_month_cents!, true)}, Beginn nach Übergabe, monatliche Abrechnung`, euro(o.support_months * o.support_month_cents!, true));
    zeile("Gesamt über die Supportlaufzeit", euro(offerTotal(o), true), true);
  }
  d.moveDown(0.5).font("n").fontSize(9.5).fillColor(G).text(o.tax_note, links, d.y, { width: breite });
  if (o.scope.includes.length) { h2("Enthalten"); for (const g of o.scope.includes) { platz(34); d.font("b").fontSize(10.5).fillColor(T).text(g.title, links); d.moveDown(0.2); punkte(g.items); d.moveDown(0.4); } }
  if (o.scope.limits.length) { h2("Rahmen"); punkte(o.scope.limits); }
  if (o.scope.excludes.length) { h2("Nicht enthalten"); punkte(o.scope.excludes); }
  if (o.scope.kunde?.length) { h2("Das kommt von Ihnen"); punkte(o.scope.kunde); }
  if (o.support_months) { h2("Zum Support"); punkte(["Der Support endet nach der gewählten Laufzeit von selbst. Er verlängert sich nicht automatisch.", "Nicht genutzte Minuten verfallen am Ende des Leistungsmonats.", "Mängel an unserer Arbeit beheben wir unabhängig vom Support."]); }
  h2("Annahme"); d.font("n").fontSize(10).fillColor(T).text("Sie nehmen das Angebot über den persönlichen Link in unserer E-Mail an. Für Rankings, Klicks, KI-Erwähnungen oder Anfragen geben wir keine Zusage.", links, d.y, { width: breite });

  const b = betreiber, fuss = [b.legalName || "Betreiberangaben: vor Veröffentlichung zu klären", b.street, b.city, b.email, b.vatId].filter(Boolean).join(" · ");
  const n = d.bufferedPageRange().count;
  for (let i = 0; i < n; i++) {
    d.switchToPage(i); d.page.margins.bottom = 0;
    d.rect(0, 0, d.page.width, 76).fill(T); d.font("h").fontSize(20).fillColor("#ffffff").text("FMGR", links, 27, { lineBreak: false }); d.rect(links + 66, 42, 6, 6).fill(A);
    d.font("n").fontSize(9).fillColor("#c4cad3").text("Webdesign · SEO · GEO", links, 33, { width: breite, align: "right", lineBreak: false });
    d.fontSize(8.5).fillColor(G).text(fuss, links, d.page.height - 52, { width: breite - 80 }).text(`Seite ${i + 1} von ${n}`, links, d.page.height - 52, { width: breite, align: "right" });
  }
  d.end();
  return fertig;
}
