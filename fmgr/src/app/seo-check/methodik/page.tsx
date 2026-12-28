import Link from "next/link";
import { ClosingCheck, PageHead } from "@/components/sections";
import { StatusBadge } from "@/components/check/report-view";
import { demoReport } from "@/lib/check/demo";
import { RULES_DATE, RULES_VERSION } from "@/lib/check/engine";
import { rules } from "@/lib/check/rules";
import type { Status } from "@/lib/check/types";
import { coreMeta } from "@/lib/seo";
export const metadata = coreMeta("/seo-check/methodik/");
const stati: [Status, string, string][] = [["erfuellt", "Die Regel ist belegt erfüllt.", "zählt"], ["offen", "Wir haben eine Lücke gefunden und nennen den Beleg.", "zählt"], ["manuell", "Ein Automat kann das nicht entscheiden.", "zählt nicht"], ["unbekannt", "Im gelieferten HTML nicht erkennbar.", "zählt nicht"], ["entfaellt", "Das Kriterium passt nicht zu dieser Seite.", "zählt nicht"]];
export default function Page() {
  const f = demoReport().findings;
  return (
    <>
      <PageHead crumbs={[{ name: "SEO-Check", path: "/seo-check/" }, { name: "So prüfen wir", path: "/seo-check/methodik/" }]} title="So prüfen wir" intro={`${f.length} Kriterien, Regelstand ${RULES_VERSION} vom ${RULES_DATE}. Jede Regel hat eine Grenze, und die steht daneben.`} />
      <section className="sek hell" aria-labelledby="rechnen"><div className="w zweiteilig">
        <div className="stapel"><h2 id="rechnen">So entsteht das Ergebnis</h2><p>„14 von 19“ heißt: 19 Kriterien ließen sich eindeutig prüfen, 14 davon sind erfüllt. Was wir nicht erkennen oder was nicht passt, senkt das Ergebnis nicht. Ist gar nichts auswertbar, zeigen wir keine Zahl.</p><p>Die drei Aufgaben sortieren wir nach möglicher Auswirkung. Eine gesperrte Seite steht damit vor einem fehlenden Bildtext.</p></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab"><thead><tr><th scope="col">Status</th><th scope="col">Bedeutung</th><th scope="col">Ergebnis</th></tr></thead><tbody>{stati.map(([s, t, z]) => <tr key={s}><td><StatusBadge s={s} /></td><td>{t}</td><td>{z}</td></tr>)}</tbody></table></div>
      </div></section>
      <section className="sek papier" aria-labelledby="regeln"><div className="w">
        <div className="kopf"><h2 id="regeln">Alle Kriterien</h2></div>
        {[...new Set(f.map((x) => x.group))].map((g) => <div key={g} style={{ marginBottom: "3rem" }}><h3>{g}</h3><div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab breit3"><thead><tr><th scope="col">Kriterium</th><th scope="col">Erfüllt, wenn</th><th scope="col">Grenze</th></tr></thead><tbody>{f.filter((x) => x.group === g).map((x) => <tr key={x.id}><th scope="row">{x.title}</th><td>{rules[x.id].ok}</td><td className="leise">{rules[x.id].grenze}</td></tr>)}</tbody></table></div></div>)}
      </div></section>
      <section className="sek hell" aria-labelledby="abruf"><div className="w zweiteilig">
        <h2 id="abruf">So rufen wir ab</h2>
        <ul className="liste"><li>Ein lesender Abruf der Seite und einer der robots.txt. Verbietet sie den Abruf, hören wir auf.</li><li>Höchstens 12 Sekunden, 2 MB und drei Weiterleitungen.</li><li>Nur öffentliche Webadressen. Interne Netze, Zugangsdaten und besondere Ports sind gesperrt.</li><li>Kein JavaScript der fremden Seite wird ausgeführt. Kein Formular wird abgeschickt.</li><li>Wir speichern weder Adresse noch Bericht. Ein Zähler begrenzt Anfragen pro Besucher.</li></ul>
      </div></section>
      <section className="sek papier" aria-labelledby="ki"><div className="w zweiteilig">
        <h2 id="ki">Und KI-Suche?</h2>
        <div className="stapel"><p>Wir prüfen Voraussetzungen: Ist die Seite abrufbar, steht der Inhalt im HTML, dürfen die Suchbots sie lesen? Ob ChatGPT, Perplexity oder Google Sie nennen, zeigt nur eine Stichprobe mit echten Fragen.</p><p><Link className="pfeil-link" href="/wissen/ki-erwaehnungen-dokumentieren/">So dokumentieren Sie Stichproben <span aria-hidden="true">→</span></Link></p></div>
      </div></section>
      <ClosingCheck title="Regeln gelesen? Dann testen." text="Eine Adresse genügt." />
    </>
  );
}
