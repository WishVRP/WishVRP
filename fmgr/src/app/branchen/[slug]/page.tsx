import { notFound } from "next/navigation";
import { Article } from "@/components/article";
import { PageHead } from "@/components/sections";
import { abs, site } from "@/config/site";
import { deDate, findDoc, published } from "@/lib/content";
import { JsonLd, meta } from "@/lib/seo";
export const dynamicParams = false;
export const generateStaticParams = () => published().filter((d) => d.bereich === "branchen").map((d) => ({ slug: d.slug }));
const get = async (p: Promise<{ slug: string }>) => { const d = findDoc("branchen", (await p).slug); if (!d || d.status !== "freigegeben") notFound(); return d; };
export async function generateMetadata({ params }: PageProps<"/branchen/[slug]">) { const d = await get(params); return meta({ title: d.title, description: d.description, path: d.path, type: "article" }); }
export default async function Page({ params }: PageProps<"/branchen/[slug]">) {
  const d = await get(params);
  return (
    <article className="hell">
      <JsonLd data={{ "@type": "Article", headline: d.h1, description: d.description, datePublished: d.stand, dateModified: d.stand, inLanguage: "de-DE", mainEntityOfPage: abs(d.path), author: { "@type": "Organization", "@id": abs("/#organisation"), name: "Redaktion FMGR", url: abs("/ueber-fmgr/") }, publisher: { "@type": "Organization", "@id": abs("/#organisation"), name: site.name } }} />
      <PageHead crumbs={[{ name: "Branchen", path: "/branchen/" }, { name: d.title.split(/[:–]/)[0].trim(), path: d.path }]} title={d.h1}><p className="leise klein" style={{ marginTop: "1.5rem" }}>Beispiele mit erfundenen Betrieben · Stand {deDate(d.stand)}</p></PageHead>
      {d.weg && <section className="sek papier" aria-labelledby="weg"><div className="w zweiteilig"><div className="stapel haft"><h2 id="weg">Vom Suchen zum Anfragen</h2><p className="leise">Typischer Kundenweg. Prüfen Sie, ob Ihre Website jede Frage beantwortet.</p></div><ol className="weg">{d.weg.map((s) => <li key={s.frage}><q>{s.frage}</q><p>{s.text}</p></li>)}</ol></div></section>}
      <Article d={d} />
    </article>
  );
}
