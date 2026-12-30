"use server";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { acceptOffer, BusinessError, cancelOffer, createInvoice, createOffer, projektStatus, sendOffer, setProjectStatus, type OfferOptions, type ProjektStatus } from "@/lib/business";
import { leistungKeys, type LeistungKey } from "@/config/katalog";
import { pruefeDatei } from "@/lib/dateien";
import { supportBestaetigen, zeitBuchen } from "@/lib/support";
import { isUuid, one, q } from "@/lib/db";
import type { Zusatz } from "@/lib/inhalte";
import { invite } from "@/lib/invite";
import { requireAdmin } from "@/lib/session";

const s = (f: FormData, k: string, max = 4000) => String(f.get(k) ?? "").trim().slice(0, max);
const id = (f: FormData, k = "id") => { const v = s(f, k); if (!isUuid(v)) throw new Error("Ungültige Kennung"); return v; };
const int = (f: FormData, k: string) => { const n = Number(s(f, k).replace(/\./g, "").replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
const back = (path: string, e: unknown): never => { if (e instanceof BusinessError) redirect(`${path}?meldung=${encodeURIComponent(e.message)}&art=fehler`); throw e; };
const ok = (path: string, m: string): never => redirect(`${path}?meldung=${encodeURIComponent(m)}`);

export async function addNote(f: FormData) {
  const u = await requireAdmin(), i = id(f), note = s(f, "note");
  const kind = ["notiz", "telefonat", "mail"].includes(s(f, "kind")) ? s(f, "kind") : "notiz";
  if (note) await q("insert into contact_events(inquiry_id,kind,note,author) values ($1,$2,$3,$4)", [i, kind, note, u.name]);
  refresh();
}
export async function setInquiryStatus(f: FormData) {
  const u = await requireAdmin(), i = id(f), st = s(f, "status");
  if (!["neu", "in_pruefung", "abgelehnt", "erledigt"].includes(st)) return;
  await q("update inquiries set status=$2 where id=$1", [i, st]);
  await q("insert into contact_events(inquiry_id,kind,note,author) values ($1,'status',$2,$3)", [i, `Status: ${st.replace("_", " ")}`, u.name]);
  refresh();
}
export async function addTask(f: FormData) {
  await requireAdmin();
  const p = s(f, "project"), i = s(f, "inquiry"), t = s(f, "title", 300), due = s(f, "due");
  if (t && (isUuid(p) || isUuid(i))) await q("insert into tasks(project_id,inquiry_id,title,kind,due,visible) values ($1,$2,$3,$4,$5,$6)", [isUuid(p) ? p : null, isUuid(i) ? i : null, t, s(f, "kind") === "wiedervorlage" ? "wiedervorlage" : "aufgabe", /^\d{4}-\d\d-\d\d$/.test(due) ? due : null, f.get("visible") === "on"]);
  refresh();
}
export async function toggleTask(f: FormData) { await requireAdmin(); await q("update tasks set done_at = case when done_at is null then now() end where id=$1", [Number(s(f, "task"))]); refresh(); }

const cent = (f: FormData, k: string) => { const v = s(f, k); if (!v) return undefined; const n = int(f, k); if (!(n >= 0 && n < 1_000_000)) throw new BusinessError("Bitte einen gültigen Betrag eingeben."); return Math.round(n * 100); };
export async function newOffer(f: FormData) {
  await requireAdmin();
  const i = id(f), path = `/intern/anfragen/${i}/`;
  try {
    const zusatz = (await one<{ value: Zusatz[] }>("select value from inhalte where key='zusatz'"))?.value ?? [];
    const key = s(f, "leistung"), extra = [1, 2, 3].map((n) => { const titel = s(f, `titel${n}`, 200); return { titel, cents: cent(f, `preis${n}`) ?? zusatz.find((z) => z.titel === titel)?.cents }; }).filter((x) => x.titel || x.cents !== undefined);
    if (extra.some((x) => !x.titel || x.cents === undefined)) throw new BusinessError("Zusätzliche Positionen brauchen Bezeichnung und Preis.");
    const tage = s(f, "tage") ? int(f, "tage") : 21, monate = Number(s(f, "support") || 0);
    if (!(tage >= 1 && tage <= 90)) throw new BusinessError("Die Gültigkeit muss zwischen 1 und 90 Tagen liegen.");
    await createOffer(i, { key: ((leistungKeys as string[]).includes(key) ? key : "individuell") as LeistungKey | "individuell", mainCents: cent(f, "price"), extra: extra as OfferOptions["extra"], discountCents: cent(f, "rabatt"), discountReason: s(f, "grund", 200), supportMonths: monate >= 1 && monate <= 12 ? monate : undefined, validDays: Math.round(tage) });
  } catch (e) { back(path, e); }
  ok(path, "Entwurf angelegt. Bitte prüfen, bevor Sie senden.");
}
export async function offerAction(f: FormData) {
  await requireAdmin();
  const o = id(f), path = `/intern/anfragen/${id(f, "inquiry")}/`, what = s(f, "what");
  let m = "";
  try {
    if (what === "senden") { const r = await sendOffer(o); m = r === "gesendet" ? "Angebot per E-Mail gesendet." : r === "testpostfach" ? "Angebot freigegeben. Testbetrieb: Die Nachricht liegt im Testpostfach." : "Angebot freigegeben, aber der Mailversand ist fehlgeschlagen. Bitte Link selbst weitergeben."; }
    if (what === "annehmen") { await acceptOffer(o); m = "Annahme eingetragen, Projekt angelegt."; }
    if (what === "stornieren") { await cancelOffer(o); m = "Angebot storniert."; }
  } catch (e) { back(path, e); }
  ok(path, m || "Keine Änderung.");
}
export async function newInvoice(f: FormData) {
  await requireAdmin();
  const p = `/intern/projekte/${id(f, "project")}/`;
  let inv = "";
  try { inv = await createInvoice(id(f, "offer"), s(f, "period", 60), s(f, "service", 100), s(f, "address", 500)); } catch (e) { back(p, e); }
  redirect(`/intern/rechnung/${inv}/`);
}
export async function setInvoice(f: FormData) { await requireAdmin(); const st = s(f, "status"); if (["bezahlt", "storniert"].includes(st)) await q("update invoices set status=$2, paid_at=case when $2='bezahlt' then now() end where id=$1 and status='offen'", [id(f), st]); refresh(); }

export async function updateProject(f: FormData) {
  await requireAdmin();
  const p = id(f), path = `/intern/projekte/${p}/`, st = s(f, "status"), v = s(f, "vorschau", 500);
  let m = "Projektstand gespeichert.";
  try {
    if (!(st in projektStatus)) throw new BusinessError("Unbekannter Status.");
    if (v && !/^https:\/\/[^\s]+$/.test(v)) throw new BusinessError("Der Vorschaulink muss mit https:// beginnen.");
    const r = await setProjectStatus(p, st as ProjektStatus, { note: s(f, "note", 1000), preview: v || null, notify: f.get("mail") === "on" });
    if (r) m += r === "gesendet" ? " Der Kunde wurde per E-Mail informiert." : r === "testpostfach" ? " Testbetrieb: Die E-Mail liegt im Testpostfach." : " Der Mailversand ist fehlgeschlagen.";
  } catch (e) { back(path, e); }
  ok(path, m);
}
export async function addChange(f: FormData) { await requireAdmin(); if (s(f, "place") && s(f, "after") && s(f, "reason")) await q("insert into changes(project_id,place,before_text,after_text,reason) values ($1,$2,$3,$4,$5)", [id(f), s(f, "place", 300), s(f, "before", 1000) || null, s(f, "after", 1000), s(f, "reason", 1000)]); refresh(); }
export async function addApproval(f: FormData) { await requireAdmin(); if (s(f, "subject")) await q("insert into approvals(project_id,subject,details) values ($1,$2,$3)", [id(f), s(f, "subject", 300), s(f, "details", 2000)]); refresh(); }
export async function addTime(f: FormData) { await requireAdmin(); const m = int(f, "minutes"), k = s(f, "kind"); if (m >= 1 && m <= 1440) await q("insert into time_entries(project_id,minutes,note,kind) values ($1,$2,$3,$4)", [id(f), Math.round(m), s(f, "note", 300), ["aktiv", "automatisiert", "sonstig"].includes(k) ? k : "aktiv"]); refresh(); }
export async function addCost(f: FormData) {
  await requireAdmin();
  const p = id(f), k = s(f, "kind"), path = `/intern/projekte/${p}/`;
  try { const c = cent(f, "betrag"); if (!c || !["software", "fremd", "sonstige"].includes(k)) throw new BusinessError("Bitte Art und Betrag angeben."); await q("insert into costs(project_id,kind,cents,note) values ($1,$2,$3,$4)", [p, k, c, s(f, "note", 300)]); } catch (e) { back(path, e); }
  refresh();
}
export async function addPayment(f: FormData) {
  await requireAdmin();
  const p = id(f), path = `/intern/projekte/${p}/`, am = s(f, "am");
  try { const c = cent(f, "betrag"); if (!c || !/^\d{4}-\d\d-\d\d$/.test(am)) throw new BusinessError("Bitte Betrag und Eingangsdatum angeben."); await q("insert into payments(project_id,cents,note,received_on) values ($1,$2,$3,$4)", [p, c, s(f, "note", 300), am]); } catch (e) { back(path, e); }
  refresh();
}
export async function addMessage(f: FormData) { const u = await requireAdmin(), t = s(f, "text"); if (t) await q("insert into messages(project_id,from_customer,author,body) values ($1,false,$2,$3)", [id(f), u.name, t]); await q("update messages set read_at=now() where project_id=$1 and from_customer and read_at is null", [id(f)]); refresh(); }
/** Endgültiges Löschen nur ohne Auftrag. Abgeschlossene Verträge und Rechnungen bleiben erhalten. */
export async function deleteProject(f: FormData) {
  await requireAdmin();
  const p = id(f), path = `/intern/projekte/${p}/`;
  if (f.get("ok") !== "on") return ok(path, "Bitte das Löschen bestätigen.");
  const x = await one<{ gebunden: boolean }>("select (offer_id is not null or exists(select 1 from offers where project_id=p.id and accepted_at is not null) or exists(select 1 from payments where project_id=p.id) or exists(select 1 from support_contracts where project_id=p.id)) gebunden from projects p where id=$1", [p]);
  if (!x || x.gebunden) return ok(path, "Dieses Projekt hat einen Auftrag oder Zahlungen. Es kann nur archiviert werden.");
  await q("delete from support_requests where project_id=$1", [p]); await q("delete from offers where project_id=$1", [p]); await q("delete from projects where id=$1", [p]);
  ok("/intern/projekte/", "Projekt gelöscht.");
}

export async function saveCustomer(f: FormData) {
  await requireAdmin();
  const c = id(f), path = `/intern/kunden/${c}/`;
  if (!s(f, "company") || !s(f, "contact_name")) return ok(path, "Firma und Ansprechpartner dürfen nicht leer sein.");
  await q("update customers set company=$2,contact_name=$3,phone=$4,website=$5,address=$6,industry=$7,notes=$8 where id=$1", [c, s(f, "company", 200), s(f, "contact_name", 200), s(f, "phone", 40) || null, s(f, "website", 253) || null, s(f, "address", 500), s(f, "industry", 60) || null, s(f, "notes")]);
  ok(path, "Kundendaten gespeichert.");
}
export async function newCustomer(f: FormData) {
  await requireAdmin();
  const mail = s(f, "email", 254);
  if (!s(f, "company") || !s(f, "contact_name") || !/^\S+@\S+\.\S+$/.test(mail)) return ok("/intern/kunden/", "Bitte Firma, Ansprechpartner und E-Mail angeben.");
  const r = await one<{ id: string }>("insert into customers(company,contact_name,email,email_norm) values ($1,$2,$3,lower($3)) on conflict (email_norm) do nothing returning id", [s(f, "company", 200), s(f, "contact_name", 200), mail]);
  if (!r) return ok("/intern/kunden/", "Diese E-Mail-Adresse gehört bereits zu einem Kunden.");
  redirect(`/intern/kunden/${r.id}/`);
}
export async function archiveCustomer(f: FormData) { await requireAdmin(); await q("update customers set archived_at=case when archived_at is null then now() end where id=$1", [id(f)]); refresh(); }

export async function confirmSupport(f: FormData) {
  await requireAdmin();
  const path = "/intern/support/", p = s(f, "project");
  try { await supportBestaetigen(id(f), id(f, "customer"), isUuid(p) ? p : null, s(f, "start")); } catch (e) { back(path, e); }
  ok(path, "Support bestätigt.");
}
export async function supportRequestAction(f: FormData) {
  await requireAdmin();
  const r = id(f), w = s(f, "what");
  if (w === "arbeit") await q("update support_requests set status='in_arbeit' where id=$1 and status in ('neu','zustimmung')", [r]);
  if (w === "erledigt" || w === "abgelehnt") await q("update support_requests set status=$2, closed_at=now() where id=$1 and closed_at is null", [r, w]);
  refresh();
}
/** Fragt Zustimmung zu Mehraufwand an. Der Kunde entscheidet im Kundenbereich. */
export async function askExtra(f: FormData) {
  await requireAdmin();
  const path = "/intern/support/", m = int(f, "minutes");
  try { const c = cent(f, "betrag"); if (!(m >= 1 && m <= 600) || c === undefined) throw new BusinessError("Bitte Minuten und Preis angeben."); await q("update support_requests set extra_minutes=$2,extra_cents=$3,extra_approved_at=null,extra_approved_by=null,status='zustimmung' where id=$1 and kind='aufgabe' and not is_defect and closed_at is null", [id(f), Math.round(m), c]); } catch (e) { back(path, e); }
  ok(path, "Der Kunde sieht die Anfrage im Kundenbereich.");
}
export async function logSupport(f: FormData) {
  await requireAdmin();
  const c = id(f), path = "/intern/support/", r = s(f, "request");
  try { await zeitBuchen(c, Math.round(int(f, "minutes")), s(f, "note", 300), isUuid(r) ? r : null); } catch (e) { back(path, e); }
  ok(path, "Zeit gebucht.");
}
export async function addReport(f: FormData) {
  await requireAdmin();
  const v = ["period", "done", "measured", "uncertain", "next"].map((k) => s(f, k));
  if (v.some((x) => !x)) return ok(`/intern/projekte/${id(f)}/`, "Bitte alle Bereiche des Berichts ausfüllen, auch Unsicherheiten.");
  await q("insert into reports(project_id,period,done,measured,uncertain,next_steps,published_at) values ($1,$2,$3,$4,$5,$6,case when $7 then now() end)", [id(f), ...v, f.get("publish") === "on"]);
  refresh();
}
export async function publishReport(f: FormData) { await requireAdmin(); await q("update reports set published_at=now() where id=$1 and published_at is null", [id(f)]); refresh(); }
export async function addDocument(f: FormData) {
  await requireAdmin();
  const p = id(f), path = `/intern/projekte/${p}/`, x = f.get("file");
  if (!(x instanceof File)) return ok(path, "Bitte eine Datei auswählen.");
  const b = Buffer.from(await x.arrayBuffer()), r = pruefeDatei(x.name, b);
  if (!r.ok) return ok(path, r.fehler);
  await q("insert into documents(project_id,name,mime,bytes) values ($1,$2,$3,$4)", [p, r.name, r.mime, b]);
  refresh();
}
export async function inviteCustomer(f: FormData) {
  await requireAdmin();
  const p = id(f), path = `/intern/projekte/${p}/`;
  const c = await one<{ email: string }>("select c.email from projects p join customers c on c.id=p.customer_id where p.id=$1", [p]);
  if (!c) return;
  const r = await invite(c.email, "kunde", p);
  ok(path, r.status === "gesendet" ? `Einladung an ${c.email} gesendet.` : r.status === "testpostfach" ? "Testbetrieb: Die Einladung liegt im Testpostfach." : "Mailversand fehlgeschlagen. Bitte erneut versuchen.");
}
export async function saveCapacity(f: FormData) {
  await requireAdmin();
  const h = int(f, "stunden"), r = int(f, "satz");
  if (h > 0 && h <= 168 && r > 0 && r < 1000) await q("update settings set value=$1 where key='kapazitaet'", [{ stundenProWoche: h, zielstundensatz: r }]);
  refresh();
}
