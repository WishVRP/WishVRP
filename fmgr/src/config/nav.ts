export type Spalte = { titel: string; links: [string, string, string?][] };
export type Punkt = { href: string; label: string; menue?: Spalte[] };
export const mainNav: Punkt[] = [
  { href: "/leistungen/", label: "Leistungen", menue: [
    { titel: "Neue Website", links: [["/website-erstellen-lassen/", "Website erstellen lassen", "Ablauf, Umfang und Preis"], ["/webdesign/", "Webdesign-Pakete", "Onepager, Business, Premium"], ["/website-relaunch/", "Relaunch", "Alte Website modernisieren"], ["/landingpage-erstellen-lassen/", "Landingpage", "Eine Seite, ein Ziel"]] },
    { titel: "Bestehende Website", links: [["/seo-geo-optimierung/", "SEO & GEO Komplettoptimierung", "Bis zu 50 Seiten zum Festpreis"], ["/technisches-seo/", "Technisches SEO", "Hürden für Google beseitigen"], ["/lokales-seo/", "Lokales SEO", "In der Region gefunden werden"], ["/ki-sichtbarkeit/", "KI-Sichtbarkeit", "GEO für ChatGPT, Gemini und Co."]] },
    { titel: "Danach", links: [["/support/", "Optionaler Support", "Hilfe nur, wenn Sie sie möchten"], ["/arbeitsweise/", "So arbeiten wir", "Von der Anfrage bis zur Übergabe"]] },
  ] },
  { href: "/branchen/", label: "Branchen" },
  { href: "/webdesign/beispiele/", label: "Designbeispiele" },
  { href: "/ergebnisse/", label: "Ergebnisse" },
  { href: "/preise/", label: "Preise" },
  { href: "/wissen/", label: "Wissen" },
  { href: "/ueber-uns/", label: "Über FMGR" },
];
export const footerNav = [
  { title: "Website", links: [["/website-erstellen-lassen/", "Website erstellen lassen"], ["/onepager-erstellen-lassen/", "Onepager"], ["/unternehmenswebsite/", "Unternehmenswebsite"], ["/website-relaunch/", "Relaunch"], ["/website-kosten/", "Was kostet eine Website?"], ["/webdesign/beispiele/", "Designbeispiele"]] },
  { title: "Gefunden werden", links: [["/seo-check/", "Kostenloser Website-Check"], ["/seo-geo-optimierung/", "SEO & GEO"], ["/seo-fuer-kleinunternehmen/", "SEO für kleine Unternehmen"], ["/google-ranking-verbessern/", "Google-Ranking verbessern"], ["/chatgpt-sichtbarkeit/", "ChatGPT-Sichtbarkeit"], ["/tools/", "Kostenlose Werkzeuge"]] },
  { title: "FMGR", links: [["/ueber-uns/", "Über FMGR"], ["/support/", "Support"], ["/faq/", "Häufige Fragen"], ["/kontakt/", "Kontakt"], ["/anmelden/", "Kundenbereich"], ["/impressum/", "Impressum"], ["/datenschutz/", "Datenschutz"], ["/agb/", "AGB"]] },
] as const;
/** Alte und zusammengefasste Adressen. Begründung: docs/WEITERLEITUNGEN.md */
export const weiterleitungen: [string, string][] = [
  ["/betreuung/", "/support/"], ["/ueber-fmgr/", "/ueber-uns/"], ["/hilfe/", "/faq/"],
  ["/homepage-erstellen-lassen/", "/website-erstellen-lassen/"], ["/website-modernisieren/", "/website-relaunch/"],
  ["/seo/", "/seo-geo-optimierung/"], ["/seo-optimierung/", "/seo-geo-optimierung/"], ["/website-optimieren-lassen/", "/seo-geo-optimierung/"], ["/seo-kosten/", "/wissen/seo-kosten-kleine-unternehmen/"],
  ["/geo/", "/ki-sichtbarkeit/"], ["/generative-engine-optimization/", "/ki-sichtbarkeit/"], ["/ki-suchmaschinenoptimierung/", "/ki-sichtbarkeit/"],
  ["/wissen/website-kosten/", "/website-kosten/"], ["/designbeispiele/", "/webdesign/beispiele/"], ["/website-check/", "/seo-check/"],
];
