import { saveCapacity } from "../actions";
import { Block, F } from "@/components/intern/ui";
import { ulbrich } from "@/config/case-ulbrich";
import { offerList, priceLabel, promo } from "@/config/offers";
import { goLiveGaps, site } from "@/config/site";
import { one } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
export default async function Page() {
  await requireAdmin();
  const c = (await one<{ value: { stundenProWoche: number; zielstundensatz: number } }>("select value from settings where key='kapazitaet'"))!.value;
  const gaps = goLiveGaps();
  return <><h1>Betrieb</h1><div className="gitter"><div><Block t={`Vor dem Livebetrieb offen (${gaps.length})`}><ul className="punkte">{gaps.map((g) => <li key={g}>{g}</li>)}</ul></Block><Block t="Preise"><table className="tab"><tbody>{offerList.map((o) => <tr key={o.key}><th scope="row">{o.name}</th><td className="z">{priceLabel(o)}</td></tr>)}</tbody></table><p className="leise klein">Quelle: src/config/offers.ts. Versendete Angebote behalten ihren Preis.</p></Block></div>
    <div><Block t="Schalter"><table className="tab"><tbody>{[["Betriebsart", site.mode], ["Abruf von Webadressen im Check", site.features.urlCheck ? "an" : "aus"], ["PageSpeed Insights", site.features.pageSpeed ? "an" : "aus"], ["Anonyme Zählung", site.features.funnel ? "an" : "aus"], ["Einführungsaktion", promo.active ? "an" : "aus"], ["Dauer des Einführungspreises der Betreuung", promo.monthlyDurationMonths ? `${promo.monthlyDurationMonths} Monate` : "nicht entschieden"], ["Referenz Messermanufaktur Ulbrich", ulbrich.released ? "sichtbar" : "aus"]].map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td className="z">{b}</td></tr>)}</tbody></table><p className="leise klein">Änderbar in der Umgebung (.env), damit nichts versehentlich live geht.</p></Block>
      <Block t="Kapazität"><form action={saveCapacity}><F l="Stunden je Woche" n="stunden" type="number" v={c.stundenProWoche} /><F l="Zielstundensatz in Euro" n="satz" type="number" v={c.zielstundensatz} /><button className="knopf zweit">Speichern</button></form></Block></div></div></>;
}
