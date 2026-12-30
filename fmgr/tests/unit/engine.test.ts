import { describe, expect, it } from "vitest";
import { evaluate, readPage, safeUrl } from "@/lib/check/engine";
import { demoReport } from "@/lib/check/demo";
import { allowed } from "@/lib/check/robots";
import type { FetchMeta } from "@/lib/check/types";

const meta: FetchMeta = { mode: "url", shownUrl: "https://betrieb.example/", status: 200, https: true, redirects: 0, xRobots: "", robots: { found: false, googlebot: true, oaiSearch: true, perplexity: true } };
const words = "Wort ".repeat(130);
const good = `<html lang="de"><head><title>Dachreparatur in 48 Stunden | Muster</title><meta name="description" content="Text"><meta name="viewport" content="width=device-width"><link rel="canonical" href="https://betrieb.example/"><script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness","name":"Muster","telephone":"+49 000","address":{"@type":"PostalAddress","addressLocality":"Musterstadt"}}</script></head><body><h1>Dach</h1><h2>Ablauf</h2><p>${words}</p><img src="a.jpg" alt="Dach" width="3" height="2"><a href="/preise/">Preise</a><a href="/impressum/">Impressum</a><a href="tel:1">Anrufen</a></body></html>`;
const st = (html: string, m: FetchMeta = meta) => Object.fromEntries(evaluate(html, m).findings.map((f) => [f.id, f.status]));

describe("Regeln", () => {
  it("bewertet eine saubere Seite ohne erfundene Mängel", () => {
    const r = evaluate(good, meta);
    expect(r.findings.filter((f) => f.status === "offen")).toEqual([]);
    expect(r.tasks).toEqual([]);
    expect(r.fulfilled).toBe(r.checkable);
  });
  it("zählt Unbekanntes und nicht Anwendbares nicht in den Nenner", () => {
    const r = evaluate(good, meta);
    const by = (s: string) => r.findings.filter((f) => f.status === s).length;
    expect(r.checkable).toBe(by("erfuellt") + by("offen"));
    expect(r.checkable).toBeLessThan(r.findings.length);
    expect(r.openChecks).toBe(by("manuell") + by("unbekannt") + r.manual.length);
  });
  it("urteilt nicht über Inhalte, die erst per JavaScript entstehen", () => {
    const s = st('<html lang="de"><head><title>App | Muster</title></head><body><div id="root"></div><script src="a.js"></script></body></html>');
    for (const id of ["h1", "text", "links", "alt", "anbieter"]) expect(s[id]).toBe("unbekannt");
  });
  it("trennt fehlende Alt-Attribute von erlaubten leeren", () => {
    const p = readPage('<img src="a.jpg"><img src="b.jpg" alt=""><img src="c.jpg" alt="Amboss">');
    expect(p.images).toMatchObject({ total: 3, noAlt: 1, emptyAlt: 1 });
    expect(st(good.replace('alt="Dach"', 'alt=""')).alt).toBe("erfuellt");
  });
  it("erkennt noindex in HTML und Kopfzeile", () => {
    expect(st(good.replace("</head>", '<meta name="robots" content="NOINDEX, follow"></head>')).noindex).toBe("offen");
    expect(st(good, { ...meta, xRobots: "googlebot: noindex" })["noindex-header"]).toBe("offen");
  });
  it("behandelt fehlende freiwillige Angaben neutral", () => {
    const s = st(good.replace(/<link[^>]+>/, "").replace(/<script.*?<\/script>/, ""));
    expect(s.canonical).toBe("entfaellt");
    expect(s.jsonld).toBe("entfaellt");
  });
  it("meldet kaputtes JSON-LD, abweichenden und doppelten Canonical", () => {
    expect(st(good.replace("</head>", '<script type="application/ld+json">{"a":</script></head>')).jsonld).toBe("offen");
    expect(st(good.replace("betrieb.example/\"><script", "betrieb.example/x/\"></head>")).canonical).toBe("manuell");
    expect(st(good.replace("</head>", '<link rel="canonical" href="https://betrieb.example/b/"></head>')).canonical).toBe("offen");
  });
  it("ignoriert Titel in SVG und Text in Skripten", () => {
    const p = readPage("<title>Echt</title><svg><title>Icon</title></svg><script>var a='<h1>Falsch</h1>'</script><style>p{}</style>");
    expect(p.titles).toEqual(["Echt"]);
    expect(p.headings).toEqual([]);
    expect(p.words).toBe(0);
  });
  it("prüft Dateien ohne Aussagen über den Server", () => {
    const s = st(good, { mode: "datei", shownUrl: "seite.html" });
    for (const id of ["abruf", "https", "noindex-header", "robots"]) expect(s[id]).toBe("entfaellt");
  });
  it("übersteht leere, kaputte und tief verschachtelte Eingaben schnell", () => {
    const t = Date.now();
    evaluate("", meta); evaluate("<", meta); evaluate("<div>".repeat(300_000), meta); evaluate("<a href=x>".repeat(100_000), meta);
    evaluate('<script type="application/ld+json">' + "[".repeat(100_000) + "</script>", meta);
    expect(Date.now() - t).toBeLessThan(4000);
  });
  it("Demo: Zahlen werden berechnet, höchstens drei Aufgaben", () => {
    const r = demoReport();
    expect(r.tasks.length).toBe(3);
    expect(r.checkable).toBeGreaterThan(r.fulfilled);
    expect(r.tasks.every((t) => t.massnahme && t.auswirkung && t.aufwand)).toBe(true);
  });
  it("entfernt Parameter und Zugangsdaten aus angezeigten Adressen", () => {
    expect(safeUrl("https://a:b@x.de/p?token=geheim#z")).toBe("https://x.de/p");
  });
});

describe("robots.txt", () => {
  const t = "User-agent: *\nDisallow: /intern\nAllow: /intern/offen\n\nUser-agent: GPTBot\nUser-agent: OAI-SearchBot\nDisallow: /\n\nUser-agent: Googlebot\nDisallow: /*.pdf$";
  it("folgt der längsten Regel und der passenden Gruppe", () => {
    expect(allowed(t, "Andere", "/intern/x")).toBe(false);
    expect(allowed(t, "Andere", "/intern/offen")).toBe(true);
    expect(allowed(t, "OAI-SearchBot", "/")).toBe(false);
    expect(allowed(t, "Googlebot", "/a/b.pdf")).toBe(false);
    expect(allowed(t, "Googlebot", "/a/b.pdf?x")).toBe(true);
    expect(allowed(t, "Googlebot", "/intern")).toBe(true);
    expect(allowed("", "Googlebot", "/")).toBe(true);
  });
  it("bleibt bei bösartigen Mustern schnell", () => {
    const s = Date.now();
    allowed("User-agent: *\nDisallow: /" + "*a".repeat(5000) + "$", "x", "/" + "a".repeat(5000) + "b");
    expect(Date.now() - s).toBeLessThan(500);
  });
});
