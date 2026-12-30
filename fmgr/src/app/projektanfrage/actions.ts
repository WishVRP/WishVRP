"use server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createInquiry, inquirySchema } from "@/lib/business";
import { clientKey } from "@/lib/client-key";
import { tooMany } from "@/lib/limits";

export type FormState = { errors: Record<string, string>; general?: string; values: Record<string, string> };

export async function submitInquiry(_: FormState, f: FormData): Promise<FormState> {
  const values = Object.fromEntries([...f.entries()].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")));
  // Honigtopf: Menschen sehen dieses Feld nicht. Die Meldung bleibt neutral, es wird nichts vorgetäuscht.
  if (values.website_bestaetigen) return { errors: {}, values, general: "Die Anfrage konnte nicht angenommen werden. Bitte laden Sie die Seite neu." };
  let plan: unknown;
  if (values.plan) { try { plan = JSON.parse(values.plan.slice(0, 6000)); } catch { return { errors: {}, values, general: "Ihre Auswahl ließ sich nicht lesen. Bitte laden Sie die Seite neu, Ihre Angaben bleiben gespeichert." }; } }
  const p = inquirySchema.safeParse({ ...values, plan, offer: plan || values.direkt ? values.offer || "unsicher" : values.offer, company: values.direkt ? values.company || values.name : values.company, key: values.key || randomUUID(), domain: values.domain ?? "" });
  if (!p.success) {
    const errors: Record<string, string> = {};
    for (const i of p.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors, values, general: errors.plan ? "Ihre Auswahl passt nicht mehr zu unseren Leistungen. Bitte gehen Sie einen Schritt zurück." : "Einige Angaben fehlen noch." };
  }
  let ref: string;
  try {
    if (await tooMany(`anfrage:${clientKey(await headers())}`, 5, 60)) return { errors: {}, values, general: "Von diesem Anschluss kamen gerade mehrere Anfragen. Bitte versuchen Sie es in einer Stunde erneut." };
    ref = (await createInquiry(p.data)).ref;
  } catch {
    console.error("Anfrage konnte nicht gespeichert werden");
    return { errors: {}, values, general: "Ihre Anfrage wurde nicht gespeichert. Der Fehler liegt bei uns. Ihre Eingaben stehen noch im Formular, bitte versuchen Sie es in einigen Minuten erneut." };
  }
  redirect(`/projektanfrage/danke/?nr=${ref}`);
}
