import Link from "next/link";
import { ChangeLog, ClosingCheck, PageHead } from "@/components/sections";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/arbeitsweise/");
const steps = [
  ["Anfrage", "Sie nutzen den Konfigurator oder schreiben uns. Wir prüfen Umfang und offene Fragen.", "Rückfrage oder Angebot", "Kurze Angaben zum Vorhaben"],
  ["Angebot", "Wir nennen Umfang, Grenzen und Preis. Erst Ihre Annahme startet den Auftrag.", "Angebot als PDF", "Prüfen und annehmen"],
  ["Unterlagen", "Sie erhalten einen geschützten Kundenbereich.", "Liste, was noch fehlt", "Logo, Bilder und Texte hochladen"],
  ["Konzept", "Wir klären Seiten, Inhalte und Gestaltung.", "Seitenplan und Entwurf", "Rückmeldung geben"],
  ["Umsetzung", "Wir bauen die Website oder überarbeiten Ihre bestehende.", "Vorschau zum Anklicken", "Fachliche Fragen beantworten"],
  ["Korrekturen", "Wir setzen Ihre gesammelten Wünsche um.", "Aktualisierte Vorschau", "Wünsche je Runde sammeln"],
  ["Freigabe", "Sie geben das Ergebnis frei. Vorher geht nichts online.", "Fertige Website", "Freigeben"],
  ["Übergabe", "Sie erhalten Zugänge, Einweisung und Dokumentation, je nach Paket.", "Alles in Ihrer Hand", "nichts"],
];
export default function Page() {
  return (
    <>
      <PageHead crumbs={[{ name: "Arbeitsweise", path: "/arbeitsweise/" }]} title="So wird aus Ihrer Anfrage eine Website" intro="Acht Schritte. Bei jedem wissen Sie, was wir tun und was wir von Ihnen brauchen."><p className="reihe"><Link className="knopf" href="/website-planen/">Mein Projekt zusammenstellen</Link></p></PageHead>
      <section className="sek hell" aria-labelledby="schritte"><div className="w">
        <div className="kopf"><h2 id="schritte">Acht Schritte und was Sie davon in der Hand haben</h2></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab breit4"><thead><tr><th scope="col">Schritt</th><th scope="col">Was wir tun</th><th scope="col">Was Sie erhalten</th><th scope="col">Was wir von Ihnen brauchen</th></tr></thead><tbody>{steps.map(([a, b, c, d], i) => <tr key={a}><th scope="row">{i + 1}. {a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>)}</tbody></table></div>
      </div></section>
      <section className="sek dunkel" id="beispiel" aria-labelledby="bsp"><div className="w zweiteilig">
        <div className="stapel haft"><h2 id="bsp">Bei SEO & GEO: jede Änderung im Protokoll</h2><p className="leise">Die Abschlussdokumentation zeigt vorher und nachher. Auch Jahre später lässt sich nachlesen, warum ein Titel geändert wurde.</p></div>
        <ChangeLog />
      </div></section>
      <section className="sek papier" aria-labelledby="entscheiden"><div className="w zweiteilig">
        <h2 id="entscheiden">Wie wir entscheiden, was zuerst kommt</h2>
        <div className="stapel"><p className="vor">Drei Fragen für jede Aufgabe:</p><ol className="ablauf"><li><h3>Blockiert es etwas?</h3><p className="leise">Eine gesperrte Seite kommt vor jedem Textwunsch.</p></li><li><h3>Betrifft es eine Leistung, die Sie verkaufen wollen?</h3><p className="leise">Viele Besucher für ein Thema ohne Angebot helfen Ihnen wenig.</p></li><li><h3>Hilft es Ihren Besuchern sofort?</h3><p className="leise">Eine klickbare Telefonnummer bringt oft mehr als ein weiterer Absatz.</p></li></ol></div>
      </div></section>
      <section className="sek hell" aria-labelledby="ki"><div className="w zweiteilig">
        <h2 id="ki">KI in unserer Arbeit</h2>
        <div className="stapel"><p>KI-Werkzeuge können beim Sortieren von Suchbegriffen, bei Entwürfen und beim Programmieren helfen. Fakten über Ihren Betrieb kommen immer von Ihnen. Kein Text geht online, bevor Sie ihn freigegeben haben.</p><p>Vertrauliche Unterlagen geben wir nicht ohne Ihre Zustimmung in fremde KI-Dienste.</p></div>
      </div></section>
      <ClosingCheck title="Schritt null: Website prüfen" text="Sie haben schon eine Website? Dann beginnen Sie mit dem kostenlosen Check." />
    </>
  );
}
