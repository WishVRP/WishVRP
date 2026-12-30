import { abs } from "@/config/site";
import { entries, xml } from "@/lib/sitemap";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = async () => Object.keys(await entries()).map((k) => ({ art: `${k}.xml` }));
export async function GET(_: Request, { params }: { params: Promise<{ art: string }> }) {
  const e = (await entries())[(await params).art.replace(/\.xml$/, "")];
  if (!e) return new Response("Nicht gefunden", { status: 404 });
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${e.map((x) => `<url><loc>${abs(x.path)}</loc><lastmod>${x.updated}</lastmod></url>`).join("\n")}\n</urlset>`);
}
