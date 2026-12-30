import Link from "next/link";
import { ClosingCheck, Faq, PageHead, Price, TaxNote } from "@/components/sections";
import { offerList } from "@/config/offers";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/preise/");
const rows: [string, string, string, string][] = [
  ["Passt, wenn", "Ihre Website bleiben soll", "Sie neu beginnen", "die Grundlage steht"],
  ["Inhaltsseiten", "bis zu 25 bestehende, bis zu 8 neue", "insgesamt bis zu 15", "bis zu 2 neue pro Monat"],
  ["Design", "bleibt erhalten", "individuell, 2 Korrekturrunden", "kleine Anpassungen, 30 Minuten"],
  ["SEO & GEO", "vollständig", "vollständig", "laufende Kontrolle"],
  ["Auswertung", "einmal nach 30 Tagen", "einmal nach 30 Tagen", "jeden Monat"],
  ["Laufzeit", "keine", "keine", "monatlich kündbar"],
];
export default function Page() {
  return (
    <>
      <PageHead crumbs={[{ name: "Preise", path: "/preise/" }]} title="Drei Leistungen, drei Preise" intro="Sie wissen vor dem Auftrag, was enthalten ist und was nicht. Passt Ihr Projekt nicht in den Rahmen, bekommen Sie zuerst ein eigenes Angebot." />
      <section className="sek papier"><div className="w">
        <div className="preis-tab">{offerList.map((o) => <div className="preis-zeile" key={o.key}><div className="stapel"><h2 style={{ fontSize: "clamp(1.5rem,1.1rem + 1.5vw,2.4rem)" }}><Link href={o.path}>{o.name}</Link></h2><p className="leise">{o.limits.join(" · ")}</p></div><p className="betrag"><Price o={o} /></p></div>)}</div>
        <div style={{ marginTop: "1.5rem" }}><TaxNote /></div>
      </div></section>
      <section className="sek hell" aria-labelledby="vergleich"><div className="w">
        <div className="kopf"><h2 id="vergleich">Im Vergleich</h2></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab breit4"><thead><tr><th scope="col"><span className="vh">Merkmal</span></th><th scope="col">Bestehende Website</th><th scope="col">Neue Website</th><th scope="col">Betreuung</th></tr></thead><tbody>{rows.map(([h, ...c]) => <tr key={h}><th scope="row">{h}</th>{c.map((x, i) => <td key={i}>{x}</td>)}</tr>)}
          <tr><th scope="row">Nächster Schritt</th>{offerList.map((o) => <td key={o.key}><Link href={`/projektanfrage/?leistung=${o.key}`}>{o.action}</Link></td>)}</tr></tbody></table></div>
      </div></section>
      <section className="sek dunkel" aria-labelledby="extra"><div className="w zweiteilig">
        <h2 id="extra">Kosten, die nicht bei uns entstehen</h2>
        <div className="stapel"><p>Hosting, Domain, Bildlizenzen und kostenpflichtige Erweiterungen zahlen Sie direkt beim jeweiligen Anbieter. Wir nennen die Posten vor dem Auftrag.</p><p className="leise">Separat bieten wir an: Shops, Buchungssysteme, weitere Sprachen, zusätzliche Standorte und aufwendige Datenübernahmen.</p></div>
      </div></section>
      <section className="sek papier" aria-labelledby="fragen"><div className="w zweiteilig">
        <h2 id="fragen">Fragen zum Preis</h2>
        <Faq items={[
          { q: "Kann der Preis später steigen?", a: <p>Nein. Der Preis im angenommenen Angebot bleibt für den vereinbarten Umfang bestehen. Wünschen Sie mehr, erhalten Sie dafür ein neues Angebot.</p> },
          { q: "Was, wenn meine Website größer ist?", a: <p>Dann rechnen wir den Umfang aus und machen Ihnen ein individuelles Angebot. Vorher entstehen keine Kosten.</p> },
          { q: "Wann bezahle ich?", a: <p>Wann die Rechnung kommt, steht im Angebot. Über diese Website wird nichts abgebucht.</p> },
          { q: "Woran erkenne ich ein faires SEO-Angebot?", a: <p>Achten Sie auf Umfang, Laufzeit, Zugriff auf Ihre Daten und die Frage, was am Ende Ihnen gehört. Der Beitrag <Link href="/wissen/seo-kosten-kleine-unternehmen/">SEO-Kosten für kleine Unternehmen</Link> enthält eine Liste zum Vergleichen.</p> },
        ]} />
      </div></section>
      <ClosingCheck title="Vor dem Preis kommt der Befund" text="Prüfen Sie kostenlos, ob es überhaupt etwas zu tun gibt." />
    </>
  );
}
