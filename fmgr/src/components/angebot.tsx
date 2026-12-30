import Link from "next/link";
import type { ReactNode } from "react";
import { euro, NACHTRAG, paketKeys, type Katalog, type Leistung, type PaketKey } from "@/config/katalog";
import { abs, site } from "@/config/site";
import { JsonLd } from "@/lib/seo";
import { TaxNote } from "./sections";

export const anfragePfad = (key: string) => (key === "seo" ? "/projektanfrage/?leistung=seo" : `/website-planen/?paket=${key}`);
export const Preis = ({ l }: { l: Pick<Leistung, "cents"> }) => <p className="preis"><strong>{euro(l.cents)}</strong> <span>einmalig</span></p>;

const kern: Record<PaketKey, (l: Leistung) => string[]> = {
  onepager: (l) => [`Eine Seite mit bis zu ${l.bereiche} Bereichen`, "Design in Ihren Farben, mit Ihrem Logo", "Kontaktformular, Telefon- und E-Mail-Links", "SEO- und GEO-Grundlagen", `${l.korrekturen} Korrekturrunde`],
  business: (l) => [`Bis zu ${l.seiten} Inhaltsseiten`, "Individuell angepasstes Design", "Texterstellung im vereinbarten Umfang", "Galerie, FAQ und Kontaktformular", "SEO- und GEO-Grundlagen, schnelle Ladezeit", `${l.korrekturen} Korrekturrunden und Einweisung`],
  premium: (l) => [`Bis zu ${l.seiten} Inhaltsseiten`, "Individuelles, hochwertiges Design", "Leistungsseiten für Ihre Branche", "Eigene Anfrageformulare", "Erweiterte SEO- und GEO-Grundlagen", `${l.korrekturen} Korrekturrunden und Dokumentation`],
};
/** Die drei Website-Pakete als Karten. Nichts ist vorausgewählt, „Empfehlung“ ist unsere Einschätzung. */
export function Pakete({ k, mitIndividuell = true, ebene = "h3" }: { k: Katalog; mitIndividuell?: boolean; ebene?: "h2" | "h3" }) {
  const H = ebene;
  return (
    <>
      <div className="pakete">
        {paketKeys.map((x) => { const l = k.leistungen[x]; return (
          <article key={x} className={`paket${l.empfehlung ? " empf" : ""}`}>
            {l.empfehlung && <p className="flagge">Unsere Empfehlung</p>}
            <H>{l.name}</H><p className="leise">{l.fuer}</p><Preis l={l} />
            <ul className="haken">{kern[x](l).map((p) => <li key={p}>{p}</li>)}</ul>
            <p className="unten"><Link className={`knopf${l.empfehlung ? "" : " zweit"}`} href={anfragePfad(x)}>{l.aktion}</Link><Link className="pfeil-link" href={l.path === "/webdesign/" ? "/webdesign/#premium" : l.path}>Umfang im Detail<span className="vh"> – {l.name}</span></Link></p>
          </article>); })}
      </div>
      {mitIndividuell && <div className="paket quer"><div><H>{k.individuell.name}</H><p className="leise">{k.individuell.nutzen}</p></div><p className="klein leise">{k.individuell.faelle.join(" · ")}</p><Link className="knopf zweit" href="/website-planen/?paket=individuell">Projekt beschreiben</Link></div>}
    </>
  );
}
export function SeoAngebot({ k, ebene = "h2" }: { k: Katalog; ebene?: "h2" | "h3" }) {
  const l = k.leistungen.seo, H = ebene;
  return (
    <div className="seo-angebot dunkel">
      <div className="stapel"><p className="marke-zeile akzent">{l.name}</p><H>Ihre komplette Website optimiert. Einmalig {euro(l.cents)}.</H><p className="leise">{l.nutzen}</p><p className="reihe"><Link className="knopf" href={anfragePfad("seo")}>{l.aktion}</Link><Link className="pfeil-link" href={l.path}>Umfang ansehen</Link></p></div>
      <ul className="haken"><li>SEO und GEO inklusive</li><li>Transparenter Festpreis bis {l.seiten} Seiten</li><li>Keine verpflichtende Folgebetreuung</li><li>Verständliche Abschlussdokumentation</li><li>Persönlicher Ansprechpartner</li></ul>
    </div>
  );
}
export const Fremdkosten = () => <div className="stapel"><TaxNote /><p className="leise klein">{NACHTRAG} sind nicht enthalten. Die Verträge laufen auf Ihren Namen, die Kosten nennen wir vor dem Auftrag.</p></div>;

export function Umfang({ l, id = "umfang", titel = "Das ist enthalten" }: { l: Leistung; id?: string; titel?: string }) {
  return (
    <section className="sek papier" id={id} aria-labelledby={`${id}-t`}><div className="w">
      <div className="kopf"><h2 id={`${id}-t`}>{titel}</h2></div>
      <div className="umfang">
        <div className="umfang-liste">{l.umfang.map((g) => <div key={g.titel}><h3>{g.titel}</h3><ul className="haken">{g.punkte.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
        <aside className="stapel"><h3>Rahmen</h3><ul className="liste">{l.grenzen.map((x) => <li key={x}>{x}</li>)}</ul><h3>Das liefern Sie</h3><ul className="liste">{l.kunde.map((x) => <li key={x}>{x}</li>)}</ul><h3>Nicht enthalten</h3><ul className="liste nein">{l.nicht.map((x) => <li key={x}>{x}</li>)}</ul></aside>
      </div>
      <div className="fremd"><Fremdkosten /></div>
    </div></section>
  );
}
export function LeistungLd({ l, path = l.path, name = l.name, text = l.nutzen }: { l: Leistung; path?: string; name?: string; text?: string }): ReactNode {
  return <JsonLd data={{ "@type": "Service", name, description: text, url: abs(path), provider: { "@type": "Organization", "@id": abs("/#organisation"), name: site.name }, ...(site.approvals.prices && { offers: { "@type": "Offer", price: (l.cents / 100).toFixed(2), priceCurrency: "EUR" } }) }} />;
}
const reihen: [string, (l: Leistung) => string][] = [
  ["Inhaltsseiten", (l) => (l.seiten === 1 ? `1 Seite, bis zu ${l.bereiche} Bereiche` : `bis zu ${l.seiten}`)],
  ["Design", (l) => ({ onepager: "Vorlage, an Ihre Farben angepasst", business: "individuell angepasst", premium: "individuell und hochwertig" })[l.key as PaketKey]],
  ["Texte", (l) => (l.key === "onepager" ? "liefern Sie" : "wir schreiben im vereinbarten Umfang")],
  ["Formulare", (l) => ({ onepager: "Kontaktformular", business: "Kontaktformular", premium: "individuelle Anfrageformulare" })[l.key as PaketKey]],
  ["Galerie und FAQ", (l) => ({ onepager: "innerhalb der Bereiche", business: "ja", premium: "ja, hochwertige Galerien" })[l.key as PaketKey]],
  ["SEO und GEO", (l) => (l.key === "premium" ? "erweiterte Grundlagen, strukturierte Daten" : "Grundlagen")],
  ["Korrekturrunden", (l) => String(l.korrekturen)],
  ["Einweisung", (l) => ({ onepager: "Übergabe", business: "kurze Einweisung", premium: "Einweisung und Dokumentation" })[l.key as PaketKey]],
];
export function PaketVergleich({ k }: { k: Katalog }) {
  return (
    <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Pakete im Vergleich"><table className="tab breit4 paket-tab">
      <thead><tr><th scope="col"><span className="vh">Merkmal</span></th>{paketKeys.map((x) => <th scope="col" key={x}>{k.leistungen[x].name}<br /><b>{euro(k.leistungen[x].cents)}</b></th>)}</tr></thead>
      <tbody>{reihen.map(([n, f]) => <tr key={n}><th scope="row">{n}</th>{paketKeys.map((x) => <td key={x}>{f(k.leistungen[x])}</td>)}</tr>)}
        <tr><th scope="row">Nächster Schritt</th>{paketKeys.map((x) => <td key={x}><Link href={anfragePfad(x)}>{k.leistungen[x].aktion}</Link></td>)}</tr></tbody>
    </table></div>
  );
}
