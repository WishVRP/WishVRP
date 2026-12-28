import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { euro, offers, promo, promoApplies, type OfferKey } from "@/config/offers";
import { abs, site, taxNote } from "@/config/site";
import { isUuid, one, q, tx } from "./db";
import { count } from "./limits";
import { sendMail } from "./mail";

export class BusinessError extends Error {}
const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined);
const ref = () => { const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; return "FM-" + [...randomBytes(8)].map((b) => a[b % a.length]).join(""); };

export const inquirySchema = z.object({
  key: z.uuid(),
  offer: z.enum(["bestand", "neubau", "betreuung"], { error: "Bitte wählen Sie eine Leistung." }),
  domain: opt(253),
  system: opt(60),
  pages: opt(40),
  languages: opt(60),
  locations: opt(40),
  service: z.string().trim().max(200).refine((s) => s.length >= 2, { error: "Bitte nennen Sie Ihre wichtigste Leistung." }),
  goal: z.string().trim().max(2000).optional().transform((v) => v || undefined),
  company: z.string().trim().max(200).refine((s) => s.length >= 2 && !/[\r\n]/.test(s), { error: "Bitte geben Sie Ihre Firma an." }),
  name: z.string().trim().max(200).refine((s) => s.length >= 2 && !/[\r\n]/.test(s), { error: "Bitte geben Sie Ihren Namen an." }),
  email: z.email({ error: "Bitte prüfen Sie Ihre E-Mail-Adresse." }).max(254),
  phone: opt(40),
  privacy: z.literal("ja", { error: "Bitte bestätigen Sie, dass Sie die Datenschutzhinweise gelesen haben." }),
  findings: opt(4000),
}).superRefine((v, c) => {
  if (v.offer !== "neubau" && !v.domain) c.addIssue({ code: "custom", path: ["domain"], message: "Bitte geben Sie die Adresse Ihrer Website an." });
  if (v.domain && !/^(https?:\/\/)?[a-z0-9äöüß-]+(\.[a-z0-9äöüß-]+)+(\/\S*)?$/i.test(v.domain)) c.addIssue({ code: "custom", path: ["domain"], message: "Das sieht nicht wie eine Webadresse aus. Beispiel: ihre-firma.de" });
});
export type InquiryInput = z.infer<typeof inquirySchema>;

export async function createInquiry(v: InquiryInput): Promise<{ ref: string; fresh: boolean }> {
  let findings: string[] | null = null;
  try { const p = JSON.parse(v.findings ?? "null") as unknown; if (Array.isArray(p)) findings = p.filter((x): x is string => typeof x === "string").slice(0, 5).map((x) => x.slice(0, 200)); } catch { /* ohne Befunde */ }
  const data = { domain: v.domain?.split(/[?#]/)[0], system: v.system, pages: v.pages, languages: v.languages, locations: v.locations, service: v.service, goal: v.goal };
  const row = await one<{ ref: string }>(
    `insert into inquiries(ref,idempotency_key,offer_key,company,contact_name,email,phone,data,findings) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     on conflict (idempotency_key) do nothing returning ref`,
    [ref(), v.key, v.offer, v.company, v.name, v.email, v.phone ?? null, data, findings ? JSON.stringify(findings) : null],
  );
  if (!row) return { ref: (await one<{ ref: string }>("select ref from inquiries where idempotency_key=$1", [v.key]))!.ref, fresh: false };

  const o = offers[v.offer];
  const facts = [["Leistung", o.name], ["Website", data.domain], ["System", v.system], ["Seiten", v.pages], ["Sprachen", v.languages], ["Standorte", v.locations], ["Hauptleistung", v.service], ["Ziel", v.goal]].filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`).join("\n");
  const toUs = await sendMail({ to: process.env.MAIL_TO || "testpostfach@localhost", replyTo: v.email, subject: `Neue Anfrage ${row.ref}`, text: `${v.company}, ${v.name}\n${v.email}${v.phone ? `\n${v.phone}` : ""}\n\n${facts}${findings ? `\n\nBefunde aus dem SEO-Check:\n- ${findings.join("\n- ")}` : ""}` });
  const toYou = await sendMail({ to: v.email, subject: `Ihre Anfrage bei FMGR (${row.ref})`, text: `Guten Tag ${v.name},\n\nvielen Dank für Ihre Anfrage. Sie ist unverbindlich. Ein Vertrag entsteht erst, wenn Sie ein Angebot von uns annehmen.\n\n${facts}\n\nSo geht es weiter: Wir prüfen Umfang und System. Danach erhalten Sie ein Angebot mit festem Preis oder eine Rückfrage. Bitte senden Sie uns keine Passwörter.\n\nFMGR` });
  await q("update inquiries set mail_ok=$2 where ref=$1", [row.ref, toUs !== "fehler" && toYou !== "fehler"]);
  await count("anfrage");
  return { ref: row.ref, fresh: true };
}

/* ---------- Einführungsaktion ---------- */
export type PromoState = { active: boolean; key: string; maxCustomers: number; monthlyDurationMonths: number };

/** Belegte Plätze: angenommene Kunden plus gültige, bereits versendete Aktionsangebote. So bleibt ein zugesagter Preis immer einlösbar. */
async function promoFree(c: PoolClient, p: PromoState, customerId: string): Promise<boolean> {
  await c.query("insert into promo_campaigns(key,max_customers) values ($1,$2) on conflict (key) do nothing", [p.key, p.maxCustomers]);
  const camp = await one<{ max_customers: number }>("select max_customers from promo_campaigns where key=$1 for update", [p.key], c);
  const used = await q<{ customer_id: string }>(
    `select customer_id from promo_redemptions where promo_key=$1
     union select customer_id from offers where promo_key=$1 and status='gesendet' and valid_until >= current_date`, [p.key], c);
  return used.some((u) => u.customer_id === customerId) || used.length < camp!.max_customers;
}

export async function createOffer(inquiryId: string, o: { priceCents?: number; validDays?: number; calc?: object; wishPromo?: boolean }, p: PromoState = promo) {
  return tx(async (c) => {
    const i = await one<{ id: string; offer_key: OfferKey; company: string; contact_name: string; email: string; phone: string | null }>("select * from inquiries where id=$1 for update", [inquiryId], c);
    if (!i) throw new BusinessError("Anfrage nicht gefunden.");
    const cust = (await one<{ id: string }>(
      `insert into customers(company,contact_name,email,email_norm,phone) values ($1,$2,$3,lower($3),$4)
       on conflict (email_norm) do update set company=excluded.company returning id`, [i.company, i.contact_name, i.email, i.phone], c))!;
    const def = offers[i.offer_key];
    let price = def.regularCents, kind = "regulaer";
    if (o.priceCents !== undefined && o.priceCents !== def.regularCents) { price = o.priceCents; kind = "individuell"; }
    else if (o.wishPromo && promoApplies(i.offer_key, p)) {
      const old = await one("select 1 from offers where customer_id=$1 and status='angenommen' and price_kind<>'einfuehrung'", [cust.id], c);
      if (old) throw new BusinessError("Die Einführung gilt nur für Neukunden. Dieser Kunde hat bereits einen Auftrag zum regulären Preis.");
      if (!(await promoFree(c, p, cust.id))) throw new BusinessError("Die Einführungsplätze sind vergeben oder durch offene Angebote belegt.");
      price = def.introCents; kind = "einfuehrung";
    }
    const isPromo = kind === "einfuehrung";
    const r = await one<{ id: string }>(
      `insert into offers(number,inquiry_id,customer_id,offer_key,title,scope,price_cents,regular_cents,billing,price_kind,promo_key,promo_months,tax_note,calc,valid_until)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,current_date+$15::int) returning id`,
      [ref().replace("FM", "AN"), i.id, cust.id, def.key, def.name, JSON.stringify({ limits: def.limits, includes: def.includes, excludes: def.excludes }), price, def.regularCents, def.interval, kind, isPromo ? p.key : null, isPromo && def.interval === "monatlich" ? p.monthlyDurationMonths : null, taxNote, o.calc ?? null, o.validDays ?? 21], c);
    await c.query("update inquiries set status='angebot', customer_id=$2 where id=$1", [i.id, cust.id]);
    return r!.id;
  });
}

const secret = () => process.env.AUTH_SECRET || (() => { throw new Error("AUTH_SECRET fehlt"); })();
export const offerToken = (id: string) => createHmac("sha256", secret()).update(`angebot:${id}`).digest("base64url");
export const validOfferToken = (id: string, t: string) => { if (!isUuid(id)) return false; const a = Buffer.from(offerToken(id)), b = Buffer.from(t); return a.length === b.length && timingSafeEqual(a, b); };
export const offerLink = (id: string) => abs(`/angebot/${id}/${offerToken(id)}/`);

export type OfferRow = { id: string; number: string; customer_id: string; inquiry_id: string | null; offer_key: OfferKey; title: string; scope: { limits: string[]; includes: { title: string; items: string[] }[]; excludes: string[] }; price_cents: number; regular_cents: number; billing: "einmalig" | "monatlich"; price_kind: string; promo_key: string | null; promo_months: number | null; tax_note: string; status: string; valid_until: string; company: string; contact_name: string; email: string; expired: boolean };
export const getOffer = (id: string) => one<OfferRow>("select o.*, o.valid_until::text as valid_until, (o.valid_until < current_date) as expired, c.company, c.contact_name, c.email from offers o join customers c on c.id=o.customer_id where o.id=$1", [id]);
export const offerPriceText = (o: Pick<OfferRow, "price_cents" | "billing" | "promo_months" | "regular_cents">) => `${euro(o.price_cents)} ${o.billing === "monatlich" ? "pro Monat" : "einmalig"}${o.promo_months ? ` für ${o.promo_months} Monate, danach ${euro(o.regular_cents)} pro Monat` : ""}`;

export async function sendOffer(id: string) {
  const o = await getOffer(id);
  if (!o || o.status !== "entwurf") throw new BusinessError("Nur Entwürfe können versendet werden.");
  await tx(async (c) => {
    if (o.promo_key && !(await promoFree(c, { ...promo, key: o.promo_key }, o.customer_id))) throw new BusinessError("Die Einführungsplätze sind inzwischen vergeben. Bitte ein neues Angebot zum regulären Preis anlegen.");
    const r = await c.query("update offers set status='gesendet', sent_at=now() where id=$1 and status='entwurf'", [id]);
    if (!r.rowCount) throw new BusinessError("Dieses Angebot wurde bereits versendet.");
  });
  return sendMail({ to: o.email, subject: `Ihr Angebot ${o.number} von FMGR`, text: `Guten Tag ${o.contact_name},\n\nhier ist Ihr Angebot: ${o.title}, ${offerPriceText(o)}.\n${o.tax_note}\n\nUmfang ansehen und entscheiden:\n${offerLink(id)}\n\nDas Angebot gilt bis ${new Date(o.valid_until).toLocaleDateString("de-DE")}.\n\nFMGR` });
}

/** Annahme ist wiederholbar: ein zweiter Klick ändert nichts. */
export async function acceptOffer(id: string): Promise<{ projectId: string; fresh: boolean }> {
  const res = await tx(async (c) => {
    const o = await one<OfferRow>("select o.*, (o.valid_until < current_date) as expired, c.company from offers o join customers c on c.id=o.customer_id where o.id=$1 for update of o", [id], c);
    if (!o) throw new BusinessError("Angebot nicht gefunden.");
    if (o.status === "angenommen") return { projectId: (await one<{ id: string }>("select id from projects where offer_id=$1", [id], c))!.id, fresh: false };
    if (o.status !== "gesendet") throw new BusinessError("Dieses Angebot kann nicht mehr angenommen werden.");
    if (o.expired) throw new BusinessError("Die Frist dieses Angebots ist abgelaufen. Bitte fragen Sie ein aktuelles Angebot an.");
    if (o.promo_key) {
      if (!(await promoFree(c, { ...promo, key: o.promo_key }, o.customer_id))) throw new BusinessError("Die Einführungsplätze sind vergeben.");
      await c.query("insert into promo_redemptions(promo_key,customer_id) values ($1,$2) on conflict do nothing", [o.promo_key, o.customer_id]);
    }
    await c.query("update offers set status='angenommen', accepted_at=now() where id=$1", [id]);
    await c.query("update inquiries set status='angenommen' where id=$1", [o.inquiry_id]);
    const p = await one<{ id: string }>("insert into projects(customer_id,offer_id,title,phase) values ($1,$2,$3,$4) returning id", [o.customer_id, id, `${o.title} – ${o.company}`, o.offer_key === "betreuung" ? "betreuung" : "start"], c);
    const items = o.scope.includes.flatMap((g) => g.items), spaet = (x: string) => /30 Tagen/.test(x);
    const list = ["Zugänge per Einladung erhalten", ...(items.includes("Ausgangsmessung") ? [] : ["Ausgangsmessung"]), ...items.filter((x) => !spaet(x)), ...(o.offer_key === "betreuung" ? [] : ["Mobile Abnahme", "Freigabe des Kunden einholen"]), ...items.filter(spaet)];
    for (const t of [...new Set(list)]) await c.query("insert into tasks(project_id,title,visible) values ($1,$2,true)", [p!.id, t]);
    if (o.offer_key !== "betreuung") await c.query("insert into tasks(project_id,title,kind,due) values ($1,'Auswertung nach 30 Tagen planen (Termin nach Abnahme anpassen)','wiedervorlage',current_date+45)", [p!.id]);
    return { projectId: p!.id, fresh: true };
  });
  if (res.fresh) await count("angebot_angenommen");
  return res;
}

export async function cancelOffer(id: string) {
  await tx(async (c) => {
    const o = await one<{ status: string; customer_id: string; promo_key: string | null }>("select status,customer_id,promo_key from offers where id=$1 for update", [id], c);
    if (!o || !["entwurf", "gesendet", "angenommen"].includes(o.status)) throw new BusinessError("Dieses Angebot ist bereits abgeschlossen.");
    await c.query("update offers set status='storniert', cancelled_at=now() where id=$1", [id]);
    // Der Platz wird nur frei, wenn der Kunde kein anderes angenommenes Aktionsangebot hat.
    if (o.promo_key) await c.query("delete from promo_redemptions r where promo_key=$1 and customer_id=$2 and not exists (select 1 from offers where customer_id=$2 and promo_key=$1 and status='angenommen')", [o.promo_key, o.customer_id]);
  });
}

/* ---------- Rechnungen ohne Sofortzahlung ---------- */
export function invoiceGaps(): string[] {
  const o = site.operator, g: string[] = [];
  if (!o.legalName || !o.street || !o.city) g.push("Name und Anschrift des Betreibers");
  if (!site.taxMode) g.push("Steuerstatus");
  if (!o.vatId) g.push("Steuernummer oder USt-IdNr.");
  if (site.taxMode === "netto" || site.taxMode === "brutto") g.push("Ausweis von Steuersatz und Steuerbetrag (vor Nutzung mit Steuerberatung festlegen)");
  return g;
}
export async function createInvoice(offerId: string, period: string, serviceDate: string, address: string) {
  const gaps = invoiceGaps();
  if (gaps.length) throw new BusinessError(`Rechnung nicht möglich. Es fehlt: ${gaps.join(", ")}.`);
  const o = await getOffer(offerId);
  if (!o || o.status !== "angenommen") throw new BusinessError("Rechnungen gibt es nur zu angenommenen Angeboten.");
  if (!address.trim() || !serviceDate.trim()) throw new BusinessError("Rechnungsanschrift und Leistungszeitraum angeben.");
  const n = await one<{ n: string }>("select nextval('invoice_seq')::text as n");
  try {
    return (await one<{ id: string }>("insert into invoices(number,offer_id,period,amount_cents,issuer,recipient,title,tax_note,service_date,due_on) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,current_date+14) returning id",
      [`${new Date().getFullYear()}-${n!.n.padStart(4, "0")}`, offerId, period || "einmalig", o.price_cents, site.operator, { address }, o.title, o.tax_note, serviceDate]))!.id;
  } catch (e) { if ((e as { code?: string }).code === "23505") throw new BusinessError("Für diesen Zeitraum gibt es bereits eine Rechnung."); throw e; }
}
