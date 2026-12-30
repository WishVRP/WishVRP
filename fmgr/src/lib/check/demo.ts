import { evaluate } from "./engine";
/** Erfundene Seite für den Beispielbericht. Domain und Betrieb gibt es nicht. */
const html = `<!doctype html><html><head><title>Willkommen</title><meta name="viewport" content="width=device-width, initial-scale=1">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Musterschmiede"}</script></head><body>
<header><a href="/">Musterschmiede</a><a href="/kurse/">Kurse</a><a href="/kontakt/">Kontakt</a><a href="/impressum/">Impressum</a></header>
<h1>Schmieden lernen in kleiner Runde</h1><p>In unserer Werkstatt schmieden Sie an einem Tag Ihr eigenes Messer. Wir zeigen Ihnen, wie Sie das Feuer führen, den Stahl formen und die Klinge schleifen. Sie arbeiten zu zweit an einem Amboss. Werkzeug, Material und Schutzkleidung liegen bereit. Vorkenntnisse brauchen Sie nicht. Am Ende des Tages nehmen Sie Ihr fertiges Messer mit nach Hause.</p>
<h2>Ablauf</h2><p>Wir beginnen um neun Uhr mit einer Einweisung. Danach schmieden Sie die Klinge. Nach der Mittagspause härten und schleifen wir gemeinsam. Gegen siebzehn Uhr bauen Sie den Griff an. Bitte bringen Sie feste Schuhe und Kleidung aus Baumwolle mit. Getränke und ein Mittagessen gehören dazu.</p>
<img src="amboss.jpg" width="800" height="600"><img src="esse.jpg" width="800" height="600"><img src="linie.svg" alt="" width="20" height="20">
<h2>Termine</h2><p>Der Kurs findet an jedem ersten Samstag im Monat statt.</p><a href="/termine/">hier</a><a href="/gutschein/">mehr</a></body></html>`;

export const demoReport = () =>
  evaluate(html, { mode: "demo", shownUrl: "https://musterschmiede.example/", status: 200, https: true, redirects: 0, xRobots: "", antwortMs: 620, robots: { found: true, googlebot: true, oaiSearch: true, perplexity: true } }, new Date("2026-12-28T10:00:00Z"), {
    seiten: [{ pfad: "/", titel: "Willkommen", beschreibung: false, h1: true, noindex: false }, { pfad: "/kurse/", titel: "Kurse – Musterschmiede", beschreibung: true, h1: true, noindex: false }, { pfad: "/termine/", titel: "Willkommen", beschreibung: false, h1: false, noindex: false }, { pfad: "/kontakt/", titel: "Kontakt – Musterschmiede", beschreibung: false, h1: true, noindex: false }],
    sitemap: "gefunden", links: { geprueft: 9, defekt: [{ pfad: "/gutschein/", status: 404 }] }, groesse: { zahl: 14, basis: "sitemap", sicher: true, ausgeschlossen: 2 }, unvollstaendig: false,
  });
