import Link from "next/link";
import { ClosingCheck, Faq, PageHead } from "@/components/sections";
import { OfferHeadActions, Scope, ServiceLd } from "@/components/offer-parts";
import { offers } from "@/config/offers";
import { coreMeta } from "@/lib/seo";
export const metadata = coreMeta("/betreuung/");
export default function Page() {
  const o = offers.betreuung;
  return (
    <>
      <ServiceLd o={o} />
      <PageHead crumbs={[{ name: "Leistungen", path: "/leistungen/" }, { name: "Betreuung", path: o.path }]} title="Jemand schaut jeden Monat nach Ihrer Website" intro="Wir prüfen Zahlen und Technik, erledigen kleine Änderungen und sagen Ihnen, was als Nächstes sinnvoll ist. Monatlich kündbar."><OfferHeadActions o={o} /></PageHead>
      <section className="sek hell" aria-labelledby="bericht"><div className="w">
        <div className="kopf"><h2 id="bericht">So liest sich ein Monatsbericht</h2><p className="vor leise">Muster mit erfundenen Zahlen. Vier Teile, höchstens zwei Seiten.</p></div>
        <div className="bericht">
          <div><h3>Erledigt</h3><p>Zwei Seitentitel geändert. Neue Seite „Lederreinigung“ angelegt. Defekten Link im Fußbereich entfernt.</p></div>
          <div><h3>Gemessen</h3><p>118 Google-Klicks in 28 Tagen, davor 104. Ohne Suchen nach dem Firmennamen: 61 nach 52.</p></div>
          <div><h3>Unsicher</h3><p>Die Schulferien lagen nur im zweiten Zeitraum. Ein Teil des Unterschieds kann daher kommen.</p></div>
          <div><h3>Als Nächstes</h3><p>Preisrahmen auf der Seite „Innenreinigung“ ergänzen. Danach vier Wochen abwarten und vergleichen.</p></div>
        </div>
      </div></section>
      <Scope o={o} />
      <section className="sek dunkel" aria-labelledby="monat"><div className="w zweiteilig">
        <h2 id="monat">Ein Monat in vier Wochen</h2>
        <ol className="ablauf">
          <li><h3>Messen</h3><p className="leise">Search Console, Positionen und Technik mit dem Vormonat vergleichen.</p></li>
          <li><h3>Abstimmen</h3><p className="leise">Wir schlagen vor, was Vorrang hat. Sie entscheiden.</p></li>
          <li><h3>Umsetzen</h3><p className="leise">Kleine Änderungen und, wenn sinnvoll, bis zu zwei neue Unterseiten.</p></li>
          <li><h3>Berichten</h3><p className="leise">Sie erhalten den Kurzbericht und sehen alles im Kundenbereich.</p></li>
        </ol>
      </div></section>
      <section className="sek papier" aria-labelledby="fragen"><div className="w zweiteilig">
        <div className="stapel"><h2 id="fragen">Lohnt sich das für Sie?</h2><p>Bei einer kleinen Website, die sich kaum ändert, reicht oft eine Auswertung im Quartal. Die können Sie <Link href="/wissen/anfragen-messen/">selbst machen</Link>.</p></div>
        <Faq items={[
          { q: "Muss ich vorher die Optimierung buchen?", a: <p>Nein. Wenn aber Grundlagen fehlen, passen sie selten in 30 Minuten pro Monat. Dann raten wir zuerst zur <Link href="/seo-geo-optimierung/">einmaligen Optimierung</Link>.</p> },
          { q: "Was gilt als kleine Anpassung?", a: <p>Ein Termin, ein Bild, ein Preis, ein Absatz. Bis zu 30 Minuten im Monat sind enthalten. Größere Vorhaben bieten wir vorher getrennt an.</p> },
          { q: "Wie kündige ich?", a: <p>Monatlich. Frist und Form stehen in Ihrem Angebot. Ihre Inhalte, Konten und Berichte bleiben bei Ihnen.</p> },
        ]} />
      </div></section>
      <ClosingCheck title="Wissen, was gerade offen ist" text="Eine Adresse eingeben, ohne Konto und ohne E-Mail." />
    </>
  );
}
