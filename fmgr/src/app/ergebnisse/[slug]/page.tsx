import Link from "next/link";
import { notFound } from "next/navigation";
import { Bars } from "@/components/case-bars";
import { ClosingCheck, PageHead } from "@/components/sections";
import { abs, site } from "@/config/site";
import { referenzen } from "@/lib/referenzen";
import { JsonLd, meta } from "@/lib/seo";
type P = PageProps<"/ergebnisse/[slug]">;
const get = async (p: P["params"]) => { const s = (await p).slug; return (await referenzen()).find((r) => r.slug === s) ?? notFound(); };
export async function generateMetadata({ params }: P) { const r = await get(params); return meta({ title: `${r.name}: Projekt und Ergebnis – FMGR`, description: `${r.titel}. ${r.text}`.replace(/\s+/g, " ").slice(0, 155), path: `/ergebnisse/${r.slug}/`, type: "article" }); }
export default async function Page({ params }: P) {
  const r = await get(params), w = r.werte, path = `/ergebnisse/${r.slug}/`;
  return (
    <>
      <JsonLd data={{ "@type": "Article", headline: r.titel, about: { "@type": "Organization", name: r.name, ...(r.website && { url: r.website }) }, author: { "@id": abs("/#organisation"), "@type": "Organization", name: site.name }, mainEntityOfPage: abs(path), inLanguage: "de-DE" }} />
      <PageHead crumbs={[{ name: "Ergebnisse", path: "/ergebnisse/" }, { name: r.name, path }]} title={r.titel} intro={r.name}><p className="reihe"><Link className="knopf" href="/projektanfrage/?art=direkt">Ähnliches Projekt anfragen</Link>{r.website && <a className="knopf zweit" href={r.website}>Website ansehen</a>}</p></PageHead>
      <section className="sek papier"><div className="w zweiteilig"><div className="stapel"><h2>Die Ausgangslage</h2>{r.text.split(/\n{2,}/).map((t) => <p key={t}>{t}</p>)}</div><div className="stapel"><h2>Was wir gemacht haben</h2><ul className="liste">{r.massnahmen.map((m) => <li key={m}>{m}</li>)}</ul></div></div></section>
      {w && <section className="sek dunkel"><div className="w zweiteilig"><div className="stapel"><h2>Was gemessen wurde</h2><p className="leise">Quelle: {w.quelle}</p><p className="leise">Auch Saison, Werbung und bekannte Kunden können mitgewirkt haben. <Link href="/ergebnisse/#methode">So messen wir</Link></p></div><Bars title={w.kennzahl} before={w.vorher} after={w.nachher} labels={[w.vorherZeit, w.nachherZeit]} /></div></section>}
      <ClosingCheck />
    </>
  );
}
