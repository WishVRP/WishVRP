import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import desk from "@/assets/ulbrich-desktop.jpg";
import mob from "@/assets/ulbrich-mobil.jpg";
import { ulbrich } from "@/config/case-ulbrich";
import { priceLabel, promo, promoApplies, type Offer } from "@/config/offers";
import { taxNote } from "@/config/site";
import { Breadcrumbs, type Crumb } from "@/lib/seo";
import { Bars } from "./case-bars";
import { MiniCheck } from "./check/mini-check";

export function PageHead({ crumbs, title, intro, children }: { crumbs: Crumb[]; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="seitenkopf dunkel"><div className="w">
      <Breadcrumbs items={crumbs} />
      <h1>{title}</h1>
      {intro && <p className="vor">{intro}</p>}
      {children}
    </div></section>
  );
}

export function Price({ o }: { o: Offer }) {
  const intro = promoApplies(o.key);
  return (
    <>
      {priceLabel(o, intro ? o.introCents : o.regularCents)}
      {intro && <span className="klein"> Einführungspreis für die ersten {promo.maxCustomers} Kunden{o.key === "betreuung" ? `, gilt ${promo.monthlyDurationMonths} Monate, danach ${priceLabel(o)}` : `. Regulärer Preis: ${priceLabel(o)}`}</span>}
    </>
  );
}
export const TaxNote = () => <p className="leise klein">{taxNote}</p>;

export function Devices() {
  return (
    <figure className="arbeitsprobe">
      <div className="geraete">
        <div className="desk"><Image src={desk} alt="Startseite der Messermanufaktur Ulbrich am Desktop: Damastmesser und die Überschrift „Schmiedekurse und handgeschmiedete Messer“" sizes="(min-width: 62rem) 45vw, 92vw" /></div>
        <div className="mob"><Image src={mob} alt="Dieselbe Website auf dem Smartphone" sizes="(min-width: 62rem) 10vw, 20vw" /></div>
      </div>
      <figcaption>Website der Messermanufaktur Ulbrich, Ansicht vom 28. Dezember 2026</figcaption>
    </figure>
  );
}

export function CaseTeaser() {
  if (!ulbrich.released) return null;
  const m = ulbrich.metrics;
  return (
    <section className="sek stahl" aria-labelledby="fall-titel"><div className="w projekt">
      <div className="stapel">
        <h2 id="fall-titel">Von {m.clicks[0]} auf {m.clicks[1]} Google-Klicks</h2>
        <p className="vor">Bei der {ulbrich.name} haben wir die Website neu gebaut, Suchseiten ergänzt und Inhalte für KI-Suchen aufbereitet.</p>
        <Bars title="Google-Klicks in 28 Tagen" before={m.clicks[0]} after={m.clicks[1]} labels={[ulbrich.before.label, ulbrich.after.label]} />
        <p className="leise klein">Quelle: {ulbrich.source}. Weihnachtszeit und Markensuchen können mitgewirkt haben. Der Anteil einzelner Maßnahmen lässt sich nicht beziffern.</p>
        <p><Link className="pfeil-link" href={ulbrich.path}>Fallstudie ansehen <span aria-hidden="true">→</span></Link></p>
      </div>
      <Devices />
    </div></section>
  );
}

export function ClosingCheck({ title = "Sehen Sie nach, wie Ihre Seite abschneidet", text = "Eine Seite, rund 20 Kriterien, ohne Anmeldung.", id }: { title?: string; text?: string; id?: string }) {
  return (
    <section className="sek lime abschluss"><div className="w raster">
      <div className="stapel"><h2>{title}</h2><p className="vor">{text}</p></div>
      <div className="stapel"><MiniCheck id={id ?? "abschluss-url"} /><p>Oder direkt: <Link href="/projektanfrage/"><strong>Projekt anfragen</strong></Link></p></div>
    </div></section>
  );
}

export type Change = { when: string; where: string; before?: string; after: string; why: string };
export const sampleLog: Change[] = [
  { when: "Tag 4", where: "Kursseite, Seitentitel", before: "Willkommen", after: "Schmiedekurs zu zweit – Ablauf, Termine und Preis", why: "Der alte Titel nannte kein Angebot." },
  { when: "Tag 4", where: "Kursseite, erster Absatz", after: "Dauer, Preis und Teilnehmerzahl stehen jetzt in den ersten zwei Sätzen", why: "Diese drei Fragen kamen laut Betrieb am häufigsten am Telefon." },
  { when: "Tag 6", where: "/kurse-alt/", before: "Fehlerseite 404", after: "Weiterleitung 301 auf /kurse/", why: "Andere Websites verlinken noch auf die alte Adresse." },
];
export function ChangeLog({ items = sampleLog, demo = true }: { items?: Change[]; demo?: boolean }) {
  return (
    <div className="protokoll">
      <h3>Änderungsprotokoll</h3>
      {demo && <p className="leise klein">Beispielansicht mit erfundenem Betrieb</p>}
      {items.map((c, i) => (
        <div className="eintrag" key={i}>
          <p className="klein leise">{c.when} · {c.where}</p>
          <p>{c.before && <><del>{c.before}</del> <span aria-hidden="true">→ </span></>}<ins>{c.after}</ins></p>
          <p className="klein">{c.why}</p>
        </div>
      ))}
    </div>
  );
}

export function Faq({ items }: { items: { q: string; a: ReactNode }[] }) {
  return <div className="faq">{items.map((f) => <details key={f.q}><summary>{f.q}</summary><div>{f.a}</div></details>)}</div>;
}
