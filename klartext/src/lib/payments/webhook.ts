import "server-only";
import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { getDb, schema } from "@/db";
import { log } from "@/lib/log";
import { fulfillOrder, markOrderStatus, recordRefund } from "./orders";

/** Verarbeitet ein bereits signaturgeprüftes Stripe-Event genau einmal. */
export async function handleStripeEvent(
  event: Stripe.Event,
): Promise<{ handled: boolean; duplicate?: boolean; analysisIds: string[]; followupIds?: string[] }> {
  const db = await getDb();
  const [seen] = await db.select().from(schema.processedEvents).where(eq(schema.processedEvents.id, event.id));
  if (seen) return { handled: true, duplicate: true, analysisIds: [] };

  const analysisIds: string[] = [];
  const followupIds: string[] = [];
  const orderIdOf = (s: Stripe.Checkout.Session) => s.metadata?.order_id ?? s.client_reference_id ?? null;

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const s = event.data.object;
      const orderId = orderIdOf(s);
      if (orderId && s.payment_status === "paid") {
        const result = await fulfillOrder(orderId, {
          paymentId: typeof s.payment_intent === "string" ? s.payment_intent : (s.payment_intent?.id ?? null),
          email: s.customer_details?.email ?? null,
        });
        if (result === "fulfilled") {
          const [o] = await db.select({ a: schema.orders.analysisId, f: schema.orders.followupId }).from(schema.orders).where(eq(schema.orders.id, orderId));
          if (o?.a) analysisIds.push(o.a);
          if (o?.f) followupIds.push(o.f);
        }
        log.info("webhook_checkout", { orderId, result });
      }
      break;
    }
    case "checkout.session.async_payment_failed": {
      const orderId = orderIdOf(event.data.object);
      if (orderId) await markOrderStatus(orderId, "failed");
      break;
    }
    case "checkout.session.expired": {
      const orderId = orderIdOf(event.data.object);
      if (orderId) await markOrderStatus(orderId, "expired");
      break;
    }
    case "charge.refunded": {
      const c = event.data.object;
      const pi = typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id;
      if (pi) await recordRefund(pi, c.amount_refunded, c.amount);
      break;
    }
    default:
      break;
  }

  await db.insert(schema.processedEvents).values({ id: event.id, type: event.type }).onConflictDoNothing();
  return { handled: true, analysisIds, followupIds };
}
