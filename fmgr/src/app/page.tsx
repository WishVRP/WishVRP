import Link from "next/link";
import { Pakete, SeoAngebot, Fremdkosten } from "@/components/angebot";
import { MiniCheck } from "@/components/check/mini-check";
import { Mockup } from "@/components/mockup";
import { Gruender } from "@/components/gruender";
import { Kostenvergleich } from "@/components/kostenvergleich";
import { Preisgrund } from "@/components/preisgrund";
import { CaseTeaser, Faq } from "@/components/sections";
import { DesignSchau } from "@/components/start/design-schau";
import { Hero } from "@/components/start/hero";
import { SupportRechner } from "@/components/support-rechner";
import { Icon2 } from "@/components/ui/icons2";
import { branchen } from "@/config/branchen";
import { designs, stilNamen } from "@/config/designs";
import { euro } from "@/config/katalog";
import { heroKey } from "@/config/hero";
import { abs, site } from "@/config/site";
import { fragen } from "@/lib/faq";
import { getBetreiber, getKatalog } from "@/lib/inhalte";
import { coreMeta, JsonLd } from "@/lib/seo";

export const generateMetadata = () => coreMeta("/");
const auswahl = ["ziegelrot", "abendkarte", "schnittkante", "spannung", "gartenweg", "klartext"];

export default async function Home() {
  const k = await getKatalog(), mail = (await getBetreiber()).email, faq = await fragen("start");
  return (
    <>
      <JsonLd data={{ "@graph": [
        { "@type": "Organization", "@id": abs("/#organisation"), name: site.name, url: abs("/"), logo: abs("/marke/icon-512.png"), description: "Websites, Webdesign, SEO und GEO zum Festpreis", ...(mail && { email: mail }) },
        { "@type": "WebSite", "@id": abs("/#website"), name: site.name, url: abs("/"), inLanguage: "de-DE", publisher: { "@id": abs("/#organisation") } },
      ] }} />
      <Hero k={k} variante={heroKey} />

      <section className="sek hell" aria-labelledby="bedarf"><div className="w">
        <div className="kopf"><h2 id="bedarf">Wobei können wir Ihnen helfen?</h2></div>
        <ul className="wege vier">
          {([["neu", "Neue Website", "Sie haben noch keine oder möchten neu beginnen.", "/website-planen/?hilfe=neu", "Mein Projekt zusammenstellen"], ["modernisieren", "Alte Website modernisieren", "Sie ist da, wirkt aber veraltet oder hakt auf dem Smartphone.", "/website-planen/?hilfe=modernisieren", "Modernisierung planen"], ["seo", "Besser gefunden werden", "Ihre Website bleibt. Wir optimieren sie für Google und KI-Suchen.", "/seo-geo-optimierung/", `Für ${euro(k.leistungen.seo.cents)} optimieren lassen`], ["unsicher", "Ich bin mir unsicher", "Zwei kurze Fragen, dann schlagen wir einen Weg vor.", "/website-planen/?hilfe=unsicher", "Weg finden"]] as const).map(([i, t, x, h, c]) => <li key={t}><Link href={h}><Icon2 name={i} /><h3>{t}</h3><p>{x}</p><span className="pfeil-link">{c} <span aria-hidden="true">→</span></span></Link></li>)}
        </ul>
      </div></section>

      <section className="sek dunkel" aria-labelledby="check"><div className="w check-band">
        <div><h2 id="check">Was hält Ihre Website zurück?</h2><p className="vor leise" style={{ marginTop: "1.2rem" }}>Adresse eingeben, kurz warten, Ergebnis lesen. Ohne Anmeldung und ohne E-Mail-Adresse.</p>
          <ul className="bereiche">{[["SEO", "Titel, Überschriften, Links, Bildtexte"], ["Technik", "Indexierung, Sitemap, defekte Links"], ["Performance", "Antwortzeit, Skripte, Bildformate"], ["Smartphone", "Darstellung, Zoom, Telefonnummer"], ["KI-Lesbarkeit", "Eigener FMGR-Prüfwert, offen dokumentiert"]].map(([a, b]) => <li key={a}><strong>{a}</strong><span>{b}</span></li>)}</ul></div>
        <div className="stapel"><MiniCheck id="start-url" button="Meine Website kostenlos analysieren" /><p className="leise klein">Neugierig, wie das aussieht? <Link href="/seo-check/beispielbericht/">Beispielbericht ansehen</Link></p></div>
      </div></section>

      <section className="sek papier" aria-labelledby="designs"><div className="w">
        <div className="kopf"><h2 id="designs">So könnte Ihre Website aussehen</h2><p className="vor leise">Jede Branche braucht einen anderen Aufbau. Schalten Sie um.</p></div>
        <DesignSchau items={auswahl.map((s) => { const d = designs.find((x) => x.slug === s)!; return { slug: d.slug, name: d.name, idee: d.idee, stil: stilNamen[d.stil], branche: branchen.find((b) => b.slug === d.branche)!.name, bild: <Mockup d={d} gross /> }; })} />
      </div></section>

      <section className="sek hell" aria-labelledby="preise"><div className="w">
        <div className="kopf"><h2 id="preise">Ein Preis. Einmal bezahlen.</h2><p className="vor leise">Neue Website oder Relaunch: Wählen Sie nach Umfang.</p></div>
        <Pakete k={k} />
        <div style={{ marginTop: "2.5rem" }}><SeoAngebot k={k} ebene="h3" /></div>
        <div className="fremd"><Fremdkosten /></div>
        <p className="reihe" style={{ marginTop: "1.5rem" }}><Link className="knopf" href="/website-planen/">Passendes Paket finden</Link><Link className="pfeil-link" href="/preise/">Pakete im Vergleich <span aria-hidden="true">→</span></Link></p>
      </div></section>

      <Preisgrund flaeche="papier" />

      <Kostenvergleich k={{ leistungen: k.leistungen, support: k.support }} />

      <CaseTeaser />

      <Gruender />

      <section className="sek dunkel" aria-labelledby="ablauf"><div className="w zweiteilig">
        <div className="stapel haft"><h2 id="ablauf">So läuft es ab</h2><p className="vor leise">Sie kennen den Preis vor dem Start und sehen die Website, bevor sie online geht.</p><p><Link className="pfeil-link" href="/arbeitsweise/">Ablauf im Detail <span aria-hidden="true">→</span></Link></p></div>
        <ol className="ablauf">
          <li><h3>Projekt zusammenstellen</h3><p className="leise">Im Konfigurator oder mit einer kurzen Anfrage. Dauert wenige Minuten und verpflichtet zu nichts.</p></li>
          <li><h3>Festes Angebot erhalten</h3><p className="leise">Wir prüfen Ihre Angaben und nennen Umfang, Grenzen und Preis.</p></li>
          <li><h3>Unterlagen hochladen</h3><p className="leise">Logo, Bilder und Texte landen geschützt in Ihrem Kundenbereich.</p></li>
          <li><h3>Vorschau prüfen</h3><p className="leise">Sie sammeln Änderungswünsche, wir setzen sie um.</p></li>
          <li><h3>Freigeben und übernehmen</h3><p className="leise">Danach gehört alles Ihnen. Eine Folgebetreuung ist nicht nötig.</p></li>
        </ol>
      </div></section>

      <section className="sek hell" aria-labelledby="support"><div className="w">
        <div className="kopf"><h2 id="support">Hilfe danach? Nur, wenn Sie möchten</h2><p className="vor leise">Für kleine Änderungen und Fragen: bis zu {k.support.minuten} Minuten im Monat, 1 bis {k.support.maxMonate} Monate. Endet von selbst.</p></div>
        <SupportRechner s={k.support} />
        <p style={{ marginTop: "1.5rem" }}><Link className="pfeil-link" href="/support/">Was Support enthält und was nicht <span aria-hidden="true">→</span></Link></p>
      </div></section>

      <section className="sek papier" aria-labelledby="faq"><div className="w zweiteilig">
        <div className="stapel haft"><h2 id="faq">Fragen, die oft zuerst kommen</h2><p><Link className="pfeil-link" href="/faq/">Alle Fragen und Antworten <span aria-hidden="true">→</span></Link></p></div>
        <Faq items={faq} />
      </div></section>

      <section className="sek lime abschluss"><div className="w stapel"><h2>Was soll Ihre Website für Sie tun?</h2><p className="vor">Stellen Sie Ihr Projekt zusammen und sehen Sie sofort den Preis. Oder prüfen Sie zuerst, was Sie schon haben.</p><p className="reihe"><Link className="knopf" href="/website-planen/">Meine Website planen</Link><Link className="knopf zweit" href="/seo-check/">Website kostenlos prüfen</Link></p></div></section>
    </>
  );
}
