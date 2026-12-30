import "server-only";
import { one, q } from "./db";
/** Eingegangene Zahlungen: von Hand erfasste Eingänge plus als bezahlt markierte Rechnungen. Angebote zählen nie als Umsatz. */
const EINGANG = "(select project_id,cents,received_on tag from payments union all select p.id,i.amount_cents,i.paid_at::date from invoices i join projects p on p.offer_id=i.offer_id where i.status='bezahlt') e";
const WERT = "(o.price_cents + coalesce(o.support_months*o.support_month_cents,0))";
export type Zeitraum = { zeit: string; angebote: number; auftraege: number; eingang: number; kosten: number; aktiv: number };
export async function zeitraeume(art: "month" | "year"): Promise<Zeitraum[]> {
  const f = art === "month" ? "YYYY-MM" : "YYYY";
  return q<Zeitraum>(`with x as (
    select to_char(sent_at,'${f}') zeit, ${WERT} angebote, 0 auftraege, 0 eingang, 0 kosten, 0 aktiv from offers o where sent_at is not null
    union all select to_char(accepted_at,'${f}'),0,${WERT},0,0,0 from offers o where status='angenommen'
    union all select to_char(tag,'${f}'),0,0,cents,0,0 from ${EINGANG}
    union all select to_char(spent_on,'${f}'),0,0,0,cents,0 from costs
    union all select to_char(worked_on,'${f}'),0,0,0,0,minutes from time_entries where kind='aktiv')
    select zeit, sum(angebote)::int angebote, sum(auftraege)::int auftraege, sum(eingang)::int eingang, sum(kosten)::int kosten, sum(aktiv)::int aktiv from x group by zeit order by zeit desc limit 24`);
}
export type ProjektZahlen = { verkauf: number; support: number; gesamt: number; aktiv: number; automatisiert: number; sonstig: number; software: number; fremd: number; sonstige: number; eingang: number };
export const projektZahlen = async (id: string) => (await one<ProjektZahlen>(`select coalesce(o.price_cents,0)::int verkauf, coalesce(o.support_months*o.support_month_cents,0)::int support,
  (select coalesce(sum(minutes),0)::int from time_entries where project_id=p.id) gesamt,
  (select coalesce(sum(minutes),0)::int from time_entries where project_id=p.id and kind='aktiv') aktiv,
  (select coalesce(sum(minutes),0)::int from time_entries where project_id=p.id and kind='automatisiert') automatisiert,
  (select coalesce(sum(minutes),0)::int from time_entries where project_id=p.id and kind='sonstig') sonstig,
  (select coalesce(sum(cents),0)::int from costs where project_id=p.id and kind='software') software,
  (select coalesce(sum(cents),0)::int from costs where project_id=p.id and kind='fremd') fremd,
  (select coalesce(sum(cents),0)::int from costs where project_id=p.id and kind='sonstige') sonstige,
  (select coalesce(sum(cents),0)::int from ${EINGANG} where e.project_id=p.id) eingang
  from projects p left join offers o on o.id=p.offer_id where p.id=$1`, [id]))!;
/** Deckungsbeitrag = Verkaufspreis minus direkte Kosten. Je aktiver Stunde nur, wenn Zeit erfasst ist. */
export const ergebnis = (z: ProjektZahlen) => { const kosten = z.software + z.fremd + z.sonstige; return { kosten, deckung: z.verkauf - kosten, jeStunde: z.aktiv ? Math.round(z.verkauf / (z.aktiv / 60)) : null }; };
export const uebersicht = async () => (await one<Record<"neu" | "offen" | "bestaetigt" | "arbeit" | "fertig" | "support" | "anfragen_support" | "volumen" | "auftragswert" | "eingang" | "anfragen28" | "angebote28" | "angenommen28" | "nachrichten", number>>(`select
  (select count(*)::int from inquiries where status='neu') neu,
  (select count(*)::int from offers where status='gesendet' and valid_until>=current_date) offen,
  (select count(*)::int from projects where status in ('angenommen','materialien_fehlen')) bestaetigt,
  (select count(*)::int from projects where status in ('in_bearbeitung','kundenfreigabe','korrekturphase')) arbeit,
  (select count(*)::int from projects where status='abgeschlossen') fertig,
  (select count(distinct customer_id)::int from support_contracts where status='aktiv' and current_date between starts_on and ends_on) support,
  (select count(*)::int from support_requests where closed_at is null) anfragen_support,
  (select coalesce(sum(${WERT}),0)::int from offers o where status='gesendet' and valid_until>=current_date) volumen,
  (select coalesce(sum(${WERT}),0)::int from offers o where status='angenommen') auftragswert,
  (select coalesce(sum(cents),0)::int from ${EINGANG}) eingang,
  (select count(*)::int from inquiries where created_at>now()-interval '28 days') anfragen28,
  (select count(*)::int from offers where sent_at>now()-interval '28 days') angebote28,
  (select count(*)::int from offers where accepted_at>now()-interval '28 days' and status='angenommen') angenommen28,
  (select count(*)::int from messages where from_customer and read_at is null) nachrichten`))!;
