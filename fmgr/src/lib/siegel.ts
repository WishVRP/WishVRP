import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Report } from "./check/types";
/** Kurzfassung eines Berichts, vom Server signiert. So verschickt das Mailformular nur echte Ergebnisse und keine fremden Texte. */
export type Kurzbericht = { host: string; gesamt: number | null; teil: [string, number | null][]; punkte: string[]; zeit: number };
const sign = (s: string) => createHmac("sha256", process.env.AUTH_SECRET || "nur-lokal").update(`bericht:${s}`).digest("base64url");
export function siegeln(r: Report): string {
  const k: Kurzbericht = { host: new URL(r.meta.shownUrl).host, gesamt: r.gesamt, teil: r.teilwerte.map((t) => [t.name, t.wert]), punkte: r.findings.filter((f) => f.status === "offen").sort((a, b) => b.gewicht - a.gewicht).slice(0, 6).map((f) => `${f.title}: ${f.massnahme ?? ""}`), zeit: Date.now() };
  const b = Buffer.from(JSON.stringify(k)).toString("base64url");
  return `${b}.${sign(b)}`;
}
export function entsiegeln(s: string, maxMs = 2 * 3600_000): Kurzbericht | null {
  const [b, m] = s.split(".");
  if (!b || !m || s.length > 8000) return null;
  const x = Buffer.from(sign(b)), y = Buffer.from(m);
  if (x.length !== y.length || !timingSafeEqual(x, y)) return null;
  const k = JSON.parse(Buffer.from(b, "base64url").toString()) as Kurzbericht;
  return Date.now() - k.zeit > maxMs ? null : k;
}
