// Crawlt den laufenden eigenen Stand und prüft Links, Metadaten, strukturierte Daten, Bilder, Sitemap und Texte.
// Aufruf: npm run crawl [-- http://localhost:3000]
import { DomUtils, parseDocument } from "htmlparser2";
const base = new URL(process.argv[2] ?? "http://localhost:3000");
if (!["localhost", "127.0.0.1"].includes(base.hostname)) { console.error("Der Crawler prüft nur den eigenen lokalen Stand."); process.exit(1); }
const err = [], pages = new Map(), assets = new Set(), anchors = [], queue = ["/"], inbound = new Map();
const all = (d, n) => DomUtils.getElementsByTagName(n, d, true), at = (e, a) => e?.attribs?.[a], text = (e) => (e ? DomUtils.textContent(e).replace(/\s+/g, " ").trim() : "");
const VERBOTEN = [/garantier(t|en|te)\b(?!.{0,40}(keine|nicht))/i, /auf (seite|platz|position) (1|eins)\b/i, /nummer (1|eins) bei google/i, /sie verlieren (jeden|pro) monat/i, /1\.?567 ?%/, /lorem ipsum|\bTODO\b|\bXXX\b/, /amortisiert sich/i];
const PREISE = new Set(["249", "499", "899", "29", "29,00", "27,55", "24,65", "58,00", "87,00", "116,00", "145,00", "165,30", "192,85", "220,40", "247,95", "275,50", "303,05", "295,80", "7,25", "0,00"]);
while (queue.length) {
  await Promise.all(queue.splice(0, 6).map(async (p) => {
    if (pages.has(p)) return;
    pages.set(p, null);
    const r = await fetch(new URL(p, base), { redirect: "manual" });
    if (r.status >= 300 && r.status < 400) return err.push(`${p}: interner Link führt über Weiterleitung nach ${r.headers.get("location")}`);
    if (r.status !== 200) return err.push(`${p}: Status ${r.status}`);
    if (!(r.headers.get("content-type") ?? "").includes("html")) return;
    const html = await r.text(), d = parseDocument(html), main = all(d, "main")[0] ?? d;
    const metas = all(d, "meta"), m = (k) => at(metas.find((x) => at(x, "name") === k || at(x, "property") === k), "content") ?? "";
    const title = text(all(DomUtils.getElementsByTagName("head", d, true)[0] ?? d, "title")[0]), h1 = all(d, "h1").map(text), canon = all(d, "link").filter((l) => at(l, "rel") === "canonical").map((l) => at(l, "href"));
    pages.set(p, { title, desc: m("description"), h1, canon, robots: m("robots") });
    if (!title) err.push(`${p}: kein Titel`); if (h1.length !== 1 || !h1[0]) err.push(`${p}: ${h1.length} H1`);
    if (!/^\/(anmelden|portal|intern|passwort|zugang)/.test(p)) { if (!m("description")) err.push(`${p}: keine Beschreibung`); if (canon.length !== 1 || new URL(canon[0]).pathname !== p) err.push(`${p}: Canonical ${canon.join(", ") || "fehlt"}`); if (!m("og:image")) err.push(`${p}: kein Vorschaubild`); else assets.add(new URL(m("og:image")).pathname + new URL(m("og:image")).search); }
    if (!at(all(d, "html")[0], "lang")) err.push(`${p}: Sprache fehlt`);
    for (const s of all(d, "script").filter((x) => at(x, "type") === "application/ld+json")) { try { const j = JSON.parse(DomUtils.textContent(s)); if (!j["@context"]) err.push(`${p}: JSON-LD ohne Kontext`); if (/aggregateRating|"Review"|LocalBusiness/.test(JSON.stringify(j))) err.push(`${p}: ungeprüfte Angaben in JSON-LD`); if (/null|undefined|""/.test(JSON.stringify(j))) err.push(`${p}: leere Felder in JSON-LD`); } catch { err.push(`${p}: JSON-LD ungültig`); } }
    let last = 0; for (const h of DomUtils.findAll((e) => /^h[1-6]$/.test(e.name), main.children)) { const l = Number(h.name[1]); if (last && l > last + 1) err.push(`${p}: Überschrift springt von H${last} auf H${l} („${text(h).slice(0, 40)}“)`); last = l; }
    for (const i of all(d, "img")) { if (at(i, "alt") === undefined) err.push(`${p}: Bild ohne Alt ${at(i, "src")}`); const s = at(i, "src"); if (s?.startsWith("/")) assets.add(s); }
    const ids = new Set(DomUtils.findAll((e) => !!e.attribs?.id, d.children).map((e) => e.attribs.id)); pages.get(p).ids = ids;
    for (const a of all(d, "a")) { const h = at(a, "href"); if (!h) { err.push(`${p}: Link ohne Ziel`); continue; } if (!text(a) && !at(a, "aria-label") && !all(a, "img").length) err.push(`${p}: Link ohne Text ${h}`); if (/^(mailto|tel):/.test(h)) continue; const u = new URL(h, new URL(p, base)); if (u.origin !== base.origin) continue; if (u.hash) anchors.push([p, u.pathname, decodeURIComponent(u.hash.slice(1))]); if (u.pathname !== p) inbound.set(u.pathname, (inbound.get(u.pathname) ?? 0) + (main === d || DomUtils.findOne((e) => e === a, main.children) ? 1 : 0)); if (!/^\/portal\/dokument|^\/api\//.test(u.pathname) && !pages.has(u.pathname)) queue.push(u.pathname); }
    for (const f of all(d, "form")) { const t = at(f, "action"); if (t && t.startsWith("http")) err.push(`${p}: Formular sendet nach ${t}`); }
    const sicht = [title, m("description"), text(DomUtils.getElementsByTagName("body", d, true)[0]).replace(/\s+/g, " ")];
    const roh = DomUtils.findAll((e) => ["script", "style"].includes(e.name), d.children); roh.forEach((e) => DomUtils.removeElement(e)); sicht[2] = DomUtils.textContent(all(d, "body")[0] ?? d).replace(/\s+/g, " ");
    for (const s of sicht) for (const v of VERBOTEN) { const x = v.exec(s); if (x && !/niemand|nicht|misstrauisch|kann mir|Wir wollen auf/i.test(s.slice(Math.max(0, x.index - 90), x.index + 90))) err.push(`${p}: prüfen: „${s.slice(Math.max(0, x.index - 40), x.index + 60)}“`); }
    // Der Kostenvergleich rechnet mit Beispielwerten, die Besucher ändern. Er wird in tests/unit geprüft.
    const kv = DomUtils.findOne((e) => e.attribs?.id === "kostenvergleich", d.children); if (kv) { DomUtils.removeElement(kv); sicht[2] = DomUtils.textContent(all(d, "body")[0] ?? d).replace(/\s+/g, " "); }
    if (/^\/(preise|leistungen|seo-geo-optimierung|webdesign|support|projektanfrage)?\/?$/.test(p)) for (const x of sicht[2].matchAll(/(\d[\d.,]*)[ \u00a0]?€/g)) if (!PREISE.has(x[1])) err.push(`${p}: unbekannter Preis ${x[0]}`);
    if (/@(?!context|type|id)[a-z0-9-]+\.(de|com)\b/i.test(sicht[2]) && !/hallo@|example/.test(sicht[2])) err.push(`${p}: E-Mail-Adresse im Text, bitte prüfen`);
  }));
}
for (const [f, p, id] of anchors) { const g = pages.get(p); if (g?.ids && !g.ids.has(id)) err.push(`${f}: Sprungziel ${p}#${id} fehlt`); }
for (const k of ["title", "desc"]) { const s = new Map(); for (const [p, v] of pages) { if (!v || !v[k]) continue; if (s.has(v[k])) err.push(`${p}: ${k} wie ${s.get(v[k])}`); s.set(v[k], p); } }
await Promise.all([...assets].map(async (a) => { const r = await fetch(new URL(a, base)); if (!r.ok || !(r.headers.get("content-type") ?? "").startsWith("image/")) err.push(`Bild ${a}: ${r.status}`); await r.arrayBuffer(); }));
const loc = (t) => [...t.matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => new URL(x[1]).pathname);
const maps = loc(await (await fetch(new URL("/sitemap.xml", base))).text()), listed = [];
for (const m of maps) listed.push(...loc(await (await fetch(new URL(m, base))).text()));
for (const p of listed) { if (!pages.get(p)) err.push(`Sitemap nennt ${p}, aber kein Link führt dorthin`); if ((inbound.get(p) ?? 0) < 1 && p !== "/") err.push(`${p}: kein Link aus dem Inhalt anderer Seiten`); }
for (const [p] of pages) if (/^\/(wissen|branchen|tools|leistungen|preise)/.test(p) && !listed.includes(p)) err.push(`${p}: fehlt in der Sitemap`);
const nf = await fetch(new URL("/gibt-es-nicht/", base)); if (nf.status !== 404) err.push(`404-Seite antwortet mit ${nf.status}`);
const slash = await fetch(new URL("/preise", base), { redirect: "manual" }); if (![301, 308].includes(slash.status)) err.push(`/preise ohne Schrägstrich antwortet mit ${slash.status}`);
for (const p of ["/intern/", "/portal/"]) { const r = await fetch(new URL(p, base), { redirect: "manual" }); if (r.status === 200) err.push(`${p} ist ohne Anmeldung erreichbar`); if (!/noindex/.test(r.headers.get("x-robots-tag") ?? "")) err.push(`${p}: noindex fehlt`); }
console.log(`${pages.size} Seiten, ${listed.length} in ${maps.length} Sitemaps, ${assets.size} Bilder, ${anchors.length} Sprungmarken`);
err.sort().forEach((e) => console.log("- " + e)); console.log(err.length ? `${err.length} Hinweise` : "Keine Fehler"); process.exit(err.length ? 1 : 0);
