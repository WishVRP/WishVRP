// Bildschirmfotos: node werkzeug/schau.mjs <ordner> <breite> <pfad…>  (NODE_PATH muss auf globales Playwright zeigen)
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')(process.env.PLAYWRIGHT ?? 'playwright');
const [ordner, breite, ...pfade] = process.argv.slice(2), voll = process.env.VOLL !== '0';
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +breite, height: +breite < 700 ? 800 : 900 }, reducedMotion: 'reduce' });
await Promise.all(pfade.map(async (p) => { const s = await c.newPage(), f = []; s.on('console', (m) => m.type() === 'error' && f.push(m.text())); s.on('pageerror', (e) => f.push(String(e)));
  await s.goto((process.env.BASIS ?? 'http://localhost:8000') + p, { waitUntil: 'load' });
  if (voll) { const h = await s.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 700) { await s.evaluate((v) => scrollTo(0, v), y); await s.waitForTimeout(40); } await s.evaluate(() => scrollTo(0, 0)); await s.waitForTimeout(150); }
  const breit = await s.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await s.screenshot({ path: `${ordner}/${p.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '_') || 'start'}-${breite}.png`, fullPage: voll });
  if (breit > 0) f.push(`Überlauf ${breit}px`); if (f.length) console.log(p, breite, f.slice(0, 4)); }));
await b.close();
