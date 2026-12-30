"use server";
import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { z } from "zod";
import { clientKey } from "@/lib/client-key";
import { einwilligungAnfragen } from "@/lib/einwilligung";
import { tooMany } from "@/lib/limits";
import { sendMail } from "@/lib/mail";
import { offene, problem } from "@/lib/check/massnahmen";
import { berichtPdf, pdfName } from "@/lib/pdf-bericht";
import { pruefeSiegel } from "@/lib/siegel";
import { vorlagen } from "@/lib/vorlagen";
export type BerichtState = { ok?: string; error?: string; email?: string };
export async function berichtSenden(_: BerichtState, f: FormData): Promise<BerichtState> {
  const roh = String(f.get("email") ?? "").trim(), email = z.email().max(254).safeParse(roh);
  if (f.get("website_bestaetigen")) return { error: "Das hat nicht geklappt. Bitte laden Sie die Seite neu.", email: roh };
  if (!email.success) return { error: "Bitte prüfen Sie Ihre E-Mail-Adresse.", email: roh };
  const r = pruefeSiegel(String(f.get("bericht") ?? ""));
  if (!r) return { error: "Der Bericht ist nicht mehr aktuell. Bitte prüfen Sie die Seite noch einmal.", email: roh };
  try {
    const an = createHash("sha256").update(email.data.toLowerCase()).digest("hex").slice(0, 24);
    if ((await tooMany(`bericht:${clientKey(await headers())}`, 5, 60)) || (await tooMany(`bericht-an:${an}`, 3, 1440))) return { error: "Es wurden schon mehrere Berichte angefordert. Bitte versuchen Sie es später erneut.", email: roh };
    const s = await sendMail({ to: email.data, ...vorlagen.berichtCheck({ host: new URL(r.meta.shownUrl).host, kurz: [["Gesamt", r.gesamt === null ? "nicht bewertbar" : `${r.gesamt} von 100`], ...r.teilwerte.map((t): [string, string] => [t.name, t.wert === null ? "nicht geprüft" : `${t.wert} von 100`]), ...(r.id ? [["Analyse-ID", r.id] as [string, string]] : [])], punkte: offene(r).slice(0, 6).map((x) => `${problem(x)}: ${x.massnahme ?? x.befund}`), stand: new Date(r.checkedAt).toLocaleDateString("de-DE", { dateStyle: "long", timeZone: "Europe/Berlin" }) }), anhang: { name: pdfName(r), daten: await berichtPdf(r) } });
    if (s === "fehler") return { error: "Der Versand hat nicht geklappt. Sie können den Bericht als PDF herunterladen.", email: roh };
    if (f.get("hinweise") === "ja") await einwilligungAnfragen(email.data);
    return { ok: s === "gesendet" ? `Der Bericht ist unterwegs an ${email.data}.` : "Testbetrieb: Die Nachricht liegt ohne Anhang im internen Testpostfach. Es wurde keine E-Mail verschickt." };
  } catch { console.error("Bericht konnte nicht versendet werden"); return { error: "Der Versand hat nicht geklappt. Bitte versuchen Sie es später erneut.", email: roh }; }
}
