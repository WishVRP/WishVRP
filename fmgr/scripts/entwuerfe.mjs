// Erzeugt die Vorschaubilder der Designkonzepte. Voraussetzung: Server läuft lokal. Aufruf: node scripts/entwuerfe.mjs [Adresse] [slug,slug]
import fs from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
const base = process.argv[2] ?? "http://localhost:3000", nur = process.argv[3]?.split(",");
const slugs = [...fs.readFileSync("src/config/designs.ts", "utf8").matchAll(/\{ slug: "([\w-]+)"/g)].map((m) => m[1]).filter((s) => !nur || nur.includes(s));
fs.mkdirSync("src/assets/entwuerfe", { recursive: true });
const b = await chromium.launch(), rest = slugs.flatMap((s) => [[s, false], [s, true]]);
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let x; (x = rest.shift());) {
    const [s, m] = x, p = await b.newPage({ viewport: m ? { width: 390, height: 800 } : { width: 1280, height: 960 }, deviceScaleFactor: m ? 1.6 : 1 });
    await p.goto(`${base}/entwurf-ansicht/${s}/${m ? "?m=1" : ""}`, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    const shot = await p.screenshot({ clip: m ? { x: 0, y: 0, width: 390, height: 780 } : { x: 0, y: 0, width: 1280, height: 960 } });
    await sharp(shot).webp({ quality: 78 }).toFile(`src/assets/entwuerfe/${s}-${m ? "mobil" : "desktop"}.webp`);
    await p.close();
  }
}));
await b.close();
console.log(slugs.length, "Konzepte");
