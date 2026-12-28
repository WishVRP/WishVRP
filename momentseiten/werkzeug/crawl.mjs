// Prüft alle öffentlichen Seiten der lokalen Instanz: node werkzeug/crawl.mjs [http://localhost:8000]
const B = process.argv[2] ?? 'http://localhost:8000', F = [], txt = (h) => h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const f = (p, t) => F.push(`${p}  ${t}`), norm = (u) => new URL(u, B).pathname + new URL(u, B).search;
const seiten = new Map(), offen = new Set(), eingehend = new Map(), ziele = new Set();
const sitemap = new Set();
for (const m of (await (await fetch(B + '/sitemap.xml')).text()).matchAll(/<loc>([^<]+)/g)) for (const l of (await (await fetch(B + new URL(m[1]).pathname)).text()).matchAll(/<loc>([^<]+)/g)) sitemap.add(new URL(l[1]).pathname);
offen.add('/'); sitemap.forEach((s) => offen.add(s));
async function lies(p) {
    const r = await fetch(B + p, { redirect: 'manual' }), art = r.headers.get('content-type') ?? '';
    if (r.status !== 200) { seiten.set(p, { status: r.status, ort: r.headers.get('location') }); return; }
    const h = art.includes('html') ? await r.text() : '';
    const e = { status: 200, h, robots: (h.match(/<meta name="robots" content="([^"]+)/) ?? [])[1] ?? r.headers.get('x-robots-tag') ?? '' }; seiten.set(p, e);
    if (!sitemap.has(p) && p !== '/') return; // nur Marketingseiten weiterverfolgen
    const haupt = h.match(/<main[\s\S]*<\/main>/)?.[0] ?? h;
    for (const m of h.matchAll(/href="([^"]+)"/g)) {
        const u = m[1].replaceAll('&amp;', '&'); if (/^(mailto:|tel:|data:)/.test(u)) continue;
        const v = new URL(u, B + p); if (v.host !== new URL(B).host) { if (/^https?:/.test(u) && !u.includes('momentseiten')) (e.extern ??= []).push(u); continue; }
        if (v.hash && v.pathname === p && !h.includes(`id="${v.hash.slice(1)}"`)) f(p, `Anker fehlt: ${v.hash}`);
        const z = v.pathname + v.search; ziele.add(z);
        if (haupt.includes(m[0])) eingehend.set(v.pathname, (eingehend.get(v.pathname) ?? new Set()).add(p));
        if (!seiten.has(z)) offen.add(z);
    }
}
while (offen.size) { const t = [...offen].slice(0, 6); t.forEach((x) => { offen.delete(x); seiten.set(x, null); }); await Promise.all(t.map(lies)); }
const titel = new Map(), besch = new Map(), h1s = new Map(), schindeln = new Map(), doppelt = (m, k, p, n) => { if (m.has(k)) f(p, `${n} wie ${m.get(k)}`); m.set(k, p); };
for (const [p, s] of seiten) {
    if (s.status >= 400) { f(p, `Status ${s.status}, verlinkt von ${[...(eingehend.get(p) ?? [])].slice(0, 2)}`); continue; }
    if (!sitemap.has(p)) { if (s.h && !/noindex/.test(s.robots)) f(p, 'weder in Sitemap noch noindex'); continue; }
    if (s.status !== 200) { f(p, `in Sitemap, aber Status ${s.status}`); continue; }
    const h = s.h, g = (r) => (h.match(r) ?? [])[1];
    if (/noindex/.test(s.robots) && !process.env.TEST_NOINDEX_OK) f(p, 'noindex in Sitemap');
    const t = g(/<title>([^<]+)/), d = g(/<meta name="description" content="([^"]+)/), h1 = [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
    t ? doppelt(titel, t, p, 'Titel') : f(p, 'Titel fehlt'); d ? doppelt(besch, d, p, 'Beschreibung') : f(p, 'Beschreibung fehlt');
    if (d && (txt(d).length < 130 || txt(d).length > 165)) f(p, `Beschreibung ${d.length} Zeichen`);
    if (h1.length !== 1) f(p, `${h1.length} H1`); else doppelt(h1s, txt(h1[0][1]), p, 'H1');
    const c = g(/<link rel="canonical" href="([^"]+)/); if (!c || new URL(c).pathname !== p) f(p, `Canonical ${c}`);
    if (!g(/<meta property="og:image" content="([^"]+)/)) f(p, 'Vorschaubild fehlt'); if (!/<html lang="de"/.test(h)) f(p, 'lang fehlt');
    for (const j of h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) try { const o = JSON.parse(j[1]); if (/aggregateRating|"review"/i.test(j[1])) f(p, 'Bewertung im JSON-LD'); if (!o['@context']) f(p, 'JSON-LD ohne Kontext'); s.ld = true; } catch { f(p, 'JSON-LD ungültig'); }
    if (!s.ld) f(p, 'kein JSON-LD');
    for (const i of h.matchAll(/<img (?![^>]*alt=)[^>]*>/g)) f(p, `Bild ohne alt: ${i[0].slice(0, 80)}`);
    if (/ style="/.test(h)) f(p, 'style-Attribut'); if (/\{(preis|laufzeit|gaeste|speicher|medien|werktage)/.test(h)) f(p, 'unaufgelöster Platzhalter');
    if (/@example\.test|\/editor\/|\/projekt\//.test(h)) f(p, 'interne Angabe');
    let vor = 1; for (const m of (h.match(/<main[\s\S]*<\/main>/)?.[0] ?? '').matchAll(/<h([1-6])/g)) { if (+m[1] > vor + 1) f(p, `Überschrift springt h${vor} → h${m[1]}`); vor = +m[1]; }
    if (!eingehend.get(p) || [...eingehend.get(p)].every((x) => x === p)) p !== '/' && f(p, 'verwaist (kein Link aus Inhalten)');
    const w = txt((h.match(/<div class="fluss">[\s\S]*?<aside/) ?? h.match(/<main[\s\S]*<\/main>/) ?? [''])[0]).toLowerCase().split(/\W+/u); s.worte = w.length;
    schindeln.set(p, new Set(w.slice(0, -4).map((_, i) => w.slice(i, i + 5).join(' '))));
}
let max = [0]; const l = [...schindeln]; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { let n = 0; for (const x of l[i][1]) if (l[j][1].has(x)) n++; const a = n / Math.min(l[i][1].size, l[j][1].size); if (a > max[0]) max = [a, l[i][0], l[j][0]]; if (a > .45) f(l[i][0], `ähnelt ${l[j][0]} zu ${(a * 100).toFixed(0)} %`); }
console.log(`${seiten.size} Adressen geprüft, ${sitemap.size} in Sitemaps, größte Textüberschneidung ${(max[0] * 100).toFixed(0)} % (${max[1]} / ${max[2]})`);
console.log('Externe Quellen:', new Set([...seiten.values()].flatMap((s) => s?.extern ?? [])).size); console.log(F.length ? F.join('\n') : 'Keine Beanstandungen'); process.exit(F.length ? 1 : 0);
