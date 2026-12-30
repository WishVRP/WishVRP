import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import type { Report } from "./check/types";
/** Der Server unterschreibt jeden Bericht. PDF und E-Mail entstehen nur aus Berichten mit gültiger Unterschrift, nie aus fremden Texten. Gespeichert wird nichts. */
const sign = (s: string) => createHmac("sha256", process.env.AUTH_SECRET || "nur-lokal").update(`bericht:${s}`).digest("base64url");
const Z = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const analyseId = () => `CH-${Array.from({ length: 8 }, () => Z[randomInt(Z.length)]).join("")}`;
export function unterschreiben(r: Report): Report {
  const b = { ...r, id: r.id ?? analyseId(), siegel: undefined };
  return { ...b, siegel: sign(JSON.stringify(b)) };
}
/** Prüft Unterschrift und Alter. null: verändert, zu alt oder nicht lesbar. */
export function pruefeSiegel(json: string, maxMs = 2 * 3600_000): Report | null {
  if (json.length > 200_000) return null;
  try {
    const { siegel, ...b } = JSON.parse(json) as Report;
    if (typeof siegel !== "string") return null;
    const x = Buffer.from(sign(JSON.stringify(b))), y = Buffer.from(siegel);
    if (x.length !== y.length || !timingSafeEqual(x, y)) return null;
    return Date.now() - Date.parse(b.checkedAt) > maxMs ? null : (b as Report);
  } catch { return null; }
}
