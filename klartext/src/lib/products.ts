import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

export async function listProducts(opts: { includeInactive?: boolean; kind?: "analysis" | "bundle" } = {}) {
  const db = await getDb();
  const conds = [];
  if (!opts.includeInactive) conds.push(eq(schema.products.active, true));
  if (opts.kind) conds.push(eq(schema.products.kind, opts.kind));
  return db
    .select()
    .from(schema.products)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(asc(schema.products.sort), asc(schema.products.id));
}

export async function getProduct(slug: string, opts: { includeInactive?: boolean } = {}) {
  const db = await getDb();
  const [p] = await db.select().from(schema.products).where(eq(schema.products.slug, slug));
  if (!p || (!p.active && !opts.includeInactive)) return null;
  return p;
}

export async function listCategories() {
  const db = await getDb();
  return db.select().from(schema.categories).orderBy(asc(schema.categories.sort));
}
