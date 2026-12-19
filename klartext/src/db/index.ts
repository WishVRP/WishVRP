import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { env } from "@/lib/env";

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

type Holder = { db?: Promise<DB> };
const g = globalThis as unknown as { __klartextDb?: Holder };
const holder: Holder = (g.__klartextDb ??= {});

const MIGRATIONS = path.join(process.cwd(), "drizzle");

/**
 * PostgreSQL (z. B. Supabase) in Produktion, eingebettetes PGlite für Entwicklung und Tests.
 * DATABASE_URL: postgres://…  |  pglite:./.data/pglite  |  pglite:memory
 */
async function create(): Promise<DB> {
  const url = env.databaseUrl;
  if (url.startsWith("pglite:")) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const target = url.slice("pglite:".length);
    let client;
    if (target === "memory") client = new PGlite();
    else {
      fs.mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
      client = new PGlite(path.resolve(target));
    }
    const db = drizzle(client, { schema });
    // Lokale Datenbank wird automatisch migriert
    await migrate(db, { migrationsFolder: MIGRATIONS });
    // Lokale Datenbank wird beim ersten Start mit dem Produktkatalog befüllt
    // Fehlende Kategorien/Produkte ergänzen; bestehende Einträge (auch Admin-Änderungen) bleiben unangetastet
    const { seed } = await import("./seed");
    await seed(db as unknown as DB);
    return db as unknown as DB;
  }
  const postgres = (await import("postgres")).default;
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const client = postgres(url, { max: Number(process.env.DATABASE_POOL_MAX ?? 5), prepare: false });
  return drizzle(client, { schema }) as unknown as DB;
}

export function getDb(): Promise<DB> {
  holder.db ??= create().catch((e) => {
    holder.db = undefined;
    throw e;
  });
  return holder.db;
}

/** Nur für Tests: frische In-Memory-Datenbank */
export function resetDbForTests() {
  holder.db = undefined;
}

export { schema };
