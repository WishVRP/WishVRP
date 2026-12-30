import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { demoReport } from "@/lib/check/demo";
import { nachPrio, offene, problem, uebernahme, verbesserungen, weg } from "@/lib/check/massnahmen";
import { standard as leistungsKatalog, supportPreis } from "@/config/katalog";
import { abMonat, inCent, vergleiche } from "@/lib/kostenvergleich";
import { pruefeSiegel, unterschreiben } from "@/lib/siegel";
import type { Report } from "@/lib/check/types";
vi.mock("@/lib/db", () => ({ q: async () => [], one: async () => undefined, tx: async () => undefined, isUuid: () => true }));
const bericht = (): Report => ({ ...demoReport(), checkedAt: new Date().toISOString(), meta: { ...demoReport().meta, mode: "url", shownUrl: "https://musterschmiede.example/" } });

describe("Unterschrift des Berichts", () => {
  it("akzeptiert den unveränderten Bericht nach dem Weg durch den Browser und vergibt eine Analyse-ID", () => {
    const r = unterschreiben(bericht()), z = pruefeSiegel(JSON.stringify(JSON.parse(JSON.stringify(r))));
    expect(r.id).toMatch(/^CH-[A-Z2-9]{8}$/); expect(z?.gesamt).toBe(r.gesamt); expect(z?.id).toBe(r.id);
  });
  it("lehnt veränderte, alte, fremde und übergroße Berichte ab", () => {
    const r = unterschreiben(bericht());
    expect(pruefeSiegel(JSON.stringify({ ...r, gesamt: 100 }))).toBeNull();
    expect(pruefeSiegel(JSON.stringify({ ...r, findings: [{ ...r.findings[0], befund: "Fremder Text" }] }))).toBeNull();
    expect(pruefeSiegel(JSON.stringify(unterschreiben({ ...bericht(), checkedAt: new Date(Date.now() - 3 * 3600_000).toISOString() })))).toBeNull();
    expect(pruefeSiegel(JSON.stringify({ ...r, siegel: undefined }))).toBeNull(); expect(pruefeSiegel("kein json")).toBeNull(); expect(pruefeSiegel(" ".repeat(200_001))).toBeNull();
  });
});

describe("Einordnung", () => {
  it("zählt alle offenen Punkte genau einmal", () => { const r = bericht(); expect(offene(r).every((f) => problem(f) !== f.title)).toBe(true); expect(nachPrio(r).flatMap((x) => x.liste).length).toBe(offene(r).length); expect(offene(r).every((f) => uebernahme(f.id).length > 5 && f.auswirkung && f.massnahme)).toBe(true); });
  it("empfiehlt bei geringem Bedarf nichts und bei großen Websites ein eigenes Angebot", () => {
    const r = bericht(), gut = { ...r, findings: r.findings.map((f) => ({ ...f, status: "erfuellt" as const })) };
    expect(weg(gut, 50)).toBe("keiner"); expect(weg(r, 50)).toBe("seo"); expect(weg({ ...r, gesamt: null }, 50)).toBe("ungewiss");
    expect(weg({ ...r, website: { ...r.website!, groesse: { zahl: 51, basis: "sitemap", sicher: true, ausgeschlossen: 0 } } }, 50)).toBe("gross");
    expect(weg({ ...r, website: { ...r.website!, groesse: { zahl: 50, basis: "sitemap", sicher: true, ausgeschlossen: 0 } } }, 50)).toBe("seo");
  });
  it("bildet Einzahl und Mehrzahl", () => { expect(verbesserungen(1)).toBe("1 mögliche Verbesserung"); expect(verbesserungen(4)).toBe("4 mögliche Verbesserungen"); });
});

describe("PDF-Bericht", () => {
  it("hat mehrere Seiten", async () => {
    const { berichtPdf, pdfName } = await import("@/lib/pdf-bericht"), r = unterschreiben(bericht()), f = await berichtPdf(r);
    expect(f.subarray(0, 5).toString()).toBe("%PDF-"); expect((f.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length).toBeGreaterThanOrEqual(3);
    expect(pdfName(r)).toMatch(/^website-check-musterschmiede\.example-\d{4}-\d\d-\d\d\.pdf$/);
    if (process.env.PDF_ZIEL) fs.writeFileSync(process.env.PDF_ZIEL, f);
  });
});

describe("Kostenvergleich", () => {
  const s = leistungsKatalog.support, e = { monatCents: 8000, einrichtungCents: 0, paketCents: 74900, supportMonate: 0, externCents: 1000, externEnthalten: true };
  it("rechnet nur mit den Eingaben", () => {
    const v = vergleiche(s, e, 24);
    expect(v.bisher.summe).toBe(8000 * 24); expect(v.fmgr.summe).toBe(74900 + 24000); expect(v.differenz).toBe(192000 - 98900);
    expect(vergleiche(s, { ...e, externEnthalten: false }, 24).bisher.summe).toBe(192000 + 24000);
  });
  it("nennt den ersten günstigeren Monat oder ehrlich keinen", () => {
    const m = abMonat(s, e)!; expect(vergleiche(s, e, m).differenz).toBeGreaterThan(0); expect(vergleiche(s, e, m - 1).differenz).toBeLessThanOrEqual(0);
    expect(abMonat(s, { ...e, monatCents: 1000 })).toBeNull();
  });
  it("rechnet Support höchstens für den Zeitraum", () => expect(vergleiche(s, { ...e, supportMonate: 12 }, 12).fmgr.support).toBe(supportPreis(s, 12).gesamtCents));
  it("liest deutsche Beträge", () => { expect(inCent("1.250,50 €")).toBe(125050); expect(inCent("80")).toBe(8000); expect(inCent("")).toBe(0); expect(inCent("abc")).toBeNull(); expect(inCent("-5")).toBeNull(); });
});
