import { describe, expect, it } from "vitest";
import { change, ulbrich } from "@/config/case-ulbrich";
import { einsetzen, leistungsmonat, mitPflege, standard, supportEnde, supportGueltig, supportPreis } from "@/config/katalog";
import { berechne, planSchema } from "@/lib/planung";
import { pruefeDatei } from "@/lib/dateien";
import { calculate } from "@/lib/calc";

describe("Preise und Kalkulation", () => {
  it("führt die vereinbarten einmaligen Preise", () => {
    expect(Object.values(standard.leistungen).map((l) => [l.key, l.cents, l.seiten])).toEqual([["seo", 24900, 50], ["onepager", 24900, 1], ["business", 49900, 7], ["premium", 89900, 15]]);
    expect(Object.values(standard.leistungen).filter((l) => l.empfehlung).map((l) => l.key)).toEqual(["business"]);
  });
  // Monate, Rabatt in Prozent, Monatspreis, Gesamtpreis laut Auftrag
  it.each([[1, 0, 2900, 2900], [2, 0, 2900, 5800], [3, 0, 2900, 8700], [4, 0, 2900, 11600], [5, 0, 2900, 14500], [6, 5, 2755, 16530], [7, 5, 2755, 19285], [8, 5, 2755, 22040], [9, 5, 2755, 24795], [10, 5, 2755, 27550], [11, 5, 2755, 30305], [12, 15, 2465, 29580]])("Support für %i Monate", (m, prozent, monatCents, gesamtCents) => {
    expect(supportPreis(standard.support, m)).toMatchObject({ monate: m, prozent, monatCents, gesamtCents, ersparnisCents: 2900 * m - gesamtCents });
  });
  it("weist an Preisübergängen auf günstigere Laufzeiten hin", () => {
    const g = (m: number) => supportPreis(standard.support, m).guenstiger;
    expect(g(11)).toEqual({ monate: 12, gesamtCents: 29580, wenigerCents: 725 });
    for (const m of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) expect(g(m), String(m)).toBeNull();
  });
  it("lässt nur 1 bis 12 ganze Monate zu", () => { for (const m of [0, -1, 13, 1.5, NaN]) { expect(supportGueltig(standard.support, m)).toBe(false); expect(() => supportPreis(standard.support, m)).toThrow(); } });
  it("berechnet Laufzeitende und Leistungsmonate auch am Monatsletzten", () => {
    const d = (s: string) => new Date(`${s}T00:00:00Z`), iso = (x: Date) => x.toISOString().slice(0, 10);
    expect(iso(supportEnde(d("2027-01-15"), 1))).toBe("2027-02-14"); expect(iso(supportEnde(d("2027-01-31"), 1))).toBe("2027-02-27"); expect(iso(supportEnde(d("2027-01-01"), 12))).toBe("2027-12-31"); expect(iso(supportEnde(d("2028-02-29"), 12))).toBe("2029-02-27");
    const m = leistungsmonat(d("2027-01-15"), d("2027-02-15")); expect([m.nr, iso(m.von), iso(m.bis)]).toEqual([2, "2027-02-15", "2027-03-14"]);
    expect(leistungsmonat(d("2027-01-15"), d("2027-02-14")).nr).toBe(1);
  });
  it("setzt gepflegte Preise überall ein und meldet unbekannte Platzhalter", () => {
    const k = mitPflege({ leistungen: { seo: { cents: 27900 } }, support: { cents: 3000 } });
    expect(k.leistungen.seo.aktion).toBe("Website für 279 € optimieren lassen".replace(" €", "\u00a0€")); expect(einsetzen(k, "{seo} {support}")).toBe("279\u00a0€ 30,00\u00a0€"); expect(() => einsetzen(k, "{gibtsnicht}")).toThrow("Unbekannter Platzhalter");
    expect(standard.leistungen.seo.cents).toBe(24900);
  });
  const base = { pages: 0, minutesPerPage: 0, meetings: 0, corrections: 0, reporting: 0 };
  it("rechnet die Beispiele aus dem Auftrag nach", () => {
    expect(calculate({ ...base, revenueCents: 49900, directCents: 1900, hourlyCents: 6000 }).availableMinutes).toBe(480);
    expect(calculate({ ...base, revenueCents: 9900, directCents: 0, hourlyCents: 6000 }).availableMinutes).toBe(99);
  });
  it("warnt bei Überschreitung", () => {
    expect(calculate({ ...base, revenueCents: 49900, directCents: 1900, hourlyCents: 6000, pages: 25, minutesPerPage: 20 })).toMatchObject({ over: true, reserveMinutes: -20 });
  });
});
describe("Fallstudie", () => {
  const m = ulbrich.metrics;
  it("berechnet Veränderungen aus absoluten Werten", () => {
    expect(change(...(m.clicks as [number, number]))).toBe("+115,9 %");
    expect(change(...(m.impressions as [number, number]))).toBe("+119,9 %");
    expect(change(...(m.aiClicks as [number, number]))).toBe("+100 %");
    expect(change(...(m.aiImpressions as [number, number]))).toBe("+128,8 %");
    expect(change(0, 15)).toBe("+15");
    expect(m.clicks[1] - m.clicks[0]).toBe(248);
    expect(m.mobileClicks[1] - m.mobileClicks[0]).toBe(211);
    expect(Math.round((211 / 248) * 100)).toBe(85);
  });
});

describe("Empfehlung im Konfigurator", () => {
  const r = (over: object) => berechne(standard, planSchema.parse({ hilfe: "neu", branche: "andere", seiten: ["start"], ...over }));
  it.each([
    ["Onepager mit sechs Bereichen", { aufbau: "eine", seiten: ["start", "ueber", "leistungen", "galerie", "faq", "kontakt"] }, "onepager", 24900],
    ["sieben Bereiche passen nicht mehr", { aufbau: "eine", seiten: ["start", "ueber", "leistungen", "galerie", "faq", "kontakt", "team"] }, "business", 49900],
    ["sieben Seiten", { seiten: ["start", "ueber", "einzeln", "kontakt"], einzeln: 4 }, "business", 49900],
    ["acht Seiten", { seiten: ["start", "ueber", "einzeln", "kontakt"], einzeln: 5 }, "premium", 89900],
    ["fünfzehn Seiten", { seiten: ["start", "einzeln"], einzeln: 14 }, "premium", 89900],
    ["sechzehn Seiten", { seiten: ["start", "einzeln"], einzeln: 15 }, "individuell", null],
    ["eigenes Formular", { funktionen: ["formular"] }, "premium", 89900],
    ["Shop", { funktionen: ["shop"] }, "individuell", null],
    ["SEO bis 50", { hilfe: "seo", umfang: "50" }, "seo", 24900],
    ["SEO Größe unklar", { hilfe: "seo", umfang: "unklar" }, "seo", 24900],
    ["SEO über 50", { hilfe: "seo", umfang: "mehr" }, "individuell", null],
    ["SEO mehrsprachig", { hilfe: "seo", umfang: "50", besonderheiten: ["sprachen"] }, "individuell", null],
  ])("%s", (_, plan, empfehlung, cents) => { expect(r(plan)).toMatchObject({ empfehlung, einmalCents: cents }); });
  it("addiert Support nur, wenn er gewählt wurde", () => { expect(r({}).support).toBeNull(); expect(r({ support: 11, seiten: ["start", "faq"] }).gesamtCents).toBe(49900 + 30305); expect(r({ support: 13 }).support).toBeNull(); });
  it("weist unbekannte Werte ab", () => { for (const x of [{ branche: "gibtsnicht" }, { funktionen: ["alles"] }, { design: "../x" }, { einzeln: 41 }]) expect(planSchema.safeParse({ hilfe: "neu", branche: "andere", ...x }).success).toBe(false); });
});
describe("Uploads", () => {
  const b = (s: string) => new TextEncoder().encode(s);
  it("prüft Endung, Inhalt und Größe", () => {
    expect(pruefeDatei("Logo.PDF", b("%PDF-1.7 x"))).toMatchObject({ ok: true, mime: "application/pdf" });
    expect(pruefeDatei("logo.png", b("<script>"))).toMatchObject({ ok: false });
    for (const n of ["x.svg", "x.html", "x.exe", "ohne", "x.pdf.js"]) expect(pruefeDatei(n, b("%PDF-1.7")).ok, n).toBe(false);
    expect(pruefeDatei("a.txt", new Uint8Array(0)).ok).toBe(false); expect(pruefeDatei("a.txt", new Uint8Array(4_000_001).fill(65)).ok).toBe(false);
  });
  it("entschärft Dateinamen", () => { const r = pruefeDatei("../../etc/pass\nwd.txt", b("hallo")); expect(r.ok && r.name).not.toMatch(/[/\n]|^\./); });
});
