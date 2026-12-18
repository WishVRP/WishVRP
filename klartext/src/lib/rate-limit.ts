import "server-only";
import { sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { sha256 } from "./crypto";

/**
 * Fenster-basiertes Rate-Limit in der Datenbank (funktioniert über mehrere Server-Instanzen).
 * Der Schlüssel wird gehasht, IP-Adressen werden nicht im Klartext gespeichert.
 */
export async function rateLimit(bucket: string, identity: string, limit: number, windowSeconds: number): Promise<boolean> {
  const db = await getDb();
  const key = `${bucket}:${sha256(identity).slice(0, 32)}`;
  const rows = await db
    .insert(schema.rateLimits)
    .values({ key, count: 1, windowStart: new Date() })
    .onConflictDoUpdate({
      target: schema.rateLimits.key,
      set: {
        count: sql`case when ${schema.rateLimits.windowStart} < now() - make_interval(secs => ${windowSeconds}) then 1 else ${schema.rateLimits.count} + 1 end`,
        windowStart: sql`case when ${schema.rateLimits.windowStart} < now() - make_interval(secs => ${windowSeconds}) then now() else ${schema.rateLimits.windowStart} end`,
      },
    })
    .returning({ count: schema.rateLimits.count });
  return (rows[0]?.count ?? 0) <= limit;
}

export function clientIdentity(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || headers.get("x-real-ip") || "unknown";
}
