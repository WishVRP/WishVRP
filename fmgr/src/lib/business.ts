import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { angebotName, euro, NACHTRAG, supportEnde, supportPreis, type AltKey, type Katalog, type LeistungKey } from "@/config/katalog";
import { abs, site, taxNote } from "@/config/site";
import { isUuid, one, q, tx } from "./db";
import { katalogFrisch, getBetreiber } from "./inhalte";
import { count } from "./limits";
import { anUns, sendMail } from "./mail";
import { berechne, beschreibe, planSchema, type Plan } from "./planung";
import { vorlagen } from "./vorlagen";

export class BusinessError extends Error {}
const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined);
export const zufall = (n = 8) => { const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; return [...randomBytes(n)].map((b) => a[b % a.length]).join(""); };
const ref = () => `FM-${zufall()}`;
export const kontaktFelder = {
  company: z.string().trim().max(200).refine((s) => s.length >= 2 && !/[\r\n]/.test(s), { error: "Bitte geben Sie Ihre Firma an." }),
  name: z.string().trim().max(200).refine((s) => s.length >= 2 && !/[\r\n]/.test(s), { error: "Bitte geben Sie Ihren Namen an." }),
  email: z.email({ error: "Bitte prüfen Sie Ihre E-Mail-Adresse." }).max(254),
  phone: opt(40),
  privacy: z.literal("ja", { error: "Bitte bestätigen Sie, dass Sie die Datenschutzhinweise gelesen haben." }),
};
export type AnfrageKey = LeistungKey | "individuell" | "unsicher";
export type OfferKey = LeistungKey | "individuell" | AltKey;

export const inquirySchema = z.object({
  key: z.uuid(),
  offer: z.enum(["seo", "onepager", "business", "premium", "individuell", "unsicher"], { error: "Bitte wählen Sie eine Leistung." }),
  domain: opt(253), system: opt(60), pages: opt(40), languages: opt(60), locations: opt(40),
  service: opt(200), goal: opt(2000),
  ...kontaktFelder,
  findings: opt(12000), analyseId: opt(20).refine((v) => !v || /^CH-[A-Z2-9]{8}$/.test(v), { error: "Die Analyse-ID ist ungültig." }), analyseZeit: opt(40).refine((v) => !v || !Number.isNaN(Date.parse(v)), { error: "Der Zeitpunkt der Analyse ist ungültig." }),
  direkt: opt(4),
  plan: planSchema.optional(),
}).superRefine((v, c) => {
  if (v.direkt && (v.goal ?? "").length < 5) c.addIssue({ code: "custom", path: ["goal"], message: "Bitte schreiben Sie kurz, was Sie vorhaben." });
  if (!v.plan && !v.direkt && (v.service ?? "").length < 2) c.addIssue({ code: "custom", path: ["service"], message: "Bitte nennen Sie Ihre wichtigste Leistung." });
  if (v.offer === "seo" && !v.domain) c.addIssue({ code: "custom", path: ["domain"], message: "Bitte geben Sie die Adresse Ihrer Website an." });
  if (v.domain && !/^(https?:\/\/)?[a-z0-9äöüß-]+(\.[a-z0-9äöüß-]+)+(\/\S*)?$/i.test(v.domain)) c.addIssue({ code: "custom", path: ["domain"], message: "Das sieht nicht wie eine Webadresse aus. Beispiel: ihre-firma.de" });
});
export type InquiryInput = z.infer<typeof inquirySchema>;

/** Was der Kunde für diese Leistung bereitstellt. Vorhandenes Material wird als Aufgabe zum Hochladen geführt. */
function material(k: Katalog, key: string, plan?: Plan): { code: string; titel: string }[] {
  const l = k.leistungen[key as LeistungKey];
  if (key === "seo") return [{ code: "zugang", titel: "Eingeladenen Zugang zum Website-System einrichten" }, { code: "leistungen", titel: "Kurze Angaben zu Ihren Leistungen schreiben" }];
  const hat = (m: Plan["material"][number]) => !plan || plan.material.includes(m), texte = plan?.funktionen.includes("texte") || (l && key !== "onepager");
  return [
    hat("logo") ? { code: "logo", titel: "Logo hochladen" } : { code: "logo", titel: "Kein Logo vorhanden: Schreibweise des Firmennamens bestätigen" },
    { code: "texte", titel: texte ? "Stichworte oder vorhandene Texte senden" : "Texte senden" },
    { code: "bilder", titel: "Bilder hochladen" },
    { code: "recht", titel: "Rechtstexte für Impressum und Datenschutz senden" },
  ];
}

export async function createInquiry(v: InquiryInput): Promise<{ ref: string; fresh: boolean }> {
  const k = await katalogFrisch();
  const r = v.plan ? berechne(k, v.plan) : null, key: AnfrageKey = r ? r.empfehlung : v.offer;
  let findings: string[] | null = null;
  try { const p = JSON.parse(v.findings ?? "null") as unknown; if (Array.isArray(p)) findings = p.filter((x): x is string => typeof x === "string").slice(0, 40).map((x) => x.slice(0, 200)); } catch { /* ohne Befunde */ }
  const data = { domain: v.domain?.split(/[?#]/)[0], system: v.system, pages: v.pages, languages: v.languages, locations: v.locations, service: v.service, goal: v.goal, analyse: v.analyseId, analysiert: v.analyseZeit ? new Date(v.analyseZeit).toISOString() : undefined, preis: !r && key in k.leistungen ? euro(k.leistungen[key as LeistungKey].cents) : undefined, art: v.direkt ? "Kurzanfrage, Auswahl kann unvollständig sein" : undefined };
  const name = key === "unsicher" ? "Beratung gewünscht" : angebotName(k, key);
  const fakten: [string, string][] = ([["Leistung", name], ...(r ? [["Einmaliger Preis", r.einmalCents === null ? "nach Prüfung" : euro(r.einmalCents)] as [string, string]] : data.preis ? [["Einmaliger Preis", data.preis] as [string, string]] : []), ...(r?.support ? [["Optionaler Support", `${r.support.monate} ${r.support.monate === 1 ? "Monat" : "Monate"}, ${euro(r.support.monatCents, true)} monatlich, zusammen ${euro(r.support.gesamtCents, true)}`] as [string, string]] : []),
    ["Website", data.domain], ["System", v.system], ["Seiten", v.pages], ["Sprachen", v.languages], ["Standorte", v.locations], ["Hauptleistung", v.service], ["Ziel", v.goal], ["Analyse-ID", data.analyse], ["Website geprüft am", data.analysiert && new Date(data.analysiert).toLocaleString("de-DE", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Berlin" })], ["Gefundene Punkte", findings?.length ? String(findings.length) : undefined], ...(v.plan ? beschreibe(v.plan).slice(1).filter(([x]) => x !== "Support") : []), ...(r?.individuell.length ? [["Einzeln zu kalkulieren", r.individuell.join(", ")] as [string, string]] : [])] as [string, string | undefined][]).filter((x): x is [string, string] => !!x[1]);

  const neu = await tx(async (c) => {
    const row = await one<{ id: string; ref: string }>(
      `insert into inquiries(ref,idempotency_key,offer_key,company,contact_name,email,phone,data,findings,plan) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) on conflict (idempotency_key) do nothing returning id,ref`,
      [ref(), v.key, key, v.company, v.name, v.email, v.phone ?? null, data, findings ? JSON.stringify(findings) : null, v.plan ? JSON.stringify({ ...v.plan, rechnung: r }) : null], c);
    if (!row) return null;
    // Bestehende Kundendaten werden durch eine öffentliche Anfrage nie überschrieben.
    await c.query("insert into customers(company,contact_name,email,email_norm,phone,website,industry) values ($1,$2,$3,lower($3),$4,$5,$6) on conflict (email_norm) do nothing", [v.company, v.name, v.email, v.phone ?? null, data.domain ?? null, v.plan?.branche ?? null]);
    const cust = (await one<{ id: string }>("select id from customers where email_norm=lower($1)", [v.email], c))!;
    await c.query("update inquiries set customer_id=$2 where id=$1", [row.id, cust.id]);
    const p = (await one<{ id: string; number: string }>("insert into projects(customer_id,inquiry_id,title,summary) values ($1,$2,$3,$4) returning id,number", [cust.id, row.id, `${name} – ${v.company}`, fakten.map(([a, b]) => `${a}: ${b}`).join("\n")], c))!;
    if (key !== "unsicher") for (const m of material(k, key, v.plan)) await c.query("insert into tasks(project_id,title,visible,owner,code) values ($1,$2,true,'kunde',$3)", [p.id, m.titel, m.code]);
    return { ...row, projekt: p };
  });
  if (!neu) return { ref: (await one<{ ref: string }>("select ref from inquiries where idempotency_key=$1", [v.key]))!.ref, fresh: false };
  // Angebotsentwurf nur, wenn der Festpreis passt. Versendet wird er erst nach Prüfung.
  if (key in k.leistungen) await createOffer(neu.id, { supportMonths: r?.support?.monate, auto: true });

  const toUs = await sendMail({ to: anUns(), replyTo: v.email, ...vorlagen.intern(`Neue Anfrage ${neu.ref}`, "Neue Anfrage", [{ fakten: [["Firma", v.company], ["Kontakt", [v.name, v.email, v.phone].filter(Boolean).join("\n")], ["Projektnummer", neu.projekt.number], ...fakten] }, ...(findings ? ["Befunde aus dem Website-Check:", { liste: findings }] : []), { knopf: "Im internen Bereich öffnen", url: abs(`/intern/anfragen/${neu.id}/`) }]) });
  const toYou = await sendMail({ to: v.email, ...vorlagen.anfrageErhalten({ name: v.name, ref: neu.ref, projekt: neu.projekt.number, fakten }) });
  await q("update inquiries set mail_ok=$2 where ref=$1", [neu.ref, toUs !== "fehler" && toYou !== "fehler"]);
  await count("anfrage");
  return { ref: neu.ref, fresh: true };
}

/* ---------- Angebote ---------- */
export type Position = { titel: string; cents: number };
export type OfferOptions = { key?: LeistungKey | "individuell"; mainCents?: number; extra?: Position[]; discountCents?: number; discountReason?: string; supportMonths?: number; validDays?: number; auto?: boolean };
export async function createOffer(inquiryId: string, o: OfferOptions) {
  const k = await katalogFrisch();
  return tx(async (c) => {
    const i = await one<{ id: string; offer_key: string; company: string; customer_id: string | null }>("select id,offer_key,company,customer_id from inquiries where id=$1 for update", [inquiryId], c);
    if (!i) throw new BusinessError("Anfrage nicht gefunden.");
    if (!i.customer_id) throw new BusinessError("Diese ältere Anfrage hat keinen Kundendatensatz. Bitte zuerst einen Kunden anlegen.");
    const key = o.key ?? (i.offer_key in k.leistungen ? (i.offer_key as LeistungKey) : "individuell");
    const def = key === "individuell" ? null : k.leistungen[key];
    const main = o.mainCents ?? def?.cents;
    if (main === undefined) throw new BusinessError("Für ein individuelles Projekt bitte einen Preis eingeben.");
    const items: Position[] = [{ titel: def?.name ?? k.individuell.name, cents: main }, ...(o.extra ?? [])];
    if (items.some((x) => !Number.isInteger(x.cents) || x.cents < 0 || !x.titel.trim())) throw new BusinessError("Jede Position braucht eine Bezeichnung und einen gültigen Betrag.");
    const summe = items.reduce((a, b) => a + b.cents, 0), rabatt = o.discountCents ?? 0;
    if (rabatt < 0 || rabatt > summe) throw new BusinessError("Der Rabatt darf nicht höher sein als die Summe.");
    if (rabatt && !o.discountReason?.trim()) throw new BusinessError("Bitte den Rabatt begründen. Der Grund steht im Angebot.");
    const s = o.supportMonths ? supportPreis(k.support, o.supportMonths) : null;
    const scope = def ? { limits: def.grenzen, includes: def.umfang.map((u) => ({ title: u.titel, items: u.punkte })), excludes: [...def.nicht, NACHTRAG], kunde: def.kunde, korrekturen: def.korrekturen ?? 0 } : { limits: [], includes: [], excludes: [NACHTRAG], kunde: [], korrekturen: 0 };
    const p = await one<{ id: string }>("select id from projects where inquiry_id=$1 order by created_at limit 1", [inquiryId], c);
    const nr = (await one<{ n: string }>("select to_char(current_date,'YYYY') || '-' || lpad(nextval('offer_seq')::text,4,'0') n", [], c))!.n;
    const r = await one<{ id: string }>(
      `insert into offers(number,inquiry_id,customer_id,project_id,offer_key,title,scope,items,price_cents,regular_cents,discount_cents,discount_reason,billing,price_kind,support_months,support_month_cents,tax_note,valid_until)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'einmalig',$13,$14,$15,$16,current_date+$17::int) returning id`,
      [`AN-${nr}`, i.id, i.customer_id, p?.id ?? null, key, items[0].titel, JSON.stringify(scope), JSON.stringify(items), summe - rabatt, def?.cents ?? main, rabatt, o.discountReason?.trim() ?? "", !def || main !== def.cents || rabatt || items.length > 1 ? "individuell" : "regulaer", s?.monate ?? null, s?.monatCents ?? null, taxNote, o.validDays ?? 21], c);
    if (!o.auto) {
      await c.query("update inquiries set status='angebot' where id=$1", [i.id]);
      if (p) await c.query("update projects set status='angebot_erstellt' where id=$1 and status in ('neue_anfrage','in_pruefung','abgelehnt')", [p.id]);
    }
    return r!.id;
  });
}

const secret = () => process.env.AUTH_SECRET || (() => { throw new Error("AUTH_SECRET fehlt"); })();
export const offerToken = (id: string) => createHmac("sha256", secret()).update(`angebot:${id}`).digest("base64url");
export const validOfferToken = (id: string, t: string) => { if (!isUuid(id)) return false; const a = Buffer.from(offerToken(id)), b = Buffer.from(t); return a.length === b.length && timingSafeEqual(a, b); };
export const offerLink = (id: string) => abs(`/angebot/${id}/${offerToken(id)}/`);

export type OfferRow = { id: string; number: string; customer_id: string; customer_number: string; project_id: string | null; project_number: string | null; inquiry_id: string | null; offer_key: OfferKey; title: string; scope: { limits: string[]; includes: { title: string; items: string[] }[]; excludes: string[]; kunde?: string[]; korrekturen?: number }; items: Position[]; discount_cents: number; discount_reason: string; support_months: number | null; support_month_cents: number | null; price_cents: number; regular_cents: number; billing: "einmalig" | "monatlich"; price_kind: string; promo_key: string | null; promo_months: number | null; tax_note: string; status: string; valid_until: string; created_at: Date; sent_at: Date | null; accepted_at: Date | null; company: string; contact_name: string; email: string; address: string; expired: boolean };
export const getOffer = (id: string) => one<OfferRow>("select o.*, o.valid_until::text as valid_until, (o.valid_until < current_date) as expired, c.company, c.contact_name, c.email, c.address, c.number customer_number, p.number project_number from offers o join customers c on c.id=o.customer_id left join projects p on p.id=o.project_id where o.id=$1", [id]);
type PreisZeile = Pick<OfferRow, "price_cents" | "billing" | "promo_months" | "regular_cents"> & Partial<Pick<OfferRow, "support_months" | "support_month_cents">>;
/** Monatliche Preise kommen nur noch in historischen Angeboten vor. */
export const offerPriceText = (o: PreisZeile) => `${euro(o.price_cents)} ${o.billing === "monatlich" ? "pro Monat" : "einmalig"}${o.promo_months ? ` für ${o.promo_months} Monate, danach ${euro(o.regular_cents)} pro Monat` : ""}${o.support_months ? `, dazu ${o.support_months} ${o.support_months === 1 ? "Monat" : "Monate"} Support für ${euro(o.support_month_cents!, true)} monatlich` : ""}`;
export const offerTotal = (o: Pick<OfferRow, "price_cents" | "support_months" | "support_month_cents">) => o.price_cents + (o.support_months ?? 0) * (o.support_month_cents ?? 0);

export async function sendOffer(id: string) {
  const o = await getOffer(id);
  if (!o || o.status !== "entwurf") throw new BusinessError("Nur Entwürfe können versendet werden.");
  if (o.expired) throw new BusinessError("Die Frist dieses Entwurfs ist abgelaufen. Bitte einen neuen anlegen.");
  await tx(async (c) => {
    const r = await c.query("update offers set status='gesendet', sent_at=now() where id=$1 and status='entwurf'", [id]);
    if (!r.rowCount) throw new BusinessError("Dieses Angebot wurde bereits versendet.");
    await c.query("update inquiries set status='angebot' where id=$1", [o.inquiry_id]);
    if (o.project_id) await c.query("update projects set status='angebot_versendet' where id=$1 and status in ('neue_anfrage','in_pruefung','angebot_erstellt','abgelehnt')", [o.project_id]);
  });
  return sendMail({ to: o.email, ...vorlagen.angebotVerfuegbar({ name: o.contact_name, nr: o.number, titel: o.title, preis: offerPriceText(o), steuer: o.tax_note, bis: new Date(o.valid_until).toLocaleDateString("de-DE"), url: offerLink(id) }) });
}

/** Annahme ist wiederholbar: ein zweiter Klick ändert nichts. */
export async function acceptOffer(id: string): Promise<{ projectId: string; fresh: boolean }> {
  const res = await tx(async (c) => {
    const o = await one<OfferRow>("select o.*, (o.valid_until < current_date) as expired, c.company from offers o join customers c on c.id=o.customer_id where o.id=$1 for update of o", [id], c);
    if (!o) throw new BusinessError("Angebot nicht gefunden.");
    if (o.status === "angenommen") return { projectId: (await one<{ id: string }>("select id from projects where offer_id=$1", [id], c))!.id, fresh: false };
    if (o.status !== "gesendet") throw new BusinessError("Dieses Angebot kann nicht mehr angenommen werden.");
    if (o.expired) throw new BusinessError("Die Frist dieses Angebots ist abgelaufen. Bitte fragen Sie ein aktuelles Angebot an.");
    const vorhanden = o.project_id ? await one<{ offer_id: string | null }>("select offer_id from projects where id=$1 for update", [o.project_id], c) : undefined;
    if (vorhanden?.offer_id) throw new BusinessError("Zu diesem Projekt wurde bereits ein anderes Angebot angenommen.");
    await c.query("update offers set status='angenommen', accepted_at=now() where id=$1", [id]);
    await c.query("update inquiries set status='angenommen' where id=$1", [o.inquiry_id]);
    const titel = `${o.title} – ${o.company}`;
    const pid = vorhanden ? o.project_id! : (await one<{ id: string }>("insert into projects(customer_id,inquiry_id,title) values ($1,$2,$3) returning id", [o.customer_id, o.inquiry_id, titel], c))!.id;
    await c.query("update offers set project_id=$2 where id=$1", [id, pid]);
    for (const t of [...new Set([...o.scope.includes.flatMap((g) => g.items), "Mobile Abnahme", "Freigabe des Kunden einholen"])]) await c.query("insert into tasks(project_id,title,visible) values ($1,$2,true)", [pid, t]);
    const offen = (await one<{ n: number }>("select count(*)::int n from tasks where project_id=$1 and owner='kunde' and done_at is null", [pid], c))!.n;
    await c.query("update projects set offer_id=$2, title=$3, status=$4 where id=$1", [pid, id, titel, offen ? "materialien_fehlen" : "angenommen"]);
    return { projectId: pid, fresh: true };
  });
  if (res.fresh) {
    await count("angebot_angenommen");
    const o = (await getOffer(id))!, m = await q<{ title: string }>("select title from tasks where project_id=$1 and owner='kunde' and done_at is null order by tasks.id", [res.projectId]);
    await sendMail({ to: o.email, ...vorlagen.projektBestaetigt({ name: o.contact_name, nr: o.number, projekt: o.project_number ?? "", titel: o.title, preis: offerPriceText(o), material: m.map((x) => x.title) }) });
    await sendMail({ to: anUns(), ...vorlagen.intern(`Angebot angenommen: ${o.number}`, "Angebot angenommen", [{ fakten: [["Firma", o.company], ["Leistung", o.title], ["Preis", offerPriceText(o)]] }, { knopf: "Projekt öffnen", url: abs(`/intern/projekte/${res.projectId}/`) }]) });
  }
  return res;
}

export async function rejectOffer(id: string) {
  const o = await tx(async (c) => {
    const x = await one<{ status: string; project_id: string | null; inquiry_id: string | null; number: string }>("select status,project_id,inquiry_id,number from offers where id=$1 for update", [id], c);
    if (!x || x.status !== "gesendet") throw new BusinessError("Dieses Angebot ist nicht mehr offen.");
    await c.query("update offers set status='abgelehnt', rejected_at=now() where id=$1", [id]);
    await c.query("update inquiries set status='abgelehnt' where id=$1", [x.inquiry_id]);
    await c.query("update projects set status='abgelehnt' where id=$1 and offer_id is null", [x.project_id]);
    return x;
  });
  await sendMail({ to: anUns(), ...vorlagen.intern(`Angebot abgelehnt: ${o.number}`, "Angebot abgelehnt", ["Der Kunde hat das Angebot abgelehnt. Bitte nicht unaufgefordert nachfassen."]) });
}

export async function cancelOffer(id: string) {
  await tx(async (c) => {
    const o = await one<{ status: string }>("select status from offers where id=$1 for update", [id], c);
    if (!o || !["entwurf", "gesendet", "angenommen"].includes(o.status)) throw new BusinessError("Dieses Angebot ist bereits abgeschlossen.");
    await c.query("update offers set status='storniert', cancelled_at=now() where id=$1", [id]);
    await c.query("update projects set status='abgelehnt' where offer_id=$1 and status not in ('abgeschlossen','archiviert')", [id]);
  });
}

/* ---------- Projekte ---------- */
export const projektStatus = { neue_anfrage: "Neue Anfrage", in_pruefung: "In Prüfung", angebot_erstellt: "Angebot erstellt", angebot_versendet: "Angebot versendet", angenommen: "Angenommen", materialien_fehlen: "Materialien fehlen", in_bearbeitung: "In Bearbeitung", kundenfreigabe: "Kundenfreigabe", korrekturphase: "Korrekturphase", abgeschlossen: "Abgeschlossen", abgelehnt: "Abgelehnt", archiviert: "Archiviert" } as const;
export type ProjektStatus = keyof typeof projektStatus;
export const portalLink = (projectId: string) => abs(`/portal/${projectId}/`);
const erstNachAuftrag: ProjektStatus[] = ["angenommen", "materialien_fehlen", "in_bearbeitung", "kundenfreigabe", "korrekturphase", "abgeschlossen"];

export async function setProjectStatus(id: string, status: ProjektStatus, o: { note?: string; preview?: string | null; notify: boolean }) {
  const p = await one<{ status: string; number: string; offer_id: string | null; preview_url: string | null; contact_name: string; email: string; scope: OfferRow["scope"] | null }>("select p.status,p.number,p.offer_id,p.preview_url,c.contact_name,c.email,o.scope from projects p join customers c on c.id=p.customer_id left join offers o on o.id=p.offer_id where p.id=$1", [id]);
  if (!p) throw new BusinessError("Projekt nicht gefunden.");
  if (!p.offer_id && erstNachAuftrag.includes(status)) throw new BusinessError("Dieser Status ist erst nach einem angenommenen Angebot möglich.");
  const preview = o.preview === undefined ? p.preview_url : o.preview;
  if (status === "kundenfreigabe" && !preview) throw new BusinessError("Für die Kundenfreigabe bitte zuerst einen Vorschaulink eintragen.");
  await q("update projects set status=$2, progress_note=coalesce($3,progress_note), preview_url=$4, archived_at=case when $2='archiviert' then now() end, handed_over_on=case when $2='abgeschlossen' then coalesce(handed_over_on,current_date) else handed_over_on end where id=$1", [id, status, o.note ?? null, preview]);
  if (p.status === status) return null;
  const d = { name: p.contact_name, projekt: p.number, url: portalLink(id) };
  let mail = null, support: string | null = null;
  if (status === "abgeschlossen") {
    const s = await supportAusAngebot(id);
    if (s) support = `Ihr gebuchter Support beginnt am ${s.von} und endet am ${s.bis} von selbst.`;
  }
  if (status === "materialien_fehlen") { const m = await q<{ title: string }>("select title from tasks where project_id=$1 and owner='kunde' and done_at is null order by tasks.id", [id]); if (m.length) mail = vorlagen.materialErforderlich({ ...d, material: m.map((x) => x.title) }); }
  if (status === "in_bearbeitung" && ["angenommen", "materialien_fehlen"].includes(p.status)) mail = vorlagen.projektGestartet({ ...d, notiz: o.note ?? "" });
  if (status === "kundenfreigabe") mail = vorlagen.vorschauVerfuegbar({ ...d, runden: p.scope?.korrekturen ?? 0 });
  if (status === "abgeschlossen") mail = vorlagen.projektAbgeschlossen({ ...d, support });
  return mail && o.notify ? sendMail({ to: p.email, ...mail }) : null;
}
const iso = (d: Date) => d.toISOString().slice(0, 10), de = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("de-DE");
/** Im Angebot mitgebuchter Support beginnt am Tag nach der Übergabe, zum dort zugesagten Preis. */
async function supportAusAngebot(projectId: string) {
  const o = await one<{ id: string; customer_id: string; support_months: number; support_month_cents: number; start: string }>("select o.id,o.customer_id,o.support_months,o.support_month_cents,(p.handed_over_on+1)::text start from projects p join offers o on o.id=p.offer_id where p.id=$1 and o.support_months is not null and o.status='angenommen'", [projectId]);
  if (!o) return null;
  const s = (await katalogFrisch()).support, ende = iso(supportEnde(new Date(`${o.start}T00:00:00Z`), o.support_months));
  await q("insert into support_contracts(customer_id,project_id,offer_id,months,month_cents,minutes,starts_on,ends_on) values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict (offer_id) do nothing", [o.customer_id, projectId, o.id, o.support_months, o.support_month_cents, s.minuten, o.start, ende]);
  return { von: de(o.start), bis: de(ende) };
}

/** Erledigte Kundenaufgaben: Sind alle Unterlagen da, wird das Projekt startklar. */
export async function kundenaufgabeErledigt(projectId: string, taskId: string, c?: PoolClient) {
  await q("update tasks set done_at=now() where id=$1 and project_id=$2 and owner='kunde' and done_at is null", [Number(taskId), projectId], c);
  const r = await one<{ number: string }>("update projects set status='angenommen' where id=$1 and status='materialien_fehlen' and not exists (select 1 from tasks where project_id=$1 and owner='kunde' and done_at is null) returning number", [projectId], c);
  if (r) await sendMail({ to: anUns(), ...vorlagen.intern(`Unterlagen vollständig: ${r.number}`, "Alle Unterlagen sind da", [`Projekt ${r.number} kann beginnen.`, { knopf: "Projekt öffnen", url: abs(`/intern/projekte/${projectId}/`) }]) });
}

/* ---------- Rechnungen ohne Sofortzahlung ---------- */
export async function invoiceGaps(): Promise<string[]> {
  const o = await getBetreiber(), g: string[] = [];
  if (!o.legalName || !o.street || !o.city) g.push("Name und Anschrift des Betreibers");
  if (!o.vatId && !o.taxNumber) g.push("Steuernummer oder USt-IdNr.");
  if (site.taxMode === "netto" || site.taxMode === "brutto") g.push("Ausweis von Steuersatz und Steuerbetrag (vor Nutzung mit Steuerberatung festlegen)");
  return g;
}
export async function createInvoice(offerId: string, period: string, serviceDate: string, address: string) {
  const gaps = await invoiceGaps();
  if (gaps.length) throw new BusinessError(`Rechnung nicht möglich. Es fehlt: ${gaps.join(", ")}.`);
  const o = await getOffer(offerId);
  if (!o || o.status !== "angenommen") throw new BusinessError("Rechnungen gibt es nur zu angenommenen Angeboten.");
  if (!address.trim() || !serviceDate.trim()) throw new BusinessError("Rechnungsanschrift und Leistungszeitraum angeben.");
  const n = await one<{ n: string }>("select nextval('invoice_seq')::text as n");
  try {
    return (await one<{ id: string }>("insert into invoices(number,offer_id,period,amount_cents,issuer,recipient,title,tax_note,service_date,due_on) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,current_date+14) returning id",
      [`${new Date().getFullYear()}-${n!.n.padStart(4, "0")}`, offerId, period || "einmalig", o.price_cents, await getBetreiber(), { address }, o.title, o.tax_note, serviceDate]))!.id;
  } catch (e) { if ((e as { code?: string }).code === "23505") throw new BusinessError("Für diesen Zeitraum gibt es bereits eine Rechnung."); throw e; }
}
