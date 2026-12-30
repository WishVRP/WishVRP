import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";

vi.stubEnv("DATABASE_URL", process.env.TEST_DATABASE_URL ?? "postgres://fmgr:fmgr@127.0.0.1:5432/fmgr_test");
vi.stubEnv("AUTH_SECRET", "nur-fuer-tests-".repeat(4));
vi.stubEnv("MAIL_TRANSPORT", "datei");
let b: typeof import("@/lib/business"), sup: typeof import("@/lib/support"), db: typeof import("@/lib/db");

beforeAll(async () => {
  if (!/_test$/.test(process.env.DATABASE_URL!)) throw new Error("Nur gegen eine Testdatenbank ausführen.");
  db = await import("@/lib/db"); b = await import("@/lib/business"); sup = await import("@/lib/support");
  await db.q("drop schema public cascade"); await db.q("create schema public");
  for (const f of fs.readdirSync("db/migrations").sort()) await db.pool.query(fs.readFileSync(`db/migrations/${f}`, "utf8"));
});
beforeEach(async () => { await db.q("truncate customers, inquiries, offers, projects, mail_outbox, support_requests, support_contracts, inhalte cascade"); vi.stubEnv("MAIL_TRANSPORT", "datei"); });
afterAll(() => db.pool.end());

const input = (n: number | string, offer = "seo", over: object = {}) => ({ key: randomUUID(), offer, domain: "test.example", service: "Dachreparatur", company: `Testbetrieb ${n}`, name: "Test Person", email: `kunde${n}@test.example`, privacy: "ja", ...over });
const ask = async (n: number | string, offer = "seo") => { const r = await b.createInquiry(b.inquirySchema.parse(input(n, offer))); return (await db.one<{ id: string }>("select id from inquiries where ref=$1", [r.ref]))!.id; };

describe("Anfrage", () => {
  it("verlangt Datenschutzhinweis, Firma und gültige Adresse", () => {
    const r = b.inquirySchema.safeParse(input(1, "seo", { privacy: undefined, company: "", email: "x", domain: "" }));
    expect(r.success).toBe(false);
    expect(new Set(r.error!.issues.map((i) => i.path[0]))).toEqual(new Set(["privacy", "company", "email"]));
    expect(b.inquirySchema.safeParse(input(1, "seo", { domain: "" })).error?.issues[0].path[0]).toBe("domain");
  });
  it("erlaubt ein Neuprojekt ohne Domain", () => { expect(b.inquirySchema.safeParse(input(1, "onepager", { domain: "" })).success).toBe(true); });
  it("weist Zeilenumbrüche in Kopfzeilenfeldern ab", () => { expect(b.inquirySchema.safeParse(input(1, "seo", { email: "a@b.de\nBcc: x@y.de" })).success).toBe(false); });
  it("legt bei doppeltem Absenden nur eine Anfrage an", async () => {
    const v = b.inquirySchema.parse(input(1));
    const r = await Promise.all([b.createInquiry(v), b.createInquiry(v), b.createInquiry(v)]);
    expect(new Set(r.map((x) => x.ref)).size).toBe(1);
    expect(r.filter((x) => x.fresh).length).toBe(1);
    expect((await db.q("select 1 from inquiries")).length).toBe(1);
    expect((await db.q("select 1 from mail_outbox")).length).toBe(2);
  });
  it("speichert Adressen ohne Parameter", async () => {
    await b.createInquiry(b.inquirySchema.parse(input(1, "seo", { domain: "test.example/a?token=geheim" })));
    expect(JSON.stringify(await db.q("select data from inquiries"))).not.toContain("geheim");
  });
  it("behält die Anfrage bei Mailfehler und meldet ihn ehrlich", async () => {
    vi.stubEnv("MAIL_TRANSPORT", "smtp"); vi.stubEnv("SMTP_HOST", "127.0.0.1"); vi.stubEnv("SMTP_PORT", "1"); vi.stubEnv("MAIL_FROM", "a@test.example");
    const r = await b.createInquiry(b.inquirySchema.parse(input(1)));
    expect(await db.one("select mail_ok from inquiries where ref=$1", [r.ref])).toEqual({ mail_ok: false });
    expect((await db.q<{ status: string }>("select status from mail_outbox")).every((m) => m.status === "fehler")).toBe(true);
  });
});

const plan = (over: object = {}) => ({ hilfe: "neu", branche: "dachdecker", ziele: ["anfragen"], seiten: ["start", "leistungen", "kontakt"], funktionen: ["texte"], material: ["logo"], ...over });
const planAnfrage = async (over: object = {}, n = 1) => { const r = await b.createInquiry(b.inquirySchema.parse(input(n, "unsicher", { service: undefined, domain: "", plan: plan(over) }))); return (await db.one<{ id: string; offer_key: string; plan: { rechnung: { einmalCents: number | null } } }>("select id,offer_key,plan from inquiries where ref=$1", [r.ref]))!; };

describe("Konfigurator-Anfrage", () => {
  it("rechnet Paket und Preis auf dem Server und legt Kunde, Projekt, Aufgaben und Entwurf an", async () => {
    const i = await planAnfrage({ support: 12, rechnung: { einmalCents: 1 }, preis: 1 });
    expect(i.offer_key).toBe("business"); expect(i.plan.rechnung.einmalCents).toBe(49900);
    const o = await db.q<{ status: string; price_cents: number; support_months: number; support_month_cents: number }>("select status,price_cents,support_months,support_month_cents from offers");
    expect(o).toEqual([{ status: "entwurf", price_cents: 49900, support_months: 12, support_month_cents: 2465 }]);
    expect((await db.one<{ number: string }>("select number from customers"))!.number).toMatch(/^KD-\d+$/);
    expect(await db.one("select status from projects")).toEqual({ status: "neue_anfrage" });
    expect((await db.q("select 1 from tasks where owner='kunde'")).length).toBe(4);
  });
  it("legt für individuelle Vorhaben keinen Preis fest", async () => {
    const i = await planAnfrage({ funktionen: ["shop"] });
    expect(i).toMatchObject({ offer_key: "individuell", plan: { rechnung: { einmalCents: null } } });
    expect((await db.q("select 1 from offers")).length).toBe(0);
  });
  it("übernimmt gepflegte Preise sofort, lässt versendete Angebote aber unverändert", async () => {
    const alt = await b.createOffer(await ask(1, "business"), {}); await b.sendOffer(alt);
    await db.q("insert into inhalte(key,value) values ('katalog',$1)", [JSON.stringify({ leistungen: { business: { cents: 59900 } } })]);
    const neu = await b.createOffer(await ask(2, "business"), {});
    expect((await b.getOffer(neu))!.price_cents).toBe(59900); expect((await b.getOffer(alt))!.price_cents).toBe(49900);
  });
  it("überschreibt vorhandene Kundendaten nicht", async () => {
    await ask(1); await b.createInquiry(b.inquirySchema.parse(input(1, "seo", { company: "Fremde Firma" })));
    expect(await db.q("select company from customers")).toEqual([{ company: "Testbetrieb 1" }]);
  });
});

/** Angenommenes Angebot und Übergabe am angegebenen Tag */
const projekt = async (n = 1, support?: number) => { const o = await b.createOffer(await ask(n), { supportMonths: support }); await b.sendOffer(o); const { projectId } = await b.acceptOffer(o); await db.q("update tasks set done_at=now() where project_id=$1 and owner='kunde'", [projectId]); return { projectId, customerId: (await db.one<{ customer_id: string }>("select customer_id from projects where id=$1", [projectId]))!.customer_id }; };
const heute = (plus = 0) => new Date(Date.now() + plus * 864e5).toISOString().slice(0, 10);
const buche = async (p: { projectId: string; customerId: string }, months: number) => { const { ref } = await sup.supportAnfragen({ art: "buchung", months, company: "T", name: "Test Person", email: "kunde@test.example" }); return (await db.one<{ id: string }>("select id from support_requests where ref=$1", [ref]))!.id; };

describe("Support", () => {
  it("beginnt erst nach der Übergabe", async () => {
    const p = await projekt(), r = await buche(p, 3);
    await expect(sup.supportBestaetigen(r, p.customerId, p.projectId, heute())).rejects.toThrow("nach der Projektübergabe");
    await b.setProjectStatus(p.projectId, "abgeschlossen", { notify: false });
    await sup.supportBestaetigen(r, p.customerId, p.projectId, heute());
    await expect(sup.supportBestaetigen(r, p.customerId, p.projectId, heute())).rejects.toThrow("bereits bearbeitet");
    expect(await sup.vertraege()).toMatchObject([{ status: "aktiv", months: 3, month_cents: 2900, rest: 20 }]);
  });
  it("verhindert Überschneidungen und gehört immer zum richtigen Kunden", async () => {
    const p = await projekt(1), f = await projekt(2); for (const x of [p, f]) await b.setProjectStatus(x.projectId, "abgeschlossen", { notify: false });
    await sup.supportBestaetigen(await buche(p, 1), p.customerId, p.projectId, heute());
    await expect(sup.supportBestaetigen(await buche(p, 1), p.customerId, p.projectId, heute(5))).rejects.toThrow("Überschneidung");
    await expect(sup.supportBestaetigen(await buche(p, 1), f.customerId, p.projectId, heute())).rejects.toThrow("anderen Kunden");
  });
  it("bucht Minuten und verlangt für Mehraufwand eine Zustimmung", async () => {
    const p = await projekt(); await b.setProjectStatus(p.projectId, "abgeschlossen", { notify: false });
    await sup.supportBestaetigen(await buche(p, 6), p.customerId, p.projectId, heute());
    const [v] = await sup.vertraege(); expect(v.month_cents).toBe(2755);
    await sup.zeitBuchen(v.id, 15, "Text", null); expect((await sup.vertrag(v.id))!.rest).toBe(5);
    await expect(sup.zeitBuchen(v.id, 6, "Mehr", null)).rejects.toThrow("Zustimmung");
    await sup.aufgabeMelden({ projectId: p.projectId, subject: "Größere Änderung", message: "Bitte ändern", defect: false, name: "Test", email: "kunde@test.example" });
    const a = (await db.one<{ id: string }>("select id from support_requests where kind='aufgabe'"))!.id;
    await db.q("update support_requests set extra_minutes=30, extra_cents=4500, extra_approved_at=now() where id=$1", [a]);
    await sup.zeitBuchen(v.id, 25, "Mit Zustimmung", a);
    expect(await sup.vertrag(v.id)).toMatchObject({ rest: 0, verbraucht: 20, mehr: 20 });
    await expect(sup.zeitBuchen(v.id, 11, "Zu viel", a)).rejects.toThrow("Zustimmung");
  });
  it("rechnet nicht genutzte Minuten nicht in den nächsten Leistungsmonat", async () => {
    const p = await projekt(); await b.setProjectStatus(p.projectId, "abgeschlossen", { notify: false });
    await db.q("insert into support_contracts(customer_id,project_id,months,month_cents,minutes,starts_on,ends_on) values ($1,$2,3,2900,20,current_date-40,current_date+50)", [p.customerId, p.projectId]);
    const [v] = await sup.vertraege(); await db.q("insert into support_usage(contract_id,minutes,worked_on) values ($1,18,current_date-39)", [v.id]);
    expect(await sup.vertrag(v.id)).toMatchObject({ monat: { nr: 2 }, verbraucht: 0, rest: 20 });
  });
  it("nimmt Mängel ohne Support an, andere Aufgaben nicht", async () => {
    const p = await projekt(), t = { projectId: p.projectId, subject: "Formular", message: "Geht nicht", name: "Test", email: "kunde@test.example" };
    await expect(sup.aufgabeMelden({ ...t, defect: false })).rejects.toThrow("kein Support");
    await sup.aufgabeMelden({ ...t, defect: true });
    expect(await db.one("select is_defect,contract_id from support_requests")).toEqual({ is_defect: true, contract_id: null });
  });
  it("endet von selbst und erinnert genau einmal", async () => {
    const p = await projekt();
    await db.q("insert into support_contracts(customer_id,project_id,months,month_cents,minutes,starts_on,ends_on) values ($1,$2,1,2900,20,current_date-31,current_date-1),($1,null,1,2900,20,current_date-25,current_date+5)", [p.customerId, p.projectId]);
    expect((await sup.vertraege()).map((v) => v.status).sort()).toEqual(["aktiv", "beendet"]);
    expect(await sup.supportPflege()).toEqual({ beendet: 1, erinnert: 1 }); expect(await sup.supportPflege()).toEqual({ beendet: 0, erinnert: 0 });
  });
  it("startet mitgebuchten Support am Tag nach der Übergabe zum zugesagten Preis", async () => {
    const p = await projekt(1, 12); await b.setProjectStatus(p.projectId, "abgeschlossen", { notify: false }); await b.setProjectStatus(p.projectId, "in_bearbeitung", { notify: false }); await b.setProjectStatus(p.projectId, "abgeschlossen", { notify: false });
    expect(await sup.vertraege()).toMatchObject([{ months: 12, month_cents: 2465, status: "geplant" }]);
  });
  it("weist ungültige Laufzeiten ab", async () => { for (const m of [0, 13, 1.5]) await expect(sup.supportAnfragen({ art: "buchung", months: m, company: "", name: "T", email: "a@test.example" })).rejects.toThrow("Laufzeit"); });
});

describe("Projektstatus", () => {
  it("wechselt bei vollständigen Unterlagen und verlangt für die Freigabe eine Vorschau", async () => {
    const id = await b.createOffer(await ask(1), {}); await b.sendOffer(id); const { projectId } = await b.acceptOffer(id);
    const st = async () => (await db.one<{ status: string }>("select status from projects where id=$1", [projectId]))!.status;
    expect(await st()).toBe("materialien_fehlen");
    for (const t of await db.q<{ id: string }>("select id from tasks where project_id=$1 and owner='kunde'", [projectId])) await b.kundenaufgabeErledigt(projectId, t.id);
    expect(await st()).toBe("angenommen");
    await expect(b.setProjectStatus(projectId, "kundenfreigabe", { notify: false })).rejects.toThrow("Vorschaulink");
  });
  it("lässt ohne angenommenes Angebot keine Bearbeitung zu", async () => { await ask(1); const p = (await db.one<{ id: string }>("select id from projects"))!; await expect(b.setProjectStatus(p.id, "in_bearbeitung", { notify: false })).rejects.toThrow("angenommenen Angebot"); });
});

describe("Angebot und Rechnung", () => {
  it("friert Preis und Umfang nach dem Versand ein", async () => {
    const id = await b.createOffer(await ask(1), {});
    await db.q("update offers set price_cents=1 where id=$1", [id]);
    await db.q("update offers set price_cents=24900 where id=$1", [id]);
    await b.sendOffer(id);
    await expect(db.q("update offers set price_cents=1 where id=$1", [id])).rejects.toThrow("unveränderlich");
    await b.acceptOffer(id);
    await expect(db.q("update offers set scope='{}' where id=$1", [id])).rejects.toThrow("unveränderlich");
  });
  it("legt bei doppelter Annahme nur ein Projekt an", async () => {
    const id = await b.createOffer(await ask(1), {}); await b.sendOffer(id);
    const r = await Promise.all([b.acceptOffer(id), b.acceptOffer(id)]);
    expect(r[0].projectId).toBe(r[1].projectId);
    expect((await db.q("select 1 from projects")).length).toBe(1);
  });
  it("nimmt abgelaufene und stornierte Angebote nicht an", async () => {
    const a = await b.createOffer(await ask(1), { validDays: -1 });
    await expect(b.sendOffer(a)).rejects.toThrow("abgelaufen");
    await db.q("update offers set status='gesendet' where id=$1", [a]); await expect(b.acceptOffer(a)).rejects.toThrow("abgelaufen");
    const s = await b.createOffer(await ask(2), {}); await b.sendOffer(s); await b.cancelOffer(s);
    await expect(b.acceptOffer(s)).rejects.toThrow("nicht mehr");
  });
  it("führt Positionen und begründete Rabatte auf", async () => {
    const i = await ask(1, "business"), o = await b.createOffer(i, { extra: [{ titel: "Weitere Inhaltsseite", cents: 7900 }], discountCents: 5000, discountReason: "Empfehlung" });
    expect(await b.getOffer(o)).toMatchObject({ price_cents: 52800, discount_cents: 5000, price_kind: "individuell", items: [{ titel: "Business", cents: 49900 }, { titel: "Weitere Inhaltsseite", cents: 7900 }] });
    await expect(b.createOffer(i, { discountCents: 100 })).rejects.toThrow("begründen");
    await expect(b.createOffer(i, { discountCents: 9_999_900, discountReason: "x" })).rejects.toThrow("höher");
    await expect(b.createOffer(i, { key: "individuell" })).rejects.toThrow("Preis eingeben");
  });
  it("erzeugt ein PDF", async () => { const { angebotPdf } = await import("@/lib/pdf"); const f = await angebotPdf((await b.getOffer(await b.createOffer(await ask(1, "premium"), { supportMonths: 6 })))!); expect(f.subarray(0, 5).toString()).toBe("%PDF-"); expect(f.length).toBeGreaterThan(5000); });
  it("nimmt je Projekt nur ein Angebot an", async () => { const i = await ask(1), a = await b.createOffer(i, {}), c = await b.createOffer(i, { mainCents: 19900 }); await b.sendOffer(a); await b.sendOffer(c); await b.acceptOffer(a); await expect(b.acceptOffer(c)).rejects.toThrow("anderes Angebot"); });
  it("prüft den Link zum Angebot", () => {
    const id = randomUUID();
    expect(b.validOfferToken(id, b.offerToken(id))).toBe(true);
    expect(b.validOfferToken(id, b.offerToken(randomUUID()))).toBe(false);
    expect(b.validOfferToken("x", "y")).toBe(false);
  });
  it("erstellt ohne Betreiber- und Steuerangaben keine Rechnung", async () => {
    await expect(b.createInvoice(randomUUID(), "einmalig", "Januar", "Adresse")).rejects.toThrow("Es fehlt");
  });
});
