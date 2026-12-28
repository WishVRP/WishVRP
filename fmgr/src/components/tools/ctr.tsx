"use client";
import { useState } from "react";
import { compare, parseCount } from "@/lib/tools/ctr";
import { CopyButton, Small } from "./shared";
const demo = ["120", "4000", "150", "7500"], labels = ["Klicks, früherer Zeitraum", "Impressionen, früherer Zeitraum", "Klicks, neuer Zeitraum", "Impressionen, neuer Zeitraum"];
const pct = (x: number | null) => (x === null ? "nicht berechenbar" : `${(x * 100).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`);
const signed = (x: number) => `${x > 0 ? "+" : x < 0 ? "−" : "±"}${Math.abs(Math.round(x)).toLocaleString("de-DE")}`;
export function CtrTool() {
  const [v, setV] = useState(demo);
  const n = v.map(parseCount), err = v.map((s, i) => (!s.trim() ? "Bitte eine Zahl eingeben." : n[i] === null ? "Nur ganze Zahlen, zum Beispiel 1250." : i % 2 === 0 && n[i + 1] !== null && n[i]! > n[i + 1]! ? "Mehr Klicks als Impressionen? Bitte prüfen Sie die Reihenfolge." : ""));
  const ok = err.every((e) => !e), r = ok ? compare({ clicks: n[0]!, impressions: n[1]! }, { clicks: n[2]!, impressions: n[3]! }) : null;
  const say = !r ? "" : r.reach === null || r.rate === null ? "In einem Zeitraum gab es keine Impressionen. Ein Vergleich der Klickrate ist nicht möglich." :
    r.diff === 0 ? "Die Klicks sind gleich geblieben. Sichtbarkeit und Klickrate können sich trotzdem verschoben haben." :
    Math.abs(r.reach) >= Math.abs(r.rate) ? `Der Unterschied kommt vor allem aus ${r.reach > 0 ? "mehr" : "weniger"} Impressionen. Sehen Sie nach, bei welchen Suchbegriffen sie ${r.reach > 0 ? "dazukamen" : "fehlen"}.` : `Der Unterschied kommt vor allem aus einer ${r.rate > 0 ? "höheren" : "niedrigeren"} Klickrate. Vergleichen Sie Position, Titel und Gerät.`;
  const out = r ? `Klickrate früher: ${pct(r.ra)}\nKlickrate neu: ${pct(r.rb)}\nUnterschied Klicks: ${signed(r.diff)}\n${r.reach !== null && r.rate !== null ? `davon durch Impressionen: ${signed(r.reach)}\ndavon durch Klickrate: ${signed(r.rate)}\n` : ""}${say}` : "";
  return (
    <div className="werkzeug">
      <form onSubmit={(e) => e.preventDefault()}>
        {labels.map((l, i) => <div className="feld" key={l}><label htmlFor={`c-${i}`}>{l}</label><input id={`c-${i}`} className="eingabe" inputMode="numeric" value={v[i]} onChange={(e) => setV(v.map((x, k) => (k === i ? e.target.value : x)))} aria-invalid={!!err[i]} aria-describedby={err[i] ? `ce-${i}` : undefined} />{err[i] && <p className="feld-fehler" id={`ce-${i}`}>{err[i]}</p>}</div>)}
        <div className="reihe"><Small onClick={() => setV(["", "", "", ""])}>Leeren</Small><Small onClick={() => setV(demo)}>Beispiel laden</Small></div>
      </form>
      <div className="aus" aria-live="polite">
        {!r ? <p>Füllen Sie alle vier Felder aus. Dann erscheint hier der Vergleich.</p> : <>
          <p><span className="gross-zahl">{pct(r.rb)}</span><br /><span className="leise">Klickrate neu, früher {pct(r.ra)}</span></p>
          <table className="tab"><tbody><tr><th scope="row">Unterschied bei den Klicks</th><td className="z"><strong>{signed(r.diff)}</strong></td></tr>{r.reach !== null && r.rate !== null && <><tr><th scope="row">durch andere Impressionen</th><td className="z">{signed(r.reach)}</td></tr><tr><th scope="row">durch andere Klickrate</th><td className="z">{signed(r.rate)}</td></tr></>}</tbody></table>
          <p>{say}</p>
          <p className="leise klein">Rechenweg: Impressionsunterschied mal frühere Klickrate, danach Unterschied der Klickrate mal neue Impressionen. Gerundet auf ganze Klicks.</p>
          <div className="reihe"><CopyButton text={out} label="Ergebnis kopieren" /></div></>}
      </div>
    </div>
  );
}
