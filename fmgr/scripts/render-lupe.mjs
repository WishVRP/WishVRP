// Erzeugt das Standbild der Lupe aus derselben 3D-Szene: npm run lupe
import { chromium } from "playwright";
import sharp from "sharp";
import { build } from "esbuild";
const out = await build({ stdin: { contents: `import {createLens} from "./src/components/lens/scene.ts"; const c=document.querySelector("canvas"); const l=createLens(c,1400,{still:true}); l.draw(); window.ready=c.toDataURL("image/png");`, resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "iife", minify: true });
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage();
p.on("console", (m) => console.log(m.text())); p.on("pageerror", (e) => console.log(e.message));
await p.setContent('<canvas width="1400" height="1400"></canvas>');
await p.addScriptTag({ content: out.outputFiles[0].text });
const url = await p.evaluate(() => window.ready);
await b.close();
const png = Buffer.from(url.split(",")[1], "base64");
for (const s of [480, 960, 1400]) {
  await sharp(png).resize(s).avif({ quality: 58 }).toFile(`public/lupe/lupe-${s}.avif`);
  await sharp(png).resize(s).webp({ quality: 80, alphaQuality: 90 }).toFile(`public/lupe/lupe-${s}.webp`);
}
await sharp({ create: { width: 1000, height: 1000, channels: 3, background: "#090E18" } }).composite([{ input: await sharp(png).resize(1000).png().toBuffer() }]).png().toFile(process.argv[2] ?? "/dev/null");
