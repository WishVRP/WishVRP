import "server-only";
import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb, schema } from "@/db";
import type { User } from "@/db/schema";
import { hashPassword, randomToken, sha256, verifyPassword } from "@/lib/crypto";
import { env } from "@/lib/env";
import { sendMail } from "@/lib/mail";
import { createUser, findUserByEmail, isValidEmail, normalizeEmail, passwordProblem } from "@/lib/users";

export { createUser, findUserByEmail, isValidEmail, normalizeEmail, passwordProblem };

export const SESSION_COOKIE = "kt_session";
const SESSION_DAYS = 30;

// Konstante Laufzeit, auch wenn die E-Mail-Adresse unbekannt ist
let dummyHash: Promise<string> | null = null;

export async function authenticate(email: string, password: string): Promise<User | null> {
  const user = await findUserByEmail(email);
  if (!user) {
    dummyHash ??= hashPassword("timing-dummy-password");
    await verifyPassword(password, await dummyHash);
    return null;
  }
  return (await verifyPassword(password, user.passwordHash)) ? user : null;
}

export async function startSession(userId: string) {
  const db = await getDb();
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await db.insert(schema.sessions).values({ id: sha256(token), userId, expiresAt });
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, userId));
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.isProduction && env.appUrl.startsWith("https"),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(token)));
  }
  jar.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const db = await getDb();
  const rows = await db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, sha256(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  return rows[0]?.user ?? null;
});

export async function requireUser(next = "/konto"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/konto/anmelden/?weiter=${encodeURIComponent(next)}`);
  return user;
}

/** Serverseitige Rollenprüfung für jede Admin-Seite und jede Admin-Aktion */
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/konto/anmelden/?weiter=/admin/");
  if (user.role !== "admin") redirect("/konto/?hinweis=kein-zugriff");
  return user;
}

export async function requestPasswordReset(email: string) {
  const user = await findUserByEmail(email);
  if (!user) return; // keine Auskunft darüber, ob ein Konto existiert
  const db = await getDb();
  const token = randomToken(32);
  await db.insert(schema.passwordResets).values({ tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + 3600_000) });
  await sendMail({
    to: user.email,
    subject: "KLARTEXT – Passwort zurücksetzen",
    text: `Hallo,\n\ndu hast angefordert, dein Passwort zurückzusetzen. Der Link ist eine Stunde gültig:\n\n${env.appUrl}/konto/passwort-zuruecksetzen/?token=${token}\n\nWenn du das nicht warst, kannst du diese E-Mail ignorieren.\n\nKLARTEXT`,
  });
}

export async function resetPassword(token: string, password: string): Promise<boolean> {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(schema.passwordResets)
    .where(and(eq(schema.passwordResets.tokenHash, sha256(token)), gt(schema.passwordResets.expiresAt, new Date()), isNull(schema.passwordResets.usedAt)));
  if (!row) return false;
  await db.update(schema.passwordResets).set({ usedAt: new Date() }).where(eq(schema.passwordResets.tokenHash, row.tokenHash));
  await db.update(schema.users).set({ passwordHash: await hashPassword(password) }).where(eq(schema.users.id, row.userId));
  // Alle bestehenden Sitzungen beenden
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, row.userId));
  return true;
}

export async function changePassword(userId: string, password: string) {
  const db = await getDb();
  await db.update(schema.users).set({ passwordHash: await hashPassword(password) }).where(eq(schema.users.id, userId));
}
