import Link from "next/link";
import { ClosingCheck, PageHead } from "@/components/sections";
import { published } from "@/lib/content";
import { coreMeta } from "@/lib/seo";
export const metadata = coreMeta("/branchen/");
export default function Page() {
  const b = published().filter((d) => d.bereich === "branchen");
  return (
    <>
      <PageHead crumbs={[{ name: "Branchen", path: "/branchen/" }]} title="Jede Branche wird anders gesucht" intro="Bei einem Rohrbruch zählt die Telefonnummer. Bei einer Hochzeit wird monatelang verglichen. Wählen Sie das Beispiel, das Ihrem Betrieb am nächsten kommt." />
      <section className="sek papier"><div className="w"><ul className="branchen-liste">{b.map((d) => <li key={d.path}><Link href={d.path}><h2>{d.weg ? d.title.split(/[:–]/)[0].trim() : d.h1}</h2><q>{d.weg?.[0].frage}</q><span className="pfeil-link">Kundenweg ansehen <span aria-hidden="true">→</span></span></Link></li>)}</ul></div></section>
      <section className="sek hell" aria-labelledby="fehlt"><div className="w zweiteilig"><h2 id="fehlt">Ihre Branche fehlt?</h2><div className="stapel"><p className="vor">Drei Fragen führen fast immer zum richtigen Seitenplan:</p><ol className="ablauf"><li><h3>Wie eilig ist es?</h3><p className="leise">Eilige Suchen brauchen Telefon und Einsatzgebiet ganz oben. Geplante Käufe brauchen Vergleich und Bilder.</p></li><li><h3>Wie viel steht auf dem Spiel?</h3><p className="leise">Je teurer die Entscheidung, desto mehr Belege und Beispiele wollen Menschen sehen.</p></li><li><h3>Was hält vom Anruf ab?</h3><p className="leise">Fragen Sie Ihre letzten fünf Kunden. Die Antworten gehören auf die Website.</p></li></ol><p><Link className="pfeil-link" href="/tools/seo-briefing/">Mit dem SEO-Briefing eine Seite planen <span aria-hidden="true">→</span></Link></p></div></div></section>
      <ClosingCheck title="So schneidet Ihre Seite ab" />
    </>
  );
}
