import { eq } from "drizzle-orm";
import { getDb, resetDbForTests, schema } from "@/db";
import type { Answers } from "@/products/types";

export async function freshDb() {
  resetDbForTests();
  return getDb();
}

export async function product(slug: string) {
  const db = await getDb();
  const [p] = await db.select().from(schema.products).where(eq(schema.products.slug, slug));
  if (!p) throw new Error(`Produkt ${slug} fehlt`);
  return p;
}

export const relationshipAnswers: Answers = {
  focus: "Mein Partner zieht sich zurück",
  duration: "1–3 Jahre",
  situation: "Seit drei Wochen antwortet er nur noch kurz und sagt Treffen ab. GEHEIMER-TESTTEXT-123",
  wish: "Dass wir wieder offen miteinander reden.",
  feeling: 2,
};
