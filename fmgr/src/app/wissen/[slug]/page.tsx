import Link from "next/link";
import { notFound } from "next/navigation";
import { Article } from "@/components/article";
import { PageHead } from "@/components/sections";
import { abs, site } from "@/config/site";
import { beitrag } from "@/lib/artikel";
import { deDate, published } from "@/lib/content";
import { JsonLd, meta } from "@/lib/seo";
export const generateStaticParams = () => published().filter((d) => d.bereich === "wissen").map((d) => ({ slug: d.slug }));
const get = async (p: Promise<{ slug: string }>) => { const d = await beitrag("wissen", (await p).slug); if (!d || d.status !== "freigegeben") notFound(); return d; };
export async function generateMetadata({ params }: PageProps<"/wissen/[slug]">) { const d = await get(params); return meta({ title: d.title, description: d.description, path: d.path, type: "article" }); }
const hub = { SEO: ["/wissen/seo/", "SEO"], Technik: ["/wissen/seo/", "SEO"], Messen: ["/wissen/seo/", "SEO"], "Kosten und Auswahl": ["/wissen/seo/", "SEO"], "KI-Suche": ["/wissen/ki-suche/", "KI-Suche"], "Lokale Suche": ["/wissen/lokale-suche/", "Lokale Suche"], Branchen: ["/branchen/", "Branchen"] } as const;
export default async function Page({ params }: PageProps<"/wissen/[slug]">) {
  const d = await get(params), [hp, hn] = hub[d.thema], isHub = d.art === "Themenseite";
  return (
    <article className="hell">
      <JsonLd data={{ "@type": "Article", headline: d.h1, description: d.description, datePublished: d.veroeffentlicht ?? d.stand, dateModified: d.stand, inLanguage: "de-DE", mainEntityOfPage: abs(d.path), image: abs(`/vorschau/?p=${encodeURIComponent(d.path)}`), author: { "@type": "Organization", "@id": abs("/#organisation"), name: "Redaktion FMGR", url: abs("/ueber-uns/") }, publisher: { "@type": "Organization", "@id": abs("/#organisation"), name: site.name, logo: abs("/marke/icon-512.png") } }} />
      <PageHead crumbs={[{ name: "Wissen", path: "/wissen/" }, ...(isHub ? [] : [{ name: hn, path: hp }]), { name: d.h1, path: d.path }]} title={d.h1}><p className="reihe leise klein"><span>{d.art}</span>{d.minuten && <span>etwa {d.minuten} Minuten Lesezeit</span>}<span>Aktualisiert {deDate(d.stand)}</span>{!isHub && <Link href={hp}>Zum Thema {hn}</Link>}</p></PageHead>
      <Article d={d} />
    </article>
  );
}
