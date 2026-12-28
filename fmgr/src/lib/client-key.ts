import "server-only";
import { createHmac, randomBytes } from "node:crypto";
/** Flüchtiger Schlüssel für Mengenbegrenzung: täglich anderer Wert, keine gespeicherte IP-Adresse. */
const secret = process.env.AUTH_SECRET || randomBytes(32).toString("hex");
export function clientKey(headers: Headers): string {
  // Der eigene Reverse Proxy hängt die echte Adresse zuletzt an. Frühere Einträge kann ein Absender frei erfinden.
  const ip = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "direkt";
  return createHmac("sha256", secret).update(`${new Date().toISOString().slice(0, 10)}|${ip}`).digest("base64url").slice(0, 22);
}
export const sameOrigin = (h: Headers) => { const o = h.get("origin"); try { return !!o && new URL(o).host === (h.get("x-forwarded-host") ?? h.get("host")); } catch { return false; } };
