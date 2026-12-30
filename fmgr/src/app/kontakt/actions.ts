"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { clientKey } from "@/lib/client-key";
import { count, tooMany } from "@/lib/limits";
import { sendMail } from "@/lib/mail";
export type ContactState = { ok?: string; error?: string; errors: Record<string, string>; values: Record<string, string> };
const schema = z.object({
  name: z.string().trim().max(200).refine((s) => s.length >= 2 && !/[\r\n]/.test(s), { error: "Bitte geben Sie Ihren Namen an." }),
  email: z.email({ error: "Bitte prüfen Sie Ihre E-Mail-Adresse." }).max(254),
  text: z.string().trim().max(4000).refine((s) => s.length >= 10, { error: "Bitte schreiben Sie kurz, worum es geht." }),
  phone: z.string().trim().max(40).refine((s) => !s || /^[+\d][\d\s()/.-]{5,}$/.test(s), { error: "Bitte prüfen Sie die Telefonnummer." }),
  privacy: z.literal("ja", { error: "Bitte bestätigen Sie, dass Sie die Datenschutzhinweise gelesen haben." }),
});
export async function sendContact(_: ContactState, f: FormData): Promise<ContactState> {
  const values = { name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), text: String(f.get("text") ?? ""), phone: String(f.get("phone") ?? ""), privacy: String(f.get("privacy") ?? "") };
  if (f.get("website_bestaetigen")) return { errors: {}, values, error: "Die Nachricht konnte nicht angenommen werden. Bitte laden Sie die Seite neu." };
  const p = schema.safeParse(values);
  if (!p.success) { const errors: Record<string, string> = {}; for (const i of p.error.issues) errors[String(i.path[0])] ??= i.message; return { errors, values }; }
  try {
    if (await tooMany(`kontakt:${clientKey(await headers())}`, 5, 60)) return { errors: {}, values, error: "Von diesem Anschluss kamen gerade mehrere Nachrichten. Bitte versuchen Sie es in einer Stunde erneut." };
    const s = await sendMail({ to: process.env.MAIL_TO || "testpostfach@localhost", replyTo: p.data.email, subject: p.data.phone ? "Rückrufwunsch über die Website" : "Nachricht über die Website", text: `${p.data.name}\n${p.data.email}${p.data.phone ? `\nRückruf: ${p.data.phone}` : ""}\n\n${p.data.text}` });
    await count("kontakt");
    return { errors: {}, values: {}, ok: s === "gesendet" ? "Ihre Nachricht ist angekommen. Wir antworten an die angegebene Adresse." : s === "testpostfach" ? "Testbetrieb: Ihre Nachricht liegt im internen Testpostfach. Es wurde keine E-Mail verschickt." : "Ihre Nachricht ist gespeichert. Die Weiterleitung per E-Mail hat nicht geklappt, wir sehen sie im internen Postausgang." };
  } catch { console.error("Kontaktnachricht konnte nicht gespeichert werden"); return { errors: {}, values, error: "Ihre Nachricht wurde nicht gespeichert. Der Fehler liegt bei uns. Bitte versuchen Sie es in einigen Minuten erneut." }; }
}
