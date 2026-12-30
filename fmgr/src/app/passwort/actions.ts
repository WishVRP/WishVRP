"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { clientKey } from "@/lib/client-key";
import { tooMany } from "@/lib/limits";
import { passwortSetzen, resetAnfordern, zugangAnfordern } from "@/lib/zugang";
export type KontoState = { ok?: boolean; error?: string; email?: string };
async function anfordern(f: FormData, tun: (email: string) => Promise<unknown>): Promise<KontoState> {
  const roh = String(f.get("email") ?? "").trim(), p = z.email().max(254).safeParse(roh);
  if (!p.success) return { error: "Bitte prüfen Sie Ihre E-Mail-Adresse.", email: roh };
  try { if (await tooMany(`konto:${clientKey(await headers())}`, 6, 60)) return { error: "Zu viele Versuche. Bitte warten Sie eine Stunde.", email: roh }; } catch { return { error: "Das ist gerade nicht möglich. Bitte versuchen Sie es in einigen Minuten erneut.", email: roh }; }
  // Erst nach der Antwort: Weder Text noch Dauer verraten, ob es die Adresse gibt. Je Adresse höchstens drei Nachrichten am Tag.
  after(async () => { try { const h = createHash("sha256").update(p.data.toLowerCase()).digest("hex").slice(0, 24); if (!(await tooMany(`konto-an:${h}`, 3, 1440))) await tun(p.data); } catch { console.error("Kontonachricht konnte nicht erstellt werden"); } });
  return { ok: true };
}
export const passwortVergessen = async (_: KontoState, f: FormData) => anfordern(f, resetAnfordern);
export const zugangEinrichten = async (_: KontoState, f: FormData) => anfordern(f, zugangAnfordern);
export async function passwortNeu(token: string, _: KontoState, f: FormData): Promise<KontoState> {
  const a = String(f.get("p1") ?? "");
  if (a.length < 12 || a.length > 128) return { error: "Das Passwort braucht mindestens 12 Zeichen." };
  if (a !== String(f.get("p2") ?? "")) return { error: "Die beiden Passwörter stimmen nicht überein." };
  if (await tooMany(`passwort:${clientKey(await headers())}`, 10, 60)) return { error: "Zu viele Versuche. Bitte warten Sie eine Stunde." };
  if (!(await passwortSetzen(token, a))) return { error: "Dieser Link ist abgelaufen oder wurde schon genutzt. Bitte fordern Sie einen neuen an." };
  redirect("/anmelden/?neu=1");
}
