"use server";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { abs } from "@/config/site";
import { BusinessError, kundenaufgabeErledigt } from "@/lib/business";
import { pruefeDatei } from "@/lib/dateien";
import { isUuid, one, q } from "@/lib/db";
import { tooMany } from "@/lib/limits";
import { anUns, sendMail } from "@/lib/mail";
import { requireProject } from "@/lib/session";
import { aufgabeMelden, supportAnfragen } from "@/lib/support";
import { vorlagen } from "@/lib/vorlagen";

const s = (f: FormData, k: string, max = 4000) => String(f.get(k) ?? "").trim().slice(0, max);
const zu = (id: string, m: string, fehler = false): never => redirect(`/portal/${id}/?meldung=${encodeURIComponent(m)}${fehler ? "&art=fehler" : ""}`);
/** Jede Aktion prüft zuerst, ob das Projekt zum angemeldeten Konto gehört. */
async function wer(f: FormData) { const id = s(f, "projekt", 40), u = await requireProject(id); if (await tooMany(`portal:${u.id}`, 120, 60)) zu(id, "Das waren sehr viele Aktionen in kurzer Zeit. Bitte versuchen Sie es in einer Stunde erneut.", true); return { id, u }; }
const info = async (id: string) => (await one<{ number: string; company: string; status: string; korrekturen: number; genutzt: number }>("select p.number,c.company,p.status,coalesce((o.scope->>'korrekturen')::int,0) korrekturen,p.corrections_used genutzt from projects p join customers c on c.id=p.customer_id left join offers o on o.id=p.offer_id where p.id=$1", [id]))!;
const melden = async (id: string, titel: string, text: string) => { const p = await info(id); await sendMail({ to: anUns(), ...vorlagen.intern(`${titel}: ${p.number}`, titel, [`${p.company}, Projekt ${p.number}`, text, { knopf: "Projekt öffnen", url: abs(`/intern/projekte/${id}/`) }]) }); };

export async function hochladen(f: FormData) {
  const { id } = await wer(f), x = f.get("datei"), art = s(f, "art", 20), aufgabe = s(f, "aufgabe", 20);
  if (!(x instanceof File) || !x.size) return zu(id, "Bitte wählen Sie eine Datei aus.", true);
  const b = Buffer.from(await x.arrayBuffer()), r = pruefeDatei(x.name, b);
  if (!r.ok) return zu(id, r.fehler, true);
  const voll = await one<{ n: number; g: string }>("select count(*)::int n, coalesce(sum(octet_length(bytes)),0)::text g from documents where project_id=$1 and source='kunde'", [id]);
  if (voll!.n >= 120 || Number(voll!.g) + b.length > 250_000_000) return zu(id, "Der Speicher für dieses Projekt ist voll. Bitte schreiben Sie uns eine Nachricht.", true);
  await q("insert into documents(project_id,name,mime,bytes,source,category,note) values ($1,$2,$3,$4,'kunde',$5,$6)", [id, r.name, r.mime, b, ["logo", "bild", "text", "dokument"].includes(art) ? art : "dokument", s(f, "notiz", 300)]);
  if (/^\d+$/.test(aufgabe)) await kundenaufgabeErledigt(id, aufgabe);
  zu(id, `„${r.name}“ ist angekommen.`);
}
export async function dateiLoeschen(f: FormData) { const { id } = await wer(f), d = s(f, "datei", 40); if (isUuid(d)) await q("delete from documents where id=$1 and project_id=$2 and source='kunde'", [d, id]); refresh(); }
export async function aufgabeFertig(f: FormData) { const { id } = await wer(f), a = s(f, "aufgabe", 20); if (/^\d+$/.test(a)) await kundenaufgabeErledigt(id, a); refresh(); }
export async function nachricht(f: FormData) {
  const { id, u } = await wer(f), t = s(f, "text", 10000), text = s(f, "art") === "text";
  if (t.length < 2) return zu(id, "Bitte schreiben Sie einen Text.", true);
  await q("insert into messages(project_id,from_customer,author,kind,body) values ($1,true,$2,$3,$4)", [id, u.name, text ? "text" : "nachricht", t]);
  await melden(id, text ? "Text für die Website" : "Neue Nachricht", t.slice(0, 1500));
  zu(id, text ? "Ihr Text ist gespeichert." : "Ihre Nachricht ist gespeichert.");
}
export async function aenderung(f: FormData) {
  const { id, u } = await wer(f), t = s(f, "text", 10000), p = await info(id);
  if (t.length < 5) return zu(id, "Bitte beschreiben Sie, was sich ändern soll.", true);
  if (p.status !== "kundenfreigabe") return zu(id, "Änderungswünsche sind möglich, sobald eine Vorschau zur Freigabe bereitsteht.", true);
  await q("insert into messages(project_id,from_customer,author,kind,body) values ($1,true,$2,'aenderungswunsch',$3)", [id, u.name, t]);
  await q("update projects set status='korrekturphase', corrections_used=corrections_used+1 where id=$1 and status='kundenfreigabe'", [id]);
  await melden(id, "Änderungswünsche", t.slice(0, 1500));
  await sendMail({ to: u.email, ...vorlagen.aenderungErhalten({ name: u.name, projekt: p.number, text: t }) });
  zu(id, p.genutzt + 1 > p.korrekturen && p.korrekturen > 0 ? "Ihre Wünsche sind angekommen. Die enthaltenen Korrekturrunden sind genutzt. Wir sagen Ihnen vorher, falls Mehrkosten entstehen." : "Ihre Änderungswünsche sind angekommen.");
}
export async function entscheiden(f: FormData) {
  const { id, u } = await wer(f), a = s(f, "id", 40), st = s(f, "status"), c = s(f, "comment", 2000);
  if (isUuid(a) && ["freigegeben", "korrektur"].includes(st)) {
    const r = await one<{ subject: string }>("update approvals set status=$3, comment=$4, decided_by=$5, decided_at=now() where id=$1 and project_id=$2 and status='offen' returning subject", [a, id, st, c || null, u.name]);
    if (r) await melden(id, st === "freigegeben" ? "Freigabe erteilt" : "Korrektur gewünscht", `${r.subject}${c ? `\n${c}` : ""}`);
  }
  refresh();
}
export async function supportAufgabe(f: FormData) {
  const { id, u } = await wer(f), subject = s(f, "betreff", 200), message = s(f, "text", 4000);
  if (subject.length < 3 || message.length < 5) return zu(id, "Bitte beschreiben Sie Ihr Anliegen.", true);
  try { await aufgabeMelden({ projectId: id, subject, message, defect: s(f, "art") === "mangel", name: u.name, email: u.email }); } catch (e) { if (e instanceof BusinessError) return zu(id, e.message, true); throw e; }
  zu(id, "Ihre Anfrage ist angekommen.");
}
export async function supportBuchen(f: FormData) {
  const { id, u } = await wer(f), p = (await one<{ customer_id: string; company: string; number: string }>("select p.customer_id,c.company,p.number from projects p join customers c on c.id=p.customer_id where p.id=$1", [id]))!, monate = Number(s(f, "months"));
  const schon = await one("select 1 from support_requests where project_id=$1 and kind<>'aufgabe' and closed_at is null", [id]);
  if (schon) return zu(id, "Ihre Buchungsanfrage liegt uns schon vor.", true);
  const v = await one<{ id: string }>("select id from support_contracts where project_id=$1 order by ends_on desc limit 1", [id]);
  try { await supportAnfragen({ art: v ? "verlaengerung" : "buchung", months: monate, company: p.company, name: u.name, email: u.email, projekt: p.number, customerId: p.customer_id, projectId: id, contractId: v?.id }); } catch (e) { if (e instanceof BusinessError) return zu(id, e.message, true); throw e; }
  zu(id, "Ihre Buchungsanfrage ist angekommen. Kosten entstehen erst, wenn wir bestätigen.");
}
export async function mehraufwand(f: FormData) {
  const { id, u } = await wer(f), r = s(f, "id", 40), ja = s(f, "wahl") === "ja";
  if (isUuid(r)) {
    const x = await one<{ ref: string }>(ja ? "update support_requests set extra_approved_at=now(),extra_approved_by=$3,status='in_arbeit' where id=$1 and project_id=$2 and status='zustimmung' returning ref" : "update support_requests set extra_minutes=null,extra_cents=null,extra_approved_by=$3,status='in_arbeit' where id=$1 and project_id=$2 and status='zustimmung' returning ref", [r, id, u.name]);
    if (x) await melden(id, ja ? "Mehraufwand zugestimmt" : "Mehraufwand abgelehnt", x.ref);
  }
  refresh();
}
