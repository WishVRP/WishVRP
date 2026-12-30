import { site } from "./site";
/** Interne Checkliste. „liegt vor“ heißt: Angabe eingetragen oder Freigabe gesetzt. Eine Rechtsprüfung ersetzt sie nicht. */
type O = Record<"legalName" | "represented" | "legalForm" | "street" | "city" | "email" | "phone" | "taxNumber" | "vatId" | "hosting" | "logDays", string>;
export const rechtsliste = (o: O): { was: string; ok: boolean; hinweis: string }[] => [
  { was: "Geschäftsbezeichnung, Inhaber, Rechtsform", ok: !!(o.legalName && o.represented && o.legalForm), hinweis: "Vom Inhaber genannt. Mit der Gewerbeanmeldung abgleichen." },
  { was: "Ladungsfähige Anschrift", ok: !!(o.street && o.city), hinweis: "Pflicht im Impressum und auf Rechnungen." },
  { was: "E-Mail-Adresse", ok: !!o.email, hinweis: "Pflicht im Impressum." },
  { was: "Telefon oder ein zweiter schneller Kontaktweg", ok: !!o.phone, hinweis: "Fachlich klären, welcher Weg genügt." },
  { was: "Steuernummer oder Umsatzsteuer-ID", ok: !!(o.taxNumber || o.vatId), hinweis: "Nötig auf Rechnungen. Die Steuernummer erscheint nicht auf der Website." },
  { was: "Kleinunternehmerregelung nach § 19 UStG", ok: site.approvals.prices, hinweis: "Mit der Steuerberatung bestätigen, dann APPROVED_PRICES setzen." },
  { was: "Hosting-Anbieter und Protokollfrist", ok: !!(o.hosting && o.logDays), hinweis: "Dazu ein Vertrag zur Auftragsverarbeitung mit dem Anbieter." },
  { was: "Vertrag zur Auftragsverarbeitung mit dem Mailanbieter", ok: false, hinweis: "Lässt sich nicht automatisch prüfen. Bleibt als Erinnerung stehen." },
  { was: "Impressum geprüft", ok: site.approvals.imprint, hinweis: "APPROVED_IMPRINT" },
  { was: "Datenschutzhinweise geprüft", ok: site.approvals.privacy, hinweis: "Rechtsgrundlagen, Fristen und Aufsichtsbehörde ergänzen lassen. APPROVED_PRIVACY" },
  { was: "AGB geprüft", ok: site.approvals.terms, hinweis: "Zahlung, Abnahme, Haftung und Nutzungsrechte fehlen noch. APPROVED_TERMS" },
];
