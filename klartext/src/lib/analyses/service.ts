import "server-only";
import { and, eq, inArray, lt, or, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Analysis, Product } from "@/db/schema";
import { decryptJson, encrypt, encryptJson, randomToken, sha256, decrypt } from "@/lib/crypto";
import { generatePreview, generateReport, type ImageInput } from "@/lib/ai/engine";
import type { Preview, Report } from "@/lib/ai/schemas";
import { log } from "@/lib/log";
import { RETENTION, days, hours } from "@/lib/retention";
import type { Answers } from "@/products/types";

interface StoredInput {
  answers: Answers;
  image?: ImageInput | null;
}

export async function createAnalysis(params: {
  product: Product;
  answers: Answers;
  image?: ImageInput | null;
  userId?: string | null;
  landingSlug?: string | null;
}): Promise<{ token: string; analysis: Analysis; preview: Preview }> {
  const db = await getDb();
  const token = randomToken(24);
  const [analysis] = await db
    .insert(schema.analyses)
    .values({
      tokenHash: sha256(token),
      tokenEncrypted: encrypt(token),
      productId: params.product.id,
      userId: params.userId ?? null,
      inputEncrypted: encryptJson({ answers: params.answers, image: params.image ?? null } satisfies StoredInput),
      landingSlug: params.landingSlug ?? null,
      expiresAt: hours(RETENTION.unpaidHours),
    })
    .returning();

  try {
    const preview = await generatePreview({
      product: params.product,
      answers: params.answers,
      image: params.image,
      analysisId: analysis.id,
      landingSlug: params.landingSlug ?? null,
    });
    await db
      .update(schema.analyses)
      .set({ previewStatus: "ready", previewEncrypted: encryptJson(preview) })
      .where(eq(schema.analyses.id, analysis.id));
    return { token, analysis, preview };
  } catch (e) {
    // Datenminimierung: fehlgeschlagene Analysen werden sofort gelöscht
    await db.delete(schema.analyses).where(eq(schema.analyses.id, analysis.id));
    throw e;
  }
}

export async function findAnalysisByToken(token: string) {
  if (!token || token.length < 20 || token.length > 64) return null;
  const db = await getDb();
  const rows = await db
    .select({ analysis: schema.analyses, product: schema.products })
    .from(schema.analyses)
    .innerJoin(schema.products, eq(schema.products.id, schema.analyses.productId))
    .where(eq(schema.analyses.tokenHash, sha256(token)))
    .limit(1);
  const row = rows[0];
  if (!row || row.analysis.expiresAt < new Date()) return null;
  return row;
}

export function readPreview(a: Analysis): Preview | null {
  return decryptJson<Preview>(a.previewEncrypted);
}

export function readReport(a: Analysis): Report | null {
  return decryptJson<Report>(a.reportEncrypted);
}

export function analysisToken(a: Analysis): string {
  return decrypt(a.tokenEncrypted);
}

/** Idempotent: setzt die Analyse auf „bezahlt“. Gibt true zurück, wenn sie neu freigeschaltet wurde. */
export async function unlockAnalysis(analysisId: string, via: "order" | "credit" | "admin"): Promise<boolean> {
  const db = await getDb();
  const [current] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, analysisId));
  if (!current) return false;
  const keepDays = current.userId ? RETENTION.accountReportDays : RETENTION.guestReportDays;
  const rows = await db
    .update(schema.analyses)
    .set({ fullStatus: "pending", paidAt: new Date(), unlockedVia: via, expiresAt: days(keepDays) })
    .where(and(eq(schema.analyses.id, analysisId), eq(schema.analyses.fullStatus, "locked")))
    .returning({ id: schema.analyses.id });
  return rows.length > 0;
}

const MAX_ATTEMPTS = 5;
const STALE_MINUTES = 6;

/**
 * Erstellt den vollständigen Bericht genau einmal. Mehrere gleichzeitige Aufrufe (Webhook,
 * Erfolgsseite, Polling) sind sicher: nur wer die Zeile „beansprucht“, generiert.
 */
export async function ensureReport(analysisId: string): Promise<"ready" | "generating" | "failed" | "locked"> {
  const db = await getDb();
  const claimed = await db
    .update(schema.analyses)
    .set({
      fullStatus: "generating",
      generationStartedAt: new Date(),
      generationAttempts: sql`${schema.analyses.generationAttempts} + 1`,
    })
    .where(
      and(
        eq(schema.analyses.id, analysisId),
        lt(schema.analyses.generationAttempts, MAX_ATTEMPTS),
        or(
          inArray(schema.analyses.fullStatus, ["pending", "failed"]),
          and(
            eq(schema.analyses.fullStatus, "generating"),
            lt(schema.analyses.generationStartedAt, new Date(Date.now() - STALE_MINUTES * 60_000)),
          ),
        ),
      ),
    )
    .returning();

  const a = claimed[0];
  if (!a) {
    const [cur] = await db.select({ s: schema.analyses.fullStatus }).from(schema.analyses).where(eq(schema.analyses.id, analysisId));
    return (cur?.s === "pending" ? "failed" : cur?.s) as "ready" | "generating" | "failed" | "locked";
  }

  const [product] = await db.select().from(schema.products).where(eq(schema.products.id, a.productId));
  const input = decryptJson<StoredInput>(a.inputEncrypted);
  if (!product || !input) {
    await db.update(schema.analyses).set({ fullStatus: "failed", lastError: "input_missing" }).where(eq(schema.analyses.id, a.id));
    log.error("report_input_missing", { analysisId: a.id });
    return "failed";
  }
  try {
    const report = await generateReport({ product, answers: input.answers, image: input.image, analysisId: a.id });
    await db
      .update(schema.analyses)
      .set({ fullStatus: "ready", reportEncrypted: encryptJson(report), inputEncrypted: null, lastError: null })
      .where(eq(schema.analyses.id, a.id));
    log.info("report_ready", { analysisId: a.id, product: product.slug });
    return "ready";
  } catch (e) {
    const code = e instanceof Error && "code" in e ? String((e as { code: string }).code) : "error";
    await db.update(schema.analyses).set({ fullStatus: "failed", lastError: code }).where(eq(schema.analyses.id, a.id));
    log.error("report_failed", { analysisId: a.id, code });
    return "failed";
  }
}

export async function claimAnalysisForUser(analysisId: string, userId: string) {
  const db = await getDb();
  await db
    .update(schema.analyses)
    .set({ userId, ...(await keepLonger(analysisId)) })
    .where(and(eq(schema.analyses.id, analysisId), sql`${schema.analyses.userId} is null`));
}

async function keepLonger(analysisId: string) {
  const db = await getDb();
  const [a] = await db.select({ paidAt: schema.analyses.paidAt }).from(schema.analyses).where(eq(schema.analyses.id, analysisId));
  return a?.paidAt ? { expiresAt: days(RETENTION.accountReportDays) } : {};
}

export async function deleteAnalysis(analysisId: string) {
  const db = await getDb();
  await db.delete(schema.analyses).where(eq(schema.analyses.id, analysisId));
}
