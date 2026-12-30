import Link from "next/link";
import { Fremdkosten, Pakete, PaketVergleich, SeoAngebot } from "@/components/angebot";
import { Faq, PageHead } from "@/components/sections";
import { SupportRechner, SupportTabelle } from "@/components/support-rechner";
import { Kostenvergleich } from "@/components/kostenvergleich";
import { Preisgrund } from "@/components/preisgrund";
import { NACHTRAG } from "@/config/katalog";
import { fragen } from "@/lib/faq";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/preise/");
export default async function Page() {
  const k = await getKatalog();
  return (
    <>
      <PageHead crumbs={[{ name: "Preise", path: "/preise/" }]} title="Festpreise für Website und Sichtbarkeit" intro="Sie bezahlen einmal. Was enthalten ist und was nicht, steht vor dem Auftrag fest."><p className="reihe"><Link className="knopf" href="/website-planen/">Passendes Paket finden</Link><a className="knopf zweit" href="#seo">Bestehende Website optimieren</a></p></PageHead>
      <section className="sek hell" id="website" aria-labelledby="w"><div className="w"><div className="kopf"><h2 id="w">Neue Website oder Relaunch</h2><p className="vor leise">Gleicher Preis, egal ob Sie neu starten oder Ihre alte Website ersetzen.</p></div><Pakete k={k} /></div></section>
      <section className="sek papier" aria-labelledby="vergleich"><div className="w"><div className="kopf"><h2 id="vergleich">Pakete im Vergleich</h2></div><PaketVergleich k={k} /></div></section>
      <section className="sek hell" id="seo"><div className="w"><SeoAngebot k={k} /><p className="leise" style={{ marginTop: "1.2rem" }}>Mehr als {k.leistungen.seo.seiten} Seiten, ein größerer Shop, ein Portal oder mehrere Sprachen? Dann erhalten Sie ein <Link href="/projektanfrage/?leistung=individuell">individuelles Angebot</Link>.</p></div></section>
      <Preisgrund flaeche="papier" />
      <Kostenvergleich k={{ leistungen: k.leistungen, support: k.support }} />
      <section className="sek papier" id="support" aria-labelledby="s"><div className="w"><div className="kopf"><h2 id="s">Support, wenn Sie ihn möchten</h2><p className="vor leise">Freiwillig und zeitlich begrenzt. Er beginnt erst nach der Übergabe Ihrer Website.</p></div><SupportRechner s={k.support} />
        <details style={{ marginTop: "1.5rem" }}><summary style={{ cursor: "pointer", fontWeight: 700, padding: ".5rem 0" }}>Alle zwölf Laufzeiten als Tabelle</summary><SupportTabelle s={k.support} /></details></div></section>
      <section className="sek dunkel" aria-labelledby="extra"><div className="w zweiteilig"><h2 id="extra">Kosten, die nicht bei uns entstehen</h2><div className="stapel"><p className="vor">{NACHTRAG} zahlen Sie direkt beim jeweiligen Anbieter.</p><p className="leise">Wir nennen Ihnen die Posten vor dem Auftrag. Die Verträge laufen auf Ihren Namen, so können Sie jederzeit wechseln.</p><Fremdkosten /></div></div></section>
      <section className="sek papier" aria-labelledby="fragen"><div className="w zweiteilig"><h2 id="fragen">Fragen zum Preis</h2><Faq items={await fragen("kosten")} /></div></section>
      <section className="sek lime abschluss"><div className="w stapel"><h2>Welches Paket passt?</h2><p className="vor">Klicken Sie an, was Sie brauchen. Der Konfigurator schlägt das günstigste passende Paket vor.</p><p className="reihe"><Link className="knopf" href="/website-planen/">Mein Projekt zusammenstellen</Link><Link className="knopf zweit" href="/kontakt/">Erst eine Frage stellen</Link></p></div></section>
    </>
  );
}
