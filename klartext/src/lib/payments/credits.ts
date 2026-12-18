import "server-only";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { unlockAnalysis } from "@/lib/analyses/service";
import { sha256 } from "@/lib/crypto";

export function normalizeCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(?=.)/g, "$1-");
}

/** Löst ein Paket-Guthaben (per Code oder Konto) für eine Analyse ein. Atomar. */
export async function redeemCredit(params: { analysisId: string; productSlug: string; code?: string | null; userId?: string | null }) {
  const db = await getDb();
  const conditions = [gt(schema.credits.remaining, 0), gt(schema.credits.expiresAt, new Date())];
  if (params.code) conditions.push(eq(schema.credits.codeHash, sha256(normalizeCode(params.code))));
  else if (params.userId) conditions.push(eq(schema.credits.userId, params.userId));
  else return { ok: false as const, error: "Bitte gib deinen Paket-Code ein." };

  const candidates = await db.select().from(schema.credits).where(and(...conditions)).orderBy(desc(schema.credits.expiresAt));
  const credit = candidates.find((c) => c.productSlugs.includes(params.productSlug));
  if (!credit) return { ok: false as const, error: "Kein passendes Guthaben gefunden. Prüfe den Code oder die Gültigkeit." };

  const [a] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, params.analysisId));
  if (!a || a.fullStatus !== "locked") return { ok: false as const, error: "Diese Analyse ist bereits freigeschaltet." };

  const dec = await db
    .update(schema.credits)
    .set({ remaining: sql`${schema.credits.remaining} - 1` })
    .where(and(eq(schema.credits.id, credit.id), gt(schema.credits.remaining, 0)))
    .returning({ remaining: schema.credits.remaining });
  if (!dec.length) return { ok: false as const, error: "Das Guthaben ist aufgebraucht." };

  const unlocked = await unlockAnalysis(params.analysisId, "credit");
  if (!unlocked) {
    // Rückgängig machen, falls parallel bereits freigeschaltet wurde
    await db.update(schema.credits).set({ remaining: sql`${schema.credits.remaining} + 1` }).where(eq(schema.credits.id, credit.id));
    return { ok: false as const, error: "Diese Analyse ist bereits freigeschaltet." };
  }
  if (params.userId && !credit.userId) await db.update(schema.credits).set({ userId: params.userId }).where(eq(schema.credits.id, credit.id));
  return { ok: true as const, remaining: dec[0].remaining };
}

export async function userCredits(userId: string) {
  const db = await getDb();
  return db
    .select()
    .from(schema.credits)
    .where(and(eq(schema.credits.userId, userId), gt(schema.credits.remaining, 0), gt(schema.credits.expiresAt, new Date())));
}
