"use server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { BusinessError } from "@/lib/business";
import { clientKey } from "@/lib/client-key";
import { tooMany } from "@/lib/limits";
import { supportAnfragen, supportSchema } from "@/lib/support";
export type SupportState = { ok?: string; error?: string; errors: Record<string, string>; values: Record<string, string> };
export async function supportSenden(_: SupportState, f: FormData): Promise<SupportState> {
  const values = Object.fromEntries([...f.entries()].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")));
  if (values.website_bestaetigen) return { errors: {}, values, error: "Die Anfrage konnte nicht angenommen werden. Bitte laden Sie die Seite neu." };
  if (!values.months || values.months === "0") return { errors: { months: "Bitte wählen Sie eine Laufzeit." }, values };
  const p = supportSchema.safeParse({ ...values, key: values.key || randomUUID() });
  if (!p.success) { const errors: Record<string, string> = {}; for (const i of p.error.issues) errors[String(i.path[0])] ??= i.message; return { errors, values }; }
  try {
    if (await tooMany(`support:${clientKey(await headers())}`, 5, 60)) return { errors: {}, values, error: "Von diesem Anschluss kamen gerade mehrere Anfragen. Bitte versuchen Sie es in einer Stunde erneut." };
    return { errors: {}, values: {}, ok: (await supportAnfragen(p.data)).ref };
  } catch (e) {
    if (e instanceof BusinessError) return { errors: {}, values, error: e.message };
    console.error("Supportanfrage konnte nicht gespeichert werden");
    return { errors: {}, values, error: "Ihre Anfrage wurde nicht gespeichert. Der Fehler liegt bei uns. Bitte versuchen Sie es in einigen Minuten erneut." };
  }
}
