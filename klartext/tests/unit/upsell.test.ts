import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { schema, type DB } from "@/db";
import { createAnalysis, ensureReport } from "@/lib/analyses/service";
import { decryptJson } from "@/lib/crypto";
import { createFollowup, ensureFollowup, FollowupError, listFollowups } from "@/lib/followups";
import { devOutbox } from "@/lib/mail";
import { CheckoutError, fulfillOrder, startCheckout } from "@/lib/payments/orders";
import { renderGiftCardPdf } from "@/lib/pdf";
import { listProducts } from "@/lib/products";
import { runCleanup } from "@/lib/cleanup";
import { crossSellFor, CROSS_SELL } from "@/products/cross-sell";
import { PRODUCT_SEEDS } from "@/products/catalog";
import { freshDb, product, relationshipAnswers } from "./helpers";

let db: DB;
beforeEach(async () => {
  db = await freshDb();
});

async function paidReport() {
  const p = await product("relationship-check");
  const { token, analysis } = await createAnalysis({ product: p, answers: relationshipAnswers });
  const { order } = await startCheckout({ product: p, analysisId: analysis.id, waiver: true });
  await fulfillOrder(order.id);
  expect(await ensureReport(analysis.id)).toBe("ready");
  return { token, analysis };
}

describe("Nachfrage zum Bericht", () => {
  it("ist nur nach fertigem Bericht möglich und prüft die Länge", async () => {
    const p = await product("relationship-check");
    const { analysis } = await createAnalysis({ product: p, answers: relationshipAnswers });
    await expect(createFollowup(analysis.id, "Wie spreche ich das an?")).rejects.toBeInstanceOf(FollowupError);
    const r = await paidReport();
    await expect(createFollowup(r.analysis.id, "kurz")).rejects.toBeInstanceOf(FollowupError);
  });

  it("Kauf → Freischaltung → Antwort genau einmal; Doppelzahlung wird erstattet", async () => {
    const { analysis, token } = await paidReport();
    const fp = await product("nachfrage");
    expect(fp.priceCents).toBe(99);
    const f = await createFollowup(analysis.id, "Wie spreche ich das an, ohne dass er dichtmacht?");
    expect(await listFollowups(analysis.id)).toHaveLength(0); // unbezahlt unsichtbar

    const { order } = await startCheckout({ product: fp, followupId: f.id, waiver: true, email: "a@example.com" });
    expect(order.analysisId).toBeNull(); // kein Konflikt mit dem Eindeutigkeits-Index der Analyse
    const [second] = await db.insert(schema.orders).values({ reference: "KT-DUP-FU", followupId: f.id, productId: fp.id, amountCents: 99, provider: "mock" }).returning();

    expect(await fulfillOrder(order.id)).toBe("fulfilled");
    expect(devOutbox.at(-1)?.text).toContain(`/ergebnis/${token}/#nachfragen`);
    expect(await fulfillOrder(second.id)).toBe("duplicate");
    const [dup] = await db.select().from(schema.orders).where(eq(schema.orders.id, second.id));
    expect(dup.status).toBe("refunded");

    const results = await Promise.all([ensureFollowup(f.id), ensureFollowup(f.id)]);
    expect(results).toContain("ready");
    expect(await db.select().from(schema.aiCalls).where(eq(schema.aiCalls.kind, "followup"))).toHaveLength(1);
    const [view] = await listFollowups(analysis.id);
    expect(view.question).toContain("dichtmacht");
    expect(view.answer?.answer).toContain("Testmodus");
    // Frage verschlüsselt gespeichert
    const [raw] = await db.select().from(schema.followups);
    expect(raw.questionEncrypted).not.toContain("dichtmacht");
  });

  it("erscheint nicht in öffentlichen Produktlisten, löscht unbezahlte Entwürfe", async () => {
    expect((await listProducts()).some((p) => p.kind === "followup")).toBe(false);
    expect((await listProducts({ includeInactive: true })).some((p) => p.slug === "nachfrage")).toBe(true);
    const { analysis } = await paidReport();
    const f = await createFollowup(analysis.id, "Eine Frage, die nie bezahlt wird.");
    await db.update(schema.followups).set({ createdAt: new Date(Date.now() - 30 * 3600_000) }).where(eq(schema.followups.id, f.id));
    expect((await runCleanup()).followupDraftsDeleted).toBe(1);
  });
});

describe("Gutschein", () => {
  it("speichert Geschenkdaten verschlüsselt, erzeugt Code und Geschenkkarte", async () => {
    const bundle = await product("klarheits-paket");
    const { order } = await startCheckout({ product: bundle, waiver: true, email: "s@example.com", gift: { from: "Sarah", to: "Lena", message: "Für deine großen Fragen" } });
    expect(order.giftEncrypted).not.toContain("Lena");
    expect(decryptJson<{ to: string }>(order.giftEncrypted)?.to).toBe("Lena");
    await fulfillOrder(order.id);
    const mail = devOutbox.at(-1)!.text;
    expect(mail).toContain("Geschenk-Code:");
    expect(mail).toContain("/kauf/geschenkkarte/?bestellung=");
    const code = mail.match(/Geschenk-Code: ([A-Z0-9-]+)/)![1];
    const pdf = await renderGiftCardPdf({ code, to: "Lena", from: "Sarah", message: "Für deine großen Fragen ♡", credits: 3, validUntil: new Date(), redeemUrl: "klartext.example/analysen/" });
    expect(Buffer.from(pdf).subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("nur Pakete können verschenkt werden", async () => {
    const { analysis } = await paidReport();
    const p = await product("message-decoder");
    await expect(startCheckout({ product: p, analysisId: analysis.id, waiver: true, gift: { from: "a", to: "b", message: "" } })).rejects.toBeInstanceOf(CheckoutError);
  });
});

describe("Zusatz-Analyse (Cross-Selling)", () => {
  it("verweist nur auf existierende Produkte und vorhandene Freitextfelder", () => {
    for (const [src, list] of Object.entries(CROSS_SELL)) {
      expect(PRODUCT_SEEDS.some((p) => p.slug === src)).toBe(true);
      for (const c of list) {
        const target = PRODUCT_SEEDS.find((p) => p.slug === c.target)!;
        expect(target, c.target).toBeDefined();
        if (c.field) expect(target.questions.find((q) => q.id === c.field)?.type).toBe("longtext");
      }
    }
    expect(crossSellFor("relationship-check", "message-decoder")?.field).toBe("context");
    expect(crossSellFor("relationship-check", "glowup-analyzer")).toBeNull();
  });
});
