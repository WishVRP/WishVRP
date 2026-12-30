import "server-only";
import { site } from "@/config/site";
import { one, q } from "./db";
/** Zählt Zugriffe je Zeitfenster. true = Grenze überschritten. */
export async function tooMany(bucket: string, max: number, minutes: number): Promise<boolean> {
  const r = await one<{ hits: number }>("insert into rate_limits(bucket,slot) values ($1, to_timestamp(floor(extract(epoch from now())/$2)*$2)) on conflict (bucket,slot) do update set hits=rate_limits.hits+1 returning hits", [bucket, minutes * 60]);
  return (r?.hits ?? 0) > max;
}
/** Ereignisse der anonymen Auswertung. Nie mit Inhalten, Adressen oder Kennungen ergänzen. */
export const schritte = { check_start: "Website-Check gestartet", check_fertig: "Website-Check abgeschlossen", bericht_pdf: "PDF-Bericht heruntergeladen", design_offen: "Designbeispiel geöffnet", planer_start: "Konfigurator gestartet", preis: "Preis berechnet", planer_fertig: "Konfigurator abgeschlossen", anfrage: "Angebot angefordert", kontakt: "Kontaktformular abgesendet", support_anfrage: "Support angefragt", angebot_angenommen: "Auftrag bestätigt" } as const;
export type Step = keyof typeof schritte;
/** Diese Schritte darf der Browser melden. Alle anderen zählt der Server beim echten Vorgang. */
export const browserSchritte: Step[] = ["design_offen", "planer_start", "preis", "planer_fertig"];
/** Anonyme Tageszähler ohne Kennung. Nur wenn freigegeben. */
export async function count(step: Step) {
  if (!site.features.funnel) return;
  await q("insert into funnel_daily(day,step) values (current_date,$1) on conflict (day,step) do update set hits=funnel_daily.hits+1", [step]).catch(() => {});
}
