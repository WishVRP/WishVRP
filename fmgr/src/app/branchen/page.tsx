import Image from "next/image";
import Link from "next/link";
import { entwurfBild } from "@/assets/entwuerfe";
import { PageHead } from "@/components/sections";
import { branchen, branchenGruppen } from "@/config/branchen";
import { branchenSeiten } from "@/config/branchen-seiten";
import { designFuerBranche } from "@/config/designs";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/branchen/");
export default function Page() {
  const da = new Set(branchenSeiten.filter((b) => b.status === "freigegeben").map((b) => b.slug));
  return (
    <>
      <PageHead crumbs={[{ name: "Branchen", path: "/branchen/" }]} title="Jede Branche braucht eine andere Website" intro="Bei einem Sturmschaden zählt die Telefonnummer, bei einer Hochzeit wird monatelang verglichen. Wählen Sie Ihre Branche." />
      <section className="sek papier"><div className="w">{branchenGruppen.map((g) => <div key={g} className="branchen-gruppe"><h2>{g}</h2><ul className="bk">{branchen.filter((b) => b.gruppe === g && da.has(b.slug)).map((b) => { const d = designFuerBranche(b.slug); return <li key={b.slug}><Link href={`/branchen/${b.slug}/`}>{d ? <Image src={entwurfBild[d.slug].d} alt="" sizes="(min-width:75rem) 20rem, (min-width:40rem) 45vw, 92vw" /> : <span className="ohne" aria-hidden="true">{b.name}</span>}<strong>{b.name}</strong></Link></li>; })}</ul></div>)}</div></section>
      <section className="sek hell" aria-labelledby="fehlt"><div className="w zweiteilig"><h2 id="fehlt">Ihre Branche fehlt?</h2><div className="stapel"><p className="vor">Kein Problem. Wir bauen auch für andere Betriebe. Diese drei Fragen helfen beim Seitenplan:</p><ol className="ablauf"><li><h3>Wie eilig ist es?</h3><p className="leise">Eilige Suchen brauchen Telefon und Einsatzgebiet ganz oben. Geplante Käufe brauchen Vergleich und Bilder.</p></li><li><h3>Wie viel steht auf dem Spiel?</h3><p className="leise">Je teurer die Entscheidung, desto mehr Belege und Beispiele wollen Menschen sehen.</p></li><li><h3>Was hält vom Anruf ab?</h3><p className="leise">Fragen Sie Ihre letzten fünf Kunden. Die Antworten gehören auf die Website.</p></li></ol><p className="reihe"><Link className="knopf" href="/website-planen/">Mein Projekt zusammenstellen</Link></p></div></div></section>
    </>
  );
}
