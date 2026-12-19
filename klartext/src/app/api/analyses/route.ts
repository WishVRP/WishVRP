import { NextResponse } from "next/server";
import { AiError } from "@/lib/ai/engine";
import { createAnalysis } from "@/lib/analyses/service";
import { MAX_IMAGE_BYTES, sniffImage, validateAnswers } from "@/lib/analyses/validate";
import { getCurrentUser } from "@/lib/auth";
import { isSameOrigin, jsonError } from "@/lib/http";
import { log } from "@/lib/log";
import { getProduct } from "@/lib/products";
import { clientIdentity, rateLimit } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { LANDINGS } from "@/content/landings";

export const maxDuration = 120;

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return jsonError("Ungültige Anfrage.", 403);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError("Ungültige Anfrage.");
  }
  // Honeypot gegen Bots
  if (String(form.get("website") ?? "")) return jsonError("Ungültige Anfrage.");
  if (form.get("consent") !== "on") return jsonError("Bitte bestätige die Hinweise zur KI-Verarbeitung.");

  const settings = await getSettings();
  const ip = clientIdentity(req.headers);
  if (!(await rateLimit("preview", ip, settings.previewsPerHourPerClient, 3600))) {
    return jsonError("Du hast in kurzer Zeit viele Analysen gestartet. Bitte versuche es in einer Stunde erneut.", 429);
  }

  const product = await getProduct(String(form.get("product") ?? ""));
  if (!product || product.kind !== "analysis") return jsonError("Diese Analyse gibt es nicht (mehr).", 404);

  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("answers") ?? "{}"));
  } catch {
    return jsonError("Ungültige Antworten.");
  }
  const { answers, errors } = validateAnswers(product.questions, raw);
  if (Object.keys(errors).length) return jsonError("Bitte prüfe deine Angaben.", 422, { fields: errors });

  let image = null;
  const file = form.get("image");
  if (file && typeof file !== "string" && file.size > 0) {
    if (!product.allowImage) return jsonError("Für diese Analyse ist kein Foto vorgesehen.");
    if (file.size > MAX_IMAGE_BYTES) return jsonError("Das Foto ist zu groß (max. 5 MB).", 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = sniffImage(bytes);
    if (!type) return jsonError("Bitte lade ein JPG-, PNG- oder WebP-Bild hoch.", 415);
    image = { mediaType: type, base64: Buffer.from(bytes).toString("base64") };
  }

  const lp = String(form.get("lp") ?? "");
  const landingSlug = LANDINGS.some((l) => `${l.category}/${l.topic}` === lp) || /^(en\/)?ratgeber\/[a-z0-9-]{3,80}$/.test(lp) ? lp : null;
  const user = await getCurrentUser();

  try {
    const { token } = await createAnalysis({ product, answers, image, userId: user?.id ?? null, landingSlug });
    return NextResponse.json({ token }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof AiError) return jsonError(e.message, e.code === "budget" || e.code === "disabled" ? 503 : 502);
    log.error("analysis_create_failed", { error: String(e) });
    return jsonError("Da ist etwas schiefgelaufen. Bitte versuche es erneut.", 500);
  }
}
