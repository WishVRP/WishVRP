/** Einzige Quelle für Leistungen und Preise: Website, Formular, Angebote, Arbeitslisten, E-Mails, JSON-LD. */
export type OfferKey = "bestand" | "neubau" | "betreuung";

export type Offer = {
  key: OfferKey;
  nr: string;
  path: string;
  name: string;
  short: string;
  action: string;
  regularCents: number;
  introCents: number;
  interval: "einmalig" | "monatlich";
  summary: string;
  limits: string[];
  includes: { title: string; items: string[] }[];
  excludes: string[];
};

export const offers: Record<OfferKey, Offer> = {
  bestand: {
    key: "bestand",
    nr: "01",
    path: "/seo-geo-optimierung/",
    name: "SEO & GEO für die bestehende Website",
    short: "Vorhandene Website verbessern",
    action: "Umfang prüfen lassen",
    regularCents: 49900,
    introCents: 34900,
    interval: "einmalig",
    summary: "Wir prüfen und verbessern bis zu 25 vorhandene Inhaltsseiten. Ihr Design bleibt.",
    limits: ["1 Standort", "1 Sprache", "bis zu 25 bestehende Inhaltsseiten", "bis zu 8 neue Zielseiten, wenn sie inhaltlich nötig sind"],
    includes: [
      { title: "Messen und planen", items: ["Ausgangsmessung", "Suchabsichten und Suchbegriffe", "Vergleich mit Wettbewerbern", "Fehlende Inhalte"] },
      { title: "Inhalte", items: ["Seitentitel und Beschreibungen", "Seitenstruktur und Texte", "Interne Links", "Bilder und Bildtexte"] },
      { title: "Technik", items: ["Ladezeit und mobile Nutzung", "Sitemap, robots.txt und Canonicals", "Weiterleitungen und Indexierung", "Passende strukturierte Daten"] },
      { title: "Lokal und KI-Suche", items: ["Google-Unternehmensprofil und Search Console, wenn Sie uns Zugang geben", "Voraussetzungen für KI-Suche", "Lokale Sichtbarkeit"] },
      { title: "Nachweis", items: ["Protokoll aller Änderungen", "Einmalige Auswertung nach 30 Tagen"] },
    ],
    excludes: ["Neues Design", "Shops, Buchungssysteme und Schnittstellen", "Weitere Sprachen oder Standorte", "Kosten für Hosting, Domain oder Lizenzen"],
  },
  neubau: {
    key: "neubau",
    nr: "02",
    path: "/webdesign/",
    name: "Neue Website inklusive SEO & GEO",
    short: "Neue Website gestalten",
    action: "Website planen",
    regularCents: 149900,
    introCents: 99900,
    interval: "einmalig",
    summary: "Gestaltung, Texte und Technik für insgesamt bis zu 15 Inhaltsseiten. Die SEO- und GEO-Arbeit ist enthalten.",
    limits: ["1 Standort", "1 Sprache", "insgesamt bis zu 15 Inhaltsseiten", "2 Korrekturrunden"],
    includes: [
      { title: "Gestaltung", items: ["Individuelles Design", "Umsetzung für Smartphone und Desktop", "Zwei Korrekturrunden"] },
      { title: "Inhalte", items: ["Texte und Seitenstruktur", "Bildauswahl und Bildbearbeitung", "Kontaktformular", "Auf Wunsch datensparsame Karten- und WhatsApp-Links"] },
      { title: "SEO & GEO", items: ["Suchbegriffe und Seitenplan", "Titel, Beschreibungen und interne Links", "Technische Grundlagen und strukturierte Daten", "Auswertung nach 30 Tagen"] },
      { title: "Start", items: ["Hilfe bei SSL und Hosting", "Weiterleitungen von alten Adressen", "Übergabe mit Einweisung"] },
    ],
    excludes: ["Shops und Buchungssysteme", "Weitere Sprachversionen", "Aufwendige Datenübernahmen und Sonderentwicklung", "Hosting, Domain und Lizenzen (weisen wir vorab aus)"],
  },
  betreuung: {
    key: "betreuung",
    nr: "03",
    path: "/betreuung/",
    name: "Laufende Betreuung, optional",
    short: "Fortlaufend betreuen",
    action: "Betreuung anfragen",
    regularCents: 14900,
    introCents: 9900,
    interval: "monatlich",
    summary: "Auswertung, Kontrolle und kleine Änderungen. Freiwillig und monatlich kündbar.",
    limits: ["monatlich kündbar", "bis zu 2 sinnvolle neue Unterseiten pro Monat", "bis zu 30 Minuten kleine Anpassungen pro Monat"],
    includes: [
      { title: "Auswerten", items: ["Rankings und Search Console", "Manuelle Stichproben in KI-Suchen", "Wettbewerb und Suchbegriffe"] },
      { title: "Kontrollieren", items: ["Technik und Indexierung", "Aktualisierungen"] },
      { title: "Weiterentwickeln", items: ["Bis zu zwei neue Unterseiten nach Priorität", "Kleine Anpassungen bis 30 Minuten", "Kurzbericht mit nächsten Schritten"] },
    ],
    excludes: ["Umfangreiche Umbauten", "Werbebudgets und Anzeigen", "Fremdkosten für Hosting und Lizenzen"],
  },
};

export const offerList = [offers.bestand, offers.neubau, offers.betreuung];

/** Einführungsaktion: fünf verschiedene angenommene Neukunden über alle Angebote zusammen. */
export const promo = {
  key: "einfuehrung-1",
  /** Nur einschalten, wenn die Aktion tatsächlich angeboten wird. */
  active: process.env.PROMO_ACTIVE === "true",
  maxCustomers: 5,
  /** Wie viele Monate der vergünstigte Betreuungspreis gilt. 0 = nicht entschieden, dann gilt der reguläre Monatspreis. */
  monthlyDurationMonths: Math.max(0, Number(process.env.PROMO_MONTHLY_DURATION ?? 0) || 0),
};

export const euro = (cents: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);

export const priceLabel = (o: Offer, cents = o.regularCents) => `${euro(cents)} ${o.interval === "monatlich" ? "pro Monat" : "einmalig"}`;

export function promoApplies(key: OfferKey, p: { active: boolean; monthlyDurationMonths: number } = promo): boolean {
  return p.active && (key !== "betreuung" || p.monthlyDurationMonths > 0);
}
