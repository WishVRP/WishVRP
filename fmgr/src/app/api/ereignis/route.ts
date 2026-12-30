import { clientKey, sameOrigin } from "@/lib/client-key";
import { browserSchritte, count, tooMany, type Step } from "@/lib/limits";
export const dynamic = "force-dynamic";
/** Anonyme Tageszähler. Nimmt nur bekannte Namen an und antwortet immer gleich. */
export async function POST(req: Request) {
  const leer = new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  if (!sameOrigin(req.headers) || Number(req.headers.get("content-length") ?? 0) > 100) return leer;
  const s = (await req.text()).slice(0, 40) as Step;
  try { if (browserSchritte.includes(s) && !(await tooMany(`ereignis:${clientKey(req.headers)}`, 60, 10))) await count(s); } catch { /* Messung darf nie stören */ }
  return leer;
}
