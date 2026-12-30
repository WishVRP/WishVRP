// Lädt die ausgewählten Fotos der Designkonzepte (Unsplash-Lizenz) und legt sie verkleinert unter public/entwuerfe/bild ab.
// Aufruf: node scripts/entwurfsbilder.mjs. Quellen und Motive stehen in assets/entwurfsbilder.json.
import fs from "node:fs";
import sharp from "sharp";
const q = JSON.parse(fs.readFileSync("assets/entwurfsbilder.json", "utf8")).bilder;
const neu = Object.entries(q).filter(([k]) => !fs.existsSync(`public/entwuerfe/bild/${k}-1500.webp`));
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let x; (x = neu.shift());) {
    const [k, id] = x, r = await fetch(`https://images.unsplash.com/photo-${id}?w=1600&q=85&fm=jpg`);
    if (!r.ok) { console.error(k, r.status); continue; }
    const b = Buffer.from(await r.arrayBuffer());
    for (const w of [700, 1500]) await sharp(b).resize({ width: w, height: w, fit: "inside" }).webp({ quality: w > 1000 ? 62 : 66 }).toFile(`public/entwuerfe/bild/${k}-${w}.webp`);
  }
}));
