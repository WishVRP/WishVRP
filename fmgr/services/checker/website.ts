import { readPage } from "../../src/lib/check/engine";
import type { SiteFacts } from "../../src/lib/check/types";

/** Grenzen der Stichprobe: höchstens 8 Seiten, 20 Links, 12 Sitemap-Dateien und ein eigenes Zeitbudget. */
export const WEBSITE = { seiten: 8, links: 20, sitemaps: 12, adressen: 20_000, parallel: 3, ms: Number(process.env.CHECKER_SITE_MS || 9000) };
export type Abruf = { status: number; type: string; text: string; url: URL };
/** Ruft eine Adresse mit allen Schutzregeln ab. „kopf“ liest den Inhalt nicht. null: nicht erlaubt oder nicht erreichbar. */
export type Holen = (u: URL, art: "html" | "xml" | "kopf", signal: AbortSignal) => Promise<Abruf | null>;

const DATEI = /\.(jpe?g|png|gif|webp|avif|svg|ico|pdf|docx?|xlsx?|pptx?|zip|rar|7z|gz|mp[34]|mov|webm|css|js|json|xml|txt|ics|vcf|woff2?)$/i;
/** Archive, Suchergebnisse und Systemseiten zählen nicht als Inhaltsseiten. */
const ARCHIV = /\/(tag|tags|schlagwort|author|autor|page|seite|feed|search|suche|suchergebnisse|wp-json|wp-admin|wp-login\.php|warenkorb|cart|checkout|kasse|login|anmelden|mein-konto|my-account|cdn-cgi)(\/|$)|\/\d{4}\/\d{2}(\/\d{2})?\/?$|\/(category|kategorie)\/.+\/page\//i;
const RECHT = /\/(impressum|imprint|datenschutz(erklaerung)?|privacy(-policy)?|agb|widerruf(sbelehrung)?|cookie-?(richtlinie|policy).*)\/?$/i;
export const host = (h: string) => h.replace(/^www\./, "");
/** Einheitliche Schreibweise. null: keine Inhaltsseite. */
export function seitenPfad(u: URL): string | null {
  if (u.search || DATEI.test(u.pathname) || ARCHIV.test(u.pathname)) return null;
  const p = u.pathname.replace(/\/index\.(html?|php)$/i, "/").replace(/\/+$/, "") || "/";
  return RECHT.test(p) ? null : p.toLowerCase();
}
/** Zählt Inhaltsseiten aus Adressen: ohne Dubletten, Parameter, Dateien, Archive und Rechtstexte. */
export function zaehle(urls: Iterable<string>, start: URL) {
  const drin = new Set<string>(); let raus = 0;
  for (const x of urls) { let u: URL; try { u = new URL(x, start); } catch { continue; } if (host(u.hostname) !== host(start.hostname) || !/^https?:$/.test(u.protocol)) continue; const p = seitenPfad(u); if (p) drin.add(p); else raus++; }
  return { pfade: drin, ausgeschlossen: raus };
}
const locs = (x: string) => [...x.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/gi)].map((m) => m[1].replace(/&amp;/g, "&"));

export async function pruefeWebsite(start: URL, html: string, robots: string, holen: Holen, max = WEBSITE): Promise<SiteFacts> {
  const signal = AbortSignal.timeout(max.ms), erste = readPage(html);
  const facts: SiteFacts = { seiten: [{ pfad: start.pathname, titel: erste.titles[0] ?? "", beschreibung: !!erste.descriptions[0], h1: erste.headings.some((h) => h.level === 1 && h.text), noindex: false }], sitemap: "unklar", links: { geprueft: 0, defekt: [] }, groesse: null, unvollstaendig: false };
  const intern = new Map<string, URL>(), gesehen = new Set<string>([start.pathname]);
  const sammle = (links: { href: string }[], basis: URL) => { for (const l of links) { try { const u = new URL(l.href, basis); u.hash = ""; if (/^https?:$/.test(u.protocol) && host(u.hostname) === host(start.hostname) && !u.search && !/\.(zip|exe|dmg)$/i.test(u.pathname) && !/logout|abmelden|loeschen|delete/i.test(u.pathname)) intern.set(u.pathname, intern.get(u.pathname) ?? u); } catch { /* ungültige Adresse */ } } };
  sammle(erste.links, start);

  const karte = async () => {
    const offen: URL[] = [], urls = new Set<string>(); let gelesen = 0, voll = true, ok = false, unklar = false;
    for (const m of robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)) try { offen.push(new URL(m[1], start)); } catch { /* ungültig */ }
    if (!offen.length) offen.push(new URL("/sitemap.xml", start), new URL("/sitemap_index.xml", start));
    const schon = new Set<string>();
    while (offen.length && !signal.aborted) {
      const u = offen.shift()!;
      if (schon.has(u.href) || host(u.hostname) !== host(start.hostname)) continue;
      if (gelesen >= max.sitemaps || urls.size >= max.adressen) { voll = false; break; }
      schon.add(u.href); gelesen++;
      const r = await holen(u, "xml", signal);
      if (!r) { unklar = true; continue; }
      if (r.status !== 200 || !/<(urlset|sitemapindex)[\s>]/i.test(r.text)) { if (r.status >= 500) unklar = true; continue; }
      ok = true;
      if (/<sitemapindex[\s>]/i.test(r.text)) for (const l of locs(r.text)) try { offen.push(new URL(l)); } catch { /* ungültig */ }
      else for (const l of locs(r.text)) { if (urls.size >= max.adressen) break; urls.add(l); }
      if (!/<\/(urlset|sitemapindex)>/i.test(r.text)) voll = false;
      if (!offen.length) break;
      if (/<urlset/i.test(r.text) && u.pathname === "/sitemap.xml") offen.splice(0, offen.length, ...offen.filter((x) => x.pathname !== "/sitemap_index.xml"));
    }
    if (signal.aborted) voll = false;
    facts.sitemap = ok ? "gefunden" : unklar || signal.aborted ? "unklar" : "fehlt";
    if (urls.size) { const z = zaehle(urls, start); if (z.pfade.size) facts.groesse = { zahl: z.pfade.size, basis: "sitemap", sicher: voll && !unklar, ausgeschlossen: z.ausgeschlossen }; }
    if (!voll) facts.unvollstaendig = true;
  };
  const pruefe = async (u: URL, voll: boolean) => {
    const r = await holen(u, voll ? "html" : "kopf", signal);
    if (!r) return;
    facts.links.geprueft++;
    if (r.status === 404 || r.status === 410 || r.status >= 500) { facts.links.defekt.push({ pfad: u.pathname.slice(0, 200), status: r.status }); return; }
    if (!voll || r.status !== 200 || !/html/i.test(r.type) || facts.seiten.some((x) => x.pfad === r.url.pathname)) return;
    const p = readPage(r.text);
    facts.seiten.push({ pfad: r.url.pathname.slice(0, 200), titel: p.titles[0] ?? "", beschreibung: !!p.descriptions[0], h1: p.headings.some((h) => h.level === 1 && h.text), noindex: p.robots.some((x) => /\b(noindex|none)\b/.test(x)) });
    sammle(p.links, r.url);
  };
  const seiten = async () => {
    const lauf = async (wahl: () => [URL, boolean] | null) => Promise.all(Array.from({ length: max.parallel }, async () => { for (let x; !signal.aborted && (x = wahl());) await pruefe(...x); }));
    let n = 0;
    const naechste = (voll: boolean): [URL, boolean] | null => { for (const [p, u] of intern) if (!gesehen.has(p) && (!voll || seitenPfad(u))) { gesehen.add(p); return [u, voll]; } return null; };
    await lauf(() => (n < max.seiten - 1 ? (n++, naechste(true)) : null));
    await lauf(() => (n < max.links ? (n++, naechste(false)) : null));
    if (signal.aborted) facts.unvollstaendig = true;
  };
  await Promise.all([karte(), seiten()]);
  if (!facts.groesse) { const z = zaehle([start.href, ...[...intern.values()].map((u) => u.href)], start); if (z.pfade.size) facts.groesse = { zahl: z.pfade.size, basis: "links", sicher: false, ausgeschlossen: z.ausgeschlossen }; }
  return facts;
}
