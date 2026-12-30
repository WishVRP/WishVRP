import Link from "next/link";
import { Fremdkosten, LeistungLd, Pakete, PaketVergleich, Umfang } from "@/components/angebot";
import { Mockup } from "@/components/mockup";
import { Faq } from "@/components/sections";
import { findDesign } from "@/config/designs";
import { ulbrich } from "@/config/case-ulbrich";
import { getKatalog } from "@/lib/inhalte";
import { Breadcrumbs, coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/webdesign/");
export default async function Page() {
  const k = await getKatalog();
  return (
    <>
      <LeistungLd l={k.leistungen.premium} name="Webdesign" />
      <section className="seitenkopf dunkel mit-bild"><div className="w"><div><Breadcrumbs items={[{ name: "Leistungen", path: "/leistungen/" }, { name: "Webdesign", path: "/webdesign/" }]} /><h1>Webdesign, das zu Ihrem Betrieb passt</h1><p className="vor">Ein Restaurant braucht eine Karte, eine Werkstatt einen Terminwunsch. Wir gestalten Ihre Website nach dem, was Ihre Kunden suchen. Zum Festpreis.</p><p className="reihe"><Link className="knopf" href="/webdesign/beispiele/">Passendes Design finden</Link><Link className="knopf zweit" href="/website-planen/">Jetzt meinen Preis berechnen</Link></p></div><Mockup d={findDesign("abendkarte")!} gross zuerst /></div></section>
      <section className="sek hell" id="pakete" aria-labelledby="p"><div className="w"><div className="kopf"><h2 id="p">Drei Größen, drei Festpreise</h2></div><Pakete k={k} /></div></section>
      <section className="sek papier" aria-labelledby="v"><div className="w"><div className="kopf"><h2 id="v">Worin sich die Pakete unterscheiden</h2></div><PaketVergleich k={k} /><div className="fremd"><Fremdkosten /></div></div></section>
      <Umfang l={k.leistungen.premium} id="premium" titel="Premium im Detail" />
      <section className="sek dunkel" aria-labelledby="ablauf"><div className="w zweiteilig">
        <div className="stapel haft"><h2 id="ablauf">Von der ersten Skizze bis online</h2><p className="vor leise">Eine Korrekturrunde heißt: Sie sammeln alle Wünsche, wir setzen sie zusammen um.</p></div>
        <ol className="ablauf"><li><h3>Seitenplan</h3><p className="leise">Wir klären, welche Fragen die Website beantworten soll und welche Seiten es dafür braucht.</p></li><li><h3>Entwurf</h3><p className="leise">Sie sehen die Gestaltung auf Smartphone und Desktop.</p></li><li><h3>Umsetzung</h3><p className="leise">Danach bauen wir alle Seiten mit Texten, Bildern und Formularen.</p></li><li><h3>Korrekturen</h3><p className="leise">Je nach Paket eine bis drei Runden in der geschützten Vorschau.</p></li><li><h3>Freigabe und Übergabe</h3><p className="leise">Online geht die Website erst nach Ihrem Ja. Alte Adressen leiten wir weiter.</p></li></ol>
      </div></section>
      <section className="sek hell" aria-labelledby="echt"><div className="w zweiteilig"><h2 id="echt">Konzepte zeigen, was geht. Dieses Projekt ist echt</h2><div className="stapel"><p className="vor">Die Bilder in unserer Galerie zeigen erfundene Betriebe. Die Website der {ulbrich.name} haben wir für einen echten Kunden neu gebaut.</p><p><Link className="pfeil-link" href={ulbrich.path}>Zur Fallstudie mit Zahlen <span aria-hidden="true">→</span></Link></p></div></div></section>
      <section className="sek papier" aria-labelledby="fragen"><div className="w zweiteilig"><h2 id="fragen">Häufige Fragen</h2><Faq items={[
        { q: "Ich habe noch keine Domain. Geht das trotzdem?", a: <p>Ja. Wir helfen bei der Auswahl und Einrichtung, registriert wird sie auf Sie. <Link href="/wissen/domain-und-hosting/">Domain und Hosting erklärt</Link></p> },
        { q: "Verliere ich beim Umzug meine Google-Positionen?", a: <p>Schwankungen nach einem Umzug sind normal, und niemand kann sie ausschließen. Ein sauberer <Link href="/tools/weiterleitungsplan/">Weiterleitungsplan</Link> verhindert vermeidbare Fehler. Mehr dazu im <Link href="/wissen/website-relaunch-seo-ablauf/">Ablauf für den Relaunch</Link>.</p> },
        { q: "Bekomme ich genau das Design aus der Galerie?", a: <p>Ein Konzept ist der Ausgangspunkt. Beim Onepager passen wir es an Ihre Farben und Ihr Logo an. Bei Business und Premium entwickeln wir es für Ihren Betrieb weiter.</p> },
        { q: "Kann ich die Website danach selbst pflegen?", a: <p>Ja. Wir richten sie so ein, dass Sie die vereinbarten Inhalte selbst ändern können.</p> },
      ]} /></div></section>
      <section className="sek lime abschluss"><div className="w stapel"><h2>Welches Design gefällt Ihnen?</h2><p className="vor">Merken Sie sich Favoriten und übernehmen Sie einen davon in Ihre Anfrage.</p><p className="reihe"><Link className="knopf" href="/webdesign/beispiele/">20 Designkonzepte ansehen</Link></p></div></section>
    </>
  );
}
