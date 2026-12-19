import "server-only";
import { and, isNotNull, lt, or, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { RETENTION } from "./retention";
import { log } from "./log";

/** Setzt die Löschfristen um. Täglich per Cron aufrufen (/api/cron/cleanup oder npm run cleanup). */
export async function runCleanup() {
  const db = await getDb();
  const now = Date.now();
  const ago = (ms: number) => new Date(now - ms);
  const H = 3600_000;
  const D = 24 * H;

  const expired = await db.delete(schema.analyses).where(lt(schema.analyses.expiresAt, new Date())).returning({ id: schema.analyses.id });
  // Eingaben (inkl. Foto) bezahlter Analysen, deren Bericht nicht erstellt werden konnte, nach Frist entfernen
  const staleInputs = await db
    .update(schema.analyses)
    .set({ inputEncrypted: null })
    .where(and(isNotNull(schema.analyses.inputEncrypted), lt(schema.analyses.createdAt, ago(RETENTION.unpaidHours * H))))
    .returning({ id: schema.analyses.id });
  // Unbezahlte Nachfrage-Entwürfe (Frage verschlüsselt) nach 24 h entfernen
  const drafts = await db
    .delete(schema.followups)
    .where(and(sql`${schema.followups.status} = 'locked'`, lt(schema.followups.createdAt, ago(RETENTION.housekeepingHours * H))))
    .returning({ id: schema.followups.id });
  const emails = await db
    .update(schema.orders)
    .set({ email: null, creditCodeEncrypted: null, giftEncrypted: null })
    .where(and(or(isNotNull(schema.orders.email), isNotNull(schema.orders.giftEncrypted)), lt(schema.orders.createdAt, ago(RETENTION.orderEmailDays * D))))
    .returning({ id: schema.orders.id });
  await db.update(schema.orders).set({ status: "expired" }).where(and(sql`${schema.orders.status} = 'open'`, lt(schema.orders.createdAt, ago(D))));
  const aiCalls = await db.delete(schema.aiCalls).where(lt(schema.aiCalls.createdAt, ago(RETENTION.aiCallDays * D))).returning({ id: schema.aiCalls.id });
  const views = await db.delete(schema.pageViews).where(lt(schema.pageViews.createdAt, ago(RETENTION.pageViewDays * D))).returning({ id: schema.pageViews.id });
  await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date()));
  await db.delete(schema.passwordResets).where(lt(schema.passwordResets.expiresAt, ago(RETENTION.housekeepingHours * H)));
  await db.delete(schema.rateLimits).where(lt(schema.rateLimits.windowStart, ago(RETENTION.housekeepingHours * H)));
  await db.delete(schema.processedEvents).where(lt(schema.processedEvents.createdAt, ago(90 * D)));

  const result = {
    analysesDeleted: expired.length,
    inputsPurged: staleInputs.length,
    followupDraftsDeleted: drafts.length,
    orderEmailsRemoved: emails.length,
    aiCallsDeleted: aiCalls.length,
    pageViewsDeleted: views.length,
  };
  log.info("cleanup", result);
  return result;
}
