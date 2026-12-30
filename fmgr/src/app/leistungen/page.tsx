import Link from "next/link";
import { Fremdkosten, Preis } from "@/components/angebot";
import { ClosingCheck, PageHead } from "@/components/sections";
import { euro } from "@/config/katalog";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/leistungen/");
export default async function Page() {
  const k = await getKatalog(), l = k.leistungen;
  return (
    <>
      <PageHead crumbs={[{ name: "Leistungen", path: "/leistungen/" }]} title="Neu bauen, erneuern oder verbessern?" intro="Was Sie brauchen, hängt vor allem davon ab, was Sie schon haben. Finden Sie sich in einem der drei Fälle wieder?" />
      <section className="sek papier"><div className="w">
        <article className="wegweiser"><div className="stapel"><h2>Sie haben noch keine Website</h2><ul className="haken"><li>Kunden finden bisher nur Ihr Google-Profil oder Social Media</li><li>Sie gründen gerade oder starten ein neues Angebot</li><li>Sie möchten nichts selbst zusammenbauen</li></ul></div><div className="stapel"><h3>Neue Website</h3><p>Design, Umsetzung für alle Geräte, SEO- und GEO-Grundlagen und Übergabe. Drei Größen zum Festpreis.</p><p className="preis"><strong>ab {euro(l.onepager.cents)}</strong> <span>einmalig</span></p><p className="reihe"><Link className="knopf" href="/website-erstellen-lassen/">Neue Website ansehen</Link><Link href="/webdesign/">Pakete vergleichen</Link></p></div></article>
        <article className="wegweiser"><div className="stapel"><h2>Ihre Website passt nicht mehr zu Ihnen</h2><ul className="haken"><li>Auf dem Smartphone ist sie mühsam</li><li>Bilder, Texte oder Angebot sind veraltet</li><li>Änderungen gelingen nur noch mit Umwegen</li></ul></div><div className="stapel"><h3>Relaunch</h3><p>Neues Design auf neuer Technik. Gute Inhalte nehmen wir mit, alte Adressen leiten wir weiter.</p><p className="preis"><strong>ab {euro(l.onepager.cents)}</strong> <span>einmalig</span></p><p className="reihe"><Link className="knopf" href="/website-relaunch/">Relaunch ansehen</Link></p></div></article>
        <article className="wegweiser"><div className="stapel"><h2>Ihre Website gefällt Ihnen, aber kaum jemand findet sie</h2><ul className="haken"><li>Das Design passt noch</li><li>Bei Google stehen andere vor Ihnen</li><li>Ihre Leistungen sind schwer zu entdecken</li></ul></div><div className="stapel"><h3>{l.seo.name}</h3><p>{l.seo.nutzen} Bis zu {l.seo.seiten} Seiten.</p><Preis l={l.seo} /><p className="reihe"><Link className="knopf" href={l.seo.path}>SEO &amp; GEO ansehen</Link><Link href="/seo-check/">Erst kostenlos prüfen</Link></p></div></article>
        <div className="fremd"><Fremdkosten /></div>
      </div></section>
      <section className="sek dunkel" aria-labelledby="dazu"><div className="w"><div className="kopf"><h2 id="dazu">Was Sie dazu wählen können</h2></div><div className="karten-text drei">
        <div><h3><Link href="/support/">Support nach der Übergabe</Link></h3><p className="leise">Bis zu {k.support.minuten} Minuten Hilfe im Monat, ab {euro(k.support.cents, true)} pro Monat bei einem Monat Laufzeit. Endet von selbst.</p></div>
        <div><h3><Link href="/website-planen/?paket=individuell">Individuelles Projekt</Link></h3><p className="leise">Shop, Buchung, Kundenportal oder mehrere Sprachen: Sie erhalten ein eigenes Festpreisangebot.</p></div>
        <div><h3><Link href="/tools/">Kostenlose Werkzeuge</Link></h3><p className="leise">Für alle, die selbst Hand anlegen möchten. Ohne Anmeldung.</p></div>
      </div></div></section>
      <section className="sek hell" aria-labelledby="unsicher"><div className="w zweiteilig">
        <h2 id="unsicher">Noch unsicher? Drei kurze Prüfungen</h2>
        <ol className="ablauf"><li><h3>Smartphone in die Hand</h3><p className="leise">Finden Sie auf Ihrer Website in 20 Sekunden Ihre wichtigste Leistung und einen Weg zur Anfrage? Wenn nicht, notieren Sie, wo es hakt.</p></li><li><h3>Website prüfen</h3><p className="leise">Der <Link href="/seo-check/">Website-Check</Link> zeigt technische Hürden. Lassen sie sich im vorhandenen System beheben, reicht oft eine Optimierung.</p></li><li><h3>Ein Bild austauschen</h3><p className="leise">Gelingt Ihnen das ohne Hilfe nicht, spricht einiges für einen Relaunch.</p></li></ol>
      </div></section>
      <ClosingCheck title="Erst prüfen, dann entscheiden" text="Der Check zeigt, ob sich Ihre jetzige Website verbessern lässt." />
    </>
  );
}
