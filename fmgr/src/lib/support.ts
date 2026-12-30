import "server-only";
import { z } from "zod";
import { euro, leistungsmonat, supportEnde, supportGueltig, supportPreis } from "@/config/katalog";
import { abs } from "@/config/site";
import { BusinessError, kontaktFelder, zufall } from "./business";
import { one, q, tx } from "./db";
import { katalogFrisch } from "./inhalte";
import { count } from "./limits";
import { anUns, sendMail } from "./mail";
import { vorlagen } from "./vorlagen";

const de = (d: string | Date) => new Date(typeof d === "string" ? `${d}T12:00:00Z` : d).toLocaleDateString("de-DE", { timeZone: "UTC" });
const iso = (d: Date) => d.toISOString().slice(0, 10);
export const supportSchema = z.object({
  key: z.uuid(), art: z.enum(["buchung", "verlaengerung"]), months: z.coerce.number({ error: "Bitte wählen Sie eine Laufzeit." }).int(),
  company: kontaktFelder.company, name: kontaktFelder.name, email: kontaktFelder.email, projekt: z.string().trim().max(120).default(""), message: z.string().trim().max(2000).default(""), privacy: kontaktFelder.privacy,
});
export type Contract = { id: string; number: string; customer_id: string; project_id: string | null; months: number; month_cents: number; minutes: number; starts_on: string; ends_on: string; status: string; company: string; heute: string };
const VERTRAG = "select s.id,s.number,s.customer_id,s.project_id,s.months,s.month_cents,s.minutes,s.starts_on::text,s.ends_on::text,case when s.status='aktiv' and s.ends_on<current_date then 'beendet' when s.status='aktiv' and s.starts_on>current_date then 'geplant' else s.status end status,c.company,current_date::text heute from support_contracts s join customers c on c.id=s.customer_id";
export type Stand = Contract & { monat: { nr: number; von: string; bis: string } | null; verbraucht: number; rest: number; mehr: number };

/** Kontingent des laufenden Leistungsmonats. Nicht genutzte Minuten wandern nie in den nächsten Monat. */
export async function mitStand(v: Contract): Promise<Stand> {
  if (v.status !== "aktiv") return { ...v, monat: null, verbraucht: 0, rest: 0, mehr: 0 };
  const m = leistungsmonat(new Date(`${v.starts_on}T00:00:00Z`), new Date(`${v.heute}T00:00:00Z`)), von = iso(m.von), bis = iso(m.bis);
  const u = (await one<{ n: number; mehr: number }>("select coalesce(sum(minutes) filter (where not extra),0)::int n, coalesce(sum(minutes) filter (where extra),0)::int mehr from support_usage where contract_id=$1 and worked_on between $2 and $3", [v.id, von, bis]))!;
  return { ...v, monat: { nr: m.nr, von, bis }, verbraucht: u.n, rest: Math.max(0, v.minutes - u.n), mehr: u.mehr };
}
export const vertraege = async (where = "", args: unknown[] = []) => Promise.all((await q<Contract>(`${VERTRAG} ${where} order by s.created_at desc`, args)).map(mitStand));
export const vertrag = async (id: string) => { const v = await one<Contract>(`${VERTRAG} where s.id=$1`, [id]); return v ? mitStand(v) : null; };

type Anfrage = { key?: string; art: "buchung" | "verlaengerung"; months: number; company: string; name: string; email: string; projekt?: string; message?: string; customerId?: string; projectId?: string; contractId?: string };
/** Buchungswunsch. Kosten entstehen erst, wenn FMGR bestätigt. Der Preis wird hier berechnet, nie vom Browser übernommen. */
export async function supportAnfragen(a: Anfrage) {
  const s = (await katalogFrisch()).support;
  if (!supportGueltig(s, a.months)) throw new BusinessError("Diese Laufzeit gibt es nicht.");
  const p = supportPreis(s, a.months), subject = a.art === "buchung" ? "Support buchen" : "Support nachbuchen";
  const r = await one<{ id: string; ref: string }>("insert into support_requests(ref,idempotency_key,kind,customer_id,project_id,contract_id,company,contact_name,email,project_hint,months,quoted_cents,subject,message) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) on conflict (idempotency_key) do nothing returning id,ref",
    [`SP-${zufall()}`, a.key ?? null, a.art, a.customerId ?? null, a.projectId ?? null, a.contractId ?? null, a.company, a.name, a.email, a.projekt ?? "", a.months, p.gesamtCents, subject, a.message ?? ""]);
  if (!r) return { ref: (await one<{ ref: string }>("select ref from support_requests where idempotency_key=$1", [a.key]))!.ref };
  const fakten: [string, string][] = [["Anliegen", subject], ["Laufzeit", `${a.months} ${a.months === 1 ? "Monat" : "Monate"}`], ["Monatlich", euro(p.monatCents, true)], ["Gesamt", euro(p.gesamtCents, true)]];
  await sendMail({ to: anUns(), replyTo: a.email, ...vorlagen.intern(`Supportanfrage ${r.ref}`, "Neue Supportanfrage", [{ fakten: [["Firma", a.company], ["Kontakt", `${a.name}\n${a.email}`], ...fakten, ...(a.projekt ? [["Projekt", a.projekt] as [string, string]] : []), ...(a.message ? [["Nachricht", a.message] as [string, string]] : [])] }, { knopf: "Öffnen", url: abs(`/intern/support/`) }]) });
  await sendMail({ to: a.email, ...vorlagen.supportanfrageErhalten({ name: a.name, ref: r.ref, fakten }) });
  await count("support_anfrage");
  return { ref: r.ref };
}
/** Konkrete Aufgabe aus dem Kundenbereich. Mängel am Projekt sind auch ohne Support möglich. */
export async function aufgabeMelden(a: { projectId: string; subject: string; message: string; defect: boolean; name: string; email: string }) {
  const p = (await one<{ customer_id: string; company: string; number: string }>("select p.customer_id,c.company,p.number from projects p join customers c on c.id=p.customer_id where p.id=$1", [a.projectId]))!;
  const v = (await vertraege("where s.customer_id=$1 and (s.project_id=$2 or s.project_id is null)", [p.customer_id, a.projectId])).find((x) => x.status === "aktiv");
  if (!v && !a.defect) throw new BusinessError("Zurzeit läuft kein Support. Sie können einen Zeitraum buchen oder einen Mangel an unserer Arbeit melden.");
  const ref = `SP-${zufall()}`;
  await q("insert into support_requests(ref,kind,customer_id,project_id,contract_id,company,contact_name,email,subject,message,is_defect) values ($1,'aufgabe',$2,$3,$4,$5,$6,$7,$8,$9,$10)", [ref, p.customer_id, a.projectId, a.defect ? null : v!.id, p.company, a.name, a.email, a.subject, a.message, a.defect]);
  const fakten: [string, string][] = [["Projekt", p.number], ["Anliegen", a.subject], ["Art", a.defect ? "Mangel aus dem Projekt, kostenlos" : "Support"]];
  await sendMail({ to: anUns(), replyTo: a.email, ...vorlagen.intern(`Supportanfrage ${ref}`, a.defect ? "Mangel gemeldet" : "Neue Supportaufgabe", [{ fakten: [["Firma", p.company], ...fakten, ["Nachricht", a.message]] }, { knopf: "Öffnen", url: abs("/intern/support/") }]) });
  await sendMail({ to: a.email, ...vorlagen.supportanfrageErhalten({ name: a.name, ref, fakten }) });
  await count("support_anfrage");
}

/** Bestätigt eine Buchung. Start frühestens nach Übergabe und nach einem laufenden Vertrag. */
export async function supportBestaetigen(requestId: string, customerId: string, projectId: string | null, start: string) {
  const s = (await katalogFrisch()).support;
  if (!/^\d{4}-\d\d-\d\d$/.test(start) || Number.isNaN(Date.parse(start))) throw new BusinessError("Bitte ein gültiges Startdatum angeben.");
  const v = await tx(async (c) => {
    const r = await one<{ months: number; quoted_cents: number; status: string; kind: string }>("select months,quoted_cents,status,kind from support_requests where id=$1 for update", [requestId], c);
    if (!r || r.kind === "aufgabe" || !["neu", "in_arbeit"].includes(r.status)) throw new BusinessError("Diese Anfrage wurde bereits bearbeitet.");
    await c.query("select 1 from customers where id=$1 for update", [customerId]);
    if (projectId) {
      const p = await one<{ uebergeben: string | null; customer_id: string }>("select handed_over_on::text uebergeben,customer_id from projects where id=$1", [projectId], c);
      if (!p || p.customer_id !== customerId) throw new BusinessError("Dieses Projekt gehört zu einem anderen Kunden.");
      if (!p.uebergeben || p.uebergeben > start) throw new BusinessError("Support beginnt erst nach der Projektübergabe.");
    }
    const ende = iso(supportEnde(new Date(`${start}T00:00:00Z`), r.months));
    const konflikt = await one<{ number: string; bis: string }>("select number,ends_on::text bis from support_contracts where customer_id=$1 and status='aktiv' and project_id is not distinct from $2 and starts_on<=$4 and ends_on>=$3", [customerId, projectId, start, ende], c);
    if (konflikt) throw new BusinessError(`Überschneidung mit ${konflikt.number}. Der neue Zeitraum kann ab dem Tag nach dem ${de(konflikt.bis)} beginnen.`);
    // Es gilt der Preis, der dem Kunden bei der Anfrage genannt wurde.
    const x = (await one<{ id: string; number: string }>("insert into support_contracts(customer_id,project_id,months,month_cents,minutes,starts_on,ends_on) values ($1,$2,$3,$4,$5,$6,$7) returning id,number", [customerId, projectId, r.months, Math.round(r.quoted_cents / r.months), s.minuten, start, ende], c))!;
    await c.query("update support_requests set status='erledigt', closed_at=now(), customer_id=$2, project_id=$3, contract_id=$4 where id=$1", [requestId, customerId, projectId, x.id]);
    return { ...x, ende, monat: Math.round(r.quoted_cents / r.months), gesamt: r.quoted_cents };
  });
  const k = (await one<{ contact_name: string; email: string }>("select contact_name,email from customers where id=$1", [customerId]))!;
  return sendMail({ to: k.email, ...vorlagen.supportBestaetigt({ name: k.contact_name, nr: v.number, von: de(start), bis: de(v.ende), monat: euro(v.monat, true), gesamt: euro(v.gesamt, true), minuten: s.minuten }) });
}

/** Bucht Bearbeitungszeit. Über das Kontingent hinaus nur, wenn der Kunde dem Mehraufwand zugestimmt hat. */
export async function zeitBuchen(contractId: string, minutes: number, note: string, requestId: string | null) {
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) throw new BusinessError("Bitte 1 bis 600 Minuten angeben.");
  await tx(async (c) => {
    await c.query("select 1 from support_contracts where id=$1 for update", [contractId]);
    const v = await vertrag(contractId);
    if (!v || v.status !== "aktiv") throw new BusinessError("Dieser Support ist nicht aktiv.");
    const r = requestId ? await one<{ is_defect: boolean; extra_minutes: number | null; ok: boolean; schon: number }>("select is_defect,extra_minutes,(extra_approved_at is not null) ok,coalesce((select sum(minutes) from support_usage u where u.request_id=r.id and extra),0)::int schon from support_requests r where id=$1 and contract_id=$2", [requestId, contractId], c) : undefined;
    if (requestId && !r) throw new BusinessError("Diese Aufgabe gehört nicht zu diesem Support.");
    if (r?.is_defect) throw new BusinessError("Mängel aus dem Projekt werden nicht auf das Kontingent gebucht.");
    const normal = Math.min(minutes, v.rest), mehr = minutes - normal;
    if (mehr > 0 && !(r?.ok && mehr <= (r.extra_minutes ?? 0) - r.schon)) throw new BusinessError(`Im laufenden Leistungsmonat sind noch ${v.rest} Minuten frei. Für mehr brauchen Sie die Zustimmung des Kunden.`);
    if (normal) await c.query("insert into support_usage(contract_id,request_id,minutes,note) values ($1,$2,$3,$4)", [contractId, requestId, normal, note]);
    if (mehr) await c.query("insert into support_usage(contract_id,request_id,minutes,note,extra) values ($1,$2,$3,$4,true)", [contractId, requestId, mehr, note]);
  });
}

/** Tägliche Pflege: abgelaufene Zeiträume beenden, einmalig sieben Tage vorher erinnern. */
export async function supportPflege() {
  const ende = await q<{ id: string }>("update support_contracts set status='beendet' where status='aktiv' and ends_on<current_date returning id");
  const bald = await q<{ id: string; number: string; bis: string; contact_name: string; email: string }>("update support_contracts s set reminded_at=now() from customers c where c.id=s.customer_id and s.status='aktiv' and s.starts_on<=current_date and s.reminded_at is null and s.ends_on<=current_date+7 returning s.id,s.number,s.ends_on::text bis,c.contact_name,c.email");
  for (const b of bald) await sendMail({ to: b.email, ...vorlagen.supportEndet({ name: b.contact_name, nr: b.number, bis: de(b.bis), url: abs("/support/nachbuchen/") }) });
  return { beendet: ende.length, erinnert: bald.length };
}
