// Exportiert die laufende Anwendung als statische Klickvorschau (ohne Server, ohne echte Eingaben).
// BASIS=http://localhost:8200 PLAYWRIGHT=… node werkzeug/klickvorschau/export.mjs <zielordner>
import { createHmac } from 'node:crypto'; import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, copyFileSync, rmSync, readFileSync } from 'node:fs';
import { anmelden, geraet, browser, BASIS } from '../../tests/e2e/hilfe.mjs';
const ZIEL = process.argv[2], hier = new URL('.', import.meta.url).pathname; rmSync(ZIEL, { recursive: true, force: true }); mkdirSync(ZIEL + '/a', { recursive: true });
const IDS = JSON.parse(execFileSync('php', ['artisan', 'tinker', '--execute', "echo json_encode(App\\Models\\Project::where('is_demo',true)->pluck('public_id','slug'));"]).toString().trim()), HOCH = IDS['demo-hochzeit'], PARTY = IDS['demo-partyspiel'], GED = IDS['demo-gedenkseite'];
const seiten = new Map(), alias = {}, flow = {}; // Datei → { html, alias }
const sauber = (p) => p.replace(/^https?:\/\/localhost:\d+/, '').replace(/[?#].*$/, '').replace(/(.)\/$/, '$1') || '/';
const datei = (p) => { p = sauber(p); return p === '/' ? 'start.html' : p.slice(1).replace(/[^a-zA-Z0-9]+/g, '-') + '.html'; };
const merke = (name, html, a = {}) => { if (!seiten.has(name)) seiten.set(name, { html, a }); };
async function hol(s, p, name, a) { const r = await s.request.get(BASIS + p); if (!r.ok() || !(r.headers()['content-type'] ?? '').includes('html')) { console.log('übersprungen', r.status(), p); return ''; } const h = await r.text(); merke(name ?? datei(p), h, a); return h; }
/** Klick, der eine neue Seite lädt; liefert das unveränderte HTML samt Erfolgsmeldung. */
async function klick(s, l, name, a) { const w = s.waitForResponse((r) => r.request().resourceType() === 'document' && r.status() < 300 && r.request().method() === 'GET'); await l.click(); const h = await (await w).text(); await s.waitForLoadState(); merke(name, h, a); return h; }
const links = (h) => [...h.matchAll(/<a[^>]*\shref="([^"]+)"/g)].map((m) => m[1].replaceAll('&amp;', '&')).filter((u) => u.startsWith('/') || u.startsWith(BASIS)).map(sauber);

// 1. Öffentliche Seiten
const A = await geraet(), rein = /^\/(?!s\/)|^\/s\/demo-/, raus = /^\/(konto|admin|partnerportal|gestalten|q|m|p|projekt|editor|kasse|auftrag|_vorlage|_teilen|s\/[^/]+\/(dj|upload|wand\.json))(\/|$)|\.[a-z]+$/;
let offen = ['/', '/s/demo-hochzeit/wand', '/s/demo-partyspiel'], da = new Set(offen);
while (offen.length) { const teil = offen.splice(0, 5); for (const h of await Promise.all(teil.map((p) => hol(A, p)))) for (const l of links(h)) if (!da.has(l) && rein.test(l) && !raus.test(l)) { da.add(l); offen.push(l); } }
await hol(A, '/s/demo-hochzeit/mosaik?beamer=1', 's-demo-hochzeit-leinwandmosaik.html');
await hol(A, '/s/demo-hochzeit/rueckmeldung?code=DEMO1234', 'rueckmeldung-code.html'); flow['s-demo-hochzeit-rueckmeldung.html'] = 'rueckmeldung-code.html';

// 2. Fotospiel aus Gastsicht: eine Kameraaufgabe, eine zweite nach dem Joker, eine Textaufgabe bis zur Einreichung
for (const slug of ['demo-partyspiel', 'demo-hochzeit']) {
    const u = '/s/' + slug, v = slug.slice(5), al = { [u + '/mitmachen']: `spiel-${v}-1.html` };
    const rein2 = async () => { const G = await geraet(390, 844); await G.goto(u + '/mitmachen'); await G.getByLabel('Name oder Spitzname').fill('Mila'); return G; };
    const G = await rein2(); await klick(G, G.getByRole('button', { name: 'Loslegen' }), `spiel-${v}-1.html`, al); flow[`s-${slug}-mitmachen.html`] = `spiel-${v}-1.html`;
    for (const t of ['bingo', 'quiz', 'musik', 'rangliste', 'galerie']) { const h = seiten.get(`spiel-${v}-1.html`).html; if (h.includes(`${u}/${t}`)) { al[`${u}/${t}`] = `spiel-${v}-${t}.html`; await hol(G, `${u}/${t}`, `spiel-${v}-${t}.html`, al); } }
    let k = 0; await G.getByRole('button', { name: 'Aufgabe ziehen' }).click(); await G.locator('form[data-einreichung]').waitFor();
    for (let i = 0; i < 9 && k < 2; i++) { if (await G.locator('form[data-einreichung] [data-datei]').count()) { k++; await hol(G, u + '/mitmachen', `spiel-${v}-${1 + k}.html`, al); } const j = G.locator('form[action$="/ueberspringen"] button'); if (k === 2 || !(await j.count())) break; await j.click(); await G.waitForLoadState(); if (await G.locator('.fehler, [role=alert]').count()) break; }
    const T = await rein2(); await T.getByRole('button', { name: 'Loslegen' }).click(); await klick(T, T.getByRole('button', { name: 'Lieber ohne Kamera' }), `spiel-${v}-text.html`, al);
    const f = T.locator('form[data-einreichung]'); if (await f.locator('textarea').count()) await f.locator('textarea').first().fill('Tante Rosi erzählt vom ersten Tanz.'); const c = f.locator('input[name=freigabe]'); if (await c.count()) await c.first().check();
    await klick(T, f.getByRole('button', { name: 'Einreichen' }), `spiel-${v}-fertig.html`, al);
    flow[`spiel-${v}-1.html`] = { ohne: `spiel-${v}-text.html`, '': `spiel-${v}-2.html` }; const zwei = seiten.has(`spiel-${v}-3.html`);
    for (const n of ['2', '3', 'text']) flow[`spiel-${v}-${n}.html`] = { ueberspringen: n === '2' && zwei ? `spiel-${v}-3.html` : `spiel-${v}-2.html`, '': `spiel-${v}-fertig.html` }; flow[`spiel-${v}-fertig.html`] = flow[`spiel-${v}-1.html`];
}

// 3. Kundenbereich Hochzeit samt Testkauf
const L = await geraet(); await anmelden(L, 'lena@example.test'); await hol(L, '/konto'); await hol(L, '/gestalten/eventvault'); await hol(L, '/gestalten/evermemory');
const unter = ['', '/gaeste', '/tische', '/moderation', '/spiel', '/qr', '/freigabe', '/film', '/team', '/live'];
for (const p of [HOCH, PARTY]) { await hol(L, `/kasse/${p}`); flow[`kasse-${p}.html`] = 'kauf-2-paket.html'; for (const x of unter) await hol(L, `/projekt/${p}${x}`); await hol(L, `/editor/${p}/vorschau`); }
await hol(L, '/s/demo-hochzeit/dj');
await L.goto('/gestalten/eventvault'); await L.getByLabel('Name der Feier').fill('Lena & Jonas'); await L.getByLabel('Datum (falls schon bekannt)').fill('2027-07-03'); await L.getByRole('button', { name: 'Weiter zum Editor' }).click(); await L.waitForURL('**/editor/**');
const NEU = new URL(L.url()).pathname.split('/')[2], neu = { [`/editor/${NEU}`]: `editor-${HOCH}.html` };
await hol(L, `/projekt/${NEU}/freigabe`, 'kauf-1-freigabe.html', neu); await L.goto(`/projekt/${NEU}/freigabe`); await L.getByRole('link', { name: 'Paket wählen' }).click(); await L.waitForLoadState(); merke('kauf-2-paket.html', await (await L.request.get(L.url())).text(), neu); alias[`/kasse/${NEU}`] = 'kauf-2-paket.html';
const pakete = await L.locator('input[name="p[paket]"]').evaluateAll((x) => x.map((e) => e.value)); flow['kauf-2-paket.html'] = {};
for (const x of pakete) { await L.goto(`/kasse/${NEU}`); await L.locator(`input[value=${x}]`).check(); await klick(L, L.getByRole('button', { name: 'Preis berechnen' }), `kauf-3-${x}.html`, neu); flow['kauf-2-paket.html'][x] = `kauf-3-${x}.html`; }
flow['kauf-2-paket.html'][''] = 'kauf-3-ev-premium.html'; for (const x of pakete) flow[`kauf-3-${x}.html`] = { bezahlen: 'kauf-4-zahlung.html', ...flow['kauf-2-paket.html'] };
await L.getByLabel('Straße und Hausnummer').fill('Testweg 1'); await L.getByLabel('PLZ').fill('12345'); await L.getByLabel('Ort', { exact: true }).fill('Teststadt'); await L.locator('input[name=agb]').check(); await L.locator('input[name=sofort]').check();
const ka = await L.locator('form', { has: L.locator('input[name=agb]') }).getAttribute('action'); await klick(L, L.getByRole('button', { name: /Zahlungspflichtig bestellen/ }), 'kauf-4-zahlung.html', neu);
await klick(L, L.getByRole('button', { name: 'Zahlung bestätigen' }), 'kauf-5-ergebnis.html', neu); flow['kauf-4-zahlung.html'] = { paid: 'kauf-5-ergebnis.html' };
for (const l of links(seiten.get('kauf-5-ergebnis.html').html)) if (l.startsWith('/konto/bestellung')) await hol(L, l);
await L.goto(`/projekt/${NEU}/freigabe`); merke('kauf-6-freigabe.html', await (await L.request.get(L.url())).text(), neu); await L.locator('input[value=link]').check(); await L.locator('input[name=geprueft]').check();
await klick(L, L.getByRole('button', { name: 'Jetzt veröffentlichen' }), 'kauf-7-online.html', neu); flow['kauf-6-freigabe.html'] = { veroeffentlichen: 'kauf-7-online.html' };
const slug = links(seiten.get('kauf-7-online.html').html).find((l) => l.startsWith('/s/')); if (slug) { alias[slug] = 's-demo-hochzeit.html'; for (const x of ['wand', 'rangliste', 'dj', 'galerie']) alias[`${slug}/${x}`] = `s-demo-hochzeit-${x}.html`; }
alias[`/projekt/${NEU}/freigabe`] = 'kauf-6-freigabe.html'; for (const x of ['', ...unter.slice(1).filter((x) => x !== '/freigabe')]) alias[`/projekt/${NEU}${x}`] = `projekt-${HOCH}${x.replace('/', '-')}.html`;
flow['anmelden.html'] = 'konto.html'; flow['registrieren.html'] = 'konto.html'; flow['gestalten-eventvault.html'] = `editor-${HOCH}.html`; flow['gestalten-evermemory.html'] = `editor-${GED}.html`;

// 4. Gedenkseite, Partnerportal
const F = await geraet(); await anmelden(F, 'familie@example.test'); const fam = { '/konto': 'familie-konto.html' }; await hol(F, '/konto', 'familie-konto.html', fam);
for (const x of ['', '/moderation', '/qr', '/freigabe', '/film', '/team', '/dinge']) await hol(F, `/projekt/${GED}${x}`, undefined, fam); await hol(F, `/editor/${GED}/vorschau`);
const P = await geraet(); await anmelden(P, 'partner@example.test'); await hol(P, '/partnerportal');

// 4b. Planer: echte Anfragen anlegen, Bestätigungen und Dashboard als Momentaufnahme
const motiv = (n) => ({ name: { tafel: 'Einladungskarte.jpg', garten: 'Unser Garten.jpg', tanz: 'Tanzfläche.jpg', horizont: 'Lieblingsblick.jpg', album: 'Altes Album.jpg' }[n], mimeType: 'image/jpeg', buffer: readFileSync(`${hier}../../public/motive/${n}-1600.jpg`) });
async function anfrage(brand, weg, d, bilder = []) {
    const s = await geraet(); await s.goto(`/${brand}/planen/?anlass=${d.anlass}&weg=${weg}`); await s.locator('.planerweg .jetzt').waitFor();
    for (const [k, v] of Object.entries(d)) if (!['anlass', 'palette', 'name', 'email', 'telefon', 'erreichbar'].includes(k)) await s.locator(`[name=${k}]`).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    for (let i = 1; i < 6; i++) { if (i === 3 && d.palette) await s.locator('.palette', { hasText: d.palette }).click(); if (i === 4 && bilder.length) await s.locator('[data-fotos]').setInputFiles(bilder.map(motiv)); await s.locator('[data-weiter]').click(); }
    for (const k of ['name', 'email', 'telefon', 'erreichbar']) if (d[k]) await s.locator(`[name=${k}]`).fill(d[k]);
    await s.locator('[data-senden]').click(); await s.waitForURL(/\/(anfrage|editor)\//); if (weg !== 'selbst') { const h = await (await s.request.get(s.url())).text(); merke(`anfrage-${brand}-${weg}.html`, h, Object.fromEntries(links(h).filter((l) => l.startsWith('/editor/')).map((l) => [l, `editor-${brand === 'eventvault' ? HOCH : GED}.html`]))); }
}
async function rueckruf(brand, name) { const s = await geraet(); await s.goto(`/${brand}/`); await s.locator('.kontakt [name=name]').fill(name); await s.locator('.kontakt [name=telefon]').fill('0123 456789'); await s.locator('.kontakt [name=erreichbar]').fill('vormittags'); await s.locator('.kontakt form button').click(); await s.waitForURL('**/anfrage/**'); merke(`anfrage-${brand}-rueckruf.html`, await (await s.request.get(s.url())).text()); flow[`${brand}.html`] = { anfrage: `anfrage-${brand}-rueckruf.html` }; }
await anfrage('eventvault', 'selbst', { anlass: 'kindergeburtstag', titel: 'Emil wird 8', gaeste: '14' });
await anfrage('eventvault', 'beratung', { anlass: 'firmenfest', titel: 'Sommerfest', gaeste: '180', name: 'Alex Muster', email: 'alex@example.test', telefon: '0123 456789', erreichbar: 'ab 16 Uhr' });
await Promise.all([rueckruf('evermemory', 'Ruth Beispiel'), rueckruf('eventvault', 'Toni Beispiel'), anfrage('evermemory', 'beratung', { anlass: 'tier', titel: 'Balu', name: 'Sascha Beispiel', email: 'sascha@example.test', telefon: '0123 456789' })]);
await anfrage('evermemory', 'design', { anlass: 'mensch', titel: 'Heinrich Muster', daten: '1936 – 2024', text: 'Er war Tischler und hat jeden Sonntag Kuchen gebacken.', palette: 'Waldgrün', name: 'Eva Muster', email: 'eva@example.test' }, ['horizont', 'album']);
await anfrage('eventvault', 'design', { anlass: 'hochzeit', titel: 'Mira & Ole', datum: '2027-06-12', gaeste: '85', ort: 'Alte Mühle', text: 'Wir haben uns im Zug nach Leipzig kennengelernt.', wuensche: 'Bitte passend zu unserer Einladungskarte.', palette: 'Salbei', name: 'Mira Beispiel', email: 'mira@example.test' }, ['garten', 'tafel', 'tanz']);
const geheim = execFileSync('php', ['artisan', 'tinker', '--execute', "echo App\\Models\\User::where('email','betrieb@example.test')->first()->app_authentication_secret;"], { cwd: hier + '../..' }).toString().trim();
const code = () => { const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', bits = [...geheim].map((c) => abc.indexOf(c).toString(2).padStart(5, '0')).join(''), z = Buffer.alloc(8); z.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000))); const h = createHmac('sha1', Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)))).update(z).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0'); };
const C = await geraet(1440, 900); await C.goto('/admin/login'); await C.locator('input[type=email]').fill('betrieb@example.test'); await C.locator('input[type=password]').fill('momentseiten-lokal'); await C.locator('button[type=submit]').first().click();
const cf = C.locator('input[autocomplete="one-time-code"], .fi-one-time-code-input input, input[inputmode=numeric]').first(); await cf.waitFor(); await cf.click(); await C.keyboard.type(code()); await C.locator('button[type=submit]').first().click().catch(() => {}); await C.waitForURL(/\/admin$/);
/** Fertig gerenderte Verwaltungsseite ohne Skripte; Zeilen und Reiter werden zu Sprungzielen. */
async function foto(name) {
    await C.waitForLoadState('networkidle'); await C.waitForTimeout(500);
    merke(name, '<!DOCTYPE html>' + await C.evaluate(() => {
        document.querySelectorAll('input, textarea').forEach((e) => { e.setAttribute('value', e.value); if (e.tagName === 'TEXTAREA') e.textContent = e.value; }); document.querySelectorAll('option').forEach((o) => o.toggleAttribute('selected', o.selected));
        const d = document.documentElement.cloneNode(true); d.querySelectorAll('script, link[rel=preload], template, noscript').forEach((e) => e.remove()); d.querySelectorAll('link[href*="/fonts/"]').forEach((e) => e.remove());
        d.querySelectorAll('*').forEach((e) => { for (const a of [...e.attributes]) if (/^(wire:|x-|@|:)/.test(a.name)) e.removeAttribute(a.name); });
        d.querySelectorAll('.fi-tabs-item').forEach((t) => { t.dataset.geheZu = /^\s*Alle/.test(t.textContent) ? 'admin-inquiries.html' : /Designanfrage/.test(t.textContent) ? 'admin-inquiries-design.html' : '#'; });
        d.querySelectorAll('tbody tr').forEach((t) => { const x = t.textContent; t.dataset.geheZu = /Mira & Ole/.test(x) ? 'admin-anfrage-design.html' : /Heinrich/.test(x) ? 'admin-anfrage-gedenken.html' : /Sommerfest/.test(x) ? 'admin-anfrage-beratung.html' : /Emil/.test(x) ? 'admin-anfrage-selbst.html' : /Toni/.test(x) ? 'admin-anfrage-rueckruf.html' : '#'; });
        d.querySelectorAll('.fi-modal button, .fi-modal-close-overlay').forEach((b) => { b.dataset.geheZu = 'admin-inquiries.html'; });
        d.querySelectorAll('[data-gehe-zu="#"]').forEach((e) => { delete e.dataset.geheZu; }); return d.outerHTML;
    }));
}
await foto('admin.html'); await C.goto('/admin/inquiries'); await C.locator('tbody tr').first().waitFor(); await foto('admin-inquiries.html');
for (const [n, t] of [['design', 'Mira & Ole'], ['gedenken', 'Heinrich Muster'], ['beratung', 'Sommerfest'], ['selbst', 'Emil wird 8'], ['rueckruf', 'Toni Beispiel']]) { await C.goto('/admin/inquiries'); await C.locator('tbody tr', { hasText: t }).first().locator('td').nth(2).click(); await C.locator('.fi-modal-window dl').waitFor(); await foto(`admin-anfrage-${n}.html`); }
await C.goto('/admin/inquiries'); await C.locator('.fi-tabs-item', { hasText: 'Designanfrage' }).click(); await C.waitForFunction(() => document.querySelectorAll('tbody tr').length === 2); await foto('admin-inquiries-design.html');

// 5. Editoren: Daten einbetten, damit sie ohne Server arbeiten
const medien = {}; for (const [s, id, a] of [[L, HOCH, { [`/projekt/${HOCH}/freigabe`]: 'kauf-1-freigabe.html' }], [L, PARTY, {}], [F, GED, fam]]) { await hol(s, `/editor/${id}`, undefined, a); medien[`editor-${id}.html`] = await (await s.request.get(`${BASIS}/projekt/${id}/medien.json`)).json(); }
const wand = await (await A.request.get(BASIS + '/s/demo-hochzeit/wand.json')).json();

// Mosaik: kleine Teile direkt in die Daten, große Fassungen einmal je Bild. Auf der Leinwand fehlen am Anfang Teile, die Vorschau reicht sie nach.
const mosaik = await (await A.request.get(BASIS + '/s/demo-hochzeit/mosaik.json')).json(), gaeste = new Set(mosaik.teile.map((t) => t.id)), klein = new Map();
await Promise.all(mosaik.teile.map(async (t) => { const r = await A.request.get(t.url); klein.set(t.id, `data:${r.headers()['content-type']};base64,${(await r.body()).toString('base64')}`); })); mosaik.fertig = false;

// 6. Dateien laden und Adressen umschreiben
let mz = 0; const dateien = new Map(), namen = new Set(seiten.keys());
function bild(u) { const xs = u.match(/\/m\\?\/(\w+)\\?\/xs/); if (xs && klein.has(xs[1])) return klein.get(xs[1]); const q = u.replaceAll('&amp;', '&').replaceAll('\\u0026', '&').replaceAll('\\/', '/').replace(/^https?:\/\/localhost:\d+/, ''), k0 = q.replace(/\?.*$/, ''), g = k0.match(/^\/m\/(\w+)\/(sm|lg)$/), k = (g && gaeste.has(g[1]) ? `/m/${g[1]}/md` : k0).replace(/^(\/motive\/.+)\.jpg$/, '$1.webp').replace('/brand/momentseiten-logo.png', '/brand/momentseiten-logo-720.webp'); if (!dateien.has(k)) dateien.set(k, { q: k !== k0 && k.startsWith('/m/') ? (mosaik.teile.find((t) => t.id === g[1]).gross.replace(/^https?:\/\/[^/]+/, '')) : k.startsWith('/m/') || !/\.\w+$/.test(k) ? q : k, n: 'a/' + (k.endsWith('.js') ? k.split('/').pop() : ++mz + (/^\/m\/.*\/audio$/.test(k) ? '.m4a' : k.startsWith('/m/') ? '.webp' : k.match(/[.\/](\w+)$/)[1].replace(/^/, '.'))), s: /\/projekt\/epz/.test(k) ? F : /\/partnerportal/.test(k) ? P : L }); return dateien.get(k).n; }
const istDatei = (k) => /^\/(build|brand|motive|bilder|fonts|m|css|ton)\/|^\/verwaltung\.css$/.test(k) || /\/(qr\/\d+\/(png|svg)|qr\.(png|svg))$/.test(k);
function ziel(u, a, attr) { if (/^(https?:\/\/(?!localhost)|#|mailto:|tel:|data:)/.test(u)) return null; if (/mosaik\?beamer=1/.test(u)) return 's-demo-hochzeit-leinwandmosaik.html'; const k = sauber(u.replaceAll('&amp;', '&')), anker = u.includes('#') ? '#' + u.split('#')[1] : ''; if (istDatei(k) && attr !== 'action') return attr === 'href-a' ? '#nicht-in-vorschau' : bild(u); const n = a[k] ?? alias[k] ?? datei(k); return namen.has(n) ? n + anker : '#nicht-in-vorschau'; }
const pakete2 = {}, js = (x) => JSON.stringify(x).replaceAll('<', '\\u003c');
const inJson = (t) => t.replace(/"(https?:\\?\/\\?\/localhost:\d+)?((?:\\?\/)(?:m|bilder|motive)\\?\/[^"]+)"/g, (_, h, p) => `"${bild(p)}"`);
for (const [n, { html, a }] of seiten) {
    let h = html.replace(/\s(nonce|integrity|crossorigin)(="[^"]*")?(?=[\s>/])/g, '').replace(/<link[^>]+(rel="(canonical|modulepreload|preload|manifest|alternate|icon|apple-touch-icon)"|webmanifest)[^>]*>/g, '').replace(/<script type="application\/ld\+json">.*?<\/script>/gs, '').replace(/(name="(?:_token|csrf-token)"[^>]*(?:value|content)=")[^"]*/g, '$1vorschau').replace(/<meta property="og:[^>]+>|<meta name="twitter[^>]+>/g, '');
    const daten = h.match(/<script[^>]*id="editor-daten"[^>]*>(.*?)<\/script>/s);
    h = h.replace(/<(\w+)\b([^>]*)>/g, (tag, name) => tag.replace(/\s(href|src|srcset|action|poster|data-bild|data-ziel|data-bogen|data-src|data-gross|data-seite|data-daten|data-rangliste|data-aufgabe)="([^"]*)"/g, (x, at, v) => {
        if (at === 'srcset') return ` srcset="${v.split(', ').map((t) => { const [u, w] = t.trim().split(' '); return `${bild(u)} ${w ?? ''}`; }).join(', ')}"`; if (at === 'action') return ` action="${sauber(v)}"`; if (at === 'data-seite') return ` data-seite="seite.html#${datei(v).slice(0, -5)}"`; if (['data-bild', 'data-ziel', 'data-bogen', 'data-src', 'data-gross'].includes(at)) return v ? ` ${at}="${bild(v)}"` : x; if (at.startsWith('data-')) return ` ${at}="wand.json"`;
        const z = ziel(v, a, name === 'a' && at === 'href' ? 'href-a' : at); return z === null ? x : ` ${at}="${z}"`; }));
    if (daten) { const j = JSON.parse(daten[1]); j.url = '/editor-vorschau'; j.medien = '/medien.json'; j.token = 'vorschau'; j.upload = '/kein-upload'; h = h.replace(/(<script[^>]*id="editor-daten"[^>]*>).*?(<\/script>)/s, (_, x, y) => x + inJson(js(j)) + y); }
    h = h.replace(/(<script type="application\/json"[^>]*>)(.*?)(<\/script>)/gs, (_, x, j, y) => { if (n === 's-demo-hochzeit-leinwandmosaik.html' && j.includes('"teile"')) { const m = JSON.parse(j); m.fertig = false; m.teile = m.teile.slice(0, 40); j = js(m).replaceAll('&', '\\u0026'); } return x + inJson(j) + y; });
    if (n === 'anmelden.html') h = h.replace(/(<input[^>]*name="email")/, '$1 value="lena@example.test"').replace(/(<input[^>]*name="password")/, '$1 value="klickvorschau"');
    if (n.startsWith('kauf-3')) { for (const [k, v] of [['strasse', 'Testweg 1'], ['plz', '12345'], ['ort', 'Teststadt']]) h = h.replace(new RegExp(`<input([^>]*name="[^"]*${k}[^"]*"[^>]*)>`), (x, y) => `<input${y.replace(/\svalue="[^"]*"/, '')} value="${v}">`); }
    h = h.replace(/https?:\/\/localhost:\d+/g, 'https://momentseiten.de').replace(/localhost:\d+/g, 'momentseiten.de');
    const V = { seite: n, baukasten: { eventvault: `editor-${HOCH}.html`, evermemory: `editor-${GED}.html` }, flow: flow[n] ?? null, medien: medien[n] ? JSON.parse(inJson(js(medien[n]))) : undefined, mosaik: n.includes('leinwandmosaik') ? JSON.parse(inJson(js(mosaik))) : undefined, wand: n.endsWith('hochzeit-wand.html') ? JSON.parse(inJson(js(wand))) : undefined };
    h = h.replace(/<head>/, `<head>\n<script>window.VORSCHAU=${js(V)}</script><script src="vorschau.js"></script>`);
    const g = /^(editor|kauf|kasse|projekt|konto|familie|partnerportal|gestalten|admin|anfrage)/.test(n) ? 'konto' : /^(s-|spiel|rueck)/.test(n) ? 'demo' : 'web'; (pakete2[g] ??= []).push([n.slice(0, -5), h.replace(/<iframe([^>]*)src="([\w-]+)\.html"/g, '<iframe$1src="seite.html#$2"')]);
}
for (const [g, l] of Object.entries(pakete2)) writeFileSync(`${ZIEL}/${g}.json`, '[\n' + l.map((x) => js(x)).join(',\n') + '\n]');
const weg = /-(vietnamese|cyrillic|greek|latin-ext|extra)(-|\.)/; let schlange = [...dateien.entries()], fertig = new Set();
const lade = async ([k, d]) => { if (fertig.has(k)) return; fertig.add(k); const r = await d.s.request.get(BASIS + d.q); if (!r.ok()) { console.log('FEHLT', r.status(), k); return; } let b = await r.body(); if (k.startsWith('/m/') && r.headers()['content-type'] !== 'image/webp') console.log('Endung prüfen', k, r.headers()['content-type']); if (k.endsWith('.css') || k.endsWith('.js')) { let t = b.toString(); t = t.replace(/url\((["']?)(\/[^)"']+)\1\)/g, (x, _, u) => { if (weg.test(u)) return 'url(data:,)'; return `url(${bild(u).slice(2)})`; }); t = t.replace(/__vite__mapDeps\(\[[\d,]*\]\)/g, '[]'); for (const m of t.matchAll(/["'`]\.\/([\w.-]+\.(?:js|css))["'`]/g)) bild('/build/assets/' + m[1]); b = t; } writeFileSync(`${ZIEL}/${d.n}`, b); };
while ((schlange = [...dateien.entries()].filter(([k]) => !fertig.has(k))).length) for (let i = 0; i < schlange.length; i += 6) await Promise.all(schlange.slice(i, i + 6).map(lade));
for (const x of ['vorschau.js', 'seite.html']) copyFileSync(hier + x, `${ZIEL}/${x}`); writeFileSync(`${ZIEL}/index.html`, readFileSync(hier + 'index.html', 'utf8').replaceAll('{HOCH}', HOCH).replaceAll('{GED}', GED).replaceAll('{PARTY}', PARTY));
console.log(`${seiten.size} Seiten, ${dateien.size} Dateien`, Object.keys(flow).length, 'Abläufe'); await browser.close();
