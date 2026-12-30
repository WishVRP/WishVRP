"use server";
import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { z } from "zod";
import { clientKey } from "@/lib/client-key";
import { einwilligungAnfragen } from "@/lib/einwilligung";
import { tooMany } from "@/lib/limits";
import { sendMail } from "@/lib/mail";
import { entsiegeln } from "@/lib/siegel";
import { vorlagen } from "@/lib/vorlagen";
export type BerichtState = { ok?: string; error?: string; email?: string };
export async function berichtSenden(_: BerichtState, f: FormData): Promise<BerichtState> {
  const roh = String(f.get("email") ?? "").trim(), email = z.email().max(254).safeParse(roh);
  if (f.get("website_bestaetigen")) return { error: "Das hat nicht geklappt. Bitte laden Sie die Seite neu.", email: roh };
  if (!email.success) return { error: "Bitte prüfen Sie Ihre E-Mail-Adresse.", email: roh };
  const k = entsiegeln(String(f.get("siegel") ?? ""));
  if (!k) return { error: "Der Bericht ist nicht mehr aktuell. Bitte prüfen Sie die Seite noch einmal.", email: roh };
  try {
    const an = createHash("sha256").update(email.data.toLowerCase()).digest("hex").slice(0, 24);
    if ((await tooMany(`bericht:${clientKey(await headers())}`, 5, 60)) || (await tooMany(`bericht-an:${an}`, 3, 1440))) return { error: "Es wurden schon mehrere Berichte angefordert. Bitte versuchen Sie es später erneut.", email: roh };
    const s = await sendMail({ to: email.data, ...vorlagen.berichtCheck({ host: k.host, kurz: [["Gesamt", k.gesamt === null ? "nicht bewertbar" : `${k.gesamt} von 100`], ...k.teil.map(([n, w]): [string, string] => [n, w === null ? "nicht geprüft" : `${w} von 100`])], punkte: k.punkte, stand: new Date(k.zeit).toLocaleDateString("de-DE", { dateStyle: "long", timeZone: "Europe/Berlin" }) }) });
    if (s === "fehler") return { error: "Der Versand hat nicht geklappt. Sie können den Bericht drucken oder als PDF sichern.", email: roh };
    if (f.get("hinweise") === "ja") await einwilligungAnfragen(email.data);
    return { ok: s === "gesendet" ? `Der Bericht ist unterwegs an ${email.data}.` : "Testbetrieb: Der Bericht liegt im internen Testpostfach. Es wurde keine E-Mail verschickt." };
  } catch { console.error("Bericht konnte nicht versendet werden"); return { error: "Der Versand hat nicht geklappt. Bitte versuchen Sie es später erneut.", email: roh }; }
}
