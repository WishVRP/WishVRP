import { NextResponse, type NextRequest } from "next/server";
const mode = process.env.SITE_MODE || "lokal", dev = process.env.NODE_ENV === "development";

/** Sicherheitskopfzeilen, Schutz der Staging-Umgebung, Ausschluss von der Indexierung außerhalb des Livebetriebs. */
export function proxy(req: NextRequest) {
  if (mode === "staging") {
    const want = `${process.env.STAGING_USER}:${process.env.STAGING_PASSWORD}`;
    let got = "";
    try { got = atob((req.headers.get("authorization") ?? "").replace(/^Basic /, "")); } catch { /* ungültig */ }
    if (!process.env.STAGING_PASSWORD || got !== want) return new NextResponse("Geschützt", { status: 401, headers: { "www-authenticate": 'Basic realm="Staging"', "x-robots-tag": "noindex, nofollow" } });
  }
  const p = req.nextUrl.pathname;
  const privat = /^\/(intern|portal|anmelden|zugang|passwort|sicherheit|einladung|angebot|einwilligung)(\/|$)/.test(p);
  const nonce = privat ? btoa(crypto.randomUUID()) : "";
  // Statische Seiten brauchen Inline-Skripte des Frameworks; private Seiten entstehen je Aufruf und erhalten eine Einmalkennung.
  const script = `'self' ${privat ? `'nonce-${nonce}' 'strict-dynamic'` : "'unsafe-inline'"}${dev ? " 'unsafe-eval'" : ""}`;
  const csp = `default-src 'self'; script-src ${script}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'${dev ? " ws:" : ""}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
  const h = new Headers(req.headers);
  if (privat) { h.set("x-nonce", nonce); h.set("content-security-policy", csp); }
  // Der eigene Reverse Proxy hängt die echte Adresse zuletzt an. Ein vom Absender gesetztes x-real-ip wird immer überschrieben.
  const ip = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  if (ip) h.set("x-real-ip", ip); else h.delete("x-real-ip");
  const r = NextResponse.next({ request: { headers: h } });
  const set: Record<string, string> = { "content-security-policy": csp, "x-content-type-options": "nosniff", "referrer-policy": privat ? "no-referrer" : "strict-origin-when-cross-origin", "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-frame-options": "DENY" };
  if (process.env.SITE_URL?.startsWith("https://")) set["strict-transport-security"] = "max-age=31536000";
  if (mode !== "live" || privat) set["x-robots-tag"] = "noindex, nofollow";
  if (privat) set["cache-control"] = "private, no-store";
  for (const [k, v] of Object.entries(set)) r.headers.set(k, v);
  return r;
}
export const config = { matcher: ["/((?!_next/static|_next/image|lupe/|marke/|entwuerfe/|favicon.ico).*)"] };
