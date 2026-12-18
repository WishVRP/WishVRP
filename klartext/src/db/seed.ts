import { eq } from "drizzle-orm";
import { CATEGORY_SEEDS, PRICE_TIERS, PRODUCT_SEEDS } from "@/products/catalog";
import { CONTENT_IDEA_SEEDS } from "@/content/social";
import * as schema from "./schema";
import type { DB } from "./index";

/**
 * Legt Kategorien und Produkte an, sofern sie fehlen. Bestehende Datensätze werden
 * NICHT überschrieben – Änderungen aus dem Admin-Dashboard bleiben erhalten.
 */
export async function seed(db: DB): Promise<{ categories: number; products: number; ideas: number }> {
  let c = 0;
  let p = 0;
  let i = 0;
  for (const cat of CATEGORY_SEEDS) {
    const r = await db.insert(schema.categories).values(cat).onConflictDoNothing().returning({ id: schema.categories.id });
    c += r.length;
  }
  const cats = await db.select().from(schema.categories);
  for (const s of PRODUCT_SEEDS) {
    const r = await db
      .insert(schema.products)
      .values({
        slug: s.slug,
        kind: s.kind,
        categoryId: cats.find((x) => x.slug === s.category)?.id ?? null,
        name: s.name,
        germanName: s.germanName,
        tagline: s.tagline,
        description: s.description,
        icon: s.icon,
        priceCents: PRICE_TIERS[s.tier].cents,
        priceTier: s.tier,
        sort: s.sort,
        questions: s.questions,
        entryQuestions: s.entryQuestions,
        reportSections: s.reportSections,
        benefits: s.benefits,
        systemPrompt: s.systemPrompt,
        replySuggestions: s.replySuggestions,
        allowImage: s.allowImage,
        maxTokensFull: s.maxTokensFull,
        bundleCredits: s.bundleCredits ?? null,
        bundleProductSlugs: s.bundleProductSlugs ?? null,
      })
      .onConflictDoNothing()
      .returning({ id: schema.products.id });
    p += r.length;
  }
  const existingIdeas = await db.select({ id: schema.contentIdeas.id }).from(schema.contentIdeas).limit(1);
  if (!existingIdeas.length) {
    for (const idea of CONTENT_IDEA_SEEDS) {
      await db.insert(schema.contentIdeas).values(idea);
      i++;
    }
  }
  return { categories: c, products: p, ideas: i };
}

export async function isSeeded(db: DB) {
  const r = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.slug, PRODUCT_SEEDS[0].slug));
  return r.length > 0;
}
