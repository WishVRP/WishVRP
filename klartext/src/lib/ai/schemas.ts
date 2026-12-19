import { z } from "zod";

/** Kostenlose Kurzeinschätzung – für alle Produkte identisch strukturiert */
export const PreviewSchema = z.object({
  insufficientInput: z
    .boolean()
    .describe("true, wenn die Angaben zu knapp oder unklar für eine seriöse Einschätzung sind"),
  firstInsight: z.string().describe("Eine erste, konkrete Erkenntnis, 1–2 Sätze, mit Bezug auf die Angaben"),
  summary: z.string().describe("Kurze Zusammenfassung der Situation, 2–4 Sätze"),
  patterns: z.array(z.string()).describe("2–3 bereits erkennbare Muster oder Auffälligkeiten, je ein Satz"),
  openQuestions: z.array(z.string()).describe("1–3 Punkte, die die vollständige Analyse genauer untersuchen würde"),
  safetyNote: z.string().nullable().describe("Nur bei Hinweisen auf Gefahr oder Krise: Hinweis auf Hilfsangebote, sonst null"),
});
export type Preview = z.infer<typeof PreviewSchema>;

export const ReportSchema = z.object({
  title: z.string().describe("Persönlicher Titel der Analyse, max. 80 Zeichen"),
  summary: z.string().describe("Zusammenfassung in 3–6 Sätzen"),
  sections: z
    .array(
      z.object({
        heading: z.string(),
        body: z.string().describe("Fließtext, 1–4 Absätze, durch Leerzeilen getrennt"),
        bullets: z.array(z.string()).describe("0–6 Stichpunkte"),
      }),
    )
    .describe("Die vorgegebenen Abschnitte in der vorgegebenen Reihenfolge"),
  perspectives: z
    .array(z.object({ label: z.string(), text: z.string() }))
    .describe("2–4 alternative Interpretationen oder Sichtweisen"),
  nextSteps: z.array(z.string()).describe("3–7 konkrete nächste Schritte"),
  replySuggestions: z
    .array(z.object({ style: z.enum(["locker", "direkt", "einfuehlsam"]), text: z.string() }))
    .describe("Genau drei Antwortvorschläge, wenn gefordert, sonst leeres Array"),
  uncertainty: z.string().describe("Was die Analyse nicht wissen kann und wo sie unsicher ist"),
  safetyNote: z.string().nullable().describe("Nur bei Hinweisen auf Gefahr oder Krise, sonst null"),
});
export type Report = z.infer<typeof ReportSchema>;

/** Antwort auf eine bezahlte Nachfrage zum fertigen Bericht */
export const FollowupSchema = z.object({
  answer: z.string().describe("Antwort auf die Nachfrage, 2–5 kurze Absätze, durch Leerzeilen getrennt"),
  nextSteps: z.array(z.string()).describe("0–4 konkrete nächste Schritte, passend zur Frage"),
  limits: z.string().describe("Ein Satz dazu, was diese Antwort nicht wissen kann"),
  safetyNote: z.string().nullable().describe("Nur bei Hinweisen auf Gefahr oder Krise, sonst null"),
});
export type FollowupAnswer = z.infer<typeof FollowupSchema>;
