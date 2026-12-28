// node scripts/shot.mjs <zielordner> <pfad[,pfad]> [breitexhoehe,...] [--voll] [--3d] [--scale=2]
import { chromium } from "playwright";
import fs from "node:fs";
const [dir, paths, sizes = "390x844,1440x900", ...f] = process.argv.slice(2);
const base = process.env.BASE ?? "http://localhost:3000";
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const scale = Number(f.find((x) => x.startsWith("--scale="))?.slice(8) ?? 1);
await Promise.all(sizes.split(",").map(async (s) => {
  const [w, h] = s.split("x").map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: f.includes("--ruhig") ? "reduce" : "no-preference" });
  p.on("console", (m) => m.type() === "error" && console.log("KONSOLE", m.text().slice(0, 200)));
  for (const x of paths.split(",")) {
    await p.goto(base + x + (f.includes("--3d") ? "?lupe=3d" : ""), { waitUntil: "load" });
    await p.waitForTimeout(f.includes("--3d") ? 3500 : 500);
    if (f.includes("--voll")) { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }); await p.waitForTimeout(300); }
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 0) console.log("ÜBERBREITE", x, s, over);
    await p.screenshot({ path: `${dir}/${(x.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "start")}-${w}${f.includes("--voll") ? "-voll" : ""}.png`, fullPage: f.includes("--voll") });
  }
}));
await b.close();
