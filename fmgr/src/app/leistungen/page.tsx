import Link from "next/link";
import { ClosingCheck, PageHead, Price, TaxNote } from "@/components/sections";
import { offerList } from "@/config/offers";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/leistungen/");
const fall = [
  ["bestand", "Ihre Website gefällt Ihnen, aber sie bringt zu wenig", ["Das Design passt noch", "Leistungen sind schlecht zu finden oder unklar beschrieben", "Sie können oder dürfen im System arbeiten lassen"]],
  ["neubau", "Ihre Website passt nicht mehr oder es gibt keine", ["Auf dem Smartphone ist sie mühsam", "Das System lässt sich kaum noch pflegen", "Ihr Angebot hat sich deutlich verändert"]],
  ["betreuung", "Die Grundlage steht, jetzt soll jemand dranbleiben", ["Sie möchten Zahlen verstehen, ohne sie selbst zu suchen", "Es kommen regelmäßig neue Leistungen oder Termine dazu", "Kleine Änderungen bleiben sonst liegen"]],
] as const;
export default function Page() {
  return (
    <>
      <PageHead crumbs={[{ name: "Leistungen", path: "/leistungen/" }]} title="Verbessern, neu bauen oder betreuen?" intro="Wir bieten genau drei Leistungen an. Welche passt, hängt vor allem vom Zustand Ihrer jetzigen Website ab." />
      <section className="sek papier"><div className="w">
        {offerList.map((o, i) => (
          <article key={o.key} className="wegweiser">
            <div className="stapel"><h2>{fall[i][1]}</h2><p className="leise">Trifft davon etwas zu?</p><ul className="liste">{fall[i][2].map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="stapel"><h3>{o.name}</h3><p>{o.summary}</p><p className="betrag-z"><Price o={o} /></p><p className="reihe"><Link className="knopf" href={o.path}>{o.key === "bestand" ? "SEO & GEO ansehen" : o.key === "neubau" ? "Webdesign ansehen" : "Betreuung ansehen"}</Link></p></div>
          </article>
        ))}
        <TaxNote />
      </div></section>
      <section className="sek hell" aria-labelledby="unsicher"><div className="w zweiteilig">
        <h2 id="unsicher">Noch unsicher? Diese drei Prüfungen helfen</h2>
        <ol className="ablauf">
          <li><h3>Smartphone in die Hand</h3><p className="leise">Finden Sie auf Ihrer Website in 20 Sekunden Ihre wichtigste Leistung und einen Weg zur Anfrage? Wenn nicht, notieren Sie, wo es hakt.</p></li>
          <li><h3>Eine Seite prüfen</h3><p className="leise">Der <Link href="/seo-check/">SEO-Check</Link> zeigt technische Hürden. Lassen sie sich im vorhandenen System beheben, reicht oft eine Verbesserung.</p></li>
          <li><h3>Ein Bild austauschen</h3><p className="leise">Gelingt Ihnen das ohne Hilfe nicht, spricht einiges für ein neues System.</p></li>
        </ol>
      </div></section>
      <ClosingCheck title="Erst prüfen, dann entscheiden" text="Der Check zeigt, ob sich Ihre jetzige Seite verbessern lässt." />
    </>
  );
}
