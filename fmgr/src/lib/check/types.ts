export type Status = "erfuellt" | "offen" | "manuell" | "unbekannt" | "entfaellt";
export type Group = "Abruf" | "Inhalt" | "Indexierung" | "Links und Bilder" | "Angaben zum Anbieter" | "Technik";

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
};

export type CheckErrorCode =
  | "eingabe" | "ziel" | "dns" | "robots" | "zeit" | "groesse" | "typ" | "status" | "netz" | "limit" | "weiterleitung" | "aus" | "intern";

export type CheckEvent =
  | { type: "schritt"; step: "adresse" | "robots" | "abruf" | "auswertung" }
  | { type: "ergebnis"; report: Report }
  | { type: "fehler"; code: CheckErrorCode; httpStatus?: number };
