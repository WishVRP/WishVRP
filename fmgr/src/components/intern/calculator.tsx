"use client";
import { useState } from "react";
import { euro, type LeistungKey } from "@/config/katalog";
import { calculate, hm } from "@/lib/calc";
const preset: Record<LeistungKey, number[]> = { seo: [0, 15, 8, 20, 0, 40], onepager: [0, 1, 120, 15, 30, 20], business: [0, 7, 40, 30, 60, 30], premium: [0, 15, 40, 60, 90, 60] };
const labels = ["Direkte Kosten in Euro (Tools, Fremdleistung)", "Zahl der Seiten", "Minuten je Seite", "Abstimmung in Minuten", "Korrekturen in Minuten", "Dokumentation in Minuten"];
export function Calculator({ revenue, rate, kind }: { revenue: number; rate: number; kind: LeistungKey }) {
  const [v, setV] = useState<string[]>([String(revenue), String(rate), ...preset[kind].map(String)]);
  const n = v.map((x) => Math.max(0, Number(x.replace(",", ".")) || 0));
  const r = calculate({ revenueCents: Math.round(n[0] * 100), hourlyCents: Math.round(n[1] * 100), directCents: Math.round(n[2] * 100), pages: n[3], minutesPerPage: n[4], meetings: n[5], corrections: n[6], reporting: n[7] });
  return (
    <div className="stapel">
      <div style={{ display: "grid", gap: ".8rem", gridTemplateColumns: "repeat(auto-fit,minmax(13rem,1fr))", alignItems: "end" }}>{["Erlös in Euro", "Zielstundensatz in Euro", ...labels].map((l, i) => <label className="feld" key={l}><span className="label">{l}</span><input className="eingabe" inputMode="decimal" value={v[i]} onChange={(e) => setV(v.map((x, k) => (k === i ? e.target.value : x)))} /></label>)}</div>
      <table className="tab" aria-live="polite"><tbody>
        <tr><th scope="row">Deckungsbeitrag nach direkten Kosten</th><td className="z">{euro(r.marginCents)}</td></tr>
        <tr><th scope="row">Verfügbare Zeit</th><td className="z">{hm(r.availableMinutes)}</td></tr>
        <tr><th scope="row">Geplante Zeit</th><td className="z">{hm(r.plannedMinutes)}</td></tr>
        <tr><th scope="row">Reserve</th><td className="z"><strong>{hm(r.reserveMinutes)}</strong></td></tr>
        <tr><th scope="row">Rechnerischer Stundensatz</th><td className="z">{r.effectiveHourlyCents === null ? "–" : euro(r.effectiveHourlyCents)}</td></tr>
      </tbody></table>
      {r.over ? <p className="meldung fehler" role="alert">Die geplante Zeit übersteigt das Budget. Bitte vor der Zusage ein individuelles Angebot machen. Zugesagte Leistungen werden später nicht gestrichen.</p> : <p className="meldung">Die geplante Zeit passt ins Budget.</p>}
    </div>
  );
}
