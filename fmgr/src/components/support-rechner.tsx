"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { euro, supportEnde, supportPreis, type Support } from "@/config/katalog";

const monate = (n: number) => `${n} ${n === 1 ? "Monat" : "Monate"}`;
const heuteIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
/** Rechnet mit derselben Funktion wie Server und Angebot. Startet ohne Auswahl, damit nichts Kostenpflichtiges voreingestellt ist. */
export function SupportRechner({ s, wert, aendern, ziel = "/support/anfragen/" }: { s: Support; wert?: number; aendern?: (n: number) => void; ziel?: string | null }) {
  const [eigen, setEigen] = useState(0), [start, setStart] = useState(""), id = useId();
  const m = wert ?? eigen, set = (n: number) => { const x = Math.max(0, Math.min(s.maxMonate, n)); setEigen(x); aendern?.(x); };
  // Datum erst im Browser setzen, sonst stünde der Tag des Seitenbaus im HTML.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- einmalig nach dem ersten Aufbau
  useEffect(() => { setStart(heuteIso()); }, []);
  const p = m ? supportPreis(s, m) : null, alle = Array.from({ length: s.maxMonate }, (_, i) => supportPreis(s, i + 1)), hoch = Math.max(...alle.map((x) => x.gesamtCents));
  const d = start ? new Date(`${start}T00:00:00Z`) : null, ende = p && d && !Number.isNaN(d.getTime()) ? supportEnde(d, m).toLocaleDateString("de-DE", { dateStyle: "long", timeZone: "UTC" }) : null;
  return (
    <div className="rechner">
      <div className="r-wahl">
        <div className="r-kopf"><label htmlFor={id}>Laufzeit</label><output htmlFor={id}>{m ? monate(m) : "Noch keine gewählt"}</output></div>
        <div className="r-schieber">
          <button type="button" aria-label="Einen Monat weniger" disabled={m === 0} onClick={() => set(m - 1)}>−</button>
          <input id={id} type="range" min={0} max={s.maxMonate} value={m} onChange={(e) => set(Number(e.target.value))} aria-valuetext={p ? `${monate(m)}, ${euro(p.monatCents, true)} pro Monat, zusammen ${euro(p.gesamtCents, true)}` : "Kein Support gewählt"} />
          <button type="button" aria-label="Einen Monat mehr" disabled={m === s.maxMonate} onClick={() => set(m + 1)}>+</button>
        </div>
        <div className="r-balken" role="group" aria-label="Laufzeit direkt wählen">
          {alle.map((x) => <button key={x.monate} type="button" aria-pressed={m === x.monate} data-stufe={x.prozent || undefined} onClick={() => set(m === x.monate ? 0 : x.monate)} aria-label={`${monate(x.monate)}, zusammen ${euro(x.gesamtCents, true)}`}><i aria-hidden="true"><b style={{ height: `${(x.gesamtCents / hoch) * 100}%` }} /></i><span aria-hidden="true">{x.monate}</span></button>)}
        </div>
        <p className="klein leise">Balkenhöhe: Gesamtpreis. Ab {s.stufen[0].ab} Monaten {s.stufen[0].prozent}&nbsp;% Rabatt, bei {s.stufen.at(-1)!.ab} Monaten {s.stufen.at(-1)!.prozent}&nbsp;%.</p>
      </div>
      <div className="r-preis" aria-live="polite">
        {p ? <>
          <p className="preis"><strong>{euro(p.monatCents, true)}</strong> <span>pro Monat</span></p>
          <dl>
            <div><dt>Zusammen für {monate(m)}</dt><dd>{euro(p.gesamtCents, true)}</dd></div>
            {p.prozent > 0 && <div><dt>Rabatt</dt><dd>{p.prozent} %</dd></div>}
            {p.ersparnisCents > 0 && <div><dt>Ersparnis gegenüber dem Einzelpreis</dt><dd>{euro(p.ersparnisCents, true)}</dd></div>}
            <div><dt>Umfang</dt><dd>bis zu {s.minuten} Minuten je Monat</dd></div>
            {ende && <div><dt>Endet voraussichtlich</dt><dd>{ende}</dd></div>}
          </dl>
          {p.guenstiger && <p className="tipp">{monate(p.guenstiger.monate)} kosten zusammen {euro(p.guenstiger.gesamtCents, true)}. Das sind {euro(p.guenstiger.wenigerCents, true)} weniger. <button type="button" onClick={() => set(p.guenstiger!.monate)}>{monate(p.guenstiger.monate)} wählen</button></p>}
          <div className="feld"><label htmlFor={`${id}b`}>Gewünschter Beginn</label><input id={`${id}b`} className="eingabe" type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          <p className="klein leise">Monatliche Abrechnung. Endet von selbst, ohne Kündigung.</p>
        </> : <><p className="preis"><strong>ab {euro(Math.min(...alle.map((x) => x.monatCents)), true)}</strong> <span>pro Monat</span></p><p className="leise">Wählen Sie eine Laufzeit. Sie sehen dann Monatspreis, Gesamtpreis und Ablaufdatum. Support ist freiwillig.</p></>}
        {ziel && <p><Link className={`knopf${p ? "" : " zweit"}`} href={p ? `${ziel}?monate=${m}` : ziel}>{p ? `Support für ${monate(m)} anfragen` : "Support anfragen"}</Link></p>}
      </div>
    </div>
  );
}
export function SupportTabelle({ s }: { s: Support }) {
  return <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Alle Laufzeiten"><table className="tab eng"><thead><tr><th scope="col">Laufzeit</th><th scope="col" className="z">Pro Monat</th><th scope="col" className="z">Rabatt</th><th scope="col" className="z">Zusammen</th></tr></thead><tbody>{Array.from({ length: s.maxMonate }, (_, i) => supportPreis(s, i + 1)).map((p) => <tr key={p.monate}><th scope="row">{monate(p.monate)}</th><td className="z">{euro(p.monatCents, true)}</td><td className="z">{p.prozent ? `${p.prozent} %` : "–"}</td><td className="z"><strong>{euro(p.gesamtCents, true)}</strong></td></tr>)}</tbody></table></div>;
}
