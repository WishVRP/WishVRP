import Link from "next/link";
import { CaseTeaser, ClosingCheck, PageHead } from "@/components/sections";
import { referenzen } from "@/lib/referenzen";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/ergebnisse/");
const rows = [
  ["Klicks", "Jemand hat Ihr Suchergebnis geöffnet.", "Ob die Person zufrieden war oder angefragt hat."],
  ["Impressionen", "Ihr Ergebnis wurde bei einer Suche ausgeliefert.", "Ob jemand es wirklich angesehen hat."],
  ["Klickrate", "Anteil der Klicks an den Impressionen.", "Ohne Position und Suchbegriff wenig. Mehr Sichtbarkeit bei neuen Suchen kann sie senken."],
  ["Durchschnittliche Position", "Mittelwert über alle Suchen, bei denen Sie erschienen.", "Wo Sie bei einer bestimmten Suche stehen."],
  ["Anfragen", "Menschen haben Kontakt aufgenommen.", "Über welchen Weg, solange Sie es nicht erfassen."],
];
export default async function Page() {
  const weitere = await referenzen();
  return (
    <>
      <PageHead crumbs={[{ name: "Ergebnisse", path: "/ergebnisse/" }]} title="Zahlen mit Zusammenhang" intro="Mehr Klicks klingen gut. Entscheidend ist, was verglichen wurde und was sonst noch passiert ist."><p className="reihe"><Link className="knopf" href="/projektanfrage/?art=direkt">Ähnliches Projekt anfragen</Link><Link className="knopf zweit" href="#methode">Messmethode ansehen</Link></p></PageHead>
      <CaseTeaser />
      {weitere.length > 0 && <section className="sek papier" aria-labelledby="w"><div className="w"><div className="kopf"><h2 id="w">Weitere Projekte</h2></div><ul className="karten">{weitere.map((r) => <li key={r.slug} className="karte"><h3>{r.name}</h3><p>{r.titel}</p><p><Link className="pfeil-link" href={`/ergebnisse/${r.slug}/`}>Projekt ansehen <span aria-hidden="true">→</span></Link></p></li>)}</ul></div></section>}
      <section className="sek hell" id="methode" aria-labelledby="m"><div className="w zweiteilig">
        <div className="stapel haft"><h2 id="m">So messen wir</h2><p className="leise">Dieselben fünf Regeln gelten für jeden Bericht.</p></div>
        <ol className="ablauf">
          <li><h3>Gleich lange Zeiträume</h3><p className="leise">28 Tage gegen 28 Tage. So enthält jeder Zeitraum gleich viele Wochenenden.</p></li>
          <li><h3>Absolute Zahlen zuerst</h3><p className="leise">„Plus 100 Prozent“ kann zwei statt einem Klick bedeuten. Deshalb steht die Zahl immer daneben.</p></li>
          <li><h3>Firmennamen getrennt</h3><p className="leise">Wer Ihren Namen sucht, kennt Sie schon. Neue Kunden suchen nach der Leistung.</p></li>
          <li><h3>Nichts doppelt zählen</h3><p className="leise">Mobile Klicks und Klicks aus KI-Funktionen sind Teilmengen der Gesamtzahl.</p></li>
          <li><h3>Störungen benennen</h3><p className="leise">Ferien, Feiertage, Presse oder ein Umzug der Website gehören in den Bericht.</p></li>
        </ol>
      </div></section>
      <section className="sek papier" aria-labelledby="k"><div className="w">
        <div className="kopf"><h2 id="k">Was eine Kennzahl sagt und was nicht</h2></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab breit3"><thead><tr><th scope="col">Kennzahl</th><th scope="col">Sagt</th><th scope="col">Sagt nicht</th></tr></thead><tbody>{rows.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody></table></div>
        <p style={{ marginTop: "2rem" }}>Eigene Zahlen zur Hand? Der <Link href="/tools/ctr-rechner/">Klickraten-Rechner</Link> zerlegt den Unterschied zwischen zwei Zeiträumen. Wie Feiertage hineinspielen, steht unter <Link href="/wissen/saisonale-schwankungen/">Saisonale Schwankungen</Link>.</p>
      </div></section>
      <ClosingCheck />
    </>
  );
}
