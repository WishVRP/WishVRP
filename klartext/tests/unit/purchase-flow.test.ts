import { eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { schema } from "@/db";
import type { DB } from "@/db";
import { createAnalysis, ensureReport, findAnalysisByToken, readPreview, readReport } from "@/lib/analyses/service";
import { redeemCredit } from "@/lib/payments/credits";
import { CheckoutError, fulfillOrder, startCheckout } from "@/lib/payments/orders";
import { devOutbox } from "@/lib/mail";
import { freshDb, product, relationshipAnswers } from "./helpers";

let db: DB;
beforeEach(async () => {
  db = await freshDb();
});

describe("Kostenlose Analyse", () => {
  it("erstellt eine Vorschau, speichert Eingaben nur verschlüsselt und ist per Token abrufbar", async () => {
    const p = await product("relationship-check");
    const { token, analysis } = await createAnalysis({ product: p, answers: relationshipAnswers });
    expect(token.length).toBeGreaterThanOrEqual(30);

    const [raw] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, analysis.id));
    expect(raw.previewStatus).toBe("ready");
    expect(raw.fullStatus).toBe("locked");
    expect(JSON.stringify(raw)).not.toContain("GEHEIMER-TESTTEXT-123");
    expect(raw.tokenHash).not.toBe(token);

    const row = await findAnalysisByToken(token);
    expect(row?.analysis.id).toBe(analysis.id);
    expect(readPreview(row!.analysis)?.patterns.length).toBeGreaterThan(0);
    expect(readReport(row!.analysis)).toBeNull();
    expect(await findAnalysisByToken("x".repeat(32))).toBeNull();
  });
});

describe("Kauf, Freischaltung und Bericht", () => {
  it("schaltet erst nach bestätigter Zahlung frei, idempotent, und erzeugt den Bericht genau einmal", async () => {
    const p = await product("relationship-check");
    const { token, analysis } = await createAnalysis({ product: p, answers: relationshipAnswers });

    const { url, order } = await startCheckout({ product: p, analysisId: analysis.id, email: "kunde@example.com", waiver: true });
    expect(url).toContain("/kauf/testzahlung");
    expect(order.amountCents).toBe(p.priceCents);
    expect(order.waiverAcceptedAt).not.toBeNull();
    // Zweiter Checkout aus anderem Tab verwendet dieselbe offene Bestellung
    const again = await startCheckout({ product: p, analysisId: analysis.id, waiver: true });
    expect(again.order.id).toBe(order.id);

    // Vor der Zahlung kein Bericht
    expect(await ensureReport(analysis.id)).toBe("locked");

    expect(await fulfillOrder(order.id, { paymentId: "pi_1" })).toBe("fulfilled");
    expect(await fulfillOrder(order.id, { paymentId: "pi_1" })).toBe("already");
    expect(devOutbox.at(-1)?.subject).toContain(order.reference);
    expect(devOutbox.at(-1)?.text).toContain(`/ergebnis/${token}/`); // mit Slash → kein Redirect-Hop

    // Parallele Aufrufe (Webhook + Erfolgsseite + Polling) → nur eine Generierung
    const results = await Promise.all([ensureReport(analysis.id), ensureReport(analysis.id), ensureReport(analysis.id)]);
    expect(results).toContain("ready");
    const calls = await db.select().from(schema.aiCalls).where(eq(schema.aiCalls.kind, "full"));
    expect(calls).toHaveLength(1);

    const row = await findAnalysisByToken(token);
    expect(row!.analysis.fullStatus).toBe("ready");
    expect(row!.analysis.inputEncrypted).toBeNull(); // Eingaben nach Berichtserstellung gelöscht
    expect(readReport(row!.analysis)?.sections.map((s) => s.heading)).toEqual(p.reportSections);

    await expect(startCheckout({ product: p, analysisId: analysis.id, waiver: true })).rejects.toBeInstanceOf(CheckoutError);
  });

  it("erstattet eine zweite Zahlung für dieselbe Analyse automatisch", async () => {
    const p = await product("message-decoder");
    const { analysis } = await createAnalysis({
      product: p,
      answers: { relation: "Partner/in", messages: "Er: ok.", worry: "Klingt kühl" },
    });
    const { order } = await startCheckout({ product: p, analysisId: analysis.id, waiver: true });
    const [second] = await db
      .insert(schema.orders)
      .values({ reference: "KT-TEST-DUPL", analysisId: analysis.id, productId: p.id, amountCents: p.priceCents, provider: "mock" })
      .returning();
    expect(await fulfillOrder(order.id)).toBe("fulfilled");
    expect(await fulfillOrder(second.id)).toBe("duplicate");
    const [dup] = await db.select().from(schema.orders).where(eq(schema.orders.id, second.id));
    expect(dup.status).toBe("refunded");
    expect(dup.refundStatus).toBe("full");
    const paid = await db.select().from(schema.orders).where(sql`analysis_id = ${analysis.id} and status = 'paid'`);
    expect(paid).toHaveLength(1);
  });

  it("verweigert Checkout für inaktive Produkte", async () => {
    const p = await product("life-direction");
    const { analysis } = await createAnalysis({
      product: p,
      answers: { r_job: 2, r_money: 3, r_rel: 4, r_free: 2, r_health: 3, r_motivation: 2, goals: "Neuer Job", future: "Ruhiger Alltag" },
    });
    await db.update(schema.products).set({ active: false }).where(eq(schema.products.id, p.id));
    await expect(startCheckout({ product: { ...p, active: false }, analysisId: analysis.id, waiver: true })).rejects.toThrow(/nicht verfügbar/);
  });
});

describe("Analysepaket", () => {
  it("erzeugt nach Zahlung einen Code, der passende Analysen freischaltet", async () => {
    const bundle = await product("klarheits-paket");
    const { order } = await startCheckout({ product: bundle, email: "paket@example.com", waiver: true });
    expect(await fulfillOrder(order.id)).toBe("fulfilled");
    const code = devOutbox.at(-1)!.text.match(/Paket-Code: ([A-Z0-9-]+)/)![1];

    const p = await product("redflag-analyzer");
    const { analysis } = await createAnalysis({ product: p, answers: { relation: "Date", situation: "Er liest heimlich mein Handy.", safety: "Eher ja" } });

    expect((await redeemCredit({ analysisId: analysis.id, productSlug: p.slug, code: "FALSCH-CODE-0000" })).ok).toBe(false);
    const r = await redeemCredit({ analysisId: analysis.id, productSlug: p.slug, code: code.toLowerCase() });
    expect(r).toEqual({ ok: true, remaining: 2 });
    // Zweimal einlösen für dieselbe Analyse geht nicht
    expect((await redeemCredit({ analysisId: analysis.id, productSlug: p.slug, code })).ok).toBe(false);
    const [credit] = await db.select().from(schema.credits);
    expect(credit.remaining).toBe(2);
    expect(await ensureReport(analysis.id)).toBe("ready");
  });
});
