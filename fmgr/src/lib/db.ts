import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
const g = globalThis as { fmgrPool?: Pool };
export const pool = (g.fmgrPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 8, connectionTimeoutMillis: 4000 }));
export const q = async <T extends QueryResultRow>(sql: string, args: unknown[] = [], c: Pool | PoolClient = pool) => (await c.query<T>(sql, args)).rows;
export const one = async <T extends QueryResultRow>(sql: string, args: unknown[] = [], c: Pool | PoolClient = pool) => (await q<T>(sql, args, c))[0] as T | undefined;
export async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try { await c.query("begin"); const r = await fn(c); await c.query("commit"); return r; } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
}
export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
