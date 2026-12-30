import { describe, expect, it } from "vitest";
import { corePages } from "@/config/pages";
import { rules } from "@/lib/check/rules";
import { evaluate } from "@/lib/check/engine";
import { allDocs, editorialWarnings, published } from "@/lib/content";
import { entries } from "@/lib/sitemap";
import { relaunchCount } from "@/lib/tools/checklist";
import { compare, parseCount } from "@/lib/tools/ctr";
import { checkJsonLd } from "@/lib/tools/jsonld";
import { analyse, parseRows, toApache, toCsv } from "@/lib/tools/redirects";

describe("Werkzeuge", () => {
  it("zerlegt den Klickunterschied vollständig", () => {
    const r = compare({ clicks: 120, impressions: 4000 }, { clicks: 150, impressions: 7500 }) as Record<string, number>;
    expect(Object.values(r).filter((x) => typeof x === "number").map((x) => Math.round(x * 1000) / 1000)).toEqual(expect.arrayContaining([30, 105, -75]));
    expect(parseCount("4.000")).toBe(4000); expect(parseCount("-3")).toBeNull();
  });
  it("findet Ketten, Schleifen und doppelte Einträge", () => {
    const a = analyse(parseRows("/a ; /b\n/b ; /c\n/x ; /y\n/y ; /x\n/a ; /d"));
    const t = a.issues.map((i) => i.text).join(" ");
    expect(t).toMatch(/Kette/); expect(t).toMatch(/Schleife|zurück/i); expect(t).toMatch(/doppelt|zweimal|schon/i);
  });
  it("entschärft Formeln in CSV und Sonderzeichen in Regeln", () => {
    expect(toCsv([{ from: "=1+1", to: "/a" }])).toContain("'=1+1");
    expect(toApache([{ from: "/a.b", to: "/c/" }])).toContain("a\\.b");
  });
  it("nennt die Zeile eines JSON-Fehlers", () => {
    expect(checkJsonLd('{"@context":"https://schema.org",\n"@type":"Service",,}')).toMatchObject({ ok: false, line: 2 });
    expect(checkJsonLd('{"@context":"https://schema.org","@type":"Service","name":"x"}')).toMatchObject({ ok: true, types: ["Service"] });
  });
  it("Relaunch-Checkliste hat die beworbene Zahl an Punkten", () => { expect(relaunchCount).toBe(26); });
});
describe("Inhalte", () => {
  it("jede Prüfregel ist öffentlich beschrieben", () => {
    const ids = evaluate("<title>x</title>", { mode: "url", shownUrl: "https://x.example/" }).findings.map((f) => f.id);
    expect(ids.filter((i) => !rules[i])).toEqual([]); expect(Object.keys(rules).filter((k) => !ids.includes(k) && k !== "ladezeit" /* kommt erst mit der Messung dazu */)).toEqual([]);
  });
  it("mindestens 36 Fachseiten, eindeutige Titel und Beschreibungen, keine Redaktionshinweise", () => {
    expect(published().length + corePages.filter((p) => p.group === "werkzeug").length).toBeGreaterThanOrEqual(36);
    const seiten = [...corePages.map((p) => [p.title, p.description]), ...published().map((d) => [d.title, d.description])] as [string, string][];
    for (const i of [0, 1]) expect(new Set(seiten.map((s) => s[i])).size).toBe(seiten.length);
    expect(editorialWarnings(allDocs(), "2026-12-30", corePages.map((p) => p.path))).toEqual([]);
  });
  it("Sitemap enthält jede Adresse einmal und nur freigegebene", async () => {
    const p = Object.values(await entries()).flat().map((e) => e.path);
    expect(new Set(p).size).toBe(p.length); expect(p.every((x) => x.startsWith("/") && x.endsWith("/"))).toBe(true);
    for (const x of corePages.filter((c) => !c.index)) expect(p).not.toContain(x.path);
  });
});
