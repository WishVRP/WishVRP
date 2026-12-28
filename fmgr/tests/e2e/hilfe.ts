import { createHmac } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";
/** Jeder Test bekommt eine eigene erfundene Absenderadresse, damit Mengengrenzen sich nicht zwischen Tests aufsummieren. */
export const test = base.extend({
  extraHTTPHeaders: async ({}, use, info) => { const h = createHmac("sha256", "test").update(info.testId + info.retry).digest(); await use({ "x-forwarded-for": `198.51.${h[0]}.${h[1]}` }); },
  page: async ({ page }, use) => {
    const fehler: string[] = [];
    page.on("pageerror", (e) => fehler.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error" && !/status of (4|5)\d\d|WebGL|GPU stall/.test(m.text())) fehler.push(m.text()); });
    await use(page);
    expect(fehler, "Fehler in der Browserkonsole").toEqual([]);
  },
});
export { expect };
export async function axe(page: Page) {
  const r = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  return r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
}
export const breite = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
export function totp(secret: string, t = Date.now()) {
  let bits = "";
  for (const c of secret.replace(/=+$/, "")) bits += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2))), n = Buffer.alloc(8);
  n.writeBigUInt64BE(BigInt(Math.floor(t / 30_000)));
  const h = createHmac("sha1", key).update(n).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0");
}
