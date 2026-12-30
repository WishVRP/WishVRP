import Link from "next/link";
import { notFound } from "next/navigation";
import { anfragePfad, Fremdkosten, LeistungLd, Pakete, Preis, SeoAngebot, Umfang } from "@/components/angebot";
import { Mockup } from "@/components/mockup";
import { klar, rich } from "@/components/rich";
import { ClosingCheck, Faq } from "@/components/sections";
import { Icon2 } from "@/components/ui/icons2";
import { designs } from "@/config/designs";
import { landing, type Sektion } from "@/config/landing";
import type { Katalog } from "@/config/katalog";
import { getKatalog } from "@/lib/inhalte";
import { linkInfo } from "@/lib/links";
import { Breadcrumbs, coreMeta } from "@/lib/seo";
import { headingId } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => landing.map((l) => ({ seite: l.path.slice(1, -1) }));
const hole = async (p: Promise<{ seite: string }>) => { const s = (await p).seite; return landing.find((l) => l.path === `/${s}/`) ?? notFound(); };
export async function generateMetadata({ params }: PageProps<"/[seite]">) { return coreMeta((await hole(params)).path); }

function Block({ s, k }: { s: Sektion; k: Katalog }) {
  return (
    <>
      {s.text?.map((t) => <p key={t} className="vor">{rich(k, t)}</p>)}
      {s.schritte && <ol className="ablauf">{s.schritte.map(([a, b]) => <li key={a}><h3>{rich(k, a)}</h3><p className="leise">{rich(k, b)}</p></li>)}</ol>}
      {s.liste && <ul className="haken">{s.liste.map((x) => <li key={x}>{rich(k, x)}</li>)}</ul>}
      {s.nein && <ul className="liste nein">{s.nein.map((x) => <li key={x}>{rich(k, x)}</li>)}</ul>}
      {s.karten && <div className={`karten-text${s.karten.length % 3 === 0 ? " drei" : ""}`}>{s.karten.map(([a, b]) => <div key={a}><h3>{a}</h3><p className="leise">{rich(k, b)}</p></div>)}</div>}
      {s.tabelle && <div className="tab-rahmen" tabIndex={0} role="region" aria-label={s.h}><table className={`tab breit${Math.min(4, s.tabelle.kopf.length) >= 4 ? 4 : 3}`}><thead><tr>{s.tabelle.kopf.map((x) => <th scope="col" key={x}>{x || <span className="vh">Merkmal</span>}</th>)}</tr></thead><tbody>{s.tabelle.zeilen.map(([a, ...r]) => <tr key={a}><th scope="row">{rich(k, a)}</th>{r.map((x, i) => <td key={i}>{x === "ja" ? <><Icon2 name="haken" width={22} height={22} /><span className="vh">ja</span></> : x ? rich(k, x) : <span aria-hidden="true">–</span>}</td>)}</tr>)}</tbody></table></div>}
      {s.fuss && <p className="leise" style={{ marginTop: "1.4rem" }}>{rich(k, s.fuss)}</p>}
    </>
  );
}
export default async function Page({ params }: PageProps<"/[seite]">) {
  const l = await hole(params), k = await getKatalog(), bilder = (l.designs ?? []).map((b) => designs.find((d) => d.branche === b)!), paket = l.angebot === "onepager" || l.angebot === "business" ? k.leistungen[l.angebot] : l.angebot === "seo" ? k.leistungen.seo : null;
  const name = linkInfo(l.path).name, breit = (s: Sektion) => !!(s.tabelle || s.karten);
  return (
    <>
      <LeistungLd l={paket ?? k.leistungen.onepager} path={l.path} name={name} text={klar(k, l.intro)} />
      <section className={`seitenkopf dunkel${bilder.length ? " mit-bild" : ""}`}><div className="w">
        <div><Breadcrumbs items={[{ name: l.eltern[0], path: l.eltern[1] }, { name, path: l.path }]} />
          <h1>{l.h1}</h1><p className="vor">{rich(k, l.intro)}</p>
          {paket && <div style={{ marginTop: "1.6rem" }}><Preis l={paket} /></div>}
          <p className="reihe">{l.angebot === "check" ? <><Link className="knopf" href="/seo-check/">Meine Website kostenlos analysieren</Link><Link className="knopf zweit" href="/seo-geo-optimierung/">Optimierung ansehen</Link></> : l.angebot === "seo" ? <><Link className="knopf" href={anfragePfad("seo")}>{k.leistungen.seo.aktion}</Link><Link className="knopf zweit" href="/seo-check/">Erst kostenlos prüfen</Link></> : <><Link className="knopf" href={paket ? anfragePfad(paket.key) : "/website-planen/"}>Jetzt meinen Preis berechnen</Link><Link className="knopf zweit" href="/webdesign/beispiele/">Passendes Design finden</Link></>}</p></div>
        {bilder[0] && <Mockup d={bilder[0]} gross zuerst />}
      </div></section>
      {l.sektionen.map((s, i) => { const id = headingId(s.h), kl = s.ton === "dunkel" ? "dunkel" : i % 2 ? "papier" : "hell"; return (
        <section key={s.h} className={`sek ${kl}`} aria-labelledby={id}><div className={`w${breit(s) ? "" : " zweiteilig"}`}>
          {breit(s) ? <><div className="kopf"><h2 id={id}>{s.h}</h2></div><Block s={s} k={k} /></> : <><div className="haft"><h2 id={id}>{s.h}</h2></div><div className="stapel"><Block s={s} k={k} /></div></>}
        </div></section>); })}
      {l.umfang && <Umfang l={k.leistungen[l.umfang]} />}
      {bilder.length > 1 && <section className="sek hell" aria-labelledby="beispiele"><div className="w"><div className="kopf"><h2 id="beispiele">Designkonzepte zum Anschauen</h2><p className="leise">Erfundene Betriebe, echte Gestaltung. Sie können jedes Konzept als Ausgangspunkt wählen.</p></div><ul className="galerie">{bilder.map((d) => <li key={d.slug} className="gk"><Mockup d={d} /><h3>{d.name}</h3><p className="leise">{d.idee}</p><p><Link className="pfeil-link" href={`/website-planen/?design=${d.slug}`}>So eine Website möchte ich<span className="vh"> – {d.name}</span></Link></p></li>)}</ul></div></section>}
      {l.angebot === "pakete" && <section className="sek papier" aria-labelledby="pakete"><div className="w"><div className="kopf"><h2 id="pakete">Festpreise zur Auswahl</h2></div><Pakete k={k} /><div className="fremd"><Fremdkosten /></div></div></section>}
      {(l.angebot === "seo" || l.angebot === "check") && <section className="sek hell"><div className="w"><SeoAngebot k={k} /><div className="fremd"><Fremdkosten /></div></div></section>}
      <section className="sek papier" aria-labelledby="fragen"><div className="w zweiteilig"><h2 id="fragen">Häufige Fragen</h2><Faq items={l.faq.map(([q, a]) => ({ q: klar(k, q), a: <p>{rich(k, a)}</p> }))} /></div></section>
      <section className="sek hell" aria-labelledby="mehr"><div className="w"><h2 id="mehr" style={{ fontSize: "clamp(1.5rem,1.2rem + 1vw,2.2rem)", marginBottom: "1.4rem" }}>Passt dazu</h2><ul className="seiten-links vier">{l.weiter.map((p) => { const x = linkInfo(p); return <li key={p}><Link href={p}><strong>{x.name}</strong><span>{x.art}</span></Link></li>; })}</ul></div></section>
      {l.eltern[1] === "/seo-geo-optimierung/" ? <ClosingCheck /> : <section className="sek lime abschluss"><div className="w stapel"><h2>Sehen Sie sofort, was es kostet</h2><p className="vor">Der Konfigurator fragt nach Branche, Seiten und Funktionen und nennt den Preis. Ohne Anmeldung.</p><p className="reihe"><Link className="knopf" href="/website-planen/">Mein Projekt zusammenstellen</Link><Link className="knopf zweit" href="/kontakt/">Erst eine Frage stellen</Link></p></div></section>}
    </>
  );
}
