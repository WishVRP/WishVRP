/** Löschfristen – dokumentiert in docs/datenschutz-technik.md */
export const RETENTION = {
  /** Nicht gekaufte Analysen (inkl. Eingaben und Vorschau) */
  unpaidHours: 72,
  /** Gekaufte Berichte von Gästen */
  guestReportDays: 90,
  /** Gekaufte Berichte mit Konto (bis zur Löschung durch Nutzer, höchstens) */
  accountReportDays: 365,
  /** E-Mail-Adresse in Bestellungen (Belegdaten selbst: gesetzliche Aufbewahrung) */
  orderEmailDays: 90,
  /** Technische KI-Protokolle (ohne Inhalte) */
  aiCallDays: 180,
  /** Seitenaufrufe (ohne personenbezogene Daten) */
  pageViewDays: 400,
  /** Abgelaufene Sitzungen, Reset-Tokens, Rate-Limits */
  housekeepingHours: 24,
} as const;

export const hours = (h: number) => new Date(Date.now() + h * 3600_000);
export const days = (d: number) => hours(d * 24);
