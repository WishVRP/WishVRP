"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { melden } from "../melden";
/** Umschalter für einige Designkonzepte auf der Startseite. Bilder kommen fertig vom Server. */
export function DesignSchau({ items }: { items: { slug: string; branche: string; name: string; stil: string; idee: string; bild: ReactNode }[] }) {
  const [i, setI] = useState(0), x = items[i];
  return (
    <div className="d-schau">
      <div className="chips" role="group" aria-label="Branche wählen">{items.map((d, n) => <button key={d.slug} type="button" aria-pressed={n === i} onClick={() => { setI(n); melden("design_offen"); }}>{d.branche}</button>)}</div>
      <div className="d-schau-gitter">
        {items.map((d, n) => <div key={d.slug} hidden={n !== i}>{d.bild}</div>)}
        <div className="stapel" aria-live="polite"><p className="demo-chip">Designkonzept, erfundener Betrieb</p><h3>{x.name}</h3><p className="leise">{x.stil}</p><p>{x.idee}</p><p className="reihe"><Link className="knopf" href={`/website-planen/?design=${x.slug}`}>So eine Website möchte ich</Link></p><p><Link className="pfeil-link" href="/webdesign/beispiele/">Alle 20 Konzepte ansehen <span aria-hidden="true">→</span></Link></p></div>
      </div>
    </div>
  );
}
