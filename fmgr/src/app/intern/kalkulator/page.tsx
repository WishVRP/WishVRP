import { Calculator } from "@/components/intern/calculator";
import { Block } from "@/components/intern/ui";
import { leistungKeys } from "@/config/katalog";
import { getKatalog } from "@/lib/inhalte";
import { one } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
export default async function Page() {
  await requireAdmin();
  const k = await getKatalog(), r = (await one<{ value: { zielstundensatz: number } }>("select value from settings where key='kapazitaet'"))!.value.zielstundensatz;
  return <><h1>Kalkulator</h1><p className="leise">Die Zeitwerte sind Annahmen. Ersetzen Sie sie durch erfasste Zeiten aus Ihren Projekten.</p><div style={{ marginTop: "2rem" }}>{leistungKeys.map((x) => k.leistungen[x]).map((o) => <Block key={o.key} t={o.name}><Calculator revenue={o.cents / 100} rate={r} kind={o.key} /></Block>)}</div></>;
}
