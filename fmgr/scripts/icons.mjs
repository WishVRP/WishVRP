// Rastert die Favicon-Varianten aus der SVG-Marke.
import sharp from "sharp";
import fs from "node:fs";
const svg = fs.readFileSync("public/marke/fmgr-zeichen.svg");
const square = Buffer.from(svg.toString().replace('rx="340"', 'rx="0"'));
await sharp(square, { density: 200 }).resize(180).png().toFile("src/app/apple-icon.png");
for (const s of [192, 512]) await sharp(svg, { density: 300 }).resize(s).png().toFile(`public/marke/icon-${s}.png`);
// ICO mit eingebettetem 32er-PNG
const png = await sharp(svg, { density: 100 }).resize(32).png().toBuffer();
const h = Buffer.alloc(22);
h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h[6] = 32; h[7] = 32; h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12);
h.writeUInt32LE(png.length, 14); h.writeUInt32LE(22, 18);
fs.writeFileSync("public/favicon.ico", Buffer.concat([h, png]));
