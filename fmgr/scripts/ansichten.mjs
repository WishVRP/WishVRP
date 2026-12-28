// Legt Ansichten des laufenden Stands ab: node scripts/ansichten.mjs docs/screenshots/durchgang-2
import fs from "node:fs";
import { chromium } from "playwright";
const ziel = process.argv[2] ?? "test-results/ansichten", base = "http://localhost:3000";
fs.mkdirSync(ziel, { recursive: true });
const b = await chromium.launch();
const bild = async (p, n, full = false) => { await p.waitForTimeout(900); await p.screenshot({ path: `${ziel}/${n}.jpg`, type: "jpeg", quality: 82, fullPage: full }); };
const arbeit = [["start", "/"], ["seo-check", "/seo-check/"], ["beispielbericht", "/seo-check/beispielbericht/"], ["fallstudie", "/ergebnisse/messermanufaktur-ulbrich/"], ["preise", "/preise/"], ["wissen", "/wissen/"], ["beitrag", "/wissen/viele-impressionen-wenige-klicks/"], ["branche-dachdecker", "/branchen/dachdecker/"], ["anfrage", "/projektanfrage/"], ["werkzeug", "/tools/weiterleitungsplan/"]];
await Promise.all([["390", 390, 844], ["1440", 1440, 900]].map(async ([k, width, height]) => {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, locale: "de-DE" }), p = await c.newPage();
  for (const [n, u] of arbeit) { await p.goto(base + u); await bild(p, `${n}-${k}`); }
  await c.close();
}));
const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }), p = await c.newPage();
await p.goto(base + "/"); await bild(p, "start-ganz-1440", true);
// Kundenbereich mit den lokalen Testdaten (npm run setup)
if (fs.existsSync(".lokal-zugang.txt")) {
  const [, mail, pw] = fs.readFileSync(".lokal-zugang.txt", "utf8").match(/(kontakt@musterschmiede\.example)\D*?[\s:|]+(\S+)\s*$/m) ?? [];
  if (pw) { await p.goto(base + "/anmelden/"); await p.fill("#l-e", mail); await p.fill("#l-p", pw); await p.getByRole("button", { name: "Anmelden" }).click(); await p.waitForURL(/portal/); if (!/portal\/[0-9a-f-]{30}/.test(p.url())) await p.locator("main a[href^='/portal/']:not([href='/portal/'])").first().click(); await p.waitForURL(/portal\/[0-9a-f-]{30}/); await bild(p, "kundenbereich-testdaten-1440", true); }
}
await b.close();
