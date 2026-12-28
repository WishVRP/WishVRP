/** Führt SQL-Dateien aus db/migrations in Reihenfolge aus, danach die Tabellen der Anmeldung. */
import fs from "node:fs";
import path from "node:path";
import { getMigrations } from "better-auth/db/migration";
async function main() {
  const { pool } = await import("../src/lib/db");
  const { auth } = await import("../src/lib/auth");
  const c = await pool.connect();
  try {
    await c.query("select pg_advisory_lock(727001)");
    await c.query("create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())");
    const dir = path.join(process.cwd(), "db/migrations");
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
      if ((await c.query("select 1 from schema_migrations where name=$1", [f])).rowCount) continue;
      await c.query("begin");
      try { await c.query(fs.readFileSync(path.join(dir, f), "utf8")); await c.query("insert into schema_migrations(name) values ($1)", [f]); await c.query("commit"); console.log("angewendet:", f); } catch (e) { await c.query("rollback"); throw e; }
    }
    const m = await getMigrations(auth.options);
    await m.runMigrations();
    console.log("Anmeldetabellen aktuell");
  } finally { await c.query("select pg_advisory_unlock(727001)").catch(() => {}); c.release(); await pool.end(); }
}
main().catch((e) => { console.error(e); process.exit(1); });
