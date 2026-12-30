import Link from "next/link";
import { Icon2 } from "@/components/ui/icons2";
import { heroVarianten, type HeroKey } from "@/config/hero";
import { einsetzen, type Katalog } from "@/config/katalog";
import { Schau } from "./schau";

const vorteile = [["preis", "Transparente Festpreise"], ["vertrag", "Keine verpflichtende monatliche Betreuung"], ["person", "Persönlicher Ansprechpartner"], ["hilfe", "Optionaler Support"]] as const;

/** Startbereich. Die Überschrift kommt aus config/hero.ts, data-variante macht einen späteren Vergleich auswertbar. */
export function Hero({ k, variante }: { k: Katalog; variante: HeroKey }) {
  const v = heroVarianten[variante];
  return (
    <section className="start dunkel hero" data-variante={variante}><div className="w start-gitter">
      <div className="start-text">
        <h1><span>{v.zeile}</span> <span className="akzent">{v.akzent}</span></h1>
        <p className="vor">{v.text}</p>
        <p className="anker">{einsetzen(k, v.anker)}</p>
        <p className="reihe"><Link className="knopf" href="/website-planen/">Meine Website planen</Link><Link className="knopf zweit" href="/seo-check/">Website kostenlos prüfen</Link></p>
        <ul className="vorteile">{vorteile.map(([i, x]) => <li key={x}><Icon2 name={i} />{x}</li>)}</ul>
      </div>
      <Schau />
    </div></section>
  );
}
