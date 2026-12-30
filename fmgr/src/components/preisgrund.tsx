import Link from "next/link";
import { Icon2, type Icon2Name } from "./ui/icons2";
const gruende: [Icon2Name, string, string][] = [
  ["schlank", "Schlankes Unternehmen", "Kurze Wege und keine Abteilungen, die Ihr Projekt mitbezahlen müsste."],
  ["person", "Direkter Kontakt", "Sie sprechen mit der Person, die Ihr Projekt betreut. Das spart Abstimmung."],
  ["werkzeug", "Moderne Werkzeuge", "Auch KI-gestützte Programme helfen beim Entwickeln, Prüfen und Formulieren."],
  ["automatik", "Automatisierte Schritte", "Bilder umwandeln, Links prüfen, Seiten messen: Das läuft weitgehend von selbst."],
  ["baustein", "Bewährte Bausteine", "Formulare, Menüs und Galerien entstehen aus technischen Teilen, die wir wiederverwenden."],
  ["ablauf", "Fester Ablauf", "Jedes Projekt durchläuft dieselben Schritte. So geht wenig Zeit verloren."],
  ["umfang", "Klarer Umfang", "Seiten, Korrekturen und Grenzen stehen vorher fest. Das macht die Kalkulation einfach."],
  ["vertrag", "Kein Pflichtpaket", "Der Preis ist kein Lockangebot für einen Betreuungsvertrag. Support ist freiwillig."],
];
export function Preisgrund({ flaeche = "hell" }: { flaeche?: "hell" | "papier" }) {
  return (
    <section className={`sek ${flaeche}`} aria-labelledby="preisgrund"><div className="w">
      <div className="kopf"><h2 id="preisgrund">Wie können wir diese Preise anbieten?</h2><p className="vor leise">Bei einem niedrigen Preis darf man nachfragen. Wir sparen beim Aufwand hinter den Kulissen, nicht bei der Kontrolle.</p></div>
      <ul className="gruende">{gruende.map(([i, t, x]) => <li key={t}><Icon2 name={i} /><h3>{t}</h3><p>{x}</p></li>)}</ul>
      <div className="kontrolle"><Icon2 name="geschuetzt" /><p><strong>Und die Qualität?</strong> Kein Entwurf und kein Text geht ungeprüft an Sie. Vor der Übergabe kontrollieren wir Inhalte, Links, Formulare und die Darstellung auf verschiedenen Bildschirmgrößen. Danach prüfen Sie selbst und geben frei. <Link href="/arbeitsweise/">So läuft ein Projekt ab</Link></p></div>
    </div></section>
  );
}
