import { NextResponse } from "next/server";
import { findAnalysisByToken } from "@/lib/analyses/service";
import { getCurrentUser, isValidEmail, normalizeEmail } from "@/lib/auth";
import { isSameOrigin, jsonError } from "@/lib/http";
import { log } from "@/lib/log";
import { CheckoutError, startCheckout } from "@/lib/payments/orders";
import { getProduct } from "@/lib/products";
import { clientIdentity, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return jsonError("Ungültige Anfrage.", 403);
  if (!(await rateLimit("checkout", clientIdentity(req.headers), 20, 3600))) return jsonError("Zu viele Anfragen. Bitte warte kurz.", 429);
  const body = (await req.json().catch(() => null)) as { token?: string; product?: string; email?: string; waiver?: boolean } | null;
  if (!body) return jsonError("Ungültige Anfrage.");
  if (body.waiver !== true) return jsonError("Bitte bestätige den Hinweis zum sofortigen Beginn und zum Widerrufsrecht.");

  const user = await getCurrentUser();
  let email = user?.email ?? null;
  if (body.email) {
    if (!isValidEmail(body.email.trim())) return jsonError("Bitte gib eine gültige E-Mail-Adresse ein.");
    email = normalizeEmail(body.email);
  }

  try {
    if (body.token) {
      const row = await findAnalysisByToken(body.token);
      if (!row) return jsonError("Analyse nicht gefunden oder abgelaufen.", 404);
      const { url } = await startCheckout({
        product: row.product,
        analysisId: row.analysis.id,
        userId: user?.id ?? row.analysis.userId,
        email,
        landingSlug: row.analysis.landingSlug,
        waiver: true,
      });
      return NextResponse.json({ url });
    }
    const product = body.product ? await getProduct(body.product) : null;
    if (!product || product.kind !== "bundle") return jsonError("Produkt nicht gefunden.", 404);
    const { url } = await startCheckout({ product, userId: user?.id ?? null, email, waiver: true });
    return NextResponse.json({ url });
  } catch (e) {
    if (e instanceof CheckoutError) return jsonError(e.message, 409);
    log.error("checkout_failed", { error: String(e) });
    return jsonError("Die Zahlung konnte gerade nicht gestartet werden. Bitte versuche es erneut.", 502);
  }
}
