"use client";
import { useState } from "react";
import { change, num, ulbrich as u } from "@/config/case-ulbrich";
const m = u.metrics, zeiten = [u.before, u.after];
type Reihe = { key: string; knopf: string; titel: string; werte: readonly [number, number]; teil?: { name: string; werte: readonly [number, number] }; satz: string };
const reihen: Reihe[] = [
  { key: "klicks", knopf: "Alle Klicks", titel: "Google-Klicks", werte: m.clicks, satz: "Alle Klicks aus der Google-Suche auf die Website." },
  { key: "mobil", knopf: "Davon mobil", titel: "Google-Klicks", werte: m.clicks, teil: { name: "mobil", werte: m.mobileClicks }, satz: "Der farbige Teil kam von Smartphones. Er ist in der Gesamtzahl enthalten." },
  { key: "ki", knopf: "Davon KI-Suche", titel: "Google-Klicks", werte: m.clicks, teil: { name: "aus KI-Funktionen von Google", werte: m.aiClicks }, satz: "Der farbige Teil kam aus generativen Suchfunktionen von Google. Er ist in der Gesamtzahl enthalten." },
  { key: "impressionen", knopf: "Impressionen", titel: "Impressionen", werte: m.impressions, satz: "So oft lieferte Google ein Ergebnis der Website aus." },
];
/** Säulen beginnen bei null. Alle Werte stehen auch als Text da, Überfahren ist nur eine Zugabe. */
export function Entwicklung() {
  const [k, setK] = useState(0), [an, setAn] = useState(1), r = reihen[k], max = Math.max(...r.werte), stufe = max > 1000 ? 2000 : 100, oben = Math.ceil(max / stufe) * stufe, t = r.teil;
  const plus = r.werte[1] - r.werte[0], w = r.werte[an], tw = t?.werte[an];
  return (
    <figure className="entwicklung">
      <div className="umschalter" role="group" aria-label="Kennzahl wählen">{reihen.map((x, i) => <button key={x.key} type="button" aria-pressed={i === k} onClick={() => setK(i)}>{x.knopf}</button>)}</div>
      <div className="saeulen" style={{ "--oben": oben } as React.CSSProperties}>
        <div className="linien" aria-hidden="true">{Array.from({ length: oben / stufe + 1 }, (_, i) => oben - i * stufe).filter((v, i) => oben / stufe <= 5 || i % 2 === 0).map((v) => <span key={v} style={{ bottom: `${(v / oben) * 100}%` }}>{num(v)}</span>)}</div>
        {zeiten.map((z, i) => (
          <button key={z.label} type="button" className="saeule" aria-pressed={an === i} onMouseEnter={() => setAn(i)} onFocus={() => setAn(i)} onClick={() => setAn(i)} aria-label={`${z.label}: ${num(r.werte[i])} ${r.titel}${t ? `, davon ${num(t.werte[i])} ${t.name}` : ""}`}>
            <span className="turm"><span className={`voll${t ? " matt" : ""}${i ? " neu" : ""}`} style={{ height: `${(r.werte[i] / oben) * 100}%` }}><b>{num(r.werte[i])}</b>{t && <span className="teil" style={{ height: `${(t.werte[i] / r.werte[i]) * 100}%` }}><b>{num(t.werte[i])}</b></span>}</span></span>
            <span className="zeit">{z.short}</span>
          </button>
        ))}
      </div>
      <figcaption>
        <p className="detail" aria-live="polite"><strong>{zeiten[an].label}</strong><br />{num(w)} {r.titel}{tw !== undefined && <>, davon {num(tw)} {t!.name} ({Math.round((tw / w) * 100)} %)</>}. Das sind im Schnitt {num(Math.round(w / 28))} am Tag.</p>
        <p className="leise">{t ? <>Zuwachs {t.name}: +{num(t.werte[1] - t.werte[0])} ({change(...t.werte)}).</> : <>Zuwachs: +{num(plus)} ({change(...r.werte)}).</>} {r.satz}</p>
      </figcaption>
    </figure>
  );
}
