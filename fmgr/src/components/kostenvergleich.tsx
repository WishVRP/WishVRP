"use client";
import Link from "next/link";
import { useState } from "react";
import { euro, leistungKeys, supportPreis, type Katalog, type LeistungKey } from "@/config/katalog";
import { abMonat, inCent, vergleiche, zeitraeume, type Eingabe, type Zeitraum } from "@/lib/kostenvergleich";

const BEISPIEL = { monat: "80", einrichtung: "0", extern: "10" };
type Feld = keyof typeof BEISPIEL;

export function Kostenvergleich({ k, vorwahl = "business", ebene: H = "h2" }: { k: Pick<Katalog, "leistungen" | "support">; vorwahl?: LeistungKey; ebene?: "h2" | "h3" }) {
  const [t, setT] = useState(BEISPIEL), [z, setZ] = useState<Zeitraum>(24), [paket, setPaket] = useState<LeistungKey>(vorwahl), [monate, setMonate] = useState(0), [drin, setDrin] = useState(true), [eigen, setEigen] = useState(false);
  const roh = { monat: inCent(t.monat), einrichtung: inCent(t.einrichtung), extern: inCent(t.extern) };
  const e: Eingabe = { monatCents: roh.monat ?? 0, einrichtungCents: roh.einrichtung ?? 0, externCents: roh.extern ?? 0, paketCents: k.leistungen[paket].cents, supportMonate: monate, externEnthalten: drin };
  const v = vergleiche(k.support, e, z), alle = zeitraeume.map((m) => ({ m, v: vergleiche(k.support, e, m) })), max = Math.max(1, ...alle.flatMap((x) => [x.v.bisher.summe, x.v.fmgr.summe])), ab = abMonat(k.support, e);
  const h = (c: number) => ({ height: `${(c / max) * 100}%` });
  const geld = (f: Feld, label: string, hilfe: string) => <div className="feld"><label htmlFor={`kv-${f}`}>{label}</label><div className="geldfeld"><input id={`kv-${f}`} className="eingabe" inputMode="decimal" autoComplete="off" value={t[f]} aria-invalid={roh[f] === null} aria-describedby={`kv-${f}-h`} onChange={(x) => { setT({ ...t, [f]: x.target.value }); setEigen(true); }} /><span aria-hidden="true">€</span></div><p className={roh[f] === null ? "feld-fehler" : "hilfe"} id={`kv-${f}-h`}>{roh[f] === null ? "Bitte einen Betrag von 0 bis 100.000 Euro eingeben." : hilfe}</p></div>;
  const seo = paket === "seo", weniger = v.differenz > 0, gleich = v.differenz === 0;
  return (
    <section className="sek hell" id="kostenvergleich" aria-labelledby="kv-titel"><div className="w">
      <div className="kopf"><H id="kv-titel">Was kostet Sie Ihre Website langfristig?</H><p className="vor leise">Tragen Sie ein, was Sie heute zahlen. Der Rechner zeigt beide Wege, auch wenn wir nicht günstiger sind.</p></div>
      <div className="kv">
        <form className="kv-eingabe" onSubmit={(x) => x.preventDefault()}>
          <p className="demo-chip">{eigen ? "Rechnung mit Ihren Angaben" : "Rechenbeispiel, bitte eigene Zahlen eintragen"}</p>
          {geld("monat", "Bisherige Kosten im Monat", "Agentur, Miet-Website oder Baukasten")}
          {geld("einrichtung", "Einmalige Einrichtung bisher", "Leer lassen, wenn es keine gab")}
          {geld("extern", "Hosting und Domain im Monat", "Diese Kosten haben Sie auch mit FMGR")}
          <label className="kv-haken"><input type="checkbox" checked={drin} onChange={(x) => { setDrin(x.target.checked); setEigen(true); }} /><span>Hosting und Domain sind in meinen bisherigen Kosten enthalten</span></label>
          <div className="feld"><label htmlFor="kv-paket">Leistung von FMGR</label><select id="kv-paket" className="eingabe" value={paket} onChange={(x) => setPaket(x.target.value as LeistungKey)}>{leistungKeys.map((x) => <option key={x} value={x}>{k.leistungen[x].name}, {euro(k.leistungen[x].cents)}</option>)}</select></div>
          <div className="feld"><label htmlFor="kv-support">Optionaler Support</label><select id="kv-support" className="eingabe" value={monate} onChange={(x) => setMonate(Number(x.target.value))}><option value={0}>Ohne Support</option>{Array.from({ length: k.support.maxMonate }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m} {m === 1 ? "Monat" : "Monate"}, zusammen {euro(supportPreis(k.support, m).gesamtCents, true)}</option>)}</select></div>
        </form>
        <div className="kv-ergebnis">
          <div className="umschalter" role="group" aria-label="Betrachtungszeitraum">{zeitraeume.map((m) => <button key={m} type="button" aria-pressed={z === m} onClick={() => setZ(m)}>{m} Monate</button>)}</div>
          <p className="kv-satz" role="status">{gleich ? "In diesem Beispiel kosten beide Wege gleich viel." : weniger ? <>In {z} Monaten geben Sie mit FMGR <strong>{euro(v.differenz, true)} weniger</strong> aus.</> : <>In diesem Beispiel ist FMGR <strong>nicht günstiger</strong>. In {z} Monaten zahlen Sie {euro(-v.differenz, true)} mehr.</>}</p>
          <div className="kv-bild" role="img" aria-label={alle.map(({ m, v: x }) => `${m} Monate: bisher ${euro(x.bisher.summe)}, FMGR ${euro(x.fmgr.summe)}`).join(". ")}>
            {alle.map(({ m, v: x }) => (
              <div key={m} className="kv-gruppe" data-an={m === z || undefined} onClick={() => setZ(m)}>
                <div className="kv-saeulen">
                  <div className="kv-s bisher"><span>{euro(Math.round(x.bisher.summe / 100) * 100)}</span><div style={h(x.bisher.summe)}><i data-t="extern" style={{ flexGrow: x.bisher.extern }} /><i data-t="laufend" style={{ flexGrow: x.bisher.laufend }} /><i data-t="einmal" style={{ flexGrow: x.bisher.einmal }} /></div></div>
                  <div className="kv-s fmgr"><span>{euro(Math.round(x.fmgr.summe / 100) * 100)}</span><div style={h(x.fmgr.summe)}><i data-t="extern" style={{ flexGrow: x.fmgr.extern }} /><i data-t="support" style={{ flexGrow: x.fmgr.support }} /><i data-t="projekt" style={{ flexGrow: x.fmgr.projekt }} /></div></div>
                </div>
                <p>{m} Mon.</p>
              </div>))}
          </div>
          <ul className="kv-legende"><li data-t="laufend">Bisher laufend</li>{e.einrichtungCents > 0 && <li data-t="einmal">Bisher einmalig</li>}<li data-t="projekt">FMGR einmalig</li>{monate > 0 && <li data-t="support">FMGR Support</li>}{e.externCents > 0 && <li data-t="extern">Hosting und Domain</li>}</ul>
          <div className="tab-rahmen"><table className="tab"><caption className="vh">Kosten in {z} Monaten</caption><thead><tr><th scope="col">In {z} Monaten</th><th scope="col" className="z">Bisher</th><th scope="col" className="z">FMGR</th></tr></thead><tbody>
            <tr><th scope="row">Einmalig</th><td className="z">{euro(v.bisher.einmal, true)}</td><td className="z">{euro(v.fmgr.projekt, true)}</td></tr>
            <tr><th scope="row">Laufend{monate > 0 && ", Support"}</th><td className="z">{euro(v.bisher.laufend, true)}</td><td className="z">{euro(v.fmgr.support, true)}</td></tr>
            <tr><th scope="row">Hosting und Domain</th><td className="z">{drin && e.externCents ? "enthalten" : euro(v.bisher.extern, true)}</td><td className="z">{euro(v.fmgr.extern, true)}</td></tr>
            <tr className="summe"><th scope="row">Zusammen</th><td className="z">{euro(v.bisher.summe, true)}</td><td className="z">{euro(v.fmgr.summe, true)}</td></tr>
          </tbody></table></div>
          <p className="klein leise">{ab === null ? "Mit diesen Zahlen wird FMGR auch nach 60 Monaten nicht günstiger." : ab === 1 ? "Mit diesen Zahlen kostet FMGR vom ersten Monat an weniger." : `Mit diesen Zahlen kostet FMGR ab dem ${ab}. Monat insgesamt weniger.`}</p>
          <p className="reihe"><Link className="knopf" href={seo ? "/website-planen/?paket=seo" : `/website-planen/?paket=${paket}`}>Mit {seo ? "SEO & GEO" : k.leistungen[paket].name} weiterplanen</Link></p>
        </div>
      </div>
      <div className="kv-hinweise">
        <div><h3>Vergleichen Sie Gleiches</h3><p>In einer monatlichen Gebühr können Leistungen stecken, die bei uns nicht dabei sind, etwa laufende Pflege, neue Inhalte, Wartung oder Werbung. Sehen Sie in Ihren Vertrag, was Sie tatsächlich nutzen.</p></div>
        <div><h3>{seo ? "Einmalige Optimierung oder laufende Betreuung?" : "Einmal bauen oder laufend betreuen?"}</h3><p>{seo ? "Wir überarbeiten einmal, was da ist. Eine laufende Betreuung ergänzt Inhalte, beobachtet Mitbewerber und reagiert auf Änderungen. In umkämpften Märkten kann das zusätzlich sinnvoll sein." : "Wir bauen Ihre Website einmal und übergeben sie. Aktualisierungen und neue Inhalte übernehmen Sie danach selbst oder beauftragen sie einzeln. Der Support deckt kleine Änderungen ab."}</p></div>
      </div>
    </div></section>
  );
}
