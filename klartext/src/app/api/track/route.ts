import { getDb, schema } from "@/db";
import { clientIdentity, rateLimit } from "@/lib/rate-limit";

const clean = (v: unknown, max = 80) => (typeof v === "string" && v ? v.slice(0, max).replace(/[^\w\-./ äöüß]/gi, "") || null : null);

export async function POST(req: Request) {
  try {
    if (!(await rateLimit("track", clientIdentity(req.headers), 300, 3600))) return new Response(null, { status: 204 });
    const b = (await req.json()) as Record<string, unknown>;
    const path = clean(b.path, 200);
    if (!path || !path.startsWith("/") || path.startsWith("/admin")) return new Response(null, { status: 204 });
    const ua = req.headers.get("user-agent") ?? "";
    if (/bot|crawl|spider|headless/i.test(ua)) return new Response(null, { status: 204 });
    const db = await getDb();
    await db.insert(schema.pageViews).values({
      day: new Date().toISOString().slice(0, 10),
      // Ergebnis- und Kauf-URLs enthalten geheime Tokens → nur der Bereich wird gespeichert
      path: path.startsWith("/ergebnis") ? "/ergebnis/" : path.startsWith("/kauf") ? "/kauf/" : path,
      source: (clean(b.ref, 100) ?? "direkt").replace(/^www\./, ""),
      utmSource: clean(b.utm_source),
      utmMedium: clean(b.utm_medium),
      utmCampaign: clean(b.utm_campaign),
      entry: b.entry === true,
    });
  } catch {
    // Messung darf niemals die Seite stören
  }
  return new Response(null, { status: 204 });
}
