import "server-only";
import type { SpeedResult } from "./check/types";
type Audit = { numericValue?: number };
/** Optional. Läuft nur mit eigenem Schlüssel und nach ausdrücklicher Auswahl. Fehlende Werte bleiben leer. */
export async function pageSpeed(url: string, key = process.env.PAGESPEED_API_KEY ?? "", f: typeof fetch = fetch): Promise<SpeedResult | undefined> {
  if (!key) return undefined;
  const u = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  u.search = new URLSearchParams({ url, strategy: "mobile", category: "performance", locale: "de" }).toString();
  try {
    const r = await f(u, { headers: { "x-goog-api-key": key }, signal: AbortSignal.timeout(45_000), cache: "no-store" });
    if (!r.ok) return undefined;
    const d = (await r.json()) as { lighthouseResult?: { audits?: Record<string, Audit> }; loadingExperience?: { metrics?: Record<string, { percentile?: number }>; origin_fallback?: boolean } };
    const a = d.lighthouseResult?.audits, m = d.loadingExperience?.origin_fallback ? undefined : d.loadingExperience?.metrics;
    const cls = m?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile;
    return {
      lab: a ? { lcpMs: a["largest-contentful-paint"]?.numericValue, cls: a["cumulative-layout-shift"]?.numericValue } : null,
      field: m && Object.keys(m).length ? { lcpMs: m.LARGEST_CONTENTFUL_PAINT_MS?.percentile, inpMs: m.INTERACTION_TO_NEXT_PAINT?.percentile, cls: cls === undefined ? undefined : cls / 100 } : null,
      fetchedAt: new Date().toISOString(),
    };
  } catch { return undefined; }
}
