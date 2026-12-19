import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { schema, type DB } from "@/db";
import { deleteAccount, deleteUserData } from "@/lib/account";
import { createAnalysis, ensureReport } from "@/lib/analyses/service";
import { authenticate, createUser, requestPasswordReset, resetPassword } from "@/lib/auth";
import { runCleanup } from "@/lib/cleanup";
import { devOutbox } from "@/lib/mail";
import { fulfillOrder, startCheckout } from "@/lib/payments/orders";
import { rateLimit } from "@/lib/rate-limit";
import { freshDb, product, relationshipAnswers } from "./helpers";

let db: DB;
beforeEach(async () => {
  db = await freshDb();
});

describe("Konten", () => {
  it("registriert, meldet an und lehnt falsche Passwörter ab", async () => {
    await createUser("Test@Example.com", "sehr-sicheres-pw");
    expect((await authenticate("test@example.com", "sehr-sicheres-pw"))?.email).toBe("test@example.com");
    expect(await authenticate("test@example.com", "falsch-falsch")).toBeNull();
    expect(await authenticate("niemand@example.com", "egal-egal-egal")).toBeNull();
  });

  it("setzt das Passwort per einmaligem Link zurück und beendet Sitzungen", async () => {
    const u = await createUser("reset@example.com", "altes-passwort-1");
    await db.insert(schema.sessions).values({ id: "s1", userId: u.id, expiresAt: new Date(Date.now() + 1e7) });
    await requestPasswordReset("reset@example.com");
    expect(devOutbox.at(-1)!.text).toContain("/konto/passwort-zuruecksetzen/?token="); // mit Slash → kein Redirect-Hop
    const token = devOutbox.at(-1)!.text.match(/token=([\w-]+)/)![1];
    expect(await resetPassword(token, "neues-passwort-2")).toBe(true);
    expect(await resetPassword(token, "noch-eins-3333")).toBe(false); // nur einmal gültig
    expect(await authenticate("reset@example.com", "neues-passwort-2")).not.toBeNull();
    expect(await db.select().from(schema.sessions)).toHaveLength(0);
  });

  it("löscht Daten und Konto; Bestellungen bleiben anonymisiert", async () => {
    const u = await createUser("weg@example.com", "passwort-passwort");
    const p = await product("relationship-check");
    const { analysis } = await createAnalysis({ product: p, answers: relationshipAnswers, userId: u.id });
    const { order } = await startCheckout({ product: p, analysisId: analysis.id, userId: u.id, email: u.email, waiver: true });
    await fulfillOrder(order.id);

    expect(await deleteUserData(u.id)).toBe(1);
    expect(await db.select().from(schema.analyses)).toHaveLength(0);

    await deleteAccount(u.id);
    expect(await db.select().from(schema.users)).toHaveLength(0);
    const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, order.id));
    expect(o.status).toBe("paid");
    expect(o.email).toBeNull();
    expect(o.userId).toBeNull();
  });
});

describe("Löschfristen", () => {
  it("löscht abgelaufene Analysen und entfernt alte Eingaben", async () => {
    const p = await product("relationship-check");
    const a1 = await createAnalysis({ product: p, answers: relationshipAnswers });
    const a2 = await createAnalysis({ product: p, answers: relationshipAnswers });
    await db.update(schema.analyses).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(schema.analyses.id, a1.analysis.id));
    // a2: bezahlt, Bericht fehlgeschlagen, Eingaben älter als die Frist
    await db
      .update(schema.analyses)
      .set({ fullStatus: "failed", paidAt: new Date(), expiresAt: new Date(Date.now() + 1e9), createdAt: new Date(Date.now() - 80 * 3600_000) })
      .where(eq(schema.analyses.id, a2.analysis.id));
    const r = await runCleanup();
    expect(r.analysesDeleted).toBe(1);
    expect(r.inputsPurged).toBe(1);
    const [left] = await db.select().from(schema.analyses);
    expect(left.id).toBe(a2.analysis.id);
    expect(left.inputEncrypted).toBeNull();
    expect(await ensureReport(a2.analysis.id)).toBe("failed");
  });
});

describe("Rate-Limit", () => {
  it("begrenzt Anfragen je Fenster", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await rateLimit("t", "1.2.3.4", 3, 60));
    expect(results).toEqual([true, true, true, false]);
    expect(await rateLimit("t", "5.6.7.8", 3, 60)).toBe(true);
  });
});
