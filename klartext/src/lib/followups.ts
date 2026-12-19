import "server-only";
import { and, asc, eq, inArray, lt, or, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Followup } from "@/db/schema";
import { generateFollowup } from "@/lib/ai/engine";
import type { FollowupAnswer } from "@/lib/ai/schemas";
import { readReport } from "@/lib/analyses/service";
import { decrypt, decryptJson, encrypt, encryptJson } from "@/lib/crypto";
import { log } from "@/lib/log";

export const FOLLOWUP_MIN = 10;
export const FOLLOWUP_MAX = 1000;
const MAX_OPEN = 3;

export class FollowupError extends Error {}

/** Legt eine (noch unbezahlte) Nachfrage an. Nur für fertige, bezahlte Berichte. */
export async function createFollowup(analysisId: string, question: string): Promise<Followup> {
  const q = question.trim();
  if (q.length < FOLLOWUP_MIN) throw new FollowupError("Bitte formuliere deine Frage etwas ausführlicher.");
  if (q.length > FOLLOWUP_MAX) throw new FollowupError(`Bitte höchstens ${FOLLOWUP_MAX} Zeichen.`);
  const db = await getDb();
  const [a] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, analysisId));
  if (!a || a.fullStatus !== "ready") throw new FollowupError("Nachfragen sind möglich, sobald dein vollständiger Bericht fertig ist.");
  const [{ open }] = await db
    .select({ open: sql<number>`count(*)::int` })
    .from(schema.followups)
    .where(and(eq(schema.followups.analysisId, analysisId), eq(schema.followups.status, "locked")));
  if (Number(open) >= MAX_OPEN) throw new FollowupError("Du hast bereits mehrere offene Nachfragen. Bitte schließe zuerst eine Zahlung ab.");
  const [f] = await db.insert(schema.followups).values({ analysisId, questionEncrypted: encrypt(q) }).returning();
  return f;
}

/** Idempotent: markiert eine Nachfrage als bezahlt. */
export async function unlockFollowup(followupId: string): Promise<boolean> {
  const db = await getDb();
  const rows = await db
    .update(schema.followups)
    .set({ status: "pending", paidAt: new Date() })
    .where(and(eq(schema.followups.id, followupId), eq(schema.followups.status, "locked")))
    .returning({ id: schema.followups.id });
  return rows.length > 0;
}

/** Erzeugt die Antwort genau einmal (gleiches Claim-Muster wie beim Bericht). */
export async function ensureFollowup(followupId: string): Promise<Followup["status"] | "missing"> {
  const db = await getDb();
  const claimed = await db
    .update(schema.followups)
    .set({ status: "generating", startedAt: new Date(), attempts: sql`${schema.followups.attempts} + 1` })
    .where(
      and(
        eq(schema.followups.id, followupId),
        lt(schema.followups.attempts, 5),
        or(
          inArray(schema.followups.status, ["pending", "failed"]),
          and(eq(schema.followups.status, "generating"), lt(schema.followups.startedAt, new Date(Date.now() - 6 * 60_000))),
        ),
      ),
    )
    .returning();
  const f = claimed[0];
  if (!f) {
    const [cur] = await db.select({ s: schema.followups.status }).from(schema.followups).where(eq(schema.followups.id, followupId));
    return cur?.s ?? "missing";
  }
  try {
    const [row] = await db
      .select({ a: schema.analyses, p: schema.products })
      .from(schema.analyses)
      .innerJoin(schema.products, eq(schema.products.id, schema.analyses.productId))
      .where(eq(schema.analyses.id, f.analysisId));
    const [fp] = await db.select().from(schema.products).where(eq(schema.products.kind, "followup")).limit(1);
    const report = row ? readReport(row.a) : null;
    if (!row || !report || !fp) throw new Error("context_missing");
    const answer = await generateFollowup({ product: row.p, followupProduct: fp, report, question: decrypt(f.questionEncrypted), analysisId: f.analysisId });
    await db.update(schema.followups).set({ status: "ready", answerEncrypted: encryptJson(answer), lastError: null }).where(eq(schema.followups.id, f.id));
    return "ready";
  } catch (e) {
    const code = e instanceof Error && "code" in e ? String((e as { code: string }).code) : e instanceof Error ? e.message.slice(0, 60) : "error";
    await db.update(schema.followups).set({ status: "failed", lastError: code }).where(eq(schema.followups.id, f.id));
    log.error("followup_failed", { followupId: f.id, code });
    return "failed";
  }
}

export interface FollowupView {
  id: string;
  status: Followup["status"];
  question: string;
  answer: FollowupAnswer | null;
  createdAt: Date;
}

export async function listFollowups(analysisId: string): Promise<FollowupView[]> {
  const db = await getDb();
  const rows = await db.select().from(schema.followups).where(eq(schema.followups.analysisId, analysisId)).orderBy(asc(schema.followups.createdAt));
  return rows
    .filter((r) => r.status !== "locked") // unbezahlte Entwürfe nicht anzeigen
    .map((r) => ({ id: r.id, status: r.status, question: decrypt(r.questionEncrypted), answer: decryptJson<FollowupAnswer>(r.answerEncrypted), createdAt: r.createdAt }));
}

export async function pendingFollowupIds(analysisId: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db
    .select({ id: schema.followups.id, s: schema.followups.status, n: schema.followups.attempts })
    .from(schema.followups)
    .where(and(eq(schema.followups.analysisId, analysisId), inArray(schema.followups.status, ["pending", "failed", "generating"])));
  return rows.filter((r) => r.s !== "failed" || r.n < 5).map((r) => r.id);
}
