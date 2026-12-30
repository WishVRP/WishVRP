import Link from "next/link";
import { CheckTool } from "@/components/check/check-tool";
import { CaseTeaser, ChangeLog, ClosingCheck, Devices, Faq, Price, TaxNote } from "@/components/sections";
import { SnippetCompare } from "@/components/snippet-compare";
import { ulbrich } from "@/config/case-ulbrich";
import { offerList } from "@/config/offers";
import { abs, site } from "@/config/site";
import { coreMeta, JsonLd } from "@/lib/seo";

export const generateMetadata = () => coreMeta("/");

const probe = {
  bestand: (
    <figure className="arbeitsprobe">
      <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab">
        <caption className="vh">Google-Klicks einzelner Seiten der Messermanufaktur Ulbrich</caption>
        <thead><tr><th scope="col">Seite</th><th scope="col" className="z">{ulbrich.before.short}</th><th scope="col" className="z">{ulbrich.after.short}</th></tr></thead>
        <tbody>{ulbrich.pages.map((p) => <tr key={p.name}><th scope="row">{p.name}</th><td className="z">{p.before}</td><td className="z"><strong>{p.after}</strong></td></tr>)}</tbody>
      </table></div>
      <figcaption>Arbeitsprobe: Google-Klicks je Seite bei der Messermanufaktur Ulbrich. <Link href={ulbrich.path}>Mehr dazu</Link></figcaption>
    </figure>
  ),
  neubau: <Devices />,
  betreuung: (
    <figure className="arbeitsprobe">
      <div className="protokoll" style={{ background: "#fff", border: "1px solid var(--linie)" }}>
        <h4>Muster eines Monatsberichts</h4>
        <div className="eintrag"><p className="klein leise">Gemessen</p><p>{ulbrich.metrics.mobileClicks[1]} mobile Google-Klicks nach {ulbrich.metrics.mobileClicks[0]} in den 28 Tagen davor</p></div>
        <div className="eintrag"><p className="klein leise">Unsicher</p><p>Die Klickrate sank leicht von {ulbrich.metrics.ctr[0]} auf {ulbrich.metrics.ctr[1]}. Die Weihnachtszeit verzerrt den Vergleich.</p></div>
        <div className="eintrag"><p className="klein leise">Nächster Schritt</p><p>Im Februar erneut messen, wenn die Saison vorbei ist</p></div>
      </div>
      <figcaption>Arbeitsprobe: Berichtsmuster mit echten Zahlen aus dem Projekt Messermanufaktur Ulbrich</figcaption>
    </figure>
  ),
};

const reading = [
  ["Anleitung", "/wissen/viele-impressionen-wenige-klicks/", "Viele Impressionen, wenige Klicks", "Aufgabe: zwei Zeiträume vergleichen und die eine Seite finden, bei der sich ein neuer Titel lohnt."],
  ["Anleitung", "/wissen/google-ki-suche-messen/", "Google KI-Suche messen", "Aufgabe: den richtigen Bericht öffnen und KI-Klicks nicht doppelt zählen."],
  ["Checkliste", "/tools/relaunch-checkliste/", "Relaunch, ohne alte Adressen zu verlieren", "Aufgabe: 26 Punkte abhaken, bevor die neue Website online geht."],
];

export default function Home() {
  return (
    <>
      <JsonLd data={{ "@graph": [
        { "@type": "Organization", "@id": abs("/#organisation"), name: site.name, url: abs("/"), logo: abs("/marke/icon-512.png"), ...(site.operator.email && { email: site.operator.email }) },
        { "@type": "WebSite", "@id": abs("/#website"), name: site.name, url: abs("/"), inLanguage: "de-DE", publisher: { "@id": abs("/#organisation") } },
      ] }} />
      <CheckTool
        urlCheck={site.features.urlCheck} pageSpeed={site.features.pageSpeed}
        intro={<>
          <p className="marke-zeile leise">SEO · KI-Suche · Webdesign</p>
          <h1>Wie gut <span className="akzent">findet</span> man Ihre Website?</h1>
          <p className="vor">Prüfen Sie kostenlos eine Seite. Sie sehen, was funktioniert, wo Hürden liegen und was Sie zuerst verbessern können.</p>
        </>}
      >
        {ulbrich.released && (
          <div className="beleg-zeile"><div className="w"><Link href={ulbrich.path}><span className="leise">{ulbrich.name}</span><strong>Von {ulbrich.metrics.clicks[0]} auf {ulbrich.metrics.clicks[1]} Google-Klicks</strong><span className="pf">Fallstudie ansehen →</span></Link></div></div>
        )}
      </CheckTool>

      <section className="sek hell" aria-labelledby="vorschau-titel"><div className="w">
        <div className="kopf"><h2 id="vorschau-titel">Zwei Zeilen entscheiden, ob jemand klickt</h2><p className="vor leise">Schalten Sie um. Derselbe Betrieb, dasselbe Angebot, ein anderer Eindruck im Suchergebnis.</p></div>
        <SnippetCompare />
      </div></section>

      <section className="sek papier" aria-labelledby="leistungen-titel"><div className="w">
        <div className="kopf"><h2 id="leistungen-titel">Was wir für Sie tun können</h2><TaxNote /></div>
        <div className="zeilen">
          {offerList.map((o) => (
            <details key={o.key} name="leistung" open={o.key === "bestand"}>
              <summary><span className="nr">{o.nr}</span><h3 className="ti">{o.short}</h3><span className="pr"><Price o={o} /></span><span className="plus" aria-hidden="true" /></summary>
              <div className="inhalt">
                <div className="stapel">
                  <p className="vor">{o.summary}</p>
                  <ul className="liste">{o.limits.map((l) => <li key={l}>{l}</li>)}</ul>
                  <p className="reihe" style={{ marginTop: "1.8rem" }}><Link className="knopf" href={`/projektanfrage/?leistung=${o.key}`}>{o.action}</Link><Link className="pfeil-link" href={o.path}>Leistung im Detail</Link></p>
                </div>
                {probe[o.key]}
              </div>
            </details>
          ))}
        </div>
      </div></section>

      <CaseTeaser />

      <section className="sek dunkel" aria-labelledby="ablauf-titel"><div className="w">
        <div className="kopf"><h2 id="ablauf-titel">So läuft ein Projekt ab</h2><p className="vor leise">{site.trustLine}</p></div>
        <div className="zweiteilig">
          <ol className="ablauf">
            <li><h3>Kostenlos prüfen</h3><p className="leise">Sie prüfen eine Seite selbst. Danach wissen Sie, ob sich ein Gespräch lohnt.</p></li>
            <li><h3>Umfang und Preis festlegen</h3><p className="leise">Wir sehen uns System und Seitenzahl an. Sie erhalten ein Angebot mit festem Preis.</p></li>
            <li><h3>Zugänge einladen</h3><p className="leise">Sie laden uns in CMS, Hosting und Search Console ein. Passwörter brauchen wir nicht.</p></li>
            <li><h3>Umsetzen und abnehmen</h3><p className="leise">Wir sichern den alten Stand, arbeiten in einer Testumgebung und halten jede Änderung fest. Online geht es nach Ihrer Freigabe.</p></li>
            <li><h3>Nach 30 Tagen auswerten</h3><p className="leise">Sie erhalten einen Bericht mit Zahlen, Unsicherheiten und nächsten Schritten. Ein Abo entsteht dadurch nicht.</p></li>
          </ol>
          <div className="stapel haft"><ChangeLog /><p className="reihe"><Link className="pfeil-link" href="/preise/">Preise und Leistungsgrenzen <span aria-hidden="true">→</span></Link><Link className="pfeil-link" href="/arbeitsweise/">Arbeitsweise im Detail <span aria-hidden="true">→</span></Link></p></div>
        </div>
      </div></section>

      <section className="sek hell" aria-labelledby="wissen-titel"><div className="w">
        <div className="kopf"><h2 id="wissen-titel">Lieber selbst anfangen?</h2><p className="vor leise">Drei Beiträge, jeweils mit einer Aufgabe, die Sie heute erledigen können.</p></div>
        <ul className="beitraege">{reading.map(([art, h, t, x]) => <li key={h}><Link href={h}><span className="art">{art}</span><h3>{t}</h3><p className="leise">{x}</p></Link></li>)}</ul>
        <p style={{ marginTop: "1.5rem" }}><Link className="pfeil-link" href="/wissen/">Alle Themen durchsuchen <span aria-hidden="true">→</span></Link></p>
      </div></section>

      <section className="sek papier" aria-labelledby="faq-titel"><div className="w zweiteilig">
        <h2 id="faq-titel">Fragen, die oft zuerst kommen</h2>
        <Faq items={[
          { q: "Wie viel Arbeit habe ich damit?", a: <p>Sie laden uns in Ihre Systeme ein, beantworten Fragen zu Ihrem Angebot und geben das Ergebnis frei. Texte und Technik übernehmen wir. Je genauer Sie Ihre häufigsten Kundenfragen kennen, desto schneller geht es.</p> },
          { q: "Wann sehe ich eine Veränderung?", a: <p>Google muss geänderte Seiten zuerst neu abrufen und bewerten. Das kann Tage oder Monate dauern. Wir messen vor Beginn und 30 Tage nach Abschluss. Eine bestimmte Position sagen wir nicht zu. <Link href="/wissen/wie-lange-dauert-seo/">Mehr zur Dauer</Link></p> },
          { q: "Empfiehlt mich danach auch ChatGPT?", a: <p>Das kann niemand zusagen. Wir sorgen dafür, dass wichtige Angaben klar im Text stehen, abrufbar sind und sich nicht widersprechen. Ob ein KI-System Sie nennt, prüfen wir mit Stichproben. <Link href="/wissen/ki-suche/">So funktioniert KI-Suche</Link></p> },
          { q: "Was passiert mit meinen Daten?", a: <p>Den Bericht des SEO-Checks speichern wir nicht. Bei einer Anfrage speichern wir nur, was Sie absenden. Zugänge laufen über Einladungen, die Sie jederzeit zurücknehmen können. <Link href="/datenschutz/">Datenschutz</Link></p> },
        ]} />
      </div></section>

      <ClosingCheck />
    </>
  );
}
