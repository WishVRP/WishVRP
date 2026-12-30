import { abs } from "@/config/site";
import { entries, xml } from "@/lib/sitemap";
export const dynamic = "force-static";
export const GET = async () => xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.entries(await entries()).filter(([, e]) => e.length).map(([k, e]) => `<sitemap><loc>${abs(`/sitemaps/${k}.xml`)}</loc><lastmod>${e.map((x) => x.updated).sort().at(-1)}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>`);
