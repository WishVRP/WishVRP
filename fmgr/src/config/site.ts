/** Zentrale Betreiber- und Betriebskonfiguration. Leere Werte bleiben leer: nichts wird erfunden. */
const env = (k: string) => (process.env[k] ?? "").trim();

export type TaxMode = "netto" | "brutto" | "kleinunternehmer";
export type SiteMode = "lokal" | "staging" | "live";

export const site = {
  name: "FMGR",
  claim: "Webdesign · SEO · GEO",
  mode: (env("SITE_MODE") || "lokal") as SiteMode,
  url: (env("SITE_URL") || "http://localhost:3000").replace(/\/+$/, ""),
  trustLine: "Websites, SEO und GEO zum einmaligen Festpreis. Sie wissen vorher, was Sie bekommen.",
  /** Vom Inhaber bestätigt: Geschäftsbezeichnung, Name und Rechtsform. Alles andere bleibt leer, bis es eingetragen wird. */
  operator: {
    legalName: env("OPERATOR_NAME") || "FMGR Consulting",
    represented: env("OPERATOR_REPRESENTED_BY") || "Jeremy Monka",
    legalForm: env("OPERATOR_LEGAL_FORM") || "Einzelunternehmen",
    street: env("OPERATOR_STREET"),
    city: env("OPERATOR_CITY"),
    email: env("OPERATOR_EMAIL"),
    phone: env("OPERATOR_PHONE"),
    whatsapp: env("OPERATOR_WHATSAPP"),
    taxNumber: env("OPERATOR_TAX_NUMBER"),
    vatId: env("OPERATOR_VAT_ID"),
    hosting: env("OPERATOR_HOSTING"),
    logDays: env("OPERATOR_LOG_DAYS"),
  },
  approvals: {
    prices: env("APPROVED_PRICES") === "true",
    privacy: env("APPROVED_PRIVACY") === "true",
    imprint: env("APPROVED_IMPRINT") === "true",
    terms: env("APPROVED_TERMS") === "true",
  },
  /** Steuerliche Preisdarstellung, zentral für Website, Angebote, PDF und E-Mails. Vorgabe laut Inhaber: Kleinunternehmer. */
  taxMode: (["netto", "brutto", "kleinunternehmer"].includes(env("TAX_MODE")) ? env("TAX_MODE") : "kleinunternehmer") as TaxMode,
  features: {
    urlCheck: env("CHECKER_ENABLED") === "true",
    pageSpeed: env("PAGESPEED_API_KEY") !== "",
    /** Rückruf erst anbieten, wenn jemand ihn auch übernimmt */
    callback: env("CONTACT_CALLBACK") === "true",
    funnel: env("MEASURE_FUNNEL") === "true",
  },
} as const;

export const isIndexable = site.mode === "live";
export const abs = (path: string) => `${site.url}${path}`;

export const taxNote = {
  netto: "Alle Preise zuzüglich gesetzlicher Umsatzsteuer.",
  brutto: "Alle Preise inklusive gesetzlicher Umsatzsteuer.",
  kleinunternehmer: "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
}[site.taxMode];

/** Was vor einem Livebetrieb fehlt. Genutzt von scripts/golive.ts und vom internen Bereich. */
export function goLiveGaps(o: { legalName: string; street: string; city: string; email: string; hosting: string } = site.operator): string[] {
  const gaps: string[] = [];
  if (!/^https:\/\//.test(site.url)) gaps.push("SITE_URL: verifizierte Domain mit https fehlt");
  if (!o.legalName || !o.street || !o.city) gaps.push("Betreiberangaben (OPERATOR_NAME, _STREET, _CITY) fehlen");
  if (!o.email) gaps.push("E-Mail-Adresse des Betreibers (OPERATOR_EMAIL) fehlt");
  if (!o.hosting) gaps.push("Hosting-Anbieter für die Datenschutzhinweise (OPERATOR_HOSTING) fehlt");
  if (!site.approvals.prices) gaps.push("Preisfreigabe (APPROVED_PRICES) fehlt");
  if (!site.approvals.privacy) gaps.push("Datenschutzprüfung (APPROVED_PRIVACY) fehlt");
  if (!site.approvals.terms) gaps.push("AGB-Prüfung (APPROVED_TERMS) fehlt");
  if (!site.approvals.imprint) gaps.push("Impressumsprüfung (APPROVED_IMPRINT) fehlt");
  if (env("MAIL_TRANSPORT") !== "smtp" || !env("SMTP_HOST") || !env("MAIL_FROM")) gaps.push("Mailversand (SMTP, MAIL_FROM) ist nicht eingerichtet");
  if (env("AUTH_SECRET").length < 32) gaps.push("AUTH_SECRET fehlt oder ist zu kurz");
  return gaps;
}
