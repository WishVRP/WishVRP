import { describe, expect, it } from "vitest";
import { change, ulbrich } from "@/config/case-ulbrich";
import { offers, promoApplies } from "@/config/offers";
import { calculate } from "@/lib/calc";

describe("Preise und Kalkulation", () => {
  it("führt genau drei Angebote mit den vereinbarten Preisen", () => {
    expect(Object.values(offers).map((o) => [o.key, o.regularCents, o.introCents])).toEqual([["bestand", 49900, 34900], ["neubau", 149900, 99900], ["betreuung", 14900, 9900]]);
  });
  it("gibt den Monatstarif ohne Entscheidung über die Dauer nicht vergünstigt frei", () => {
    expect(promoApplies("betreuung", { active: true, monthlyDurationMonths: 0 })).toBe(false);
    expect(promoApplies("betreuung", { active: true, monthlyDurationMonths: 6 })).toBe(true);
    expect(promoApplies("bestand", { active: true, monthlyDurationMonths: 0 })).toBe(true);
    expect(promoApplies("bestand", { active: false, monthlyDurationMonths: 6 })).toBe(false);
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
