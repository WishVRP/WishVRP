import Link from "next/link";
import { anfragePfad, LeistungLd, Preis, Umfang } from "@/components/angebot";
import { ChangeLog, ClosingCheck, Faq, PageHead } from "@/components/sections";
import { ulbrich } from "@/config/case-ulbrich";
import { euro } from "@/config/katalog";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/seo-geo-optimierung/");
export default async function Page() {
  const k = await getKatalog(), l = k.leistungen.seo;
  return (
    <>
      <LeistungLd l={l} />
      <PageHead crumbs={[{ name: "Leistungen", path: "/leistungen/" }, { name: "SEO & GEO", path: l.path }]} title={`Ihre komplette Website optimiert. Einmalig ${euro(l.cents)}.`} intro={l.nutzen}>
        <Preis l={l} /><ul className="vorteile" style={{ marginTop: "1.2rem" }}><li>SEO und GEO inklusive</li><li>Bis zu {l.seiten} bestehende Seiten</li><li>Keine verpflichtende Folgebetreuung</li><li>Verständliche Abschlussdokumentation</li></ul>
        <p className="reihe"><Link className="knopf" href={anfragePfad("seo")}>{l.aktion}</Link><Link className="knopf zweit" href="/seo-check/">Meine Website kostenlos analysieren</Link></p></PageHead>
      <section className="sek hell" aria-labelledby="probe"><div className="w zweiteilig">
        <div className="stapel"><h2 id="probe">So sieht das Ergebnis aus</h2><p className="vor">Sie erhalten eine Dokumentation mit altem und neuem Stand. Jede Änderung steht dort mit Ort und Grund.</p><p>Das Beispiel zeigt einen erfundenen Betrieb. Bei Ihnen stehen dort Ihre Seiten.</p></div>
        <ChangeLog />
      </div></section>
      <Umfang l={l} />
      <section className="sek dunkel" aria-labelledby="begriffe"><div className="w">
        <div className="kopf"><h2 id="begriffe">SEO und GEO in zwei Sätzen</h2></div>
        <div className="zweiteilig"><p className="vor"><strong className="akzent">SEO</strong> hilft Suchmaschinen, Ihre Seiten zu finden, zu verstehen und passenden Suchen zuzuordnen.</p><p className="vor"><strong className="akzent">GEO</strong> sorgt dafür, dass KI-Suchen klare, belegte Angaben auf Ihren Seiten finden und abrufen dürfen.</p></div>
        <p className="leise" style={{ marginTop: "2rem", maxWidth: "44rem" }}>Beides beruht auf denselben Grundlagen. Deshalb gibt es dafür einen Preis. <Link href="/wissen/seo-und-geo-unterschied/">Unterschied im Detail</Link></p>
      </div></section>
      <section className="sek hell" aria-labelledby="passt"><div className="w"><div className="kopf"><h2 id="passt">Passt der Festpreis zu Ihrer Website?</h2></div>
        <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Festpreis oder individuelles Angebot"><table className="tab breit3"><thead><tr><th scope="col">Ihre Website</th><th scope="col">Weg</th><th scope="col">Warum</th></tr></thead><tbody>
          <tr><th scope="row">Bis zu {l.seiten} Seiten, eine Sprache</th><td><strong>Festpreis {euro(l.cents)}</strong></td><td>Alle geeigneten Seiten werden bearbeitet.</td></tr>
          <tr><th scope="row">Kleiner Shop mit wenigen Produkten</th><td>Wir prüfen vorab</td><td>Produktseiten zählen mit. Oft reicht der Festpreis.</td></tr>
          <tr><th scope="row">Mehr als {l.seiten} Seiten, großer Shop, Portal, mehrere Sprachen</th><td>Individuelles Angebot</td><td>Der Aufwand hängt stark vom Aufbau ab.</td></tr>
          <tr><th scope="row">Website lässt sich kaum bearbeiten</th><td><Link href="/website-relaunch/">Relaunch</Link></td><td>Eine Optimierung würde an der Technik scheitern.</td></tr>
        </tbody></table></div>
        <p style={{ marginTop: "1.5rem" }}>Sie kennen Ihre Seitenzahl nicht? Der <Link href="/seo-check/">Website-Check</Link> schätzt sie anhand Ihrer Sitemap.</p>
      </div></section>
      <section className="sek papier" aria-labelledby="echt"><div className="w zweiteilig"><div className="stapel"><h2 id="echt">Aus einem echten Projekt</h2></div><div className="stapel"><p className="vor">Bei der {ulbrich.name} kam die Seite „Messer reparieren lassen“ im zweiten Zeitraum auf {ulbrich.pages[3].after} Google-Klicks, nach {ulbrich.pages[3].before} im ersten.</p><p>Kleine Zahlen, aber jede steht für eine Suche nach genau dieser Leistung. Dort haben wir die ganze Website neu gebaut, nicht nur optimiert.</p><p><Link className="pfeil-link" href={ulbrich.path}>Alle Zahlen und Grenzen <span aria-hidden="true">→</span></Link></p></div></div></section>
      <section className="sek hell" aria-labelledby="tiefer"><div className="w"><h2 id="tiefer" style={{ fontSize: "clamp(1.5rem,1.2rem + 1vw,2.2rem)", marginBottom: "1.4rem" }}>Einzelne Themen genauer</h2><ul className="seiten-links vier">{([["/technisches-seo/", "Technisches SEO", "Indexierung, Sitemap, Geschwindigkeit"], ["/onpage-seo/", "OnPage-SEO", "Titel, Texte, interne Links"], ["/lokales-seo/", "Lokales SEO", "In Ihrer Region gefunden werden"], ["/ki-sichtbarkeit/", "KI-Sichtbarkeit", "GEO für ChatGPT, Gemini und Co."]]).map(([h, a, b]) => <li key={h}><Link href={h}><strong>{a}</strong><span>{b}</span></Link></li>)}</ul></div></section>
      <section className="sek papier" aria-labelledby="fragen"><div className="w zweiteilig"><h2 id="fragen">Vor der Anfrage</h2><Faq items={[
        { q: "Entsteht dadurch ein Abo?", a: <p>Nein. Mit der Abschlussdokumentation ist das Projekt beendet. Es gibt keine Folgekosten bei uns.</p> },
        { q: "Mit welchen Systemen arbeiten Sie?", a: <p>Das klären wir vor dem Angebot. Entscheidend ist, ob sich Titel, Texte, Weiterleitungen und Bilder ändern lassen. Geht das in Ihrem System nicht, sagen wir es vorher.</p> },
        { q: "Was brauchen Sie von mir?", a: <p>Einen eingeladenen Zugang zu Ihrem System und, wenn vorhanden, zur Search Console. Dazu kurze Antworten zu Ihren Leistungen. <Link href="/faq/#zugaenge">So laden Sie uns ein</Link></p> },
        { q: "Sagen Sie mir Platzierungen zu?", a: <p>Nein. Zugesagt sind Umfang, Preis und Lieferung. Über Positionen und Klicks entscheiden Suchsysteme und Menschen.</p> },
      ]} /></div></section>
      <ClosingCheck title="Wo steht Ihre Website heute?" text="Prüfen Sie zuerst kostenlos. Die Befunde können Sie direkt in die Anfrage übernehmen." />
    </>
  );
}
