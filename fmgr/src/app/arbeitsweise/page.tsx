import Link from "next/link";
import { ChangeLog, ClosingCheck, PageHead } from "@/components/sections";
import { site } from "@/config/site";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/arbeitsweise/");
const steps = [
  ["Zugänge", "Sie laden uns mit eigener Rolle in CMS, Hosting und Google ein.", "Liste der benötigten Rechte", "Einladung bestätigen"],
  ["Ausgangsmessung", "Wir sichern Klicks, Impressionen, Positionen und den technischen Stand.", "Messblatt mit Datum und Zeitraum", "nichts"],
  ["Ziele und Suchabsichten", "Welche Leistung bringt Ihnen die besten Aufträge? Wie suchen Menschen danach?", "Liste mit Suchbegriffen und Zielseiten", "Liste durchsehen"],
  ["Plan", "Wir ordnen Aufgaben nach Nutzen und Aufwand.", "Plan mit Reihenfolge", "Prioritäten bestätigen"],
  ["Sicherung und Testumgebung", "Der alte Stand wird gesichert. Größere Änderungen entstehen geschützt vor Besuchern und Suchmaschinen.", "Sicherung und Rückfallplan", "nichts"],
  ["Umsetzung", "Texte, Technik, Bilder und Links. Jede Änderung kommt ins Protokoll.", "Änderungsprotokoll", "Fachliche Fragen beantworten"],
  ["Abnahme", "Sie prüfen auf dem Smartphone und am Desktop.", "Abnahmeliste", "Freigeben oder Korrektur nennen"],
  ["Nachbericht", "30 Tage später vergleichen wir mit der Ausgangsmessung.", "Bericht mit Zahlen und Grenzen", "nichts"],
];
export default function Page() {
  return (
    <>
      <PageHead crumbs={[{ name: "Arbeitsweise", path: "/arbeitsweise/" }]} title="Sie sehen jeden Schritt" intro={site.trustLine}><p className="reihe"><Link className="knopf" href="#beispiel">Beispiel ansehen</Link></p></PageHead>
      <section className="sek hell" aria-labelledby="schritte"><div className="w">
        <div className="kopf"><h2 id="schritte">Acht Schritte und was Sie davon in der Hand haben</h2></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab breit4"><thead><tr><th scope="col">Schritt</th><th scope="col">Was wir tun</th><th scope="col">Was Sie erhalten</th><th scope="col">Was wir von Ihnen brauchen</th></tr></thead><tbody>{steps.map(([a, b, c, d], i) => <tr key={a}><th scope="row">{i + 1}. {a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>)}</tbody></table></div>
      </div></section>
      <section className="sek dunkel" id="beispiel" aria-labelledby="bsp"><div className="w zweiteilig">
        <div className="stapel haft"><h2 id="bsp">Das Protokoll begleitet das ganze Projekt</h2><p className="leise">Im Kundenbereich sehen Sie den Stand, geben Entwürfe frei und laden Dokumente herunter. Auch Jahre später lässt sich nachlesen, warum ein Titel geändert wurde.</p></div>
        <ChangeLog />
      </div></section>
      <section className="sek papier" aria-labelledby="entscheiden"><div className="w zweiteilig">
        <h2 id="entscheiden">Wie wir entscheiden, was zuerst kommt</h2>
        <div className="stapel"><p className="vor">Drei Fragen für jede Aufgabe:</p><ol className="ablauf"><li><h3>Blockiert es etwas?</h3><p className="leise">Eine gesperrte Seite kommt vor jedem Textwunsch.</p></li><li><h3>Betrifft es eine Leistung, die Sie verkaufen wollen?</h3><p className="leise">Viele Besucher für ein Thema ohne Angebot helfen Ihnen wenig.</p></li><li><h3>Können wir den Unterschied messen?</h3><p className="leise">Wenn ja, legen wir vorher Kennzahl und Zeitraum fest.</p></li></ol></div>
      </div></section>
      <section className="sek hell" aria-labelledby="ki"><div className="w zweiteilig">
        <h2 id="ki">KI in unserer Arbeit</h2>
        <div className="stapel"><p>KI-Werkzeuge können beim Sortieren von Suchbegriffen, bei Entwürfen und beim Programmieren helfen. Fakten über Ihren Betrieb kommen immer von Ihnen. Kein Text geht online, bevor Sie ihn freigegeben haben.</p><p>Vertrauliche Unterlagen geben wir nicht ohne Ihre Zustimmung in fremde KI-Dienste.</p></div>
      </div></section>
      <ClosingCheck title="Schritt null: selbst prüfen" text="Sie brauchen dafür nur eine Webadresse." />
    </>
  );
}
