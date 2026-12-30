import Link from "next/link";
import { ChangeLog, ClosingCheck, Faq, PageHead } from "@/components/sections";
import { OfferHeadActions, Scope, ServiceLd } from "@/components/offer-parts";
import { ulbrich } from "@/config/case-ulbrich";
import { offers } from "@/config/offers";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/seo-geo-optimierung/");
export default function Page() {
  const o = offers.bestand;
  return (
    <>
      <ServiceLd o={o} />
      <PageHead crumbs={[{ name: "Leistungen", path: "/leistungen/" }, { name: "SEO & GEO", path: o.path }]} title="Ihre Website bleibt. Ihre Seiten werden klarer." intro="Wir verbessern Texte, Struktur und Technik Ihrer bestehenden Website für Google und KI-Suchen. Einmalig, ohne Abo."><OfferHeadActions o={o} /></PageHead>
      <section className="sek hell" aria-labelledby="probe"><div className="w zweiteilig">
        <div className="stapel"><h2 id="probe">So sieht unsere Arbeit aus</h2><p className="vor">Jede Änderung steht mit Ort, Grund und altem Stand im Protokoll. Sie können alles nachvollziehen und im Zweifel zurücknehmen lassen.</p><p>Das Beispiel zeigt einen erfundenen Betrieb. Bei Ihnen stehen dort Ihre Seiten.</p></div>
        <ChangeLog />
      </div></section>
      <Scope o={o} />
      <section className="sek dunkel" aria-labelledby="begriffe"><div className="w">
        <div className="kopf"><h2 id="begriffe">SEO und GEO in zwei Sätzen</h2></div>
        <div className="zweiteilig"><p className="vor"><strong className="akzent">SEO</strong> hilft Suchmaschinen, Ihre Seiten zu finden, zu verstehen und passenden Suchen zuzuordnen.</p><p className="vor"><strong className="akzent">GEO</strong> sorgt dafür, dass KI-Suchen klare, belegte Angaben auf Ihren Seiten finden und abrufen dürfen.</p></div>
        <p className="leise" style={{ marginTop: "2rem", maxWidth: "44rem" }}>Beides beruht auf denselben Grundlagen. Deshalb verkaufen wir es zusammen. <Link href="/wissen/seo-und-geo-unterschied/">Unterschied im Detail</Link></p>
      </div></section>
      <section className="sek hell" aria-labelledby="seiten"><div className="w zweiteilig">
        <div className="stapel"><h2 id="seiten">25 Seiten prüfen, bis zu 8 ergänzen</h2><p>Zuerst verbessern wir, was da ist. Neue Seiten entstehen nur, wenn eine wichtige Leistung oder Frage noch keinen Platz hat. Sind es nur zwei, bauen wir zwei.</p><p>Hat Ihre Website mehr Seiten oder ein ungewöhnliches System, erhalten Sie vor dem Start ein eigenes Angebot.</p></div>
        <div className="stapel"><h3>Aus einem echten Projekt</h3><p>Bei der {ulbrich.name} kam die Seite „Messer reparieren lassen“ im zweiten Zeitraum auf {ulbrich.pages[3].after} Google-Klicks, nach {ulbrich.pages[3].before} im ersten. Kleine Zahlen, aber jede steht für eine Suche nach genau dieser Leistung.</p><p><Link className="pfeil-link" href={ulbrich.path}>Alle Zahlen und Grenzen <span aria-hidden="true">→</span></Link></p></div>
      </div></section>
      <section className="sek papier" aria-labelledby="fragen"><div className="w zweiteilig">
        <h2 id="fragen">Vor der Anfrage</h2>
        <Faq items={[
          { q: "Entsteht dadurch ein Abo?", a: <p>Nein. Die Auswertung nach 30 Tagen gehört zum Preis und beendet das Projekt. Eine <Link href="/support/">Betreuung</Link> buchen Sie nur, wenn Sie das möchten.</p> },
          { q: "Mit welchen Systemen arbeiten Sie?", a: <p>Das klären wir vor dem Angebot. Entscheidend ist, ob sich Titel, Texte, Weiterleitungen und Bilder ändern lassen. Geht das in Ihrem System nicht, sagen wir es vorher.</p> },
          { q: "Was brauchen Sie von mir?", a: <p>Einen eingeladenen Zugang zum CMS, wenn möglich zur Search Console und zum Unternehmensprofil. Dazu Ihre Antworten auf die Fragen, die Kunden am häufigsten stellen. <Link href="/faq/#zugaenge">So laden Sie uns ein</Link></p> },
          { q: "Sagen Sie mir Platzierungen zu?", a: <p>Nein. Zugesagt sind Umfang, Preis und Lieferung. Über Positionen und Klicks entscheiden Suchsysteme und Menschen.</p> },
        ]} />
      </div></section>
      <ClosingCheck title="Wo steht Ihre Seite heute?" text="Prüfen Sie zuerst kostenlos. Die Befunde können Sie direkt in die Anfrage übernehmen." />
    </>
  );
}
