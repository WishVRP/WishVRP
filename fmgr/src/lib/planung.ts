/** Empfehlung und Preis des Konfigurators. Reine Funktionen: Der Browser zeigt damit den Preis, der Server rechnet beim Absenden neu. */
import { z } from "zod";
import { euro, NACHTRAG, paketKeys, supportGueltig, supportPreis, type Katalog, type PaketKey, type SupportPreis } from "../config/katalog";
import { designs, stilNamen } from "../config/designs";
import { branchen } from "../config/branchen";

const L = <T extends string>(x: readonly (readonly [T, ...unknown[]])[]) => x.map((i) => i[0]) as [T, ...T[]];
export const hilfen = [["neu", "Neue Website", "Sie haben noch keine oder möchten neu beginnen."], ["modernisieren", "Bestehende Website modernisieren", "Ihr Auftritt ist da, wirkt aber veraltet."], ["seo", "SEO und GEO", "Ihre Website bleibt und soll besser gefunden werden."], ["unsicher", "Ich bin mir noch unsicher", "Zwei kurze Fragen, dann schlagen wir einen Weg vor."]] as const;
export const ziele = [["anfragen", "Mehr Kundenanfragen"], ["sichtbarkeit", "Mehr Sichtbarkeit"], ["auftritt", "Professioneller auftreten"], ["leistungen", "Leistungen präsentieren"], ["gefunden", "Online gefunden werden"], ["bewerbungen", "Bewerbungen erhalten"], ["sonstiges", "Sonstiges"]] as const;
export const seiten = [["start", "Startseite"], ["ueber", "Über uns"], ["leistungen", "Leistungen"], ["einzeln", "Einzelne Leistungsseiten"], ["referenzen", "Referenzen"], ["galerie", "Galerie"], ["kontakt", "Kontakt"], ["karriere", "Karriere"], ["faq", "FAQ"], ["team", "Team"], ["weitere", "Weitere Seiten"]] as const;
export type Ab = PaketKey | "individuell";
export const funktionen: readonly (readonly [string, string, Ab, string])[] = [
  ["kontaktformular", "Kontaktformular", "onepager", "Besucher schreiben Ihnen direkt von der Website."],
  ["kontaktlinks", "Anrufen und mailen mit einem Tipp", "onepager", "Telefonnummer und E-Mail sind auf dem Smartphone anklickbar."],
  ["social", "Links zu Social Media", "onepager", "Ihre Profile, ohne dass fremde Dienste mitlesen."],
  ["galerie", "Bildergalerie", "business", "Arbeiten, Räume oder Produkte in guter Qualität."],
  ["faq", "Fragen und Antworten", "business", "Häufige Fragen klären, bevor das Telefon klingelt."],
  ["texte", "Texte schreiben lassen", "business", "Sie liefern Stichworte, wir formulieren."],
  ["formular", "Individuelles Anfrageformular", "premium", "Fragt genau ab, was Sie für ein Angebot brauchen."],
  ["daten", "Erweiterte SEO mit strukturierten Daten", "premium", "Zusätzliche Angaben, die Suchmaschinen direkt auslesen."],
  ["buchung", "Buchungs- oder Terminsystem", "individuell", "Kunden wählen Termine selbst."],
  ["shop", "Onlineshop", "individuell", "Produkte online verkaufen."],
  ["portal", "Kunden- oder Mitgliederbereich", "individuell", "Geschützte Inhalte nach Anmeldung."],
  ["sprachen", "Mehrere Sprachen", "individuell", "Ihre Website in weiteren Sprachen."],
  ["schnittstelle", "Schnittstelle oder Sonderfunktion", "individuell", "Anbindung an andere Software."],
];
export const materialien = [["logo", "Logo"], ["texte", "Texte"], ["bilder", "Bilder"], ["farben", "Unternehmensfarben"], ["domain", "Bestehende Domain"], ["hosting", "Hosting"], ["website", "Bestehende Website"]] as const;
export const beginn = [["bald", "So bald wie möglich"], ["1monat", "In etwa einem Monat"], ["3monate", "In zwei bis drei Monaten"], ["offen", "Noch offen"]] as const;
export const umfaenge = [["50", "Bis zu 50 Seiten"], ["mehr", "Mehr als 50 Seiten"], ["unklar", "Weiß ich nicht"]] as const;
export const besonderheiten = [["shop", "Onlineshop"], ["portal", "Portal oder Mitgliederbereich"], ["sprachen", "Mehrere Sprachen"], ["standorte", "Mehrere Standorte"]] as const;

const n = z.coerce.number().int();
export const planSchema = z.object({
  hilfe: z.enum(["neu", "modernisieren", "seo"]),
  branche: z.string().max(60).refine((s) => s === "andere" || branchen.some((b) => b.slug === s), { error: "Unbekannte Branche" }), brancheText: z.string().trim().max(80).default(""),
  ziele: z.array(z.enum(L(ziele))).max(7).default([]),
  stil: z.string().max(20).refine((s) => !s || s in stilNamen).default(""), design: z.string().max(40).refine((s) => !s || designs.some((d) => d.slug === s)).default(""),
  aufbau: z.enum(["eine", "mehrere"]).default("mehrere"),
  seiten: z.array(z.enum(L(seiten))).max(11).default([]), einzeln: n.min(1).max(40).default(1), weitere: n.min(1).max(40).default(1),
  funktionen: z.array(z.string().refine((s) => funktionen.some((f) => f[0] === s))).max(13).default([]),
  umfang: z.enum(L(umfaenge)).default("unklar"), besonderheiten: z.array(z.enum(L(besonderheiten))).max(4).default([]),
  material: z.array(z.enum(L(materialien))).max(7).default([]),
  support: n.min(0).max(24).default(0), beginn: z.enum(L(beginn)).default("offen"),
});
export type Plan = z.infer<typeof planSchema>;
export const leer: Omit<Plan, "hilfe" | "branche"> = { brancheText: "", ziele: [], stil: "", design: "", aufbau: "mehrere", seiten: ["start"], einzeln: 1, weitere: 1, funktionen: [], umfang: "unklar", besonderheiten: [], material: [], support: 0, beginn: "offen" };

export type Rechnung = {
  empfehlung: "seo" | PaketKey | "individuell"; name: string;
  /** null: Preis erst nach Prüfung */
  einmalCents: number | null; seitenZahl: number; gruende: string[]; individuell: string[];
  enthalten: string[]; support: SupportPreis | null; gesamtCents: number | null; hinweise: string[];
};
export const seitenZahl = (p: Pick<Plan, "seiten" | "einzeln" | "weitere">) => p.seiten.reduce((a, s) => a + (s === "einzeln" ? p.einzeln : s === "weitere" ? p.weitere : 1), 0);

export function berechne(k: Katalog, p: Plan): Rechnung {
  const gruende: string[] = [], individuell: string[] = [], hinweise: string[] = [];
  const support = p.support ? (supportGueltig(k.support, p.support) ? supportPreis(k.support, p.support) : null) : null;
  let key: Rechnung["empfehlung"], zahl = 0, enthalten: string[] = [];
  if (p.hilfe === "seo") {
    if (p.umfang === "mehr") individuell.push(`Mehr als ${k.leistungen.seo.seiten} Inhaltsseiten`);
    for (const [b, t] of besonderheiten) if (p.besonderheiten.includes(b)) individuell.push(t);
    key = individuell.length ? "individuell" : "seo";
    if (key === "seo") { gruende.push(`Es gibt genau ein SEO-Angebot. Es umfasst bis zu ${k.leistungen.seo.seiten} bestehende Inhaltsseiten.`); if (p.umfang === "unklar") hinweise.push(`Die Seitenzahl prüfen wir vor dem Angebot. Der Festpreis gilt bis ${k.leistungen.seo.seiten} Inhaltsseiten.`); }
  } else {
    zahl = p.aufbau === "eine" ? 1 : Math.max(1, seitenZahl(p));
    const bereiche = p.seiten.length;
    const reicht = (x: PaketKey) => {
      const l = k.leistungen[x];
      if (x === "onepager" && (p.aufbau !== "eine" ? zahl > 1 : bereiche > (l.bereiche ?? 6))) return false;
      if (zahl > l.seiten) return false;
      return p.funktionen.every((f) => { const ab = funktionen.find((y) => y[0] === f)?.[2] ?? "individuell"; return ab !== "individuell" && paketKeys.indexOf(ab) <= paketKeys.indexOf(x); });
    };
    for (const f of funktionen) if (f[2] === "individuell" && p.funktionen.includes(f[0])) individuell.push(f[1]);
    if (zahl > k.leistungen.premium.seiten) individuell.push(`${zahl} Inhaltsseiten (Premium enthält bis zu ${k.leistungen.premium.seiten})`);
    key = individuell.length ? "individuell" : [...paketKeys].filter(reicht).sort((a, b) => k.leistungen[a].cents - k.leistungen[b].cents)[0] ?? "individuell";
    if (key !== "individuell") {
      const l = k.leistungen[key];
      gruende.push(p.aufbau === "eine" ? `${bereiche === 1 ? "1 Bereich" : `${bereiche} Bereiche`} auf einer Seite` : `${zahl === 1 ? "1 Inhaltsseite" : `${zahl} Inhaltsseiten`} (enthalten: ${l.seiten === 1 ? "1" : `bis zu ${l.seiten}`})`);
      const treiber = funktionen.filter((f) => f[2] === key && p.funktionen.includes(f[0])).map((f) => f[1]);
      if (treiber.length && key !== "onepager") gruende.push(`Ab diesem Paket enthalten: ${treiber.join(", ")}`);
      if (key === "onepager") hinweise.push("Texte und Bilder stellen Sie bereit.");
      if (key !== "onepager" && p.aufbau === "mehrere" && bereiche <= (k.leistungen.onepager.bereiche ?? 6) && !p.seiten.includes("einzeln") && !p.seiten.includes("weitere") && p.funktionen.every((f) => funktionen.find((y) => y[0] === f)?.[2] === "onepager"))
        hinweise.push(`Diese Inhalte passen auch auf eine einzige Seite. Als Onepager kostet das ${euro(k.leistungen.onepager.cents)}.`);
    }
    hinweise.push("Impressum und Datenschutz zählen nicht als Inhaltsseiten. Die Rechtstexte stellen Sie bereit.");
  }
  if (key !== "individuell") enthalten = k.leistungen[key].umfang.flatMap((u) => u.punkte);
  hinweise.push(`${NACHTRAG} zahlen Sie separat beim jeweiligen Anbieter.`);
  const einmalCents = key === "individuell" ? null : k.leistungen[key].cents;
  return { empfehlung: key, name: key === "individuell" ? k.individuell.name : k.leistungen[key].name, einmalCents, seitenZahl: zahl, gruende, individuell, enthalten, support, gesamtCents: einmalCents === null ? null : einmalCents + (support?.gesamtCents ?? 0), hinweise };
}

const namen = (liste: readonly (readonly [string, string, ...unknown[]])[], w: string[]) => w.map((x) => liste.find((i) => i[0] === x)?.[1] ?? x).join(", ");
/** Lesbare Zusammenfassung für Zusammenfassungsschritt, Anfrage, E-Mail und internen Bereich. */
export function beschreibe(p: Plan): [string, string][] {
  const b = branchen.find((x) => x.slug === p.branche)?.name ?? (p.brancheText || "Andere Branche"), d = designs.find((x) => x.slug === p.design);
  const z: [string, string][] = [["Vorhaben", hilfen.find((h) => h[0] === p.hilfe)![1]], ["Branche", b], ["Ziele", namen(ziele, p.ziele)]];
  if (p.hilfe === "seo") z.push(["Größe der Website", umfaenge.find((u) => u[0] === p.umfang)![1]], ["Besonderheiten", namen(besonderheiten, p.besonderheiten)]);
  else z.push(["Design", [d ? `Konzept ${d.name}` : "", stilNamen[p.stil as keyof typeof stilNamen] ?? ""].filter(Boolean).join(", ")], [p.aufbau === "eine" ? "Bereiche auf einer Seite" : "Seiten", p.seiten.map((s) => { const t = seiten.find((x) => x[0] === s)![1]; return s === "einzeln" ? `${t} (${p.einzeln})` : s === "weitere" ? `${t} (${p.weitere})` : t; }).join(", ")], ["Funktionen", namen(funktionen, p.funktionen)]);
  z.push(["Vorhandenes Material", namen(materialien, p.material)], ["Support", p.support ? `${p.support} ${p.support === 1 ? "Monat" : "Monate"}` : "Kein Support gewählt"], ["Projektbeginn", beginn.find((x) => x[0] === p.beginn)![1]]);
  return z.filter(([, w]) => w);
}
