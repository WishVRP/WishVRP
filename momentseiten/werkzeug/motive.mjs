// Erzeugt die eigenen Kompositionen: node werkzeug/motive.mjs [motiv …]
import { createRequire } from 'module'; import { writeFileSync } from 'fs'; import { execFileSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdtempSync } from "fs"; import { tmpdir } from "os"; const tmp = mkdtempSync(tmpdir()+"/motive-");
const only = process.argv.slice(2), dir = new URL('../public/motive/', import.meta.url).pathname;
const b = await chromium.launch(), p = await b.newPage(); await p.goto(new URL('motive.html', import.meta.url).href); await p.evaluate("Promise.all([document.fonts.load('400 66px Caveat'), document.fonts.load('700 112px Caveat')])");
for (const m of await p.evaluate('Object.keys(M)')) { if (only.length && !only.includes(m)) continue;
  const d = await p.evaluate(`x.setTransform(1,0,0,1,0,0),x.globalAlpha=1,x.filter='none',M['${m}'](),c.toDataURL('image/png')`);
  writeFileSync(`${tmp}/${m}.png`, Buffer.from(d.split(',')[1], 'base64'));
  for (const w of [800, 1600]) for (const e of ['webp', 'jpg']) execFileSync('convert', [`${tmp}/${m}.png`, '-resize', `${w}x`, '-quality', w > 800 ? '74' : '78', `${dir}${m}-${w}.${e}`]);
  execFileSync('rm', [`${tmp}/${m}.png`]); }
await b.close();
