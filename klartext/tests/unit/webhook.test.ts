import { eq } from "drizzle-orm";
import Stripe from "stripe";
import { beforeEach, describe, expect, it } from "vitest";
import { schema, type DB } from "@/db";
import { createAnalysis } from "@/lib/analyses/service";
import { handleStripeEvent } from "@/lib/payments/webhook";
import { freshDb, product, relationshipAnswers } from "./helpers";

let db: DB;
beforeEach(async () => {
  db = await freshDb();
});

async function stripeOrder() {
  const p = await product("relationship-check");
  const { analysis } = await createAnalysis({ product: p, answers: relationshipAnswers });
  const [order] = await db
    .insert(schema.orders)
    .values({ reference: `KT-${Math.random().toString(36).slice(2, 10)}`, analysisId: analysis.id, productId: p.id, amountCents: 299, provider: "stripe", providerSessionId: "cs_test_1" })
    .returning();
  return { order, analysis };
}

const event = (id: string, type: string, object: Record<string, unknown>) => ({ id, type, object: "event", data: { object } }) as unknown as Stripe.Event;

describe("Stripe-Webhook", () => {
  it("prüft Signaturen (gültig / manipuliert)", async () => {
    const stripe = new Stripe("sk_test_dummy");
    const secret = "whsec_test_secret";
    const payload = JSON.stringify({ id: "evt_sig", object: "event", type: "checkout.session.completed", data: { object: {} } });
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    const ev = await stripe.webhooks.constructEventAsync(payload, header, secret);
    expect(ev.id).toBe("evt_sig");
    await expect(stripe.webhooks.constructEventAsync(payload.replace("evt_sig", "evt_bad"), header, secret)).rejects.toThrow();
  });

  it("schaltet bei checkout.session.completed frei und verarbeitet jedes Event nur einmal", async () => {
    const { order, analysis } = await stripeOrder();
    const ev = event("evt_1", "checkout.session.completed", {
      id: "cs_test_1",
      payment_status: "paid",
      payment_intent: "pi_123",
      metadata: { order_id: order.id },
      customer_details: { email: "a@example.com" },
    });
    const r1 = await handleStripeEvent(ev);
    expect(r1.analysisIds).toEqual([analysis.id]);
    const r2 = await handleStripeEvent(ev);
    expect(r2.duplicate).toBe(true);

    const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, order.id));
    expect(o.status).toBe("paid");
    expect(o.providerPaymentId).toBe("pi_123");
    const [a] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, analysis.id));
    expect(a.fullStatus).toBe("pending");
  });

  it("schaltet bei noch nicht bezahlter (asynchroner) Zahlung nicht frei", async () => {
    const { order, analysis } = await stripeOrder();
    await handleStripeEvent(event("evt_2", "checkout.session.completed", { payment_status: "unpaid", metadata: { order_id: order.id } }));
    const [a] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, analysis.id));
    expect(a.fullStatus).toBe("locked");
    await handleStripeEvent(event("evt_3", "checkout.session.async_payment_succeeded", { payment_status: "paid", payment_intent: "pi_9", metadata: { order_id: order.id } }));
    const [b] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, analysis.id));
    expect(b.fullStatus).toBe("pending");
  });

  it("übernimmt abgelaufene Sitzungen und Rückerstattungen", async () => {
    const { order } = await stripeOrder();
    await handleStripeEvent(event("evt_4", "checkout.session.expired", { metadata: { order_id: order.id } }));
    let [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, order.id));
    expect(o.status).toBe("expired");

    await handleStripeEvent(event("evt_5", "checkout.session.completed", { payment_status: "paid", payment_intent: "pi_r", metadata: { order_id: order.id } }));
    await handleStripeEvent(event("evt_6", "charge.refunded", { payment_intent: "pi_r", amount: 299, amount_refunded: 100 }));
    [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, order.id));
    expect(o.refundStatus).toBe("partial");
    await handleStripeEvent(event("evt_7", "charge.refunded", { payment_intent: "pi_r", amount: 299, amount_refunded: 299 }));
    [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, order.id));
    expect(o.status).toBe("refunded");
    expect(o.refundedCents).toBe(299);
  });
});
