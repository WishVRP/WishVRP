// Eigene Ansichten der öffentlichen Startseite des freigegebenen Referenzkunden. Nur öffentliche Seite, ein Aufruf je Ansicht.
import { chromium, devices } from "playwright";
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
const b = await chromium.launch({ proxy });
for (const [n, o] of [["desktop", { viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1.5 }], ["mobil", devices["iPhone 13"]]]) {
  const c = await b.newContext({ ...o, reducedMotion: "reduce", locale: "de-DE", ignoreHTTPSErrors: false });
  const p = await c.newPage();
  try { const r = await p.goto("https://messermanufaktur-ulbrich.de/", { waitUntil: "load", timeout: 30000 }); console.log(n, r.status(), await p.title()); await p.waitForTimeout(2500); await p.screenshot({ path: `assets/original/ulbrich-${n}.png` }); } catch (e) { console.log(n, e.message.slice(0, 200)); }
}
await b.close();
