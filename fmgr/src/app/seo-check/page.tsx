import Link from "next/link";
import { CheckTool } from "@/components/check/check-tool";
import { Faq } from "@/components/sections";
import { Icon } from "@/components/ui/icons";
import { checkPreise } from "@/lib/inhalte";
import { site } from "@/config/site";
import { Breadcrumbs, coreMeta, JsonLd } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/seo-check/");
export default async function Page() {
  return (
    <>
      <JsonLd data={{ "@type": "WebApplication", name: "FMGR Website-Check", applicationCategory: "BusinessApplication", operatingSystem: "Browser", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } }} />
      <CheckTool preise={await checkPreise()} urlCheck={site.features.urlCheck} pageSpeed={site.features.pageSpeed} intro={<>
        <Breadcrumbs items={[{ name: "Website-Check", path: "/seo-check/" }]} />
        <h1 style={{ fontSize: "clamp(2.35rem, 1.2rem + 4.2vw, 5rem)" }}>Kostenloser Website-Check</h1>
        <p className="vor">Adresse eingeben, Ergebnis lesen, nächste Schritte kennen. Ohne Anmeldung und ohne E-Mail-Adresse.</p>
      </>} />
      <section className="sek hell" aria-labelledby="was"><div className="w">
        <div className="kopf"><h2 id="was">Fünf Bereiche, jeder mit eigenem Wert</h2><p className="vor leise">Jeder Wert von 0 bis 100 folgt einer offenen Rechnung. <Link href="/seo-check/methodik/">So prüfen und rechnen wir</Link></p></div>
        <div className="karten-text drei">
          <div><Icon name="inhalte" /><h3>SEO</h3><p className="leise">Titel, Beschreibungen, Überschriften, interne Links und Alt-Texte.</p></div>
          <div><Icon name="technik" /><h3>Technik</h3><p className="leise">HTTPS, Indexierung, Canonical, Sitemap und defekte Links.</p></div>
          <div><Icon name="messung" /><h3>Performance</h3><p className="leise">Antwortzeit des Servers, bremsende Skripte und Bildformate.</p></div>
          <div><Icon name="design" /><h3>Mobile Optimierung</h3><p className="leise">Darstellung, Vergrößern und antippbare Telefonnummer.</p></div>
          <div><Icon name="ki" /><h3>KI-Lesbarkeit</h3><p className="leise">Ein eigener Prüfwert von FMGR: Dürfen KI-Suchen lesen, und stehen wichtige Angaben klar im Text?</p></div>
          <div><Icon name="analyse" /><h3>Ihre nächsten Schritte</h3><p className="leise">Was gut läuft, was fehlt und womit Sie anfangen sollten. In verständlichen Worten.</p></div>
        </div>
      </div></section>
      <section className="sek papier" aria-labelledby="nicht"><div className="w zweiteilig">
        <h2 id="nicht">Was der Check nicht sieht</h2>
        <div className="stapel"><ul className="liste nein"><li>Ihre tatsächlichen Klicks und Positionen. Die stehen in Ihrer Search Console.</li><li>Ihre ganze Website. Wir prüfen die eingegebene Seite und eine kleine Stichprobe weiterer Seiten.</li><li>Inhalte, die erst JavaScript im Browser erzeugt. Dann steht „Nicht erkennbar“ im Bericht.</li><li>Ob Ihr Text überzeugt.</li></ul><p>Alle Seiten nehmen wir uns bei der <Link href="/seo-geo-optimierung/">SEO &amp; GEO Komplettoptimierung</Link> vor.</p></div>
      </div></section>
      <section className="sek hell" aria-labelledby="fragen"><div className="w zweiteilig">
        <h2 id="fragen">Fragen zum Check</h2>
        <Faq items={[
          { q: "Muss ich meine E-Mail-Adresse angeben?", a: <p>Nein. Sie sehen das ganze Ergebnis sofort. Wenn Sie möchten, laden Sie den Bericht als PDF herunter oder lassen ihn sich per E-Mail schicken.</p> },
          { q: "Wird meine Adresse gespeichert?", a: <p>Nein. Der Bericht erscheint nur in Ihrem Browser und verschwindet, wenn Sie die Seite schließen. Mehr dazu unter <Link href="/datenschutz/">Datenschutz</Link>.</p> },
          { q: "Was bedeutet die Zahl von 0 bis 100?", a: <p>Sie ist der gewichtete Anteil der erfüllten Kriterien. Was wir nicht prüfen konnten, zählt nicht mit und steht als „nicht geprüft“ im Bericht. Die Zahl sagt nichts über Ihre Position bei Google aus.</p> },
          { q: "Meine Seite wird nicht geprüft. Woran liegt das?", a: <p>Häufig schließt die robots.txt automatische Abrufe aus. Das respektieren wir. Sie können die Seite im Browser speichern und als HTML-Datei prüfen. Weitere Fälle erklären die <Link href="/faq/#check">häufigen Fragen</Link>.</p> },
        ]} />
      </div></section>
    </>
  );
}
