// Erzeugt die Vorschaubilder der Designkonzepte. Voraussetzung: Server läuft lokal. Aufruf: node scripts/entwuerfe.mjs [Adresse] [slug,slug]
import fs from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
const base = process.argv[2] ?? "http://localhost:3000", nur = process.argv[3]?.split(",");
const slugs = [...fs.readFileSync("src/config/designs.ts", "utf8").matchAll(/\{ slug: "([\w-]+)"/g)].map((m) => m[1]).filter((s) => !nur || nur.includes(s));
for (const d of ["src/assets/entwuerfe", "public/entwuerfe/voll"]) fs.mkdirSync(d, { recursive: true });
const HELD = "ziegelrot"; // Motiv der Startseite: zusätzlich als „Lesart der Suchmaschine“
const b = await chromium.launch(), rest = slugs.flatMap((s) => [[s, false], [s, true], ...(s === HELD ? [[s, false, true]] : [])]);
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let x; (x = rest.shift());) {
    const [s, m, x2] = x, p = await b.newPage({ viewport: m ? { width: 390, height: 800 } : { width: 1280, height: 960 }, deviceScaleFactor: m ? 1.6 : x2 ? 2 : 1 });
    await p.goto(`${base}/entwurf-ansicht/${s}/${m ? "?m=1" : x2 ? "?x=1" : ""}`, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    const shot = await p.screenshot({ clip: m ? { x: 0, y: 0, width: 390, height: 780 } : { x: 0, y: 0, width: 1280, height: 960 } });
    await sharp(shot).webp({ quality: 78 }).toFile(`src/assets/entwuerfe/${s}-${m ? "mobil" : x2 ? "lesart" : "desktop"}.webp`);
    if (!x2) { // Ganze Seite für die Vollbildansicht der Galerie, wird erst beim Öffnen geladen
      const hoch = await p.evaluate(() => Math.ceil(document.querySelector(".ew").getBoundingClientRect().height));
      await p.setViewportSize({ width: m ? 390 : 1280, height: hoch });
      await sharp(await p.screenshot({ clip: { x: 0, y: 0, width: m ? 390 : 1280, height: hoch } })).webp({ quality: 74 }).toFile(`public/entwuerfe/voll/${s}-${m ? "mobil" : "desktop"}.webp`);
    }
    await p.close();
  }
}));
await b.close();
const alle = fs.readdirSync("src/assets/entwuerfe").filter((f) => f.endsWith("-desktop.webp")).map((f) => f.replace("-desktop.webp", "")), v = (s) => s.replace(/-/g, "_");
fs.writeFileSync("src/assets/entwuerfe/index.ts", `// Erzeugt von scripts/entwuerfe.mjs\nimport type { StaticImageData } from "next/image";\n${alle.map((s) => `import ${v(s)}_d from "./${s}-desktop.webp";\nimport ${v(s)}_m from "./${s}-mobil.webp";`).join("\n")}\nexport const entwurfBild: Record<string, { d: StaticImageData; m: StaticImageData }> = {\n${alle.map((s) => `  ${JSON.stringify(s)}: { d: ${v(s)}_d, m: ${v(s)}_m },`).join("\n")}\n};\n`);
console.log(slugs.length, "Konzepte");
