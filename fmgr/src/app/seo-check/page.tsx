import Link from "next/link";
import { CheckTool } from "@/components/check/check-tool";
import { Faq } from "@/components/sections";
import { Icon } from "@/components/ui/icons";
import { site } from "@/config/site";
import { Breadcrumbs, coreMeta, JsonLd } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/seo-check/");
export default function Page() {
  return (
    <>
      <JsonLd data={{ "@type": "WebApplication", name: "FMGR SEO-Check", applicationCategory: "BusinessApplication", operatingSystem: "Browser", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } }} />
      <CheckTool urlCheck={site.features.urlCheck} pageSpeed={site.features.pageSpeed} intro={<>
        <Breadcrumbs items={[{ name: "SEO-Check", path: "/seo-check/" }]} />
        <h1 style={{ fontSize: "clamp(2.35rem, 1.2rem + 4.2vw, 5rem)" }}>Kostenloser SEO-Check</h1>
        <p className="vor">Eine Kurzprüfung für eine öffentliche Seite. Sie erhalten Befund, Beleg und die nächsten Schritte.</p>
      </>} />
      <section className="sek hell" aria-labelledby="was"><div className="w zweiteilig">
        <div className="stapel"><h2 id="was">Was die Kurzprüfung sieht</h2><p className="vor leise">Wir lesen das HTML einer einzigen Seite, so wie der Server es ausliefert. Alle Regeln sind offen dokumentiert.</p><p><Link className="pfeil-link" href="/seo-check/methodik/">So prüfen wir <span aria-hidden="true">→</span></Link></p></div>
        <ul className="leitbild">
          <li><Icon name="technik" /><h3>Abruf und Indexierung</h3><p className="leise">Antwortet die Seite? Schließt etwas Google aus?</p></li>
          <li><Icon name="inhalte" /><h3>Titel, Überschriften, Text</h3><p className="leise">Erkennt man das Angebot, bevor man klickt?</p></li>
          <li><Icon name="design" /><h3>Links und Bilder</h3><p className="leise">Führen Links weiter? Sind Bilder beschrieben?</p></li>
          <li><Icon name="ki" /><h3>Voraussetzungen für KI-Suche</h3><p className="leise">Dürfen die Suchbots von ChatGPT und Perplexity die Seite abrufen? Eine Empfehlung lässt sich daraus nicht ableiten.</p></li>
        </ul>
      </div></section>
      <section className="sek papier" aria-labelledby="nicht"><div className="w zweiteilig">
        <h2 id="nicht">Was sie nicht sieht</h2>
        <div className="stapel"><ul className="liste nein"><li>Ihre tatsächlichen Klicks und Positionen. Die stehen in Ihrer Search Console.</li><li>Andere Seiten Ihrer Website. Geprüft wird genau eine Adresse.</li><li>Inhalte, die erst JavaScript im Browser erzeugt. Dann steht „Nicht erkennbar“ im Bericht.</li><li>Ob Ihr Text überzeugt.</li></ul><p>Für eine Prüfung der ganzen Website braucht es einen Auftrag. Sie ist Teil von <Link href="/seo-geo-optimierung/">SEO &amp; GEO für Ihre bestehende Website</Link>.</p></div>
      </div></section>
      <section className="sek hell" aria-labelledby="fragen"><div className="w zweiteilig">
        <h2 id="fragen">Fragen zum Check</h2>
        <Faq items={[
          { q: "Wird meine Adresse gespeichert?", a: <p>Nein. Der Bericht erscheint nur in Ihrem Browser und verschwindet, wenn Sie die Seite schließen. Mehr dazu unter <Link href="/datenschutz/">Datenschutz</Link>.</p> },
          { q: "Warum gibt es keine Note von 0 bis 100?", a: <p>Eine einzelne Zahl würde Genauigkeit vortäuschen. Ein fehlender Alt-Text und eine gesperrte Seite sind sehr verschieden wichtig. Deshalb zeigen wir erfüllte Kriterien, offene Prüfungen und drei Aufgaben nach Priorität.</p> },
          { q: "Meine Seite wird nicht geprüft. Woran liegt das?", a: <p>Häufig schließt die robots.txt automatische Abrufe aus. Das respektieren wir. Sie können die Seite im Browser speichern und als HTML-Datei prüfen. Weitere Fälle erklärt die <Link href="/faq/">Hilfe</Link>.</p> },
        ]} />
      </div></section>
    </>
  );
}
