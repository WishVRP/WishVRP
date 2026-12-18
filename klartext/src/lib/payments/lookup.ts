import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getOrderWithProduct(orderId: string | undefined) {
  if (!orderId || !UUID.test(orderId)) return null;
  const db = await getDb();
  const [row] = await db
    .select({ order: schema.orders, product: schema.products })
    .from(schema.orders)
    .innerJoin(schema.products, eq(schema.products.id, schema.orders.productId))
    .where(eq(schema.orders.id, orderId));
  return row ?? null;
}
