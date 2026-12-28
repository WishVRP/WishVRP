// Barrierefreiheit, Überlauf und Tastatur auf fünf Breiten: NODE_PATH=$(npm root -g) node werkzeug/zugaenglich.mjs [Bildordner]
import { createRequire } from 'node:module'; import { readFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright'), axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const B = process.env.BASIS ?? 'http://localhost:8000', O = process.argv[2]; O && mkdirSync(O, { recursive: true });
const S = ['/', '/eventvault/', '/eventvault/preise/', '/eventvault/beispiele/', '/eventvault/mosaik/', '/eventvault/lichtermeer/', '/eventvault/zeitreise/', '/evermemory/dinge-die-erzaehlen/', '/s/demo-hochzeit/mosaik', '/s/demo-hochzeit/mosaik?beamer=1', '/s/demo-hochzeit/licht', '/s/demo-hochzeit/zeitreise', '/s/demo-gedenkseite/dinge', '/evermemory/beispiele/', '/eventvault/funktionen/', '/eventvault/ablauf/', '/hochzeit/fotos/ohne-app-sammeln/', '/eventvault/designs/', '/eventvault/planen/', '/evermemory/planen/', '/hochzeit/checkliste/', '/evermemory/', '/evermemory/preise/', '/evermemory/hilfe/', '/hochzeit/', '/hochzeit/sitzplan/', '/gedenkseite/kosten-laufzeit/', '/partner/', '/partner/bewerben/', '/tools/', '/tools/fotoaufgaben-generator/', '/tools/bingo-generator/', '/tools/qr-tischkarten/', '/tools/lebensgeschichte-vorlage/', '/kontakt/', '/impressum/', '/anmelden', '/registrieren', '/gestalten/eventvault', '/gestalten/evermemory', '/s/demo-hochzeit', '/s/demo-hochzeit/galerie', '/s/demo-hochzeit/rueckmeldung', '/s/demo-hochzeit/rangliste', '/s/demo-hochzeit/wand', '/s/demo-partyspiel', '/s/demo-partyspiel/mitmachen', '/s/demo-gedenkseite', '/gibt-es-nicht/'];
const W = [360, 390, 768, 1440, 1920], F = new Map(), b = await chromium.launch(); let n = 0;
const f = (t, wo) => F.set(t, [...(F.get(t) ?? []), wo]);
async function strecke(w) {
    const x = await b.newContext({ baseURL: B, viewport: { width: w, height: w < 700 ? 800 : 1000 }, hasTouch: w < 700, reducedMotion: 'reduce', bypassCSP: true }), s = await x.newPage();
    s.on('pageerror', (e) => f(`Skriptfehler: ${e.message.slice(0, 120)}`, `${w} ${s.url()}`));
    for (const p of S) {
        await s.goto(p, { waitUntil: 'load' }); const wo = `${w} ${p}`; n++;
        if (p.endsWith('/planen/')) await s.locator('.planerweg .jetzt').waitFor();
        const u = await s.evaluate(() => { document.querySelectorAll('.schritt').forEach((d) => d.hidden = false); return document.documentElement.scrollWidth - innerWidth; }); if (u > 0) f(`Überlauf ${u}px`, wo);
        await s.evaluate(async () => { document.querySelectorAll('details').forEach((d) => d.open = true); document.querySelectorAll('.schritt').forEach((d) => d.hidden = false); for (const i of document.images) i.loading = 'eager'; });
        await s.evaluate(axe); const r = await s.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], resultTypes: ['violations'] }));
        for (const v of r.violations) f(`${v.impact} ${v.id}: ${v.nodes[0].target} | ${v.nodes[0].failureSummary?.split('\n')[1]?.trim().slice(0, 170)}`, wo);
        if (w === 1440 || w === 390) { // Tastatur: Fokus sichtbar, keine Falle
            const g = new Set(); let ohne = null;
            for (let i = 0; i < 12; i++) { await s.keyboard.press('Tab'); await s.waitForTimeout(60); const e = await s.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const c = getComputedStyle(a), r = a.getBoundingClientRect(); return { k: a.outerHTML.slice(0, 90), sicht: (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== 'none', im: r.width > 0 && r.bottom > 0 && r.top < innerHeight }; }); if (!e) break; g.add(e.k); if (!e.sicht || !e.im) ohne ??= e.k; }
            if (ohne) f(`Fokus nicht sichtbar: ${ohne}`, wo);
        }
        if (O) await s.screenshot({ path: `${O}/${w}${p.replace(/\W+/g, '_')}.png`, fullPage: process.env.VOLL === '1' });
    }
    await x.close();
}
await Promise.all((process.env.BREITE ? [+process.env.BREITE] : W).map(strecke)); await b.close();
console.log(`${n} Ansichten geprüft`); for (const [t, w] of F) console.log(`- ${t}\n    ${w.length}× z. B. ${w.slice(0, 2).join(', ')}`); if (!F.size) console.log('Keine Beanstandungen'); process.exit(F.size ? 1 : 0);
