import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import esse from "@/assets/ulbrich-esse.jpg";
import messer from "@/assets/ulbrich-messer.jpg";
import logo from "@/assets/ulbrich-logo.svg";
import { Entwicklung } from "@/components/entwicklung";
import { Tabs } from "@/components/case-tabs";
import { MiniCheck } from "@/components/check/mini-check";
import { Ansichten, SeitenVergleich } from "@/components/fall-teile";
import { change, num, ulbrich as u } from "@/config/case-ulbrich";
import { site, abs } from "@/config/site";
import { ulbrichSichtbar } from "@/lib/referenzen";
import { Breadcrumbs, coreMeta, JsonLd } from "@/lib/seo";
export const generateMetadata = () => coreMeta(u.path);

const L = [u.before.label, u.after.label] as const, m = u.metrics;
const T = ({ caption, rows }: { caption: string; rows: [string, string, string, string][] }) => (
  <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab"><caption className="vh">{caption}</caption><thead><tr><th scope="col">Kennzahl</th><th scope="col" className="z">{u.before.short}</th><th scope="col" className="z">{u.after.short}</th><th scope="col" className="z">Veränderung</th></tr></thead>
    <tbody>{rows.map(([a, b, c, d]) => <tr key={a}><th scope="row">{a}</th><td className="z">{b}</td><td className="z"><strong>{c}</strong></td><td className="z">{d}</td></tr>)}</tbody></table></div>
);
const r = (n: string, v: readonly [number, number]): [string, string, string, string] => [n, num(v[0]), num(v[1]), change(v[0], v[1])];
const plus = m.clicks[1] - m.clicks[0], plusMobil = m.mobileClicks[1] - m.mobileClicks[0];

export default async function Page() {
  if (!(await ulbrichSichtbar())) notFound();
  return (
    <article className="stahl fall">
      <JsonLd data={{ "@type": "Article", headline: `Von ${m.clicks[0]} auf ${m.clicks[1]} Google-Klicks`, about: { "@type": "Organization", name: u.name, url: u.website }, author: { "@type": "Organization", "@id": abs("/#organisation"), name: site.name }, publisher: { "@type": "Organization", "@id": abs("/#organisation"), name: site.name }, datePublished: "2026-12-28", dateModified: "2026-12-28", mainEntityOfPage: abs(u.path), inLanguage: "de-DE" }} />
      <header className="fall-kopf">
        <div className="w fall-gitter">
          <div className="fall-text">
            <Breadcrumbs items={[{ name: "Ergebnisse", path: "/ergebnisse/" }, { name: u.name, path: u.path }]} />
            <p className="fall-kunde"><Image src={logo} alt="" width={54} height={56} unoptimized />{u.name}</p>
            <h1>Von {m.clicks[0]} auf {m.clicks[1]} <span className="kupfer">Google-Klicks</span></h1>
            <p className="vor">In Stein am Kocher schmiedet Andreas Ulbrich Messer und gibt Schmiedekurse. FMGR hat die Website neu gebaut, Suchseiten ergänzt und Inhalte für KI-Suchen aufbereitet.</p>
            <p className="leise klein">Verglichen werden {L[0]} und {L[1]}, jeweils 28 Tage.</p>
            <p className="abzeichen-u">Abgeschlossenes Projekt, dokumentiert am {u.documented}</p>
          </div>
          <figure className="fall-bild"><Image src={esse} alt="Messerschmied Andreas Ulbrich mit Lederschürze und Schiebermütze an der Esse, im Hintergrund die Werkstatthalle" priority sizes="(min-width: 62rem) 42vw, 100vw" /></figure>
        </div>
      </header>

      <section className="sek fall-dunkler" aria-labelledby="diagramm"><div className="w zweiteilig">
        <div className="stapel"><h2 id="diagramm">{plus} Klicks mehr in 28 Tagen</h2><p className="vor">Aus {num(m.clicks[0])} Google-Klicks wurden {num(m.clicks[1])}. Das ist ein Plus von rund {change(...m.clicks).replace("+", "")}.</p><p>Wählen Sie eine Kennzahl und tippen Sie auf eine Säule.</p><p className="leise klein">Quelle: {u.source}. Der zweite Zeitraum liegt im Advent. Nicht jeder zusätzliche Klick geht auf unsere Arbeit zurück.</p></div>
        <Entwicklung />
      </div></section>

      <section className="sek" aria-labelledby="ausgang"><div className="w zweiteilig">
        <div className="stapel"><h2 id="ausgang">Vor der Esse: die Ausgangslage</h2><p className="vor">Wer einen Schmiedekurs sucht, fragt nach Dauer, Preis und Vorkenntnissen. Wer ein Messer reparieren lassen will, sucht etwas völlig anderes.</p></div>
        <div className="stapel"><p>Der Betrieb verkauft mehrere Dinge zugleich: Kurse, Messer, Reparaturen und Gutscheine. Jedes davon wird mit eigenen Worten gesucht. Eine Website muss diese Wege trennen und trotzdem nach einem Haus aussehen.</p><p>Im ersten Zeitraum kam sie auf {num(m.clicks[0])} Google-Klicks bei {num(m.impressions[0])} Impressionen. Die Search Console war schon eingerichtet. Deshalb gibt es Vergleichswerte.</p></div>
      </div></section>

      <section className="sek fall-dunkler" aria-labelledby="arbeit"><div className="w">
        <div className="zweiteilig"><h2 id="arbeit">Am Amboss: der Relaunch</h2><div className="stapel"><p className="vor">Die neue Website führte direkt zu Kursen, Messern und Gutscheinen. Kurse ließen sich vergleichen, und auf dem Smartphone war der Weg zum Termin kurz.</p><p>Aus dem Handwerk stammt auch die Gestaltung: dunkler Stahl, Glut, die Anlassfarben der Klinge.</p></div></div>
        <Ansichten />
      </div></section>

      <section className="sek" aria-labelledby="massnahmen"><div className="w">
        <div className="kopf"><h2 id="massnahmen">Was wir gemacht haben</h2></div>
        <ol className="massnahmen">{([["Neu gebaut", "Neue Struktur mit getrennten Wegen für Kurse, Messer, Reparaturen und Gutscheine.", "Besucher finden schneller, was sie suchen."], ["Suchseiten ergänzt", "Eigene Seiten für Kursformate, Schmieden zu zweit, Reparatur, Schärfen und Gravur.", "Jede Frage bekommt eine passende Antwortseite."], ["Fragen beantwortet", "Ein Ratgeber zu Kosten, Dauer und Vorbereitung.", "Wer sich noch informiert, landet trotzdem beim Betrieb."], ["Angaben geordnet", "Dauer, Preise und Leistungen als Text, dazu strukturierte Daten.", "Google und KI-Suchen können sie leichter auslesen."]] as const).map(([t, x, n]) => <li key={t}><h3>{t}</h3><p>{x}</p><p className="leise">{n}</p></li>)}</ol>
      </div></section>

      <section className="sek fall-dunkler" aria-labelledby="seiten"><div className="w zweiteilig">
        <div className="stapel"><h2 id="seiten">Welche Seiten zulegten</h2><p>Die meisten zusätzlichen Klicks bekam die Startseite. Die Seite zur Messerreparatur kam von null auf {u.pages[3].after}.</p><Image className="fall-messer" src={messer} alt="Handgeschmiedetes Damastmesser der Messermanufaktur Ulbrich" sizes="(min-width: 62rem) 34vw, 92vw" /></div>
        <SeitenVergleich />
      </div></section>

      <section className="sek" aria-labelledby="ki"><div className="w zweiteilig">
        <h2 id="ki">Schleifen: Angaben, die auch Maschinen verstehen</h2>
        <div className="stapel"><p className="vor">KI-Suchen fassen zusammen, was sie auf Seiten finden. Unklare Angaben führen leicht zu unklaren Antworten.</p><p>Deshalb kamen Kursdauer, Preise und Leistungen als Text auf die Seiten. Häufige Fragen bekamen kurze Antworten, und strukturierte Daten nannten Betrieb, Adresse und Angebote. Ob eine KI den Betrieb nennt, entscheidet sie trotzdem selbst.</p></div>
      </div></section>

      <section className="sek fall-dunkler" aria-labelledby="zahlen"><div className="w">
        <div className="kopf"><h2 id="zahlen">Die Klinge: was gemessen wurde</h2><p className="leise">Alle Werte aus der Google Search Console, getrennt nach Bereich.</p></div>
        <Tabs label="Messbereich wählen" items={[
          { name: "Google-Suche", content: <div className="zweiteilig"><T caption="Google-Suche gesamt" rows={[r("Klicks", m.clicks), r("Impressionen", m.impressions), ["Klickrate laut Anzeige", m.ctr[0], m.ctr[1], "−0,1 Punkte"], ["Durchschnittliche Position", m.position[0], m.position[1], "um 0,6 besser"]]} /><p className="leise">Klicks und Impressionen wuchsen fast gleich stark. Die Klickrate sank dabei leicht. Der Zuwachs kommt also aus mehr Sichtbarkeit, kaum aus einem höheren Anteil an Klicks.</p></div> },
          { name: "Generative KI bei Google", content: <div className="zweiteilig"><T caption="Generative Suchfunktionen von Google" rows={[r("Klicks", m.aiClicks), r("Impressionen", m.aiImpressions), ["Klickrate laut Anzeige", m.aiCtr[0], m.aiCtr[1], "−1,2 Punkte"]]} /><p className="leise">Diese Zahlen betreffen nur Google. Über ChatGPT oder andere KI-Dienste sagen sie nichts. Die Klicks sind bereits in der Gesamtzahl enthalten und dürfen nicht addiert werden.</p></div> },
          { name: "Mobil", content: <div className="zweiteilig"><T caption="Google-Klicks auf Mobilgeräten" rows={[r("Mobile Klicks", m.mobileClicks)]} /><p className="leise">Von {plus} zusätzlichen Klicks entfielen {plusMobil} auf Mobilgeräte. Das sind rund {Math.round((plusMobil / plus) * 100)} % des Zuwachses. Mobile Klicks sind Teil der Gesamtzahl.</p></div> },
        ]} />
        <p className="leise klein" style={{ marginTop: "2rem" }}>Quelle: {u.source}</p>
      </div></section>

      <section className="sek" aria-labelledby="buchungen"><div className="w zweiteilig">
        <div className="stapel"><h2 id="buchungen">Fünf Buchungen, Herkunft offen</h2><p>{u.bookingNote}</p><p className="leise">Der Zeitraum dieser Angabe deckt sich nicht mit dem Google-Vergleich. Eine Buchungsquote lässt sich daraus nicht berechnen.</p></div>
        <div className="stapel"><h2>Was wir nicht wissen</h2><p className="leise">Die Fallstudie beschreibt den Stand vom {u.documented}. Wie sich die Website danach entwickelt hat, ist nicht Teil der Messung.</p><ul className="liste"><li><strong>Weihnachtszeit.</strong> Kurse und Messer sind Geschenke. Der zweite Zeitraum enthält den Advent.</li><li><strong>Markensuchen.</strong> Ein Teil der Klicks kommt von Menschen, die den Betrieb schon kannten.</li><li><strong>Alles gleichzeitig.</strong> Relaunch, neue Seiten und KI-Aufbereitung überschneiden sich. Der Anteil einzelner Maßnahmen ist nicht bestimmbar.</li></ul><p><Link className="pfeil-link" href="/ergebnisse/#methode">So messen wir <span aria-hidden="true">→</span></Link></p></div>
      </div></section>

      <section className="sek lime abschluss" aria-labelledby="ende"><div className="w raster"><div className="stapel"><h2 id="ende">So ein Projekt für Ihren Betrieb?</h2><p className="vor">Schreiben Sie uns, was Sie anbieten. Oder prüfen Sie zuerst Ihre jetzige Website.</p><p><Link className="knopf" href="/projektanfrage/?art=direkt">Ähnliches Projekt anfragen</Link></p></div><div className="stapel"><MiniCheck id="fall-url" /></div></div></section>
    </article>
  );
}
