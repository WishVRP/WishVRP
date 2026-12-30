import Link from "next/link";
import { Pakete, SeoAngebot, Fremdkosten } from "@/components/angebot";
import { MiniCheck } from "@/components/check/mini-check";
import { Mockup } from "@/components/mockup";
import { CaseTeaser, Faq } from "@/components/sections";
import { DesignSchau } from "@/components/start/design-schau";
import { Schau } from "@/components/start/schau";
import { SupportRechner } from "@/components/support-rechner";
import { Icon2 } from "@/components/ui/icons2";
import { ulbrich } from "@/config/case-ulbrich";
import { branchen } from "@/config/branchen";
import { designs, stilNamen } from "@/config/designs";
import { abPreis, euro } from "@/config/katalog";
import { abs, site } from "@/config/site";
import { fragen } from "@/lib/faq";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta, JsonLd } from "@/lib/seo";

export const generateMetadata = () => coreMeta("/");
const auswahl = ["ziegelrot", "abendkarte", "schnittkante", "spannung", "gartenweg", "klartext"];

export default async function Home() {
  const k = await getKatalog(), ab = euro(abPreis(k)), faq = await fragen("start");
  return (
    <>
      <JsonLd data={{ "@graph": [
        { "@type": "Organization", "@id": abs("/#organisation"), name: site.name, url: abs("/"), logo: abs("/marke/icon-512.png"), description: "Websites, Webdesign, SEO und GEO zum Festpreis", ...(site.operator.email && { email: site.operator.email }) },
        { "@type": "WebSite", "@id": abs("/#website"), name: site.name, url: abs("/"), inLanguage: "de-DE", publisher: { "@id": abs("/#organisation") } },
      ] }} />
      <section className="start dunkel hero"><div className="w start-gitter">
        <div className="start-text">
          <h1><span>Professionelle Websites.</span> <span>Bessere Sichtbarkeit.</span> <span className="akzent">Faire Festpreise.</span></h1>
          <p className="vor">Wir erstellen Ihre neue Website oder optimieren Ihren bestehenden Internetauftritt für Google und KI-Suchmaschinen. Bereits ab {ab}.</p>
          <p className="reihe"><Link className="knopf" href="/website-planen/">Neue Website erstellen lassen</Link><Link className="knopf zweit" href="/seo-check/">Website kostenlos prüfen</Link></p>
          <ul className="vorteile">{["Einmalige Festpreise", "Keine verpflichtende monatliche Betreuung", "Persönlicher Ansprechpartner", "Optionaler Support"].map((x) => <li key={x}><Icon2 name="haken" />{x}</li>)}</ul>
        </div>
        <Schau />
      </div></section>

      <section className="belege" aria-label="Darauf können Sie sich verlassen"><div className="w"><ul>
        {([["preis", "Preis steht vorher fest", "Mehraufwand nur nach Ihrem Ja"], ["vertrag", "Kein Pflicht-Abo", "Nichts verlängert sich von selbst"], ["person", "Eine feste Ansprechperson", "Von der Anfrage bis zur Übergabe"], ["haken", "Alles gehört Ihnen", "Domain, Inhalte und Zugänge"]] as const).map(([i, a, b]) => <li key={a}><Icon2 name={i} /><span><strong>{a}</strong><span>{b}</span></span></li>)}
      </ul></div></section>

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

      <section className="sek hell" aria-labelledby="leistungen"><div className="w zweiteilig">
        <div className="stapel haft"><h2 id="leistungen">Drei Leistungen, klar abgegrenzt</h2><p className="vor leise">Sie buchen, was Sie brauchen. Mehr verkaufen wir Ihnen nicht.</p><p><Link className="pfeil-link" href="/leistungen/">Alle Leistungen ansehen <span aria-hidden="true">→</span></Link></p></div>
        <div className="paare">
          <div><h3><Link href="/webdesign/">Neue Website</Link></h3><p>Design, Umsetzung für alle Geräte, SEO-Grundlagen und Übergabe. Ab {euro(k.leistungen.onepager.cents)}.</p></div>
          <div><h3><Link href="/website-relaunch/">Relaunch</Link></h3><p>Ihre alte Website wird neu gebaut. Gute Inhalte und alte Adressen nehmen wir mit.</p></div>
          <div><h3><Link href="/seo-geo-optimierung/">SEO &amp; GEO</Link></h3><p>Bis zu {k.leistungen.seo.seiten} bestehende Seiten, damit Google und KI-Suchen sie besser finden und verstehen. {euro(k.leistungen.seo.cents)}.</p></div>
        </div>
      </div></section>

      <section className="sek papier" aria-labelledby="preise"><div className="w">
        <div className="kopf"><h2 id="preise">Ein Preis. Einmal bezahlen.</h2><p className="vor leise">Neue Website oder Relaunch: Wählen Sie nach Umfang.</p></div>
        <Pakete k={k} />
        <div style={{ marginTop: "2.5rem" }}><SeoAngebot k={k} ebene="h3" /></div>
        <div className="fremd"><Fremdkosten /></div>
        <p className="reihe" style={{ marginTop: "1.5rem" }}><Link className="knopf" href="/website-planen/">Jetzt meinen Preis berechnen</Link><Link className="pfeil-link" href="/preise/">Pakete im Vergleich <span aria-hidden="true">→</span></Link></p>
      </div></section>

      {ulbrich.released && <CaseTeaser />}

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

      <section className="sek lime abschluss"><div className="w stapel"><h2>Was soll Ihre Website für Sie tun?</h2><p className="vor">Stellen Sie Ihr Projekt zusammen und sehen Sie sofort den Preis. Oder prüfen Sie zuerst, was Sie schon haben.</p><p className="reihe"><Link className="knopf" href="/website-planen/">Jetzt meinen Preis berechnen</Link><Link className="knopf zweit" href="/seo-check/">Meine Website kostenlos analysieren</Link></p></div></section>
    </>
  );
}
