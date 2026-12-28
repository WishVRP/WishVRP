// Laborwerte auf gedrosseltem Handyprofil: 4× langsamere CPU, 1,6 Mbit/s, 150 ms. Keine Felddaten.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright');
const B = process.env.BASIS ?? 'http://localhost:8000', P = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/eventvault/', '/evermemory/', '/eventvault/preise/', '/hochzeit/sitzplan/', '/tools/fotoaufgaben-generator/', '/gestalten/eventvault', '/s/demo-hochzeit', '/s/demo-gedenkseite', '/s/demo-partyspiel/mitmachen'];
const b = await chromium.launch(); let schlecht = 0; console.log('Seite                               LCP ms   CLS  TBT ms  Klick ms   KB  LCP-Element');
for (const p of P) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), s = await c.newPage(), k = await c.newCDPSession(s); let kb = 0;
    await k.send('Network.enable'); k.on('Network.loadingFinished', (e) => { kb += e.encodedDataLength / 1024; });
    await k.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await k.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await s.addInitScript(() => { window.m = { lcp: 0, cls: 0, tbt: 0, klick: 0 }; const o = (t, f, x = {}) => new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type: t, buffered: true, ...x });
        o('largest-contentful-paint', (e) => { m.lcp = e.startTime; m.el = (e.element?.tagName ?? '') + ' ' + (e.url || e.element?.textContent || '').slice(-40).trim(); }); o('layout-shift', (e) => { if (!e.hadRecentInput) m.cls += e.value; }); o('longtask', (e) => { m.tbt += Math.max(0, e.duration - 50); }); o('event', (e) => { if (e.interactionId) m.klick = Math.max(m.klick, e.duration); }, { durationThreshold: 16 }); });
    await s.goto(B + p, { waitUntil: 'load' }); await s.waitForTimeout(600); const m0 = await s.evaluate(() => ({ ...m }));
    const ziel = s.locator('button.menue:visible, summary:visible, button:visible').first(); if (await ziel.count()) await ziel.tap({ noWaitAfter: true, timeout: 3000 }).catch(() => {}); await s.waitForTimeout(300);
    const m1 = await s.evaluate(() => ({ ...m })).catch(() => m0), z = m0.lcp > 2500 || m0.cls > .1 || m1.klick > 200; schlecht += z;
    console.log((z ? '! ' : '  ') + p.padEnd(34), String(Math.round(m0.lcp)).padStart(5), m0.cls.toFixed(3).padStart(6), String(Math.round(m0.tbt)).padStart(6), String(Math.round(m1.klick)).padStart(8), String(Math.round(kb)).padStart(6), ' ' + m0.el); await c.close();
}
await b.close(); console.log(schlecht ? `${schlecht} Seiten über den Zielwerten` : 'Alle Seiten innerhalb der Zielwerte (Labor)'); process.exit(schlecht ? 1 : 0);
