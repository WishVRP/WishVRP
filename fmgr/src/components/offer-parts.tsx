import Link from "next/link";
import { Price, TaxNote } from "./sections";
import { abs, site } from "@/config/site";
import type { Offer } from "@/config/offers";
import { JsonLd } from "@/lib/seo";
export const OfferHeadActions = ({ o }: { o: Offer }) => <><p className="betrag-z" style={{ marginTop: "1.8rem" }}><Price o={o} /></p><p className="reihe"><Link className="knopf" href={`/projektanfrage/?leistung=${o.key}`}>{o.action}</Link></p></>;
export function Scope({ o, id = "umfang" }: { o: Offer; id?: string }) {
  return (
    <section className="sek papier" aria-labelledby={id}><div className="w">
      <div className="kopf"><h2 id={id}>Das ist enthalten</h2></div>
      <div className="umfang">
        <div className="umfang-liste">{o.includes.map((g) => <div key={g.title}><h3>{g.title}</h3><ul className="liste">{g.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
        <aside className="stapel"><h3>Rahmen</h3><ul className="liste">{o.limits.map((x) => <li key={x}>{x}</li>)}</ul><h3 style={{ marginTop: "2rem" }}>Nicht enthalten</h3><ul className="liste nein">{o.excludes.map((x) => <li key={x}>{x}</li>)}</ul><TaxNote /></aside>
      </div>
    </div></section>
  );
}
export const ServiceLd = ({ o }: { o: Offer }) => <JsonLd data={{ "@type": "Service", name: o.name, description: o.summary, url: abs(o.path), provider: { "@type": "Organization", "@id": abs("/#organisation"), name: site.name }, ...(site.approvals.prices && { offers: { "@type": "Offer", price: (o.regularCents / 100).toFixed(2), priceCurrency: "EUR" } }) }} />;
