import Link from "next/link";
import { ClosingCheck, PageHead } from "@/components/sections";
import { Gruender } from "@/components/gruender";
import { Icon } from "@/components/ui/icons";
import { ulbrich } from "@/config/case-ulbrich";
import { site } from "@/config/site";
import { coreMeta } from "@/lib/seo";
import { getBetreiber } from "@/lib/inhalte";
export const generateMetadata = () => coreMeta("/ueber-uns/");
export default async function Page() {
  const o = await getBetreiber();
  return (
    <>
      <PageHead crumbs={[{ name: "Über FMGR", path: "/ueber-uns/" }]} title="Gute Websites, die sich kleine Betriebe leisten können" intro="FMGR baut und verbessert Websites zum Festpreis. Mit einem festen Ansprechpartner und ohne Pflichtvertrag danach."><p className="reihe"><Link className="knopf" href="/kontakt/">Kontakt aufnehmen</Link></p></PageHead>
      <Gruender lang />
      <section className="sek hell" aria-labelledby="wofuer"><div className="w zweiteilig">
        <h2 id="wofuer">Wofür FMGR da ist</h2>
        <div className="stapel"><p className="vor">FMGR arbeitet für Unternehmen mit konkreten Leistungen: Handwerk, Gastronomie, Studios, Dienstleister, Manufakturen.</p><p>Viele kleine Betriebe zahlen monatlich für eine Website, ohne zu wissen, wofür. Bei uns zahlen Sie einmal, bekommen alle Zugänge und entscheiden selbst, ob Sie später Hilfe möchten.</p><p>Und viele Betriebe sind gut in dem, was sie tun. Ihre Website erzählt es nur nicht so, dass jemand Fremdes es findet und versteht. Daran arbeiten wir.</p><p>FMGR ist die Marke von {o.legalName}, {o.legalForm}. Inhaber: {o.represented}{o.city ? `, ${o.city}` : ""}. Alle Angaben stehen im <Link href="/impressum/">Impressum</Link>.</p></div>
      </div></section>
      <section className="sek papier" aria-labelledby="haltung"><div className="w">
        <div className="kopf"><h2 id="haltung">Was wir zusagen und was nicht</h2></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab"><thead><tr><th scope="col">Wir sagen zu</th><th scope="col">Wir sagen nicht zu</th></tr></thead><tbody>
          <tr><td>Den Umfang, wie er im Angebot steht</td><td>Eine bestimmte Position bei Google</td></tr><tr><td>Den vereinbarten Preis</td><td>Eine bestimmte Zahl an Klicks oder Anfragen</td></tr><tr><td>Eine Übergabe, nach der Ihnen alles gehört</td><td>Eine Erwähnung in ChatGPT oder anderen KI-Diensten</td></tr><tr><td>Mehrkosten nur nach Ihrer Zustimmung</td><td>Dass sich die Investition in einer bestimmten Zeit rechnet</td></tr>
        </tbody></table></div>
      </div></section>
      <section className="sek dunkel" aria-labelledby="umgang"><div className="w zweiteilig">
        <div className="stapel haft"><h2 id="umgang">Woran Sie uns messen können</h2><p className="leise">{site.trustLine}</p></div>
        <ul className="leitbild">
          <li><Icon name="messung" /><h3>Zahlen haben eine Quelle</h3><p className="leise">In der <Link href={ulbrich.path}>Fallstudie</Link> stehen Zeitraum, Herkunft und alles, was die Werte verzerren kann.</p></li>
          <li><Icon name="inhalte" /><h3>Texte haben ein Prüfdatum</h3><p className="leise">Jeder Beitrag nennt Stand und nächste Prüfung. Bei Aussagen über Google und andere Anbieter verlinken wir die Quelle.</p></li>
          <li><Icon name="analyse" /><h3>Der Check legt seine Regeln offen</h3><p className="leise">Sie können jedes Kriterium <Link href="/seo-check/methodik/">nachlesen</Link>, auch seine Grenzen.</p></li>
          <li><Icon name="design" /><h3>Beispiele sind als Beispiele erkennbar</h3><p className="leise">Erfundene Betriebe heißen bei uns „Muster…“ und tragen einen Hinweis.</p></li>
        </ul>
      </div></section>
      <ClosingCheck />
    </>
  );
}
