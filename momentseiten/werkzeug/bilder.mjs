// Erzeugt Vorlagen-, Telefon- und Teilen-Bilder aus der laufenden lokalen App: node werkzeug/bilder.mjs
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { mkdirSync, rmSync } from 'node:fs';
const { chromium } = createRequire('/')(process.env.PLAYWRIGHT ?? 'playwright'), basis = process.env.BASIS ?? 'http://localhost:8000', ziel = 'public/bilder', tmp = 'storage/app/tmp/bilder';
mkdirSync(ziel, { recursive: true }); mkdirSync(tmp, { recursive: true });
const webp = (a, b, w) => execFileSync('convert', [a, '-resize', `${w}x`, '-quality', '82', `${ziel}/${b}`]);
const b = await chromium.launch(), seite = async (w, h, s, u) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s, reducedMotion: 'reduce' }), p = await c.newPage(); await p.goto(basis + u, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: '.vorschauband,.testband{display:none!important}' }).catch(() => {}); return p; };
const ohneBand = (p) => p.evaluate(() => document.querySelectorAll('.vorschauband,.testband').forEach((e) => e.remove()));
const alle = 'editorial toskana gartenfest minimal disco klassik leinen abendlicht botanisch schwarzweiss horizont zeitstrahl'.split(' ');
await Promise.all(alle.map(async (k) => { const p = await seite(1120, 1400, 1, `/_vorlage/${k}`); await ohneBand(p); await p.screenshot({ path: `${tmp}/${k}.png` }); webp(`${tmp}/${k}.png`, `vorlage-${k}.webp`, 960); }));
for (const [n, u] of [['demo-hochzeit', '/s/demo-hochzeit'], ['demo-gedenkseite', '/s/demo-gedenkseite']]) { const p = await seite(390, 800, 2, u); await ohneBand(p); await p.screenshot({ path: `${tmp}/${n}.png` }); webp(`${tmp}/${n}.png`, `${n}-mobil.webp`, 780); }
{ const p = await seite(390, 800, 2, '/s/demo-partyspiel/mitmachen'); await p.fill('[name=alias]', 'Mara'); await p.click('main form button'); await p.waitForLoadState('networkidle'); await p.click('main form button'); await p.waitForLoadState('networkidle'); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${tmp}/spiel.png` }); webp(`${tmp}/spiel.png`, 'demo-partyspiel-mobil.webp', 780); }
for (const n of ['allgemein', 'eventvault', 'evermemory']) { const p = await seite(1200, 630, 1, `/_teilen/${n}`); await p.screenshot({ path: `${ziel}/teilen-${n}.jpg`, type: 'jpeg', quality: 86 }); }
await b.close(); rmSync(tmp, { recursive: true });
