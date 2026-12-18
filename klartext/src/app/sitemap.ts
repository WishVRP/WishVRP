import type { MetadataRoute } from "next";
import { LANDINGS } from "@/content/landings";
import { listProducts } from "@/lib/products";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticPaths = ["/", "/analysen/", "/so-funktioniert-es/", "/ueber-uns/", "/faq/", "/ki-hinweise/", "/datenschutz/", "/impressum/", "/agb/", "/widerruf/"];
  const products = await listProducts();
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6 })),
    ...products.map((p) => ({ url: `${base}/analysen/${p.slug}/`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...LANDINGS.map((l) => ({ url: `${base}/${l.category}/${l.topic}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
