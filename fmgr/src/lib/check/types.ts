export type Status = "erfuellt" | "offen" | "manuell" | "unbekannt" | "entfaellt";
export type Group = "Abruf" | "Inhalt" | "Indexierung" | "Links und Bilder" | "Angaben zum Anbieter" | "Technik" | "Weitere Seiten";

export type Finding = {
  id: string;
  group: Group;
  title: string;
  status: Status;
  /** Was wir gefunden haben */
  befund: string;
  /** Wörtlicher Beleg aus der Seite, gekürzt. Immer als Text ausgeben. */
  beleg?: string;
  auswirkung?: string;
  massnahme?: string;
  aufwand?: string;
  gewicht: number;
  /** Bereich der Bewertung. Fehlt er, zählt das Kriterium in keinen Teilwert. */
  kategorie?: Kategorie;
};
export type Kategorie = "seo" | "technik" | "performance" | "mobil" | "ki";
export type Teilwert = { key: Kategorie; name: string; /** 0–100, null: zu wenig prüfbar */ wert: number | null; erfuellt: number; pruefbar: number };
/** Ergebnis der begrenzten Prüfung weiterer Seiten derselben Website. */
export type SiteFacts = {
  /** Geprüfte Seiten einschließlich der eingegebenen */
  seiten: { pfad: string; titel: string; beschreibung: boolean; h1: boolean; noindex: boolean }[];
  sitemap: "gefunden" | "fehlt" | "unklar";
  links: { geprueft: number; defekt: { pfad: string; status: number }[] };
  groesse: { zahl: number; basis: "sitemap" | "links"; sicher: boolean; ausgeschlossen: number } | null;
  /** Zeit- oder Mengengrenze erreicht */
  unvollstaendig: boolean;
};

export type FetchMeta = {
  mode: "url" | "datei" | "demo";
  /** Ohne Parameter und Zugangsdaten */
  shownUrl: string;
  status?: number;
  https?: boolean;
  redirects?: number;
  xRobots?: string;
  bytes?: number;
  truncated?: boolean;
  /** Zeit bis zur Antwort des Servers bei unserem Abruf */
  antwortMs?: number;
  robots?: { found: boolean; googlebot: boolean; oaiSearch: boolean; perplexity: boolean } | null;
};

export type SpeedResult = { lab: { lcpMs?: number; cls?: number; score?: number } | null; field: { lcpMs?: number; inpMs?: number; cls?: number } | null; fetchedAt: string };

export type Report = {
  version: string;
  checkedAt: string;
  meta: FetchMeta;
  findings: Finding[];
  fulfilled: number;
  checkable: number;
  openChecks: number;
  tasks: Finding[];
  /** Fragen, die keine Software beantworten kann */
  manual: { frage: string; weg: string }[];
  speed?: SpeedResult;
  gesamt: number | null;
  teilwerte: Teilwert[];
  website?: SiteFacts;
  /** Kennung dieser Prüfung, z. B. CH-7K3MPQ2A */
  id?: string;
  /** Unterschrift des Servers für PDF und E-Mail */
  siegel?: string;
};

export type CheckErrorCode =
  | "eingabe" | "ziel" | "dns" | "robots" | "zeit" | "groesse" | "typ" | "status" | "netz" | "limit" | "weiterleitung" | "aus" | "intern";

export type CheckEvent =
  | { type: "schritt"; step: "adresse" | "robots" | "abruf" | "inhalt" | "website" | "auswertung"; /** Tatsächliches Ergebnis des vorigen Schritts */ info?: string }
  | { type: "ergebnis"; report: Report }
  | { type: "fehler"; code: CheckErrorCode; httpStatus?: number };
