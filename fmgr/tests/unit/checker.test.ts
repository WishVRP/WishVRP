import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { mitLadezeit, bewerte, evaluate } from "@/lib/check/engine";
import type { CheckEvent } from "@/lib/check/types";

let server: http.Server;
const hits: http.IncomingHttpHeaders[] = [];
type Mod = typeof import("../../services/checker/check");
type Guard = typeof import("../../services/checker/guard");
let mod: Mod, guard: Guard;
const page = `<html lang="de"><head><title>Test | Betrieb</title></head><body><h1>Test</h1>${"Wort ".repeat(120)}</body></html>`;

beforeAll(async () => {
  server = http.createServer((q, r) => {
    hits.push(q.headers);
    const host = q.headers.host?.split(":")[0];
    if (q.url === "/robots.txt") {
      if (host === "zu.fmgr") { r.end("User-agent: *\nDisallow: /"); return; }
      if (host === "rkaputt.fmgr") { r.writeHead(503).end(); return; }
      r.writeHead(404).end(); return;
    }
    const send = (h: Record<string, string>, b: string, s = 200) => r.writeHead(s, h).end(b);
    if (q.url === "/intern") return send({ location: "http://127.0.0.1/geheim" }, "", 302);
    if (q.url === "/meta") return send({ location: "http://169.254.169.254/latest" }, "", 302);
    if (q.url === "/port") return send({ location: "http://gut.fmgr:22/" }, "", 302);
    if (q.url === "/schema") return send({ location: "file:///etc/passwd" }, "", 302);
    if (q.url === "/schleife") return send({ location: "/schleife" }, "", 302);
    if (q.url === "/weiter") return send({ location: "/" }, "", 301);
    if (q.url === "/bild") return send({ "content-type": "image/png" }, "x");
    if (q.url === "/fehler") return send({}, "", 500);
    if (q.url === "/langsam") { r.writeHead(200, { "content-type": "text/html" }); r.write("<html>"); return; }
    if (q.url === "/gross") return send({ "content-type": "text/html" }, page + " ".repeat(3_000_000));
    if (q.url === "/noindex") return send({ "content-type": "text/html", "x-robots-tag": "noindex" }, page);
    if (q.url === "/latin") { r.writeHead(200, { "content-type": "text/html; charset=iso-8859-1" }); r.end(Buffer.from("<title>Küche</title>", "latin1")); return; }
    send({ "content-type": "text/html", "set-cookie": "a=b" }, page);
  });
  await new Promise<void>((d) => server.listen(0, "127.0.0.1", d));
  const at = `127.0.0.1:${(server.address() as AddressInfo).port}`;
  vi.stubEnv("CHECKER_TEST_MAP", JSON.stringify({ "gut.fmgr": at, "zu.fmgr": at, "rkaputt.fmgr": at }));
  vi.stubEnv("CHECKER_TIMEOUT_MS", "900");
  guard = await import("../../services/checker/guard");
  mod = await import("../../services/checker/check");
});
afterAll(() => { server.closeAllConnections(); server.close(); });

const run = async (u: string) => { const e: CheckEvent[] = []; await mod.runCheck(u, (x) => e.push(x)); return e; };
const last = async (u: string) => (await run(u)).at(-1)!;

describe("Ausgeschlossene Ziele", () => {
  it.each([
    "http://localhost/", "http://127.0.0.1/", "http://2130706433/", "http://0x7f.1/", "http://[::1]/", "http://[::ffff:10.0.0.1]/", "http://169.254.169.254/", "https://8.8.8.8/",
    "http://nas.local/", "http://db.internal/", "http://intranet/", "https://user:pw@firma.de/", "https://firma.de:8080/", "ftp://firma.de/", "file:///etc/passwd", "javascript:alert(1)", "firma.de:22",
  ])("%s", async (u) => { expect(await last(u)).toMatchObject({ type: "fehler", code: "ziel" }); });
  it.each(["", "   ", "zwei worte", "https://"])("Eingabefehler „%s“", async (u) => { expect(await last(u)).toMatchObject({ code: "eingabe" }); });

  it("erkennt nicht öffentliche Netze", () => {
    for (const ip of ["10.1.1.1", "172.16.0.1", "192.168.1.1", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::", "fc00::1", "fe80::1", "64:ff9b::a00:1", "2002:a00:1::", "::ffff:127.0.0.1"]) expect(guard.isPublicIp(ip), ip).toBe(false);
    for (const ip of ["93.184.215.14", "2606:2800:21f:cb07:6820:80da:af6b:8b2c"]) expect(guard.isPublicIp(ip), ip).toBe(true);
  });
  it("lehnt ab, sobald eine von mehreren DNS-Antworten intern ist", async () => {
    await expect(guard.resolvePublic("x.de", async () => [{ address: "93.184.215.14", family: 4 }, { address: "10.0.0.5", family: 4 }])).rejects.toMatchObject({ code: "ziel" });
  });
  it("prüft beim Verbindungsaufbau erneut (DNS-Rebinding)", async () => {
    let n = 0;
    const flip = async () => [{ address: n++ ? "127.0.0.1" : "93.184.215.14", family: 4 }];
    await guard.resolvePublic("x.de", flip);
    const err = await new Promise((d) => guard.pinnedLookup(flip)("x.de", { all: false }, (e) => d(e)));
    expect(err).toMatchObject({ code: "ziel" });
  });
});

describe("Abruf am lokalen Testserver", () => {
  it("liefert echte Schritte und ein Ergebnis", async () => {
    const e = await run("http://gut.fmgr/?token=geheim");
    expect(e.map((x) => (x.type === "schritt" ? x.step : x.type))).toEqual(["adresse", "robots", "abruf", "inhalt", "website", "auswertung", "ergebnis"]);
    expect(e.filter((x) => x.type === "schritt" && x.info).length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(e)).not.toContain("geheim");
  });
  it("sendet keine Cookies, keinen Referer und keine Nutzerdaten", () => {
    for (const h of hits) { expect(h.cookie).toBeUndefined(); expect(h.referer).toBeUndefined(); expect(h["x-client"]).toBeUndefined(); expect(h["user-agent"]).toContain("FMGR-Kurzpruefung"); }
  });
  it.each([["/intern", "ziel"], ["/meta", "ziel"], ["/port", "ziel"], ["/schema", "ziel"], ["/schleife", "weiterleitung"], ["/bild", "typ"], ["/fehler", "status"], ["/langsam", "zeit"]])("%s → %s", async (p, code) => {
    expect(await last(`http://gut.fmgr${p}`)).toMatchObject({ type: "fehler", code });
  });
  it("folgt erlaubten Weiterleitungen", async () => { expect(await last("http://gut.fmgr/weiter")).toMatchObject({ report: { meta: { redirects: 1 } } }); });
  it("begrenzt die Größe", async () => { expect(await last("http://gut.fmgr/gross")).toMatchObject({ report: { meta: { truncated: true, bytes: 2_000_000 } } }); });
  it("wertet Kopfzeilen und Zeichensatz aus", async () => {
    const n = await last("http://gut.fmgr/noindex");
    expect(n.type === "ergebnis" && n.report.findings.find((f) => f.id === "noindex-header")?.status).toBe("offen");
    const l = await last("http://gut.fmgr/latin");
    expect(l.type === "ergebnis" && l.report.findings.find((f) => f.id === "titel")?.beleg).toBe("Küche");
  });
  it("respektiert robots.txt, auch wenn sie nicht lesbar ist", async () => {
    expect(await last("http://zu.fmgr/")).toMatchObject({ code: "robots" });
    expect(await last("http://rkaputt.fmgr/")).toMatchObject({ code: "robots" });
  });
});

describe("Weitere Seiten derselben Website", () => {
  const seite = (t: string, links: string[] = [], mehr = "") => `<html lang="de"><head><title>${t}</title><meta name="description" content="Text">${mehr}</head><body><h1>${t}</h1>${links.map((l) => `<a href="${l}">Seite ${l}</a>`).join("")}</body></html>`;
  type W = typeof import("../../services/checker/website");
  const lauf = async (netz: Record<string, [number, string] | null>, start: string, robots = "", max?: Partial<W["WEBSITE"]>) => {
    const w: W = await import("../../services/checker/website"), rufe: string[] = [];
    const f = await w.pruefeWebsite(new URL("https://betrieb.example/"), start, robots, async (u) => { rufe.push(u.href); const r = netz[u.pathname]; return r === null ? null : { status: r?.[0] ?? 404, type: "text/html", text: r?.[1] ?? "", url: u }; }, { ...w.WEBSITE, ...max });
    return { f, rufe };
  };
  const karte = (p: string[]) => `<urlset>${p.map((x) => `<url><loc>https://betrieb.example${x}</loc></url>`).join("")}</urlset>`;
  it("findet defekte Links, doppelte Titel und fehlende Angaben", async () => {
    const { f } = await lauf({ "/a/": [200, seite("Start")], "/b/": [200, "<title>B</title><h1></h1>"], "/weg/": [404, ""], "/sitemap.xml": [200, karte(["/", "/a/", "/b/"])] }, seite("Start", ["/a/", "/b/", "/weg/"]));
    expect(f.links).toEqual({ geprueft: 3, defekt: [{ pfad: "/weg/", status: 404 }] }); expect(f.sitemap).toBe("gefunden");
    const st = Object.fromEntries(evaluate(seite("Start"), { mode: "url", shownUrl: "https://betrieb.example/" }, new Date(), f).findings.map((x) => [x.id, x.status]));
    expect(st).toMatchObject({ "defekte-links": "offen", "titel-eindeutig": "offen", "seiten-angaben": "offen", sitemap: "erfuellt" });
  });
  it("zählt Inhaltsseiten ohne Rechtstexte, Dateien, Parameter, Archive und Dubletten", async () => {
    const { f } = await lauf({ "/sitemap.xml": [200, karte(["/", "/a", "/a/", "/impressum/", "/datei.pdf", "/tag/x/", "/a/?b=1", "/leistung/"])] }, seite("Start"));
    expect(f.groesse).toMatchObject({ zahl: 3, basis: "sitemap", sicher: true });
  });
  it("kennzeichnet eine Schätzung ohne Sitemap als unsicher", async () => { const { f } = await lauf({ "/a/": [200, seite("A")] }, seite("Start", ["/a/"])); expect(f.sitemap).toBe("fehlt"); expect(f.groesse).toMatchObject({ zahl: 2, basis: "links", sicher: false }); });
  it("verlässt die Website nicht und hält die Grenzen ein", async () => {
    const viele = Array.from({ length: 60 }, (_, i) => `/s${i}/`), netz = Object.fromEntries(viele.map((p) => [p, [200, seite(p)] as [number, string]]));
    const { f, rufe } = await lauf(netz, seite("Start", ["https://fremd.example/x/", "http://127.0.0.1/", "/abmelden/", ...viele]), "Sitemap: https://fremd.example/sitemap.xml");
    expect(rufe.every((u) => u.startsWith("https://betrieb.example/"))).toBe(true); expect(rufe.some((u) => u.includes("abmelden"))).toBe(false);
    expect(f.seiten.length).toBeLessThanOrEqual(8); expect(f.links.geprueft).toBeLessThanOrEqual(27);
  });
});
describe("Werte von 0 bis 100", () => {
  const r = evaluate(page, { mode: "url", shownUrl: "https://betrieb.example/", https: true, antwortMs: 200 });
  it("entstehen nur aus geprüften Kriterien", () => {
    for (const t of r.teilwerte) { const f = r.findings.filter((x) => x.kategorie === t.key && ["erfuellt", "offen"].includes(x.status)); expect(t.pruefbar).toBe(f.length); if (f.length < 2) expect(t.wert).toBeNull(); else expect(t.wert).toBe(Math.round((f.filter((x) => x.status === "erfuellt").reduce((a, x) => a + x.gewicht, 0) / f.reduce((a, x) => a + x.gewicht, 0)) * 100)); }
  });
  it("bleiben ohne prüfbare Kriterien leer", () => { const l = bewerte({ ...r, findings: r.findings.map((f) => ({ ...f, status: "unbekannt" as const })) }); expect(l.gesamt).toBeNull(); expect(l.teilwerte.every((t) => t.wert === null)).toBe(true); expect(l.tasks).toEqual([]); });
  it("nehmen eine gemessene Ladezeit auf, sonst nicht", () => {
    expect(r.findings.some((f) => f.id === "ladezeit")).toBe(false);
    const mit = (lcpMs: number) => mitLadezeit({ ...r, speed: { lab: { lcpMs }, field: null, fetchedAt: "" } }).findings.filter((f) => f.id === "ladezeit").map((f) => f.status);
    expect(mit(1500)).toEqual(["erfuellt"]); expect(mit(6000)).toEqual(["offen"]);
  });
});
