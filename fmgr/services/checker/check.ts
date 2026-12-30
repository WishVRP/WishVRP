import { Agent, request, type Dispatcher } from "undici";
import { evaluate, safeUrl } from "../../src/lib/check/engine";
import { allowed } from "../../src/lib/check/robots";
import type { CheckEvent, FetchMeta } from "../../src/lib/check/types";
import { pruefeWebsite, type Holen } from "./website";
import { CheckError, parseTarget, pinnedLookup, resolvePublic, testTarget } from "./guard";

const LIMITS = { totalMs: Number(process.env.CHECKER_TIMEOUT_MS || 12_000), bytes: 2_000_000, robotsBytes: 500_000, redirects: 3 };
export const AGENT = "FMGR-Kurzpruefung";
const UA = `${AGENT}/1.0 (einmaliger Abruf auf Wunsch eines Nutzers)`;

const agent = new Agent({
  connect: { lookup: pinnedLookup(), timeout: 5000 }, connections: 4, pipelining: 0, maxHeaderSize: 32_768, headersTimeout: 8000, bodyTimeout: 8000,
  keepAliveTimeout: 1, keepAliveMaxTimeout: 1,
});

async function get(u: URL, signal: AbortSignal, accept: string, method: "GET" | "HEAD" = "GET"): Promise<Dispatcher.ResponseData> {
  const mapped = testTarget(u.hostname);
  const target = mapped ? new URL(u.pathname + u.search, `http://${u.hostname}:${mapped.split(":")[1]}`) : u;
  // Ausschließlich diese Kopfzeilen. Keine Cookies, kein Referer, keine Angaben über den Nutzer.
  return request(target, { dispatcher: agent, signal, method, headers: { "user-agent": UA, accept, "accept-language": "de", "accept-encoding": "identity" } });
}

async function readBody(res: Dispatcher.ResponseData, max: number): Promise<{ buf: Buffer; truncated: boolean }> {
  const parts: Buffer[] = [];
  let n = 0;
  for await (const chunk of res.body) {
    const c = chunk as Buffer;
    if (n + c.length > max) { parts.push(c.subarray(0, max - n)); res.body.destroy(); return { buf: Buffer.concat(parts), truncated: true }; }
    n += c.length; parts.push(c);
  }
  return { buf: Buffer.concat(parts), truncated: false };
}

const one = (h: string | string[] | undefined) => (Array.isArray(h) ? h.join(", ") : (h ?? ""));

function decode(buf: Buffer, type: string): string {
  const m = /charset=["']?([\w-]+)/i.exec(type) ?? /<meta[^>]{0,200}charset=["']?([\w-]+)/i.exec(buf.subarray(0, 2048).toString("latin1"));
  try { return new TextDecoder(m?.[1] ?? "utf-8").decode(buf); } catch { return new TextDecoder("utf-8").decode(buf); }
}

async function robotsFor(u: URL, signal: AbortSignal, cache: Map<string, string | null>): Promise<string | null> {
  if (cache.has(u.origin)) return cache.get(u.origin)!;
  let next = new URL("/robots.txt", u), txt: string | null = "";
  for (let i = 0; i <= 2; i++) {
    const res = await get(next, signal, "text/plain");
    if (res.statusCode >= 300 && res.statusCode < 400 && one(res.headers.location)) {
      await res.body.dump(); next = parseTarget(new URL(one(res.headers.location), next).href); continue;
    }
    // Serverfehler: Beschränkungen sind unbekannt, dann rufen wir die Seite nicht ab (RFC 9309).
    if (res.statusCode >= 500) { await res.body.dump(); txt = null; }
    else if (res.statusCode === 200) txt = (await readBody(res, LIMITS.robotsBytes)).buf.toString("utf8");
    else await res.body.dump();
    break;
  }
  cache.set(u.origin, txt);
  return txt;
}

/** Abruf für weitere Seiten: dieselben Schutzregeln, höchstens zwei Weiterleitungen, robots.txt wird beachtet. */
function holer(cache: Map<string, string | null>): Holen {
  return async (ziel, art, signal) => {
    try {
      let u = parseTarget(ziel.href);
      for (let i = 0; i <= 2; i++) {
        const regeln = await robotsFor(u, signal, cache);
        if (regeln === null || !allowed(regeln, AGENT, u.pathname + u.search)) return null;
        let res = await get(u, signal, art === "xml" ? "application/xml,text/xml" : "text/html", art === "kopf" ? "HEAD" : "GET");
        // Manche Server beantworten HEAD falsch. Vor einem Fehlerurteil fragen wir normal nach.
        if (art === "kopf" && res.statusCode >= 400) { await res.body.dump(); res = await get(u, signal, "text/html"); }
        if (res.statusCode >= 300 && res.statusCode < 400 && one(res.headers.location)) { await res.body.dump(); u = parseTarget(new URL(one(res.headers.location), u).href); continue; }
        const type = one(res.headers["content-type"]), status = res.statusCode;
        if (art === "kopf" || status !== 200 || (art === "html" && !/html/i.test(type))) { res.body.on("error", () => {}).destroy(); return { status, type, text: "", url: u }; }
        const { buf } = await readBody(res, art === "xml" ? 3_000_000 : 1_000_000);
        return { status, type, text: decode(buf, type), url: u };
      }
    } catch { /* nicht erreichbar oder nicht erlaubt: zählt nicht als Fehler der Website */ }
    return null;
  };
}

export async function runCheck(input: string, emit: (e: CheckEvent) => void): Promise<void> {
  const signal = AbortSignal.timeout(LIMITS.totalMs);
  try {
    let u = parseTarget(input);
    emit({ type: "schritt", step: "adresse" });
    if (!testTarget(u.hostname)) await resolvePublic(u.hostname);
    const cache = new Map<string, string | null>();
    let redirects = 0;
    for (;;) {
      if (!redirects) emit({ type: "schritt", step: "robots" });
      const robots = await robotsFor(u, signal, cache);
      if (robots === null || !allowed(robots, AGENT, u.pathname + u.search)) throw new CheckError("robots");
      if (!redirects) emit({ type: "schritt", step: "abruf" });
      const t0 = performance.now();
      const res = await get(u, signal, "text/html,application/xhtml+xml"), antwortMs = Math.round(performance.now() - t0);
      if (res.statusCode >= 300 && res.statusCode < 400 && one(res.headers.location)) {
        await res.body.dump();
        if (++redirects > LIMITS.redirects) throw new CheckError("weiterleitung");
        let target: string;
        try { target = new URL(one(res.headers.location), u).href; } catch { throw new CheckError("weiterleitung"); }
        u = parseTarget(target); // jede Station wird neu geprüft
        continue;
      }
      if (res.statusCode !== 200) { await res.body.dump(); throw new CheckError("status", res.statusCode); }
      const type = one(res.headers["content-type"]);
      if (type && !/^(text\/html|application\/xhtml\+xml)/i.test(type)) { res.body.destroy(); throw new CheckError("typ"); }
      if (Number(one(res.headers["content-length"])) > LIMITS.bytes * 5) { res.body.destroy(); throw new CheckError("groesse"); }
      const { buf, truncated } = await readBody(res, LIMITS.bytes);
      const html = decode(buf, type);
      const path = u.pathname + u.search;
      const meta: FetchMeta = {
        mode: "url", shownUrl: safeUrl(u.href), status: 200, https: u.protocol === "https:" && !testTarget(u.hostname), redirects, xRobots: one(res.headers["x-robots-tag"]).slice(0, 300), bytes: buf.length, truncated, antwortMs,
        robots: { found: robots !== "", googlebot: allowed(robots, "Googlebot", path), oaiSearch: allowed(robots, "OAI-SearchBot", path), perplexity: allowed(robots, "PerplexityBot", path) },
      };
      // Jeder gemeldete Schritt läuft wirklich. Die Zusatzangaben sind Messwerte dieser Prüfung.
      emit({ type: "schritt", step: "inhalt", info: `${Math.max(1, Math.round(buf.length / 1024))} KB, erste Antwort nach ${(antwortMs / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 })} s` });
      const vorab = evaluate(html, meta);
      emit({ type: "schritt", step: "website", info: `${vorab.checkable} Kriterien ausgewertet` });
      const website = await pruefeWebsite(u, html, robots, holer(cache)).catch(() => undefined);
      emit({ type: "schritt", step: "auswertung", info: website ? `${website.seiten.length} ${website.seiten.length === 1 ? "Seite" : "Seiten"}, ${website.links.geprueft} Links` : undefined });
      emit({ type: "ergebnis", report: evaluate(html, meta, new Date(), website) });
      return;
    }
  } catch (e) {
    const err = e as Error & { code?: string; cause?: unknown };
    if (e instanceof CheckError) return emit({ type: "fehler", code: e.code, httpStatus: e.httpStatus });
    if (err.cause instanceof CheckError) return emit({ type: "fehler", code: err.cause.code });
    if (signal.aborted || /TIMEOUT|TIMEDOUT/.test(err.code ?? "") || err.name === "TimeoutError") return emit({ type: "fehler", code: "zeit" });
    emit({ type: "fehler", code: "netz" });
  }
}
