import type { MetadataRoute } from "next";
import { LANDINGS } from "@/content/landings";
import { getAllPosts, hreflangFor, postPath } from "@/lib/blog";
import { listProducts } from "@/lib/products";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticPaths = ["/", "/analysen/", "/so-funktioniert-es/", "/ueber-uns/", "/faq/", "/ratgeber/", "/ki-hinweise/", "/fakten/", "/gutschein/"]; // Rechtsseiten: noindex, nicht in der Sitemap
  const products = await listProducts();
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6 })),
    ...products.map((p) => ({ url: `${base}/analysen/${p.slug}/`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...[...getAllPosts("de"), ...getAllPosts("en")].map((p) => {
      const langs = hreflangFor(p);
      return {
        url: `${base}${postPath(p)}`,
        lastModified: p.date,
        changeFrequency: "monthly" as const,
        priority: 0.7,
        ...(langs ? { alternates: { languages: Object.fromEntries(Object.entries(langs).map(([k, v]) => [k, `${base}${v}`])) } } : {}),
      };
    }),
    { url: `${base}/en/guides/`, changeFrequency: "weekly" as const, priority: 0.5 },
    ...LANDINGS.map((l) => ({ url: `${base}/${l.category}/${l.topic}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
