import fs from "node:fs";
import { describe, expect, it } from "vitest";

/** WCAG 2.x Kontrastverhältnis */
function lum(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const css = fs.readFileSync("src/app/globals.css", "utf8");
const token = (name: string) => css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))![1];

describe("Farbkontraste (WCAG AA, 4,5:1 für Text)", () => {
  for (const fg of ["fg", "muted", "subtle", "violet-soft", "pink", "danger", "ok"]) {
    for (const bg of ["ink", "night"]) {
      it(`${fg} auf ${bg}`, () => expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(4.5));
    }
  }
  it("weiße Schrift auf Primär-Button und Verlaufsflächen", () => {
    const stops = [...css.matchAll(/linear-gradient\((?:110|135)deg, (#[0-9a-f]{6}), (#[0-9a-f]{6})\)/g)].flatMap((m) => [m[1], m[2]]);
    expect(stops.length).toBeGreaterThanOrEqual(4);
    for (const s of stops) expect(ratio("#ffffff", s), s).toBeGreaterThanOrEqual(4.5);
  });
});
