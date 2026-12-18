import type { Answers, Question } from "@/products/types";

export const DEFAULT_MAX_TEXT = 4000;

export function validateAnswers(questions: Question[], raw: unknown): { answers: Answers; errors: Record<string, string> } {
  const answers: Answers = {};
  const errors: Record<string, string> = {};
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  for (const q of questions) {
    if (q.type === "image") continue;
    const v = input[q.id];
    const empty = v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
    if (empty) {
      if (q.required) errors[q.id] = "Bitte beantworte diese Frage.";
      continue;
    }
    switch (q.type) {
      case "text":
      case "longtext": {
        if (typeof v !== "string") {
          errors[q.id] = "Ungültige Eingabe.";
          break;
        }
        const t = v.trim();
        const max = q.maxLength ?? DEFAULT_MAX_TEXT;
        if (t.length > max) errors[q.id] = `Bitte höchstens ${max} Zeichen.`;
        else if (q.required && t.length < 3) errors[q.id] = "Bitte etwas ausführlicher.";
        else answers[q.id] = t;
        break;
      }
      case "single":
        if (typeof v !== "string" || !(q.options ?? []).includes(v)) errors[q.id] = "Bitte wähle eine Option.";
        else answers[q.id] = v;
        break;
      case "multi": {
        const arr = Array.isArray(v) ? v : [v];
        if (!arr.every((x) => typeof x === "string" && (q.options ?? []).includes(x))) errors[q.id] = "Ungültige Auswahl.";
        else answers[q.id] = arr as string[];
        break;
      }
      case "scale": {
        const n = Number(v);
        if (!Number.isInteger(n) || n < 1 || n > 5) errors[q.id] = "Bitte wähle einen Wert von 1 bis 5.";
        else answers[q.id] = n;
        break;
      }
    }
  }
  return { answers, errors };
}

const MAGIC: Array<{ type: "image/jpeg" | "image/png" | "image/webp"; check: (b: Uint8Array) => boolean }> = [
  { type: "image/jpeg", check: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", check: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  {
    type: "image/webp",
    check: (b) => b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50,
  },
];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Prüft den tatsächlichen Dateiinhalt (Magic Bytes), nicht nur Endung oder MIME-Angabe. */
export function sniffImage(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  for (const m of MAGIC) if (bytes.length > 12 && m.check(bytes)) return m.type;
  return null;
}
