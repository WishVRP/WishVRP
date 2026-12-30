import { Block } from "@/components/intern/ui";
import { euro } from "@/config/katalog";
import { site } from "@/config/site";
import { zeitraeume, type Zeitraum } from "@/lib/auswertung";
import { hm } from "@/lib/calc";
import { q } from "@/lib/db";
import { schritte, type Step } from "@/lib/limits";
import { requireAdmin } from "@/lib/session";
const Tabelle = ({ r, t }: { r: Zeitraum[]; t: string }) => r.length ? <div className="tab-rahmen" tabIndex={0} role="region" aria-label={t}><table className="tab"><thead><tr><th>Zeitraum</th><th className="z">Angebotsvolumen</th><th className="z">Bestätigte Aufträge</th><th className="z">Eingegangene Zahlungen</th><th className="z">Direkte Kosten</th><th className="z">Aktive Zeit</th></tr></thead><tbody>{r.map((z) => <tr key={z.zeit}><th scope="row">{z.zeit.split("-").reverse().join("/")}</th><td className="z">{euro(z.angebote)}</td><td className="z">{euro(z.auftraege)}</td><td className="z"><strong>{euro(z.eingang)}</strong></td><td className="z">{euro(z.kosten)}</td><td className="z">{hm(z.aktiv)}</td></tr>)}</tbody></table></div> : <p className="leise">Noch keine Vorgänge erfasst.</p>;
export default async function Page() {
  await requireAdmin();
  const [m, j, f] = await Promise.all([zeitraeume("month"), zeitraeume("year"), q<{ step: string; heute: number; w: number; m: number }>("select step, coalesce(sum(hits) filter (where day=current_date),0)::int heute, coalesce(sum(hits) filter (where day>current_date-7),0)::int w, coalesce(sum(hits) filter (where day>current_date-28),0)::int m from funnel_daily group by step")]);
  const n = Object.fromEntries(f.map((x) => [x.step, x]));
  return <><h1>Auswertung</h1><p className="leise">Drei getrennte Größen: Angebotsvolumen ist versendet, bestätigte Aufträge sind angenommen, Zahlungen sind eingegangen. Nur Zahlungen sind Umsatz.</p>
    <div style={{ marginTop: "2rem" }}><Block t="Nach Monat"><Tabelle r={m} t="Monate" /></Block><Block t="Nach Jahr"><Tabelle r={j} t="Jahre" /></Block>
      <Block t="Ereignisse auf der Website">{site.features.funnel ? <table className="tab"><thead><tr><th>Ereignis</th><th className="z">Heute</th><th className="z">7 Tage</th><th className="z">28 Tage</th></tr></thead><tbody>{(Object.keys(schritte) as Step[]).map((s) => <tr key={s}><th scope="row">{schritte[s]}</th><td className="z">{n[s]?.heute ?? 0}</td><td className="z">{n[s]?.w ?? 0}</td><td className="z">{n[s]?.m ?? 0}</td></tr>)}</tbody></table> : <p>Die Zählung ist ausgeschaltet. Einschalten mit MEASURE_FUNNEL=true.</p>}<p className="leise klein" style={{ marginTop: ".8rem" }}>Reine Tageszähler ohne Cookies, Kennungen, Adressen oder Eingaben. Einzelne Besucher sind nicht unterscheidbar.</p></Block></div></>;
}
