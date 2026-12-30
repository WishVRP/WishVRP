// Labormessung am gebauten Stand: Chromium, Netz 1,6 Mbit/s mit 150 ms Laufzeit, Prozessor vierfach gebremst, 390 × 844. Median aus drei Läufen. Keine Felddaten.
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3000";
const seiten = process.argv[3]?.split(",") ?? ["/", "/seo-check/", "/preise/", "/ergebnisse/messermanufaktur-ulbrich/", "/wissen/", "/wissen/viele-impressionen-wenige-klicks/", "/projektanfrage/"];
const med = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
const b = await chromium.launch();
async function lauf(pfad, desktop) {
  const c = await b.newContext({ viewport: desktop ? { width: 1440, height: 900 } : { width: 390, height: 844 }, isMobile: !desktop, hasTouch: !desktop }), p = await c.newPage(), d = await c.newCDPSession(p);
  await d.send("Network.enable");
  await d.send("Network.emulateNetworkConditions", desktop ? { offline: false, latency: 40, downloadThroughput: 1_250_000, uploadThroughput: 1_250_000 } : { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 94_000 });
  if (!desktop) await d.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let bytes = 0; d.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; });
  await p.addInitScript(() => { window.__m = { lcp: 0, cls: 0, inp: 0, el: "" }; const o = (t, f, x = {}) => new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type: t, buffered: true, ...x });
    o("largest-contentful-paint", (e) => { window.__m.lcp = e.startTime; window.__m.el = e.element?.tagName ?? ""; }); o("layout-shift", (e) => { if (!e.hadRecentInput) window.__m.cls += e.value; }); o("event", (e) => { if (e.interactionId) window.__m.inp = Math.max(window.__m.inp, e.duration); }, { durationThreshold: 16 }); });
  await p.goto(base + pfad, { waitUntil: "load" }); await p.waitForTimeout(1200);
  const vor = await p.evaluate(() => ({ ...window.__m })), kb = bytes / 1024;
  // Bedienung: Menü öffnen und schließen, erstes Aufklappfeld, Eingabe
  if (!desktop) { await p.getByRole("button", { name: "Menü öffnen" }).click(); await p.waitForTimeout(150); await p.getByRole("button", { name: "Menü schließen" }).click(); }
  for (const s of ["details summary", "input.eingabe, .url-form input, input[type=search]"]) { const x = p.locator(s).first(); if (await x.isVisible().catch(() => false)) { await x.click(); if (s.includes("input")) await p.keyboard.type("abc"); await p.waitForTimeout(100); } }
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300);
  const n = await p.evaluate(() => window.__m); await c.close();
  return { lcp: vor.lcp, el: vor.el, cls: n.cls, inp: n.inp, kb };
}
for (const desktop of [false, true]) {
  console.log(desktop ? "\nDesktop 1440 × 900, 10 Mbit/s, 40 ms" : "Smartphone 390 × 844, 1,6 Mbit/s, 150 ms, Prozessor ÷4");
  for (const s of seiten) { const r = []; for (let i = 0; i < 3; i++) r.push(await lauf(s, desktop)); const m = (k) => med(r.map((x) => x[k])); console.log(`${s.padEnd(46)} LCP ${(m("lcp") / 1000).toFixed(2)} s (${r[0].el})  CLS ${m("cls").toFixed(3)}  Reaktion ${m("inp")} ms  ${Math.round(m("kb"))} KB`); }
}
await b.close();
