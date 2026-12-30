import { z } from "zod";
import { ulbrich } from "./case-ulbrich";
/**
 * Referenzen aus dem internen Bereich. Jede braucht Freigabe des Kunden und eine Quelle für ihre Zahlen.
 * Die Messermanufaktur Ulbrich hat eine eigene, ausführlich gestaltete Seite und liegt im Code.
 */
export const referenzSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Kurzname nur mit Kleinbuchstaben, Ziffern und Bindestrichen"),
  name: z.string().min(2, "Name fehlt"), website: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Website mit https:// angeben" })]),
  titel: z.string().min(10, "Überschrift fehlt"), text: z.string().min(80, "Bitte mindestens 80 Zeichen zur Ausgangslage schreiben"),
  massnahmen: z.array(z.string()).min(1, "Mindestens eine dokumentierte Maßnahme"),
  /** Vergleichswerte sind freiwillig. Wenn vorhanden, dann vollständig mit Zeiträumen und Quelle. */
  werte: z.object({ kennzahl: z.string().min(3), vorherZeit: z.string().min(5), nachherZeit: z.string().min(5), vorher: z.number().int().nonnegative(), nachher: z.number().int().nonnegative(), quelle: z.string().min(5) }).nullable(),
  freigabe: z.string().min(5, "Bitte festhalten, wer wann zugestimmt hat"), sichtbar: z.boolean(),
});
export type Referenz = z.infer<typeof referenzSchema>;
export const ULBRICH = ulbrich.path.split("/").at(-2)!;
