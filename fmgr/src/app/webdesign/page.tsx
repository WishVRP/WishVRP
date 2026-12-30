import Link from "next/link";
import { ClosingCheck, Devices, Faq } from "@/components/sections";
import { OfferHeadActions, Scope, ServiceLd } from "@/components/offer-parts";
import { ulbrich } from "@/config/case-ulbrich";
import { offers } from "@/config/offers";
import { Breadcrumbs, coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/webdesign/");
export default function Page() {
  const o = offers.neubau;
  return (
    <>
      <ServiceLd o={o} />
      <section className="seitenkopf stahl"><div className="w projekt"><div><PageHeadInner /><OfferHeadActions o={o} /></div><Devices /></div></section>
      <section className="sek hell" aria-labelledby="plan"><div className="w">
        <div className="kopf"><h2 id="plan">Zuerst der Seitenplan, dann das Design</h2><p className="vor leise">Jede Seite bekommt eine Aufgabe. So könnte ein Plan für einen erfundenen Kochkursanbieter aussehen.</p></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab breit3"><thead><tr><th scope="col">Seite</th><th scope="col">Frage der Besucher</th><th scope="col">Nächster Schritt</th></tr></thead><tbody>
          {[["Startseite", "Was gibt es hier und passt es zu mir?", "Kurs wählen"], ["Italienisch kochen", "Was kochen wir, wie lange, was kostet es?", "Termin ansehen"], ["Kochkurs für Firmen", "Wie viele Personen passen, was ist mit Allergien?", "Angebot anfordern"], ["Gutschein", "Wie kommt er an, wie lange gilt er?", "Gutschein bestellen"], ["Anfahrt und Parken", "Komme ich mit der Bahn hin?", "Route öffnen"]].map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}
        </tbody></table></div>
      </div></section>
      <Scope o={o} />
      <section className="sek dunkel" aria-labelledby="ablauf"><div className="w zweiteilig">
        <div className="stapel"><h2 id="ablauf">Von der ersten Skizze bis online</h2><p className="vor leise">Zwei Korrekturrunden sind enthalten. Eine Runde heißt: Sie sammeln alle Wünsche, wir setzen sie zusammen um.</p></div>
        <ol className="ablauf">
          <li><h3>Seitenplan und Suchbegriffe</h3><p className="leise">Wir klären, welche Fragen die Website beantworten soll.</p></li>
          <li><h3>Entwurf</h3><p className="leise">Sie sehen Startseite und eine Leistungsseite, auf Smartphone und Desktop.</p></li>
          <li><h3>Erste Korrekturrunde</h3><p className="leise">Danach bauen wir alle Seiten mit Texten und Bildern.</p></li>
          <li><h3>Zweite Korrekturrunde</h3><p className="leise">Feinschliff in der geschützten Testumgebung.</p></li>
          <li><h3>Freigabe und Umzug</h3><p className="leise">Alte Adressen leiten wir weiter. Online geht es erst nach Ihrem Ja.</p></li>
          <li><h3>Auswertung nach 30 Tagen</h3><p className="leise">Sie sehen, was sich verändert hat und was noch unklar ist.</p></li>
        </ol>
      </div></section>
      <section className="sek hell" aria-labelledby="kosten"><div className="w zweiteilig">
        <div className="stapel"><h2 id="kosten">Was zusätzlich kostet</h2><p>Hosting, Domain und manche Lizenzen zahlen Sie direkt beim Anbieter. Die Beträge nennen wir vor dem Auftrag. So bleibt alles auf Ihren Namen und Sie können jederzeit wechseln.</p></div>
        <Faq items={[
          { q: "Ich habe noch keine Domain. Geht das?", a: <p>Ja. Lassen Sie das Feld in der Anfrage leer. Wir helfen bei der Auswahl und Einrichtung, registriert wird sie auf Sie.</p> },
          { q: "Was ist mit Shop oder Buchungssystem?", a: <p>Beides ist möglich, gehört aber nicht zum Festpreis. Sie erhalten ein eigenes Angebot, bevor wir beginnen.</p> },
          { q: "Verliere ich beim Umzug meine Google-Positionen?", a: <p>Schwankungen nach einem Umzug sind normal, und niemand kann sie ausschließen. Ein sauberer <Link href="/tools/weiterleitungsplan/">Weiterleitungsplan</Link> verhindert vermeidbare Fehler. Mehr dazu im <Link href="/wissen/website-relaunch-seo-ablauf/">Ablauf für den Relaunch</Link>.</p> },
          { q: "Kann ich die Website danach selbst pflegen?", a: <p>Ja. Zur Übergabe gehört eine Einweisung in die Stellen, die Sie selbst ändern möchten.</p> },
        ]} />
      </div></section>
      <ClosingCheck title="Alte Website? Prüfen Sie sie zuerst" text={`So wissen Sie, was Sie mitnehmen sollten. Wie es bei der ${ulbrich.name} lief, zeigt die Fallstudie.`} />
    </>
  );
}
function PageHeadInner() {
  return <><Breadcrumbs items={[{ name: "Leistungen", path: "/leistungen/" }, { name: "Webdesign", path: "/webdesign/" }]} /><h1>Eine Website, die Kundenfragen beantwortet</h1><p className="vor">Gestaltung, Texte, Technik und SEO aus einer Planung. Das Bild zeigt die Website der <Link href={ulbrich.path}>{ulbrich.name}</Link>, die wir neu gebaut haben.</p></>;
}
