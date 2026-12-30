import Link from "next/link";
import { ClosingCheck, PageHead } from "@/components/sections";
import { StatusBadge } from "@/components/check/report-view";
import { demoReport } from "@/lib/check/demo";
import { kategorieNamen, kategorieVon, RULES_DATE, RULES_VERSION } from "@/lib/check/engine";
import { rules } from "@/lib/check/rules";
import type { Status } from "@/lib/check/types";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/seo-check/methodik/");
const stati: [Status, string, string][] = [["erfuellt", "Die Regel ist belegt erfüllt.", "zählt"], ["offen", "Wir haben eine Lücke gefunden und nennen den Beleg.", "zählt"], ["manuell", "Ein Automat kann das nicht entscheiden.", "zählt nicht"], ["unbekannt", "Im gelieferten HTML nicht erkennbar.", "zählt nicht"], ["entfaellt", "Das Kriterium passt nicht zu dieser Seite.", "zählt nicht"]];
export default function Page() {
  const f = demoReport().findings;
  return (
    <>
      <PageHead crumbs={[{ name: "Website-Check", path: "/seo-check/" }, { name: "So prüfen wir", path: "/seo-check/methodik/" }]} title="So prüfen wir" intro={`${f.length} Kriterien, Regelstand ${RULES_VERSION} vom ${RULES_DATE}. Jede Regel hat eine Grenze, und die steht daneben.`} />
      <section className="sek hell" aria-labelledby="rechnen"><div className="w zweiteilig">
        <div className="stapel"><h2 id="rechnen">So entsteht die Zahl</h2><p>Jedes Kriterium hat ein Gewicht von 2 bis 10. Der Wert ist der gewichtete Anteil der erfüllten Kriterien: Summe der Gewichte aller erfüllten geteilt durch die Summe aller eindeutig geprüften, mal 100, gerundet. So rechnen wir für jeden Bereich und für das Gesamtergebnis.</p><p>Was wir nicht erkennen oder was nicht passt, zählt nicht mit. Lassen sich in einem Bereich weniger als zwei Kriterien prüfen, steht dort „nicht geprüft“ statt einer Zahl.</p><p>Der Wert „KI-Lesbarkeit“ ist ein eigener Prüfwert von FMGR. Er beschreibt technische Voraussetzungen und stammt von keinem KI-Anbieter. Keiner der Werte sagt etwas über Ihre Position bei Google aus.</p></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab"><thead><tr><th scope="col">Status</th><th scope="col">Bedeutung</th><th scope="col">Ergebnis</th></tr></thead><tbody>{stati.map(([s, t, z]) => <tr key={s}><td><StatusBadge s={s} /></td><td>{t}</td><td>{z}</td></tr>)}</tbody></table></div>
      </div></section>
      <section className="sek papier" aria-labelledby="regeln"><div className="w">
        <div className="kopf"><h2 id="regeln">Alle Kriterien</h2></div>
        {[...new Set(f.map((x) => x.group))].map((g) => <div key={g} style={{ marginBottom: "3rem" }}><h3>{g}</h3><div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab breit4"><thead><tr><th scope="col">Kriterium</th><th scope="col">Bereich, Gewicht</th><th scope="col">Erfüllt, wenn</th><th scope="col">Grenze</th></tr></thead><tbody>{f.filter((x) => x.group === g).map((x) => <tr key={x.id}><th scope="row">{x.title}</th><td>{kategorieNamen[kategorieVon[x.id]] ?? "zählt nicht"}{kategorieVon[x.id] && `, ${x.gewicht}`}</td><td>{rules[x.id].ok}</td><td className="leise">{rules[x.id].grenze}</td></tr>)}</tbody></table></div></div>)}
      </div></section>
      <section className="sek hell" aria-labelledby="abruf"><div className="w zweiteilig">
        <h2 id="abruf">So rufen wir ab</h2>
        <ul className="liste"><li>Wir lesen die robots.txt und dann die Seite. Verbietet sie den Abruf, hören wir auf.</li><li>Danach folgen höchstens sieben weitere Seiten, 20 interne Links und die Sitemap. Dafür nehmen wir uns höchstens neun Sekunden.</li><li>Für die erste Seite gelten höchstens 12 Sekunden, 2 MB und drei Weiterleitungen.</li><li>Die Seitenzahl stammt aus der Sitemap. Dateien, Adressen mit Parametern, Suchergebnisse, Schlagwort- und Datumsarchive und Rechtstexte ziehen wir ab. Ohne Sitemap nennen wir nur eine Untergrenze.</li><li>Nur öffentliche Webadressen. Interne Netze, Zugangsdaten und besondere Ports sind gesperrt.</li><li>Kein JavaScript der fremden Seite wird ausgeführt. Kein Formular wird abgeschickt.</li><li>Wir speichern weder Adresse noch Bericht. Fordern Sie ihn per E-Mail an, versenden wir eine Kurzfassung. Ein Zähler begrenzt Anfragen pro Besucher.</li></ul>
      </div></section>
      <section className="sek papier" aria-labelledby="ki"><div className="w zweiteilig">
        <h2 id="ki">Und KI-Suche?</h2>
        <div className="stapel"><p>Wir prüfen Voraussetzungen: Ist die Seite abrufbar, steht der Inhalt im HTML, dürfen die Suchbots sie lesen? Ob ChatGPT, Perplexity oder Google Sie nennen, zeigt nur eine Stichprobe mit echten Fragen.</p><p><Link className="pfeil-link" href="/wissen/ki-erwaehnungen-dokumentieren/">So dokumentieren Sie Stichproben <span aria-hidden="true">→</span></Link></p></div>
      </div></section>
      <ClosingCheck title="Regeln gelesen? Dann testen." text="Eine Adresse genügt." />
    </>
  );
}
