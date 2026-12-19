import "server-only";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import Stripe from "stripe";
import { getDb, schema } from "@/db";
import type { Order, Product } from "@/db/schema";
import { analysisToken, unlockAnalysis } from "@/lib/analyses/service";
import { decryptJson, encrypt, encryptJson, readableCode, sha256 } from "@/lib/crypto";
import { unlockFollowup } from "@/lib/followups";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import { formatEuro, sendMail } from "@/lib/mail";
import { days } from "@/lib/retention";
import { stripe } from "./stripe";

export class CheckoutError extends Error {}

function newReference(): string {
  return `KT-${readableCode(2, 4)}`;
}

/**
 * Erstellt (oder verwendet erneut) eine Checkout-Sitzung. Preise kommen ausschließlich
 * aus der Datenbank – niemals aus dem Browser.
 */
export async function startCheckout(params: {
  product: Product;
  analysisId?: string | null;
  userId?: string | null;
  email?: string | null;
  landingSlug?: string | null;
  /** Ausdrückliche Zustimmung zum sofortigen Beginn (§ 356 Abs. 5 BGB) */
  waiver?: boolean;
  /** Nachfrage zum Bericht (nur mit Produkt-Art „followup“) */
  followupId?: string | null;
  /** Paket als Geschenk: Absender, Empfänger, Nachricht (verschlüsselt gespeichert) */
  gift?: { from: string; to: string; message: string } | null;
}): Promise<{ url: string; order: Order }> {
  const { product } = params;
  const db = await getDb();
  if (!product.active) throw new CheckoutError("Dieses Produkt ist derzeit nicht verfügbar.");
  if (product.priceCents <= 0) throw new CheckoutError("Für dieses Produkt ist keine Zahlung nötig.");
  if (product.kind === "analysis" && !params.analysisId) throw new CheckoutError("Analyse fehlt.");
  if (product.kind === "followup" && !params.followupId) throw new CheckoutError("Nachfrage fehlt.");
  if (params.gift && product.kind !== "bundle") throw new CheckoutError("Als Geschenk sind nur Pakete möglich.");

  if (params.followupId) {
    const [f] = await db.select().from(schema.followups).where(eq(schema.followups.id, params.followupId));
    if (!f || f.status !== "locked") throw new CheckoutError("Diese Nachfrage ist bereits bezahlt oder nicht mehr vorhanden.");
    const [open] = await db
      .select()
      .from(schema.orders)
      .where(and(eq(schema.orders.followupId, f.id), eq(schema.orders.status, "open"), gt(schema.orders.createdAt, new Date(Date.now() - 20 * 60_000))))
      .limit(1);
    if (open?.checkoutUrl) return { url: open.checkoutUrl, order: open };
  }

  if (params.analysisId) {
    const [a] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, params.analysisId));
    if (!a) throw new CheckoutError("Analyse nicht gefunden.");
    if (a.fullStatus !== "locked") throw new CheckoutError("Diese Analyse ist bereits freigeschaltet.");
    // Offene Sitzung wiederverwenden → kein doppelter Checkout aus zwei Tabs
    const [open] = await db
      .select()
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.analysisId, a.id),
          eq(schema.orders.status, "open"),
          eq(schema.orders.amountCents, product.priceCents),
          gt(schema.orders.createdAt, new Date(Date.now() - 20 * 60_000)),
        ),
      )
      .orderBy(desc(schema.orders.createdAt))
      .limit(1);
    if (open?.checkoutUrl) return { url: open.checkoutUrl, order: open };
  }

  const provider = env.paymentProvider;
  const [order] = await db
    .insert(schema.orders)
    .values({
      reference: newReference(),
      analysisId: params.analysisId ?? null,
      followupId: params.followupId ?? null,
      giftEncrypted: params.gift ? encryptJson(params.gift) : null,
      productId: product.id,
      userId: params.userId ?? null,
      email: params.email ?? null,
      amountCents: product.priceCents,
      provider,
      landingSlug: params.landingSlug ?? null,
      waiverAcceptedAt: params.waiver ? new Date() : null,
    })
    .returning();

  let url: string;
  let sessionId: string;
  if (provider === "mock") {
    sessionId = `mock_${order.id}`;
    url = `${env.appUrl}/kauf/testzahlung/?bestellung=${order.id}`;
  } else {
    const session = await stripe().checkout.sessions.create(
      {
        mode: "payment",
        locale: "de",
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "eur",
              unit_amount: product.priceCents,
              product_data: { name: `KLARTEXT – ${product.name}`, description: product.tagline.slice(0, 250) || undefined },
            },
          },
        ],
        client_reference_id: order.id,
        metadata: { order_id: order.id, product: product.slug },
        payment_intent_data: { metadata: { order_id: order.id } },
        customer_email: params.email ?? undefined,
        invoice_creation: { enabled: true },
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
        success_url: `${env.appUrl}/kauf/erfolg/?bestellung=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env.appUrl}/kauf/abgebrochen/?bestellung=${order.id}`,
      },
      { idempotencyKey: `checkout-${order.id}` },
    );
    if (!session.url) throw new CheckoutError("Stripe hat keine Checkout-URL geliefert.");
    sessionId = session.id;
    url = session.url;
  }
  const [updated] = await db
    .update(schema.orders)
    .set({ providerSessionId: sessionId, checkoutUrl: url })
    .where(eq(schema.orders.id, order.id))
    .returning();
  log.info("checkout_started", { order: order.id, product: product.slug, provider });
  return { url, order: updated };
}

function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

/**
 * Bestätigte Zahlung verarbeiten. Idempotent – Webhook und Erfolgsseite dürfen beide aufrufen.
 * Rückgabe: "fulfilled" (neu), "already" (war schon erledigt), "duplicate" (Doppelzahlung → erstattet)
 */
export async function fulfillOrder(
  orderId: string,
  payment: { paymentId?: string | null; email?: string | null; receiptUrl?: string | null } = {},
): Promise<"fulfilled" | "already" | "duplicate" | "missing"> {
  const db = await getDb();
  let paidRows: Order[];
  try {
    paidRows = await db
      .update(schema.orders)
      .set({
        status: "paid",
        paidAt: new Date(),
        providerPaymentId: payment.paymentId ?? undefined,
        email: payment.email ?? undefined,
        receiptUrl: payment.receiptUrl ?? undefined,
      })
      .where(and(eq(schema.orders.id, orderId), sql`${schema.orders.status} in ('open','expired','failed')`))
      .returning();
  } catch (e) {
    if (!isUniqueViolation(e)) throw e;
    // Für diese Analyse gibt es bereits eine bezahlte Bestellung → zweite Zahlung erstatten
    await refundDuplicate(orderId, payment.paymentId ?? null);
    return "duplicate";
  }

  const order = paidRows[0];
  if (!order) {
    const [exists] = await db.select({ id: schema.orders.id }).from(schema.orders).where(eq(schema.orders.id, orderId));
    return exists ? "already" : "missing";
  }

  const [product] = await db.select().from(schema.products).where(eq(schema.products.id, order.productId));
  let link = `${env.appUrl}/konto/`;
  let extra = "";

  if (order.followupId) {
    if (!(await unlockFollowup(order.followupId))) {
      // Nachfrage war schon bezahlt (z. B. zweiter Tab) → zweite Zahlung erstatten
      await refundDuplicate(order.id, payment.paymentId ?? null);
      return "duplicate";
    }
    const [f] = await db.select().from(schema.followups).where(eq(schema.followups.id, order.followupId));
    const [a] = f ? await db.select().from(schema.analyses).where(eq(schema.analyses.id, f.analysisId)) : [];
    if (a) link = `${env.appUrl}/ergebnis/${analysisToken(a)}/#nachfragen`;
    extra = "\nDeine Nachfrage wird jetzt beantwortet – die Antwort erscheint unter deinem Bericht.\n";
  } else if (order.analysisId) {
    await unlockAnalysis(order.analysisId, "order");
    const [a] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, order.analysisId));
    if (a) link = `${env.appUrl}/ergebnis/${analysisToken(a)}/`;
  } else if (product?.kind === "bundle") {
    const code = readableCode(3, 4);
    await db.insert(schema.credits).values({
      codeHash: sha256(code),
      orderId: order.id,
      userId: order.userId,
      total: product.bundleCredits ?? 1,
      remaining: product.bundleCredits ?? 1,
      productSlugs: product.bundleProductSlugs ?? [],
      expiresAt: days(365),
    });
    await db.update(schema.orders).set({ creditCodeEncrypted: encrypt(code) }).where(eq(schema.orders.id, order.id));
    const gift = decryptJson<{ from: string; to: string; message: string }>(order.giftEncrypted);
    extra = gift
      ? `\nGeschenk-Code: ${code}\nGeschenkkarte als PDF (zum Ausdrucken oder Weiterleiten): ${env.appUrl}/kauf/geschenkkarte/?bestellung=${order.id}&session_id=${order.providerSessionId}\nDer Code gilt für ${product.bundleCredits} Analysen nach Wahl, 12 Monate.\n`
      : `\nDein Paket-Code: ${code}\nDu kannst ihn bei jeder Analyse einlösen (${product.bundleCredits} Analysen, 12 Monate gültig).\n`;
    link = `${env.appUrl}/analysen/`;
  }
  await db.update(schema.orders).set({ fulfilledAt: new Date() }).where(eq(schema.orders.id, order.id));

  if (order.email) {
    await sendMail({
      to: order.email,
      subject: `KLARTEXT – Zahlungsbestätigung ${order.reference}`,
      text: `Hallo,\n\nvielen Dank für deinen Kauf.\n\nBestellung: ${order.reference}\nProdukt: ${product?.name ?? ""}\nBetrag: ${formatEuro(order.amountCents)} (Einmalzahlung, kein Abo)\n${extra}\nHier geht es zu deinem Ergebnis:\n${link}\n\nBitte bewahre diesen Link vertraulich auf – er ist dein persönlicher Zugang.\n${order.receiptUrl ? `\nBeleg: ${order.receiptUrl}\n` : ""}\nKLARTEXT`,
    });
  }
  log.info("order_fulfilled", { order: order.id });
  return "fulfilled";
}

async function refundDuplicate(orderId: string, paymentId: string | null) {
  const db = await getDb();
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, orderId));
  if (!order) return;
  if (order.provider === "stripe" && paymentId) {
    try {
      await stripe().refunds.create({ payment_intent: paymentId, reason: "duplicate" }, { idempotencyKey: `dup-refund-${orderId}` });
    } catch (e) {
      log.error("duplicate_refund_failed", { order: orderId, error: String(e) });
    }
  }
  await db
    .update(schema.orders)
    .set({ status: "refunded", refundStatus: "full", refundedCents: order.amountCents, providerPaymentId: paymentId ?? undefined })
    .where(eq(schema.orders.id, orderId));
  log.warn("duplicate_payment_refunded", { order: orderId });
}

export async function markOrderStatus(orderId: string, status: "expired" | "failed") {
  const db = await getDb();
  await db.update(schema.orders).set({ status }).where(and(eq(schema.orders.id, orderId), eq(schema.orders.status, "open")));
}

export async function recordRefund(paymentId: string, refundedCents: number, totalCents: number) {
  const db = await getDb();
  const full = refundedCents >= totalCents;
  await db
    .update(schema.orders)
    .set({ refundedCents, refundStatus: full ? "full" : "partial", ...(full ? { status: "refunded" as const } : {}) })
    .where(eq(schema.orders.providerPaymentId, paymentId));
}

/** Serverseitige Prüfung einer Stripe-Sitzung (z. B. wenn der Webhook noch nicht da ist) */
export async function verifyStripeSession(order: Order, sessionId: string): Promise<boolean> {
  if (order.provider !== "stripe" || order.providerSessionId !== sessionId) return false;
  const session = await stripe().checkout.sessions.retrieve(sessionId, { expand: ["payment_intent"] });
  if (session.payment_status !== "paid" || session.metadata?.order_id !== order.id) return false;
  const pi = session.payment_intent as Stripe.PaymentIntent | string | null;
  await fulfillOrder(order.id, {
    paymentId: typeof pi === "string" ? pi : (pi?.id ?? null),
    email: session.customer_details?.email ?? null,
  });
  return true;
}
