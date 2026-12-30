// Klickbare Kopie der öffentlichen Seiten ohne Server, zum Ansehen in einer privaten Vorschau.
// Aufruf bei laufendem Stand: node scripts/vorschau.mjs <leerer Zielordner>
// Abgeschaltet sind darin Abruf im Website-Check, Absenden der Formulare und Anmeldung.
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
const ziel = process.argv[2], base = "http://localhost:3000";
if (!ziel) { console.error("Zielordner fehlt."); process.exit(1); }
await mkdir(ziel, { recursive: true });
if ((await readdir(ziel)).length) { console.error("Der Zielordner ist nicht leer."); process.exit(1); }
const datei = (p, q = "") => (p === "/" ? "start" : p.replace(/^\/|\/$/g, "").replaceAll("/", "--")) + (q ? `--${q}` : "") + ".html";
const seiten = new Map(), offen = ["/"], bilder = new Map();

async function bild(roh) {
  const u = roh.replace(/([&?]w=)\d+/, "$11080"); // eine Größe genügt der Vorschau
  if (!bilder.has(u)) bilder.set(u, (async () => {
    const r = await fetch(base + u, { headers: { accept: "image/webp" } });
    if (!r.ok) throw new Error(`${u}: ${r.status}`);
    const n = `bild/${bilder.size}-${createHash("sha1").update(u).digest("hex").slice(0, 3)}.${r.headers.get("content-type").split("/")[1].split(/[;+]/)[0]}`;
    await mkdir(path.join(ziel, "bild"), { recursive: true });
    await writeFile(path.join(ziel, n), Buffer.from(await r.arrayBuffer()));
    return n;
  })());
  return bilder.get(u);
}

// Läuft in jeder Seite vor allem anderen: Links auf Dateien umleiten, Serverfunktionen ehrlich abschalten.
const klient = `(${function (liste, klein) {
  const datei = (p, q) => { const n = p === "/" ? "start" : p.replace(/^\/|\/$/g, "").replaceAll("/", "--"); const k = q && liste.includes(n + "--" + q) ? n + "--" + q : n; return liste.includes(k) ? k + ".html" : null; };
  const hinweis = (t) => { document.querySelector(".vorschau-hinweis")?.remove(); const d = document.createElement("div"); d.className = "vorschau-hinweis"; d.setAttribute("role", "status"); d.textContent = t; d.style.cssText = "position:fixed;z-index:99;left:1rem;right:1rem;bottom:1rem;margin:auto;max-width:32rem;padding:1rem 1.2rem;border-radius:.4rem;background:#d6ff4b;color:#0a0e18;font-weight:600;box-shadow:0 .5rem 2rem #0006"; document.body.append(d); setTimeout(() => d.remove(), 6000); };
  const geh = (href) => { const u = new URL(href, "http://x"); const f = datei(u.pathname, u.searchParams.get("leistung") ?? u.searchParams.get("art")); if (f) location.href = f + (/^website-planen/.test(f) ? u.search : "") + u.hash; else hinweis("Diese Seite ist in der Vorschau nicht enthalten."); };
  addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]"); if (!a) return;
    const h = a.getAttribute("href");
    if (h.startsWith("/")) { e.preventDefault(); e.stopImmediatePropagation(); geh(h); }
    else if (/^https?:/.test(h)) { a.target = "_blank"; a.rel = "noopener"; }
  }, true);
  addEventListener("submit", (e) => {
    const f = e.target;
    if (f.matches(".mini-check")) { e.preventDefault(); e.stopImmediatePropagation(); const v = f.elements.u.value.trim(); geh("/seo-check/" + (v ? "#pruefen=" + encodeURIComponent(v) : "")); }
    else if (/\/(projektanfrage|website-planen|support|start|kontakt|anmelden|zugang|passwort)[^/]*\.html$/.test(location.pathname)) { e.preventDefault(); e.stopImmediatePropagation(); hinweis("Vorschau: Hier wird nichts gesendet oder gespeichert."); }
  }, true);
  const echt = window.fetch.bind(window);
  window.fetch = (i, o) => {
    const u = new URL(typeof i === "string" ? i : i.url ?? String(i), location.href), k = new Headers(o?.headers ?? i.headers);
    if (u.pathname.startsWith("/api/check")) return Promise.resolve(new Response('{"type":"fehler","code":"aus"}\n'));
    if (k.has("rsc")) { if (!k.has("next-router-prefetch")) geh(u.pathname + u.search); return new Promise(() => {}); }
    return echt(i, o);
  };
  // Nachträglich gezeichnete Bilder verlangen den Bilddienst; hier genügt die eine vorhandene Größe.
  addEventListener("error", (e) => { const i = e.target, m = i.tagName === "IMG" && /next\/image\/\?url=([^&]+)/.exec(i.currentSrc || i.src); if (m) { i.removeAttribute("srcset"); const o = decodeURIComponent(m[1]); i.src = klein[o.split("/").pop()] ?? o; } }, true);
  window.print = () => hinweis("Drucken geht in der Vorschau nicht.");
  try { parent.postMessage({ fmgr: location.pathname.split("/").pop().replace(/\.html$/, "") }, "*"); } catch { /* einzeln geöffnet */ }
}})`;

while (offen.length) await Promise.all(offen.splice(0, 8).map(async (ref) => {
  const u = new URL(ref, base), n = datei(u.pathname, u.searchParams.get("leistung") ?? u.searchParams.get("art"));
  if (seiten.has(n)) return;
  seiten.set(n, "");
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${ref}: ${r.status}`);
  let h = await r.text();
  for (const m of h.matchAll(/<a[^>]*? href="(\/[^"#]*)/g)) offen.push(m[1].replaceAll("&amp;", "&"));
  for (const u of new Set(h.match(/\/_next\/image\/\?url=[^" ]+/g) ?? [])) if (u.includes("&amp;")) { const b = await bild(u.replaceAll("&amp;", "&")); h = h.replaceAll(u + " ", b + " ").replaceAll(u + '"', b + '"'); }
  // Gleich lange Ersetzungen: Die eingebetteten Seitendaten enthalten Längenangaben.
  h = h.replaceAll("/_next/static/", "./next/static/").replace(/(["'` ])\/(lupe|marke|entwuerfe)\//g, "$1$2/").replace(/lupe-(\d+)\.avif/g, "lupe-$1.webp").replaceAll("image/avif", "image/webp");
  h = h.replace(/<link rel="(manifest|canonical|icon|apple-touch-icon)"[^>]*>/g, "").replace(/<meta property="og:(image|url)[^>]*>|<meta name="twitter:image[^>]*>/g, "");
  seiten.set(n, h);
}));

const ersatz = {};
for (const [u, n] of bilder) ersatz[decodeURIComponent(u).split("url=")[1].split("&")[0].split("/").pop()] = await n;
const klein = JSON.stringify(ersatz);
const liste = JSON.stringify([...seiten.keys()].map((n) => n.slice(0, -5)));
await Promise.all([...seiten].map(([n, h]) => writeFile(path.join(ziel, n), h.replace(/<head[^>]*>/, (m) => `${m}<script>${klient}(${liste},${klein})</script>`))));
await cp(".next/static", path.join(ziel, "next/static"), { recursive: true });
await cp("public/marke", path.join(ziel, "marke"), { recursive: true, filter: (f) => !/icon-|logo-/.test(f) });
await cp("public/entwuerfe/bild", path.join(ziel, "entwuerfe/bild"), { recursive: true, filter: (f) => !f.endsWith("-700.webp") }); // eine Größe genügt
await cp("public/lupe", path.join(ziel, "lupe"), { recursive: true, filter: (f) => !f.endsWith(".avif") });
for (const f of await readdir(path.join(ziel, "next/static"), { recursive: true })) {
  const p = path.join(ziel, "next/static", f);
  if (/\.map$/.test(f)) await rm(p);
  else if (/\.(js|css)$/.test(f)) {
    const t = await readFile(p, "utf8");
    await writeFile(p, f.endsWith(".css") ? t.replaceAll("url(/marke/", "url(../../../marke/") : t.replaceAll("1500:700", "1500:1500").replaceAll('"/_next/', '"./next/').replace(/(["'` ])\/(lupe|marke|entwuerfe)\//g, "$1$2/").replace(/lupe-(\d+)\.avif/g, "lupe-$1.webp").replaceAll("image/avif", "image/webp"));
  }
}
// Nur behalten, was die öffentlichen Seiten wirklich laden (nicht den internen Bereich).
const texte = [...seiten.values()], statisch = (await readdir(path.join(ziel, "next/static"), { recursive: true, withFileTypes: true })).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name)), gebraucht = new Set();
for (let neu = true; neu;) {
  neu = false; const alles = texte.splice(0).join("\n");
  for (const f of statisch) if (!gebraucht.has(f) && !(path.basename(f) in ersatz) && alles.includes(path.basename(f))) { gebraucht.add(f); neu = true; if (/\.(js|css)$/.test(f)) texte.push(await readFile(f, "utf8")); }
}
for (const f of statisch) if (!gebraucht.has(f)) await rm(f);
await writeFile(path.join(ziel, "index.html"), `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>FMGR Vorschau</title>
<meta name="claude:search" content="Klickbare Vorschau der FMGR-Website für Webdesign, SEO und KI-Suche. Man klickt sich durch Startseite, Pakete, Konfigurator, Designbeispiele, Website-Check, Fallstudie und Wissensbeiträge. Dunkles Design mit Lupe und hellgrünen Knöpfen.">
<style>html,body{margin:0;height:100%;background:#0a0e18}body{display:grid;grid-template-rows:auto 1fr;height:100dvh;color-scheme:dark}p{margin:0;padding:.45rem 1rem;font:14px/1.4 system-ui,sans-serif;color:#c9d1de;text-align:center}iframe{border:0;width:100%;height:100%;background:#0a0e18}</style></head>
<body><p>Vorschau: Webadressen prüfen, Formulare senden und Anmelden sind hier aus.</p>
<iframe id="f" title="FMGR Website" allow="clipboard-write; fullscreen"></iframe>
<script>{
const l=${liste},f=document.getElementById("f"),n=()=>{const h=location.hash.slice(1);return l.includes(h)?h:"start"};let jetzt=n();
addEventListener("message",e=>{if(e.source!==f.contentWindow||!l.includes(e.data?.fmgr))return;jetzt=e.data.fmgr;try{history.replaceState(null,"","#"+jetzt)}catch{}});
addEventListener("hashchange",()=>{if(n()!==jetzt){jetzt=n();f.src=jetzt+".html"}});
f.src=jetzt+".html";
}</script></body></html>
`);
const alle = (await readdir(ziel, { recursive: true, withFileTypes: true })).filter((d) => d.isFile());
console.log(`${seiten.size} Seiten, ${bilder.size} Bilder, ${alle.length} Dateien`);
