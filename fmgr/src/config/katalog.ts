/**
 * Einzige Quelle für Leistungen, Preise, Rabatte, Grenzen und Zusatzleistungen.
 * Website, Rechner, Konfigurator, Angebote, E-Mails, PDF und JSON-LD lesen von hier.
 * Änderungen aus dem internen Bereich („Inhalte“) legen sich über diese Vorgaben, siehe lib/katalog.ts.
 */
export type PaketKey = "onepager" | "business" | "premium";
export type LeistungKey = "seo" | PaketKey;
export type AngebotKey = LeistungKey | "individuell" | "support";
/** Schlüssel aus dem früheren Geschäftsmodell. Nur für vorhandene Datensätze, nicht mehr wählbar. */
export type AltKey = "bestand" | "neubau" | "betreuung";
export const altNamen: Record<AltKey, string> = { bestand: "SEO & GEO (früheres Angebot)", neubau: "Neue Website (früheres Angebot)", betreuung: "Betreuung (früheres Angebot)" };

export type Leistung = {
  key: LeistungKey; name: string; kurz: string; path: string; cents: number;
  /** Höchstzahl der Inhaltsseiten */
  seiten: number; bereiche?: number; korrekturen?: number;
  nutzen: string; fuer: string; aktion: string; empfehlung?: boolean;
  umfang: { titel: string; punkte: string[] }[]; grenzen: string[]; nicht: string[]; kunde: string[];
};
export type Stufe = { ab: number; prozent: number };
export type Support = { cents: number; minuten: number; maxMonate: number; stufen: Stufe[]; enthalten: string[]; nicht: string[] };
export type Katalog = { leistungen: Record<LeistungKey, Leistung>; support: Support; individuell: { name: string; nutzen: string; faelle: string[] } };

export const NACHTRAG = "Hosting, Domain, kostenpflichtige Lizenzen und externe Dienste";

/** Vorgaben. „{preis}“ in Texten wird durch den gültigen Preis der Leistung ersetzt. */
export const vorgabe: Katalog = {
  leistungen: {
    seo: {
      key: "seo", name: "SEO & GEO Komplettoptimierung", kurz: "Bestehende Website optimieren", path: "/seo-geo-optimierung/", cents: 24900, seiten: 50,
      nutzen: "Wir überarbeiten alle geeigneten Seiten Ihrer Website, damit Google und KI-Suchen sie besser finden und verstehen.",
      fuer: "Ihre Website soll bleiben, wird aber zu selten gefunden.", aktion: "Website für {preis} optimieren lassen",
      umfang: [
        { titel: "Analyse", punkte: ["Vollständige SEO-Analyse", "Technische Bestandsaufnahme", "Keyword-Recherche", "Analyse der Suchintentionen"] },
        { titel: "Inhalte", punkte: ["OnPage-Optimierung", "Meta-Titel und Meta-Beschreibungen", "Überschriftenstruktur", "Interne Verlinkungen", "Bildoptimierung und Alt-Texte"] },
        { titel: "Technik", punkte: ["Mobile Optimierung im bestehenden System", "Ladezeitenoptimierung im bestehenden System", "Prüfung fehlerhafter Links", "Prüfung von Sitemap, robots.txt, Indexierbarkeit und Canonicals", "Passende strukturierte Daten"] },
        { titel: "GEO für KI-Suchen", punkte: ["GEO-Optimierung", "Bessere maschinelle Verständlichkeit", "Aufbereitung für KI-gestützte Suchsysteme"] },
        { titel: "Abschluss", punkte: ["Abschließender Qualitätscheck", "Vorher-Nachher-Dokumentation"] },
      ],
      grenzen: ["Bis zu 50 bestehende Inhaltsseiten", "Eine Website, eine Sprache, ein Unternehmensstandort", "Optimierung bestehender Inhalte", "Die nötigen technischen Zugänge liegen vor"],
      nicht: ["Vollständige Neuentwicklung", "Unbegrenzt neue Unterseiten", "Kostenpflichtige Dienste von Drittanbietern", "Umfangreiche Umzüge auf ein anderes System"],
      kunde: ["Eingeladener Zugang zu Ihrem Website-System", "Wenn vorhanden: Zugang zur Google Search Console", "Kurze Antworten zu Ihren Leistungen", "Ihre Freigabe der Änderungen"],
    },
    onepager: {
      key: "onepager", name: "Onepager", kurz: "Eine Seite, alles Wichtige", path: "/onepager-erstellen-lassen/", cents: 24900, seiten: 1, bereiche: 6, korrekturen: 1,
      nutzen: "Ihr professioneller Auftritt auf einer Seite: Angebot zeigen, Vertrauen wecken, Kontakt ermöglichen.",
      fuer: "Für den Start, ein einzelnes Angebot oder den ersten eigenen Auftritt.", aktion: "Onepager anfragen",
      umfang: [
        { titel: "Gestaltung", punkte: ["Eine Inhaltsseite mit bis zu 6 Bereichen", "Professionelles, vorlagenbasiertes Design", "Anpassung an Ihre Unternehmensfarben", "Einbindung Ihres Logos", "Optimiert für Smartphones"] },
        { titel: "Kontakt", punkte: ["Kontaktformular", "Telefon- und E-Mail-Verlinkung", "Links zu Ihren Social-Media-Profilen"] },
        { titel: "Auffindbarkeit", punkte: ["Bilderoptimierung", "SEO-Grundoptimierung", "GEO-Grundoptimierung"] },
        { titel: "Abschluss", punkte: ["Eine Korrekturrunde", "Übergabe der Website"] },
      ],
      grenzen: ["1 Inhaltsseite, bis zu 6 Bereiche", "1 Korrekturrunde", "Texte und Bilder kommen von Ihnen"],
      nicht: ["Texterstellung", "Weitere Inhaltsseiten", "Shop, Buchung und andere Sonderfunktionen"],
      kunde: ["Texte und Bilder", "Logo und Farben, falls vorhanden", "Rechtstexte für Impressum und Datenschutz", "Eine gesammelte Rückmeldung zum Entwurf"],
    },
    business: {
      key: "business", name: "Business", kurz: "Die Website für Ihren Betrieb", path: "/unternehmenswebsite/", cents: 49900, seiten: 7, korrekturen: 2, empfehlung: true,
      nutzen: "Eine vollständige Unternehmenswebsite mit eigenen Seiten für Leistungen, Referenzen und Kontakt. Die Texte schreiben wir mit.",
      fuer: "Für Betriebe, die ihre Leistungen einzeln zeigen und regelmäßig Anfragen bekommen möchten.", aktion: "Business-Website anfragen",
      umfang: [
        { titel: "Gestaltung", punkte: ["Bis zu 7 Inhaltsseiten", "Individuell angepasstes Webdesign", "Darstellung für Smartphone, Tablet und Desktop", "Professionelle Seitenstruktur"] },
        { titel: "Inhalte", punkte: ["Texterstellung im vereinbarten Umfang", "Leistungsübersicht", "Bildergalerie", "FAQ-Bereich", "Kontaktformular"] },
        { titel: "Auffindbarkeit", punkte: ["SEO-Grundoptimierung", "GEO-Grundoptimierung", "Interne Verlinkungen", "Performance-Optimierung"] },
        { titel: "Abschluss", punkte: ["Zwei Korrekturrunden", "Kurze Einweisung", "Übergabe der Website"] },
      ],
      grenzen: ["Bis zu 7 Inhaltsseiten", "2 Korrekturrunden", "Texte im vereinbarten Umfang"],
      nicht: ["Shop, Buchungssystem und Kundenportal", "Weitere Sprachen", "Fotoaufnahmen vor Ort"],
      kunde: ["Stichworte oder vorhandene Texte zu Ihren Leistungen", "Bilder aus Ihrem Betrieb, soweit vorhanden", "Rechtstexte für Impressum und Datenschutz", "Rückmeldungen in zwei gesammelten Runden"],
    },
    premium: {
      key: "premium", name: "Premium", kurz: "Der ausführliche Auftritt", path: "/webdesign/", cents: 89900, seiten: 15, korrekturen: 3,
      nutzen: "Viel Platz für Ihre Leistungen, ein eigenes Design und Formulare, die zu Ihren Anfragen passen.",
      fuer: "Für Betriebe mit vielen Leistungen oder hohen Ansprüchen an die Gestaltung.", aktion: "Premium-Website anfragen",
      umfang: [
        { titel: "Gestaltung", punkte: ["Bis zu 15 Inhaltsseiten", "Individuelles, hochwertiges Webdesign", "Ausführliche Seitenstruktur", "Hochwertige Bildergalerien"] },
        { titel: "Inhalte", punkte: ["Texterstellung im vereinbarten Umfang", "Branchenspezifische Leistungsseiten", "Individuelle Anfrageformulare im vereinbarten Umfang"] },
        { titel: "Auffindbarkeit", punkte: ["Erweiterte SEO- und GEO-Grundlagen", "Strukturierte Daten", "Conversion-Optimierung", "Performance-Optimierung"] },
        { titel: "Abschluss", punkte: ["Drei Korrekturrunden", "Dokumentation", "Einweisung", "Übergabe der Website"] },
      ],
      grenzen: ["Bis zu 15 Inhaltsseiten", "3 Korrekturrunden", "Texte und Formulare im vereinbarten Umfang"],
      nicht: ["Shop, Buchungssystem und Kundenportal", "Weitere Sprachen", "Fotoaufnahmen vor Ort"],
      kunde: ["Stichworte oder vorhandene Texte zu Ihren Leistungen", "Bilder aus Ihrem Betrieb, soweit vorhanden", "Rechtstexte für Impressum und Datenschutz", "Rückmeldungen in drei gesammelten Runden"],
    },
  },
  support: {
    cents: 2900, minuten: 20, maxMonate: 12, stufen: [{ ab: 6, prozent: 5 }, { ab: 12, prozent: 15 }],
    enthalten: ["Antworten auf technische Fragen", "Kleine Textänderungen", "Austausch einzelner Bilder", "Änderung von Kontaktdaten und Öffnungszeiten", "Hilfe bei der Bedienung", "Kleine Anpassungen bestehender Inhalte"],
    nicht: ["Neue Unterseiten", "Umfangreiche Neugestaltungen", "Neue Softwarefunktionen", "Regelmäßige Wartung und automatische Überwachung", "Laufende SEO und regelmäßige neue Inhalte", "Unbegrenzte Änderungen"],
  },
  individuell: {
    name: "Individuelles Projekt", nutzen: "Passt Ihr Vorhaben in kein Paket, rechnen wir es einzeln aus. Sie erhalten vor dem Start ein eigenes Angebot mit festem Preis.",
    faelle: ["Mehr als 15 Inhaltsseiten", "Onlineshops", "Kundenportale", "Buchungssysteme", "Mitgliederbereiche", "Individuelle Software", "Mehrsprachige Websites", "Komplexe Schnittstellen"],
  },
};

/** Legt gepflegte Werte über die Vorgaben. Unbekannte Felder werden ignoriert, Listen ersetzt. */
export type Pflege = { leistungen?: Partial<Record<LeistungKey, Partial<Pick<Leistung, "name" | "kurz" | "cents" | "nutzen" | "fuer" | "grenzen" | "nicht" | "kunde">>>>; support?: Partial<Pick<Support, "cents" | "minuten" | "stufen">> };
export function mitPflege(p: Pflege = {}): Katalog {
  const leistungen = Object.fromEntries((Object.keys(vorgabe.leistungen) as LeistungKey[]).map((k) => { const l = { ...vorgabe.leistungen[k], ...p.leistungen?.[k] }; return [k, { ...l, aktion: l.aktion.replace("{preis}", euro(l.cents)) }]; })) as Record<LeistungKey, Leistung>;
  return { ...vorgabe, leistungen, support: { ...vorgabe.support, ...p.support } };
}

export const paketKeys: PaketKey[] = ["onepager", "business", "premium"];
export const leistungKeys: LeistungKey[] = ["seo", ...paketKeys];
export const angebotName = (k: Katalog, key: string): string => k.leistungen[key as LeistungKey]?.name ?? (key === "support" ? "Optionaler Support" : key === "individuell" ? k.individuell.name : (altNamen[key as AltKey] ?? key));

/** Beträge in Cent. Ganze Euro ohne Nachkommastellen, sonst centgenau. */
export function euro(cents: number, genau = false) { return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: genau || cents % 100 ? 2 : 0 }).format(cents / 100); }
/** Niedrigster Einstiegspreis aller Leistungen */
export const abPreis = (k: Katalog) => Math.min(...leistungKeys.map((x) => k.leistungen[x].cents));

export type SupportPreis = { monate: number; prozent: number; monatCents: number; gesamtCents: number; ersparnisCents: number; /** Längere Laufzeit, die insgesamt weniger kostet */ guenstiger: { monate: number; gesamtCents: number; wenigerCents: number } | null };
export const supportGueltig = (s: Support, monate: number) => Number.isInteger(monate) && monate >= 1 && monate <= s.maxMonate;
const stufe = (s: Support, m: number) => s.stufen.filter((x) => m >= x.ab).reduce((a, b) => Math.max(a, b.prozent), 0);
const monat = (s: Support, m: number) => Math.round((s.cents * (100 - stufe(s, m))) / 100);
/** Monatspreis wird auf den Cent gerundet, danach mit der Laufzeit multipliziert. */
export function supportPreis(s: Support, monate: number): SupportPreis {
  if (!supportGueltig(s, monate)) throw new RangeError(`Laufzeit ${monate} ist nicht möglich`);
  const monatCents = monat(s, monate), gesamtCents = monatCents * monate;
  let guenstiger: SupportPreis["guenstiger"] = null;
  for (let m = monate + 1; m <= s.maxMonate; m++) { const g = monat(s, m) * m; if (g < (guenstiger?.gesamtCents ?? gesamtCents)) guenstiger = { monate: m, gesamtCents: g, wenigerCents: gesamtCents - g }; }
  return { monate, prozent: stufe(s, monate), monatCents, gesamtCents, ersparnisCents: s.cents * monate - gesamtCents, guenstiger };
}
/** Letzter Tag der Laufzeit. Beginn am 31. Januar für einen Monat endet am 27. bzw. 28. Februar. */
export function supportEnde(start: Date, monate: number): Date {
  const y = start.getUTCFullYear(), m = start.getUTCMonth() + monate, letzter = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(start.getUTCDate(), letzter) - 1));
}

/** Leistungsmonat zu einem Datum: beginnt jeweils am Kalendertag des Supportbeginns. */
export function leistungsmonat(start: Date, tag: Date): { nr: number; von: Date; bis: Date } {
  let nr = 0;
  while (supportEnde(start, nr + 1) < tag) nr++;
  const von = nr === 0 ? start : new Date(supportEnde(start, nr).getTime() + 864e5);
  return { nr: nr + 1, von, bis: supportEnde(start, nr + 1) };
}
export const standard = mitPflege();
/** Setzt gültige Preise und Grenzen in Texte ein: {seo}, {onepager}, {business}, {premium}, {ab}, {support}, {supportMin}, {minuten}, {seoSeiten}, {businessSeiten}, {premiumSeiten}. */
export function einsetzen(k: Katalog, t: string): string {
  const w: Record<string, string> = { ab: euro(abPreis(k)), support: euro(k.support.cents, true), supportMin: euro(Math.min(...Array.from({ length: k.support.maxMonate }, (_, i) => supportPreis(k.support, i + 1).monatCents)), true), minuten: String(k.support.minuten), supportMonate: String(k.support.maxMonate), korrekturen: paketKeys.map((x) => { const n = k.leistungen[x].korrekturen ?? 0; return `${k.leistungen[x].name}: ${n} ${n === 1 ? "Korrekturrunde" : "Korrekturrunden"}`; }).join(", "), seoSeiten: String(k.leistungen.seo.seiten), businessSeiten: String(k.leistungen.business.seiten), premiumSeiten: String(k.leistungen.premium.seiten), ...Object.fromEntries(leistungKeys.map((x) => [x, euro(k.leistungen[x].cents)])) };
  return t.replace(/\{(\w+)\}/g, (_, x: string) => { if (!(x in w)) throw new Error(`Unbekannter Platzhalter {${x}}`); return w[x]; });
}
