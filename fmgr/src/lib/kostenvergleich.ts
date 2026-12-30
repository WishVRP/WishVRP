/** Rechnet nur mit Werten, die Besucher eingeben oder die im Katalog stehen. Beträge in Cent. */
import { supportPreis, type Support } from "../config/katalog";
export const zeitraeume = [12, 24, 36, 60] as const;
export type Zeitraum = (typeof zeitraeume)[number];
export type Eingabe = {
  monatCents: number; einrichtungCents: number; paketCents: number; supportMonate: number; externCents: number;
  /** Hosting und Domain stecken schon in den bisherigen Monatskosten */
  externEnthalten: boolean;
};
export type Vergleich = { bisher: { einmal: number; laufend: number; extern: number; summe: number }; fmgr: { projekt: number; support: number; extern: number; summe: number }; /** positiv: mit FMGR weniger Ausgaben */ differenz: number };
export function vergleiche(s: Support, e: Eingabe, monate: number): Vergleich {
  const extern = e.externCents * monate, support = e.supportMonate ? supportPreis(s, Math.min(e.supportMonate, monate)).gesamtCents : 0;
  const bisher = { einmal: e.einrichtungCents, laufend: e.monatCents * monate, extern: e.externEnthalten ? 0 : extern, summe: 0 }, fmgr = { projekt: e.paketCents, support, extern, summe: 0 };
  bisher.summe = bisher.einmal + bisher.laufend + bisher.extern; fmgr.summe = fmgr.projekt + fmgr.support + fmgr.extern;
  return { bisher, fmgr, differenz: bisher.summe - fmgr.summe };
}
/** Erster Monat, ab dem FMGR insgesamt weniger kostet. null: innerhalb von 60 Monaten nicht. */
export function abMonat(s: Support, e: Eingabe): number | null {
  for (let m = 1; m <= 60; m++) if (vergleiche(s, e, m).differenz > 0) return m;
  return null;
}
/** „1.250,50“, „1250.5“ und „80 €“ werden gelesen. null: keine gültige Zahl von 0 bis 100.000 Euro. */
export function inCent(t: string): number | null {
  const x = t.replace(/[€\s]/g, "");
  if (!x) return 0;
  const n = Number(/,\d{0,2}$/.test(x) ? x.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(x) ? x.replace(/\./g, "") : x);
  return Number.isFinite(n) && n >= 0 && n <= 100000 ? Math.round(n * 100) : null;
}
