"use server";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { acceptOffer, BusinessError, cancelOffer, createInvoice, createOffer, sendOffer } from "@/lib/business";
import { isUuid, one, q } from "@/lib/db";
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

export async function newOffer(f: FormData) {
  await requireAdmin();
  const i = id(f), path = `/intern/anfragen/${i}/`, eur = s(f, "price") ? int(f, "price") : undefined;
  if (eur !== undefined && !(eur >= 0 && eur < 100000)) return ok(path, "Bitte einen gültigen Betrag eingeben.");
  try { await createOffer(i, { priceCents: eur === undefined ? undefined : Math.round(eur * 100), wishPromo: f.get("promo") === "on", validDays: 21 }); } catch (e) { back(path, e); }
  ok(path, "Entwurf angelegt. Bitte Kalkulation prüfen, bevor Sie senden.");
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

export async function updateProject(f: FormData) { await requireAdmin(); const ph = s(f, "phase"); if (["start", "messung", "planung", "umsetzung", "abnahme", "nachbericht", "abgeschlossen", "betreuung"].includes(ph)) await q("update projects set phase=$2, progress_note=$3 where id=$1", [id(f), ph, s(f, "note", 1000)]); refresh(); }
export async function addChange(f: FormData) { await requireAdmin(); if (s(f, "place") && s(f, "after") && s(f, "reason")) await q("insert into changes(project_id,place,before_text,after_text,reason) values ($1,$2,$3,$4,$5)", [id(f), s(f, "place", 300), s(f, "before", 1000) || null, s(f, "after", 1000), s(f, "reason", 1000)]); refresh(); }
export async function addApproval(f: FormData) { await requireAdmin(); if (s(f, "subject")) await q("insert into approvals(project_id,subject,details) values ($1,$2,$3)", [id(f), s(f, "subject", 300), s(f, "details", 2000)]); refresh(); }
export async function addTime(f: FormData) { await requireAdmin(); const m = int(f, "minutes"); if (m >= 1 && m <= 1440) await q("insert into time_entries(project_id,minutes,note) values ($1,$2,$3)", [id(f), Math.round(m), s(f, "note", 300)]); refresh(); }
export async function addReport(f: FormData) {
  await requireAdmin();
  const v = ["period", "done", "measured", "uncertain", "next"].map((k) => s(f, k));
  if (v.some((x) => !x)) return ok(`/intern/projekte/${id(f)}/`, "Bitte alle Bereiche des Berichts ausfüllen, auch Unsicherheiten.");
  await q("insert into reports(project_id,period,done,measured,uncertain,next_steps,published_at) values ($1,$2,$3,$4,$5,$6,case when $7 then now() end)", [id(f), ...v, f.get("publish") === "on"]);
  refresh();
}
export async function publishReport(f: FormData) { await requireAdmin(); await q("update reports set published_at=now() where id=$1 and published_at is null", [id(f)]); refresh(); }
const MIME: Record<string, string> = { pdf: "application/pdf", csv: "text/csv", txt: "text/plain", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
export async function addDocument(f: FormData) {
  await requireAdmin();
  const p = `/intern/projekte/${id(f)}/`, x = f.get("file");
  if (!(x instanceof File) || !x.size) return ok(p, "Bitte eine Datei auswählen.");
  const mime = MIME[x.name.split(".").pop()?.toLowerCase() ?? ""];
  if (!mime || x.size > 4_000_000) return ok(p, "Erlaubt sind PDF, CSV, TXT, PNG, JPG, DOCX und XLSX bis 4 MB.");
  await q("insert into documents(project_id,name,mime,bytes) values ($1,$2,$3,$4)", [id(f), x.name.replace(/[^\p{L}\p{N}._ -]/gu, "_").slice(0, 150), mime, Buffer.from(await x.arrayBuffer())]);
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
