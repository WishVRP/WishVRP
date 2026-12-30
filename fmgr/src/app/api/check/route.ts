import { site } from "@/config/site";
import { clientKey, sameOrigin } from "@/lib/client-key";
import { count } from "@/lib/limits";
import { mitLadezeit } from "@/lib/check/engine";
import { pageSpeed } from "@/lib/pagespeed";
import { unterschreiben } from "@/lib/siegel";
import type { CheckEvent } from "@/lib/check/types";

export const dynamic = "force-dynamic";
const line = (e: CheckEvent) => JSON.stringify(e) + "\n";
const out = (body: BodyInit, status = 200) => new Response(body, { status, headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "x-accel-buffering": "no" } });

/** Reicht die Prüfung an den getrennten Abrufdienst weiter. Speichert und protokolliert keine Adresse. */
export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return out(line({ type: "fehler", code: "eingabe" }), 403);
  const raw = await req.text();
  if (raw.length > 4000) return out(line({ type: "fehler", code: "eingabe" }), 413);
  let url = "", speed = false;
  try { const b = JSON.parse(raw) as { url?: unknown; speed?: unknown }; url = typeof b.url === "string" ? b.url : ""; speed = b.speed === true; } catch { return out(line({ type: "fehler", code: "eingabe" }), 400); }
  if (!site.features.urlCheck) return out(line({ type: "fehler", code: "aus" }));
  await count("check_start");
  let res: Response;
  try {
    res = await fetch(`${process.env.CHECKER_URL ?? "http://127.0.0.1:4100"}/check`, { method: "POST", cache: "no-store", signal: req.signal, headers: { "x-checker-token": process.env.CHECKER_TOKEN ?? "", "x-client": clientKey(req.headers) }, body: JSON.stringify({ url }) });
  } catch { return out(line({ type: "fehler", code: "intern" })); }
  if (!res.ok || !res.body) return out(line({ type: "fehler", code: "intern" }));

  // Das Ergebnis erhält eine Signatur für den Mailversand. Mit Geschwindigkeitsmessung kommt es erst nach der Antwort von Google. Gezählt wird nur, dass eine Prüfung fertig wurde.
  const enc = new TextEncoder(), reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  return out(new ReadableStream({
    async start(c) {
      let buf = "";
      for (;;) {
        const r = await reader.read();
        buf += r.value ?? "";
        const parts = buf.split("\n"); buf = parts.pop() ?? "";
        for (const p of parts) {
          if (!p) continue;
          const e = JSON.parse(p) as CheckEvent;
          if (e.type === "ergebnis") {
            await count("check_fertig");
            if (speed && site.features.pageSpeed) e.report = mitLadezeit({ ...e.report, speed: await pageSpeed(e.report.meta.shownUrl) });
            e.report = unterschreiben(e.report);
          }
          c.enqueue(enc.encode(line(e)));
        }
        if (r.done) break;
      }
      c.close();
    },
  }));
}
