import Link from "next/link";
import { notFound } from "next/navigation";
import { anfragePfad, Fremdkosten, LeistungLd, Preis } from "@/components/angebot";
import { Body, Quellen } from "@/components/article";
import { Mockup } from "@/components/mockup";
import { klar, rich } from "@/components/rich";
import { Faq } from "@/components/sections";
import { Icon2 } from "@/components/ui/icons2";
import { branchen, brancheName } from "@/config/branchen";
import { branchenSeite, branchenSeiten } from "@/config/branchen-seiten";
import { designs, stilNamen } from "@/config/designs";
import { beitraege } from "@/lib/artikel";
import { getKatalog, inhalt } from "@/lib/inhalte";
import { linkInfo } from "@/lib/links";
import { Breadcrumbs, meta } from "@/lib/seo";
export const dynamicParams = false;
export const generateStaticParams = () => branchenSeiten.filter((b) => b.status === "freigegeben").map((b) => ({ slug: b.slug }));
const get = async (p: Promise<{ slug: string }>) => { const b = branchenSeite((await p).slug); if (!b || b.status !== "freigegeben") notFound(); return b; };
export async function generateMetadata({ params }: PageProps<"/branchen/[slug]">) { const b = await get(params), k = await getKatalog(); return meta({ title: klar(k, b.title), description: klar(k, b.description), path: `/branchen/${b.slug}/` }); }

export default async function Page({ params }: PageProps<"/branchen/[slug]">) {
  const b = await get(params), k = await getKatalog(), l = k.leistungen[b.paket], name = brancheName(b.slug)!, aus = (await inhalt<string[]>("designs-aus")) ?? [];
  const eigenes = designs.find((d) => d.branche === b.slug && !aus.includes(d.slug)), gruppe = branchen.find((x) => x.slug === b.slug)!.gruppe,
    bilder = [...new Set([eigenes, ...(b.designs ?? []).map((s) => designs.find((d) => d.slug === s || d.branche === s)), ...designs.filter((d) => branchen.find((x) => x.slug === d.branche)?.gruppe === gruppe)])].filter((d) => !!d && !aus.includes(d.slug)).slice(0, 3) as typeof designs;
  const vertieft = (await beitraege()).find((d) => d.bereich === "branchen" && d.slug === b.slug), plan = bilder[0] ? `/website-planen/?design=${bilder[0].slug}&branche=${b.slug}` : `/website-planen/?branche=${b.slug}`;
  return (
    <>
      <LeistungLd l={l} path={`/branchen/${b.slug}/`} name={`Website für ${name}`} text={klar(k, b.intro)} />
      <section className={`seitenkopf dunkel${bilder[0] ? " mit-bild" : ""}`}><div className="w"><div><Breadcrumbs items={[{ name: "Branchen", path: "/branchen/" }, { name, path: `/branchen/${b.slug}/` }]} /><h1>{b.h1}</h1><p className="vor">{rich(k, b.intro)}</p><p className="reihe"><Link className="knopf" href={plan}>Mein Projekt zusammenstellen</Link>{bilder[0] && <a className="knopf zweit" href="#designs">Designs ansehen</a>}</p></div>{bilder[0] && <Mockup d={bilder[0]} gross zuerst />}</div></section>
      <section className="sek hell" aria-labelledby="hakt"><div className="w"><div className="kopf"><h2 id="hakt">Was oft hakt und was hilft</h2></div><div className="paare">{b.probleme.map(([p, x]) => <div key={p}><h3>{p}</h3><p className="loes"><Icon2 name="haken" /><span>{rich(k, x)}</span></p></div>)}</div></div></section>
      <section className="sek papier" aria-labelledby="funk"><div className="w"><div className="kopf"><h2 id="funk">Das gehört auf Ihre Website</h2></div><div className="karten-text drei">{b.funktionen.map(([a, x]) => <div key={a}><h3>{a}</h3><p className="leise">{rich(k, x)}</p></div>)}</div><p className="vor" style={{ marginTop: "2rem", maxWidth: "46rem" }}>{rich(k, b.nutzen)}</p></div></section>
      {bilder.length > 0 && <section className="sek hell" id="designs" aria-labelledby="d"><div className="w"><div className="kopf"><h2 id="d">So könnte sie aussehen</h2><p className="leise">Designkonzepte mit erfundenen Betrieben. {eigenes ? "Das erste ist für Ihre Branche gestaltet, die anderen zeigen verwandte Richtungen." : "Sie zeigen verwandte Richtungen, Ihr Design entsteht für Ihren Betrieb."}</p></div><ul className={`galerie${bilder.length === 2 ? " zwei" : ""}`}>{bilder.map((d) => <li key={d.slug} className="gk"><Mockup d={d} gross={bilder.length === 1} /><h3>{d.name}</h3><p className="leise">{stilNamen[d.stil]}. {d.idee}</p><p><Link className="pfeil-link" href={`/website-planen/?design=${d.slug}&branche=${b.slug}`}>So eine Website möchte ich<span className="vh"> – {d.name}</span></Link></p></li>)}</ul></div></section>}
      <section className="sek dunkel" aria-labelledby="preis"><div className="w zweiteilig"><div className="stapel"><h2 id="preis">Unser Vorschlag: {l.name}</h2><Preis l={l} /><p className="vor leise">{rich(k, b.warum)}</p><p className="reihe"><Link className="knopf" href={`${anfragePfad(b.paket)}&branche=${b.slug}`}>Jetzt meinen Preis berechnen</Link><Link href="/preise/">Alle Preise</Link></p></div><div className="stapel"><h3>So könnte der Seitenplan aussehen</h3><ol className="chips" style={{ listStyle: "none" }}>{b.seiten.map((x) => <li key={x} className="demo-chip" style={{ fontSize: "1rem", padding: ".5rem 1rem" }}>{x}</li>)}</ol><Fremdkosten /></div></div></section>
      {vertieft?.weg && <section className="sek papier" aria-labelledby="weg"><div className="w zweiteilig"><div className="stapel haft"><h2 id="weg">Vom Suchen zum Anfragen</h2><p className="leise">Typischer Kundenweg. Prüfen Sie, ob Ihre Website jede Frage beantwortet.</p></div><ol className="weg">{vertieft.weg.map((s) => <li key={s.frage}><q>{s.frage}</q><p>{s.text}</p></li>)}</ol></div></section>}
      {vertieft && <section className="sek hell"><div className="w"><div className="prosa schmal"><p className="vor">{rich(k, vertieft.kurz)}</p><Body d={vertieft} k={k} /><Quellen d={vertieft} /></div></div></section>}
      <section className="sek papier" aria-labelledby="fragen"><div className="w zweiteilig"><div className="stapel haft"><h2 id="fragen">Fragen aus der Branche</h2></div><Faq items={b.faq.map(([q, a]) => ({ q: klar(k, q), a: <p>{rich(k, a)}</p> }))} /></div></section>
      <section className="sek hell" aria-labelledby="mehr"><div className="w"><h2 id="mehr" style={{ fontSize: "clamp(1.5rem,1.2rem + 1vw,2.2rem)", marginBottom: "1.4rem" }}>Passt dazu</h2><ul className="seiten-links">{b.weiter.map((p) => { const x = linkInfo(p); return <li key={p}><Link href={p}><strong>{x.name}</strong><span>{x.art}</span></Link></li>; })}</ul></div></section>
      <section className="sek lime abschluss"><div className="w stapel"><h2>Was soll Ihre Website können?</h2><p className="vor">Klicken Sie es an und sehen Sie sofort den Preis.</p><p className="reihe"><Link className="knopf" href={plan}>Mein Projekt zusammenstellen</Link><Link className="knopf zweit" href="/seo-check/">Bestehende Website prüfen</Link></p></div></section>
    </>
  );
}
