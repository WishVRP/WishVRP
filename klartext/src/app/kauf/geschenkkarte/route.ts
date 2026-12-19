import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { decrypt, decryptJson } from "@/lib/crypto";
import { env } from "@/lib/env";
import { jsonError } from "@/lib/http";
import { getOrderWithProduct } from "@/lib/payments/lookup";
import { renderGiftCardPdf } from "@/lib/pdf";

/** Geschenkkarte als PDF – nur mit passender Checkout-Sitzung (wie die Erfolgsseite). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const row = await getOrderWithProduct(url.searchParams.get("bestellung") ?? undefined);
  const session = url.searchParams.get("session_id");
  if (!row || !session || row.order.providerSessionId !== session) return jsonError("Nicht gefunden.", 404);
  const { order, product } = row;
  const gift = decryptJson<{ from: string; to: string; message: string }>(order.giftEncrypted);
  if (order.status !== "paid" || !gift || !order.creditCodeEncrypted) return jsonError("Für diese Bestellung gibt es keine Geschenkkarte.", 404);
  const db = await getDb();
  const [credit] = await db.select().from(schema.credits).where(eq(schema.credits.orderId, order.id));
  const bytes = await renderGiftCardPdf({
    code: decrypt(order.creditCodeEncrypted),
    ...gift,
    credits: product.bundleCredits ?? 1,
    validUntil: credit?.expiresAt ?? new Date(Date.now() + 365 * 86400_000),
    redeemUrl: new URL(env.appUrl).host + "/analysen/",
  });
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="klartext-geschenkkarte-${order.reference}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
