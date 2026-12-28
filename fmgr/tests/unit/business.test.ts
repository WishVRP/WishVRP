import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";

vi.stubEnv("DATABASE_URL", process.env.TEST_DATABASE_URL ?? "postgres://fmgr:fmgr@127.0.0.1:5432/fmgr_test");
vi.stubEnv("AUTH_SECRET", "nur-fuer-tests-".repeat(4));
vi.stubEnv("MAIL_TRANSPORT", "datei");
const promo = { active: true, key: "test", maxCustomers: 5, monthlyDurationMonths: 6 };
let b: typeof import("@/lib/business"), db: typeof import("@/lib/db");

beforeAll(async () => {
  if (!/_test$/.test(process.env.DATABASE_URL!)) throw new Error("Nur gegen eine Testdatenbank ausführen.");
  db = await import("@/lib/db"); b = await import("@/lib/business");
  await db.q("drop schema public cascade"); await db.q("create schema public");
  for (const f of fs.readdirSync("db/migrations").sort()) await db.pool.query(fs.readFileSync(`db/migrations/${f}`, "utf8"));
});
beforeEach(async () => { await db.q("truncate customers, inquiries, offers, promo_campaigns, promo_redemptions, projects, mail_outbox cascade"); vi.stubEnv("MAIL_TRANSPORT", "datei"); });
afterAll(() => db.pool.end());

const input = (n: number | string, offer = "bestand", over: object = {}) => ({ key: randomUUID(), offer, domain: "test.example", service: "Dachreparatur", company: `Testbetrieb ${n}`, name: "Test Person", email: `kunde${n}@test.example`, privacy: "ja", ...over });
const ask = async (n: number | string, offer = "bestand") => { const r = await b.createInquiry(b.inquirySchema.parse(input(n, offer))); return (await db.one<{ id: string }>("select id from inquiries where ref=$1", [r.ref]))!.id; };
const promoOffer = async (n: number | string, offer = "bestand") => b.createOffer(await ask(n, offer), { wishPromo: true }, promo);

describe("Anfrage", () => {
  it("verlangt Datenschutzhinweis, Firma und gültige Adresse", () => {
    const r = b.inquirySchema.safeParse(input(1, "bestand", { privacy: undefined, company: "", email: "x", domain: "" }));
    expect(r.success).toBe(false);
    expect(new Set(r.error!.issues.map((i) => i.path[0]))).toEqual(new Set(["privacy", "company", "email"]));
    expect(b.inquirySchema.safeParse(input(1, "bestand", { domain: "" })).error?.issues[0].path[0]).toBe("domain");
  });
  it("erlaubt ein Neuprojekt ohne Domain", () => { expect(b.inquirySchema.safeParse(input(1, "neubau", { domain: "" })).success).toBe(true); });
  it("weist Zeilenumbrüche in Kopfzeilenfeldern ab", () => { expect(b.inquirySchema.safeParse(input(1, "bestand", { email: "a@b.de\nBcc: x@y.de" })).success).toBe(false); });
  it("legt bei doppeltem Absenden nur eine Anfrage an", async () => {
    const v = b.inquirySchema.parse(input(1));
    const r = await Promise.all([b.createInquiry(v), b.createInquiry(v), b.createInquiry(v)]);
    expect(new Set(r.map((x) => x.ref)).size).toBe(1);
    expect(r.filter((x) => x.fresh).length).toBe(1);
    expect((await db.q("select 1 from inquiries")).length).toBe(1);
    expect((await db.q("select 1 from mail_outbox")).length).toBe(2);
  });
  it("speichert Adressen ohne Parameter", async () => {
    await b.createInquiry(b.inquirySchema.parse(input(1, "bestand", { domain: "test.example/a?token=geheim" })));
    expect(JSON.stringify(await db.q("select data from inquiries"))).not.toContain("geheim");
  });
  it("behält die Anfrage bei Mailfehler und meldet ihn ehrlich", async () => {
    vi.stubEnv("MAIL_TRANSPORT", "smtp"); vi.stubEnv("SMTP_HOST", "127.0.0.1"); vi.stubEnv("SMTP_PORT", "1"); vi.stubEnv("MAIL_FROM", "a@test.example");
    const r = await b.createInquiry(b.inquirySchema.parse(input(1)));
    expect(await db.one("select mail_ok from inquiries where ref=$1", [r.ref])).toEqual({ mail_ok: false });
    expect((await db.q<{ status: string }>("select status from mail_outbox")).every((m) => m.status === "fehler")).toBe(true);
  });
});

describe("Einführungsaktion", () => {
  it("vergibt keinen Platz durch bloße Anfragen", async () => {
    for (let i = 0; i < 8; i++) await ask(i);
    await expect(promoOffer(99)).resolves.toBeTruthy();
  });
  it("lässt auch bei gleichzeitiger Annahme höchstens fünf Kunden zu", async () => {
    const ids: string[] = [];
    for (let i = 0; i < 8; i++) ids.push(await promoOffer(i));
    const sent = await Promise.allSettled(ids.map((i) => b.sendOffer(i)));
    expect(sent.filter((r) => r.status === "fulfilled").length).toBe(5);
    const acc = await Promise.allSettled(ids.map((i) => b.acceptOffer(i)));
    expect(acc.filter((r) => r.status === "fulfilled").length).toBe(5);
    expect((await db.q("select 1 from promo_redemptions")).length).toBe(5);
    await expect(promoOffer(50)).rejects.toThrow("vergeben");
  });
  it("zählt mehrere Angebote desselben Kunden einmal und gibt den Platz erst nach dem letzten Storno frei", async () => {
    const a = await promoOffer(1, "neubau"), m = await promoOffer(1, "betreuung");
    for (const i of [a, m]) { await b.sendOffer(i); await b.acceptOffer(i); }
    const n = async () => (await db.q("select 1 from promo_redemptions")).length;
    expect(await n()).toBe(1);
    await b.cancelOffer(a); expect(await n()).toBe(1);
    await b.cancelOffer(m); expect(await n()).toBe(0);
  });
  it("bietet die Betreuung ohne geklärte Dauer regulär an", async () => {
    const id = await b.createOffer(await ask(1, "betreuung"), { wishPromo: true }, { ...promo, monthlyDurationMonths: 0 });
    expect(await b.getOffer(id)).toMatchObject({ price_cents: 14900, price_kind: "regulaer" });
    const id2 = await promoOffer(2, "betreuung");
    expect(await b.getOffer(id2)).toMatchObject({ price_cents: 9900, promo_months: 6 });
  });
});

describe("Angebot und Rechnung", () => {
  it("friert Preis und Umfang nach dem Versand ein", async () => {
    const id = await b.createOffer(await ask(1), {});
    await db.q("update offers set price_cents=1 where id=$1", [id]);
    await db.q("update offers set price_cents=49900 where id=$1", [id]);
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
    const a = await b.createOffer(await ask(1), { validDays: -1 }); await b.sendOffer(a);
    await expect(b.acceptOffer(a)).rejects.toThrow("abgelaufen");
    const s = await b.createOffer(await ask(2), {}); await b.sendOffer(s); await b.cancelOffer(s);
    await expect(b.acceptOffer(s)).rejects.toThrow("nicht mehr");
  });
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
