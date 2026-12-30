/** Geprüfte Werte aus der Google Search Console, geliefert vom Auftraggeber. Einzige Quelle für alle Darstellungen. */
export const ulbrich = {
  released: true,
  name: "Messermanufaktur Ulbrich",
  website: "https://messermanufaktur-ulbrich.de/",
  path: "/ergebnisse/messermanufaktur-ulbrich/",
  source: "Google Search Console, Property https://messermanufaktur-ulbrich.de/",
  /** Stand der Fallstudie. Danach wird nichts mehr behauptet. */
  documented: "28. Dezember 2026",
  before: { label: "1.–28. November 2026", short: "1.–28. Nov." },
  after: { label: "29. November–26. Dezember 2026", short: "29. Nov.–26. Dez." },
  metrics: {
    clicks: [214, 462],
    impressions: [3551, 7810],
    ctr: ["6,0 %", "5,9 %"],
    position: ["9,2", "8,6"],
    mobileClicks: [130, 341],
    aiClicks: [46, 92],
    aiImpressions: [497, 1137],
    aiCtr: ["9,3 %", "8,1 %"],
  },
  pages: [
    { name: "Startseite", before: 74, after: 245 },
    { name: "Schmiedekurse", before: 43, after: 53 },
    { name: "Schmieden zu zweit", before: 9, after: 22 },
    { name: "Messer reparieren lassen", before: 0, after: 15 },
  ],
  bookingNote:
    "Nach Angaben des Projektverantwortlichen gingen innerhalb von etwa zwei bis drei Wochen fünf Buchungen ein. Über welche Kanäle sie kamen, ist offen.",
} as const;

export const num = (n: number) => new Intl.NumberFormat("de-DE").format(n);

/** Veränderung aus absoluten Werten. Bei Ausgangswert null gibt es keine Prozentangabe, sondern die Differenz. */
export function change(before: number, after: number): string {
  const diff = after - before;
  const sign = diff > 0 ? "+" : diff < 0 ? "−" : "±";
  if (before === 0) return `${sign}${num(Math.abs(diff))}`;
  const pct = Math.abs((diff / before) * 100);
  return `${sign}${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(pct)} %`;
}
