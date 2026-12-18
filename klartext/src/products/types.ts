/** Gemeinsame Typen der Analyse-Engine. Fragen werden in der Datenbank gespeichert. */

export type QuestionType = "text" | "longtext" | "single" | "multi" | "scale" | "image";

export interface Question {
  id: string;
  type: QuestionType;
  label: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  /** Für Skalen: Beschriftung links/rechts (1 … 5) */
  scaleLabels?: [string, string];
  maxLength?: number;
  /** Optionaler Abschnitt zur Gliederung des Fragenkatalogs */
  section?: string;
}

export type Answers = Record<string, string | string[] | number>;
